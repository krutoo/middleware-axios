import { describe, test } from 'node:test';
import { expect } from '@std/expect';
import type {
  AxiosRequestConfig,
  AxiosResponse,
  CreateAxiosDefaults,
  InternalAxiosRequestConfig,
} from 'axios';
import { create } from '../index.ts';

const BASE_URL = 'https://api.backend.dev';

function createResponse<T>(data: T, config: AxiosRequestConfig = {}): AxiosResponse<T> {
  return {
    data,
    status: 200,
    statusText: 'OK',
    headers: {},
    config: config as InternalAxiosRequestConfig,
  };
}

function createRecordingApi(config: CreateAxiosDefaults = {}) {
  const requests: InternalAxiosRequestConfig[] = [];

  const api = create({
    baseURL: BASE_URL,
    ...config,
    adapter: async requestConfig => {
      requests.push(requestConfig);

      return createResponse({ ok: true }, requestConfig);
    },
  });

  return { api, requests };
}

describe('create', () => {
  test('creates axios instance using provided config', async () => {
    const { api, requests } = createRecordingApi({
      timeout: 5000,
      headers: { 'X-Test': 'yes' },
    });

    expect(api.axiosInstance.defaults.baseURL).toBe(BASE_URL);
    expect(api.axiosInstance.defaults.timeout).toBe(5000);

    await api.get('/user');

    expect(requests).toHaveLength(1);
    expect(requests[0]!.baseURL).toBe(BASE_URL);
    expect(requests[0]!.headers.get('X-Test')).toBe('yes');
  });

  test('forwards arguments of all instance methods', async () => {
    const { api, requests } = createRecordingApi();

    await api.request({
      url: '/request',
      method: 'post',
      data: { source: 'request' },
    });
    await api.get('/get', { params: { page: 2 } });
    await api.delete('/delete');
    await api.head('/head');
    await api.options('/options');
    await api.post('/post', { name: 'John' });
    await api.put('/put', { name: 'Jane' });
    await api.patch('/patch', { age: 30 });

    expect(requests.map(({ method, url, params }) => ({ method, url, params }))).toEqual([
      { method: 'post', url: '/request', params: undefined },
      { method: 'get', url: '/get', params: { page: 2 } },
      { method: 'delete', url: '/delete', params: undefined },
      { method: 'head', url: '/head', params: undefined },
      { method: 'options', url: '/options', params: undefined },
      { method: 'post', url: '/post', params: undefined },
      { method: 'put', url: '/put', params: undefined },
      { method: 'patch', url: '/patch', params: undefined },
    ]);

    expect(JSON.parse(requests[0]!.data as string)).toEqual({ source: 'request' });
    expect(JSON.parse(requests[5]!.data as string)).toEqual({ name: 'John' });
    expect(JSON.parse(requests[6]!.data as string)).toEqual({ name: 'Jane' });
    expect(JSON.parse(requests[7]!.data as string)).toEqual({ age: 30 });
  });

  test('passes config, next and instance defaults to middleware', async () => {
    const { api, requests } = createRecordingApi({ timeout: 1000 });
    const configs: AxiosRequestConfig[] = [];
    const defaults: unknown[] = [];

    api.use(async (config, next, instanceDefaults) => {
      configs.push(config);
      defaults.push(instanceDefaults);

      return next({
        ...config,
        headers: { 'X-Middleware': 'yes' },
      });
    });

    const response = await api.get('/user', { params: { id: 1 } });

    expect(response.data).toEqual({ ok: true });
    expect(configs).toEqual([{ url: '/user', method: 'get', params: { id: 1 } }]);
    expect(defaults).toHaveLength(1);
    expect(defaults[0]).toBe(api.axiosInstance.defaults);
    expect(api.axiosInstance.defaults.timeout).toBe(1000);
    expect(requests[0]!.headers.get('X-Middleware')).toBe('yes');
  });

  test('runs middleware as a stack in reverse registration order', async () => {
    const { api } = createRecordingApi();
    const events: string[] = [];

    api.use(async (config, next) => {
      events.push('first:before');
      const response = await next(config);
      events.push('first:after');

      return response;
    });

    api.use(async (config, next) => {
      events.push('second:before');
      const response = await next(config);
      events.push('second:after');

      return response;
    });

    await api.get('/user');

    expect(events).toEqual(['second:before', 'first:before', 'first:after', 'second:after']);
  });

  test('allows middleware to short-circuit a request', async () => {
    const { api, requests } = createRecordingApi();

    api.use(async () => createResponse({ source: 'middleware' }));

    const response = await api.get('/not-called');

    expect(response.data).toEqual({ source: 'middleware' });
    expect(requests).toHaveLength(0);
  });

  test('returns response produced by middleware', async () => {
    const { api } = createRecordingApi();

    api.use(async (config, next) => {
      const response = await next(config);

      return {
        ...response,
        status: 201,
        statusText: 'Created',
        data: { ...response.data, handled: true },
      };
    });

    const response = await api.get('/user');

    expect(response.status).toBe(201);
    expect(response.statusText).toBe('Created');
    expect(response.data).toEqual({ ok: true, handled: true });
  });

  test('allows middleware to recover from request errors', async () => {
    const api = create({
      baseURL: BASE_URL,
      adapter: async () => {
        throw new Error('network error');
      },
    });

    let errorSeen: unknown;

    api.use(async (config, next) => {
      try {
        return await next(config);
      } catch (error) {
        errorSeen = error;

        return createResponse({ recovered: true });
      }
    });

    const response = await api.get('/fails');

    expect(response.data).toEqual({ recovered: true });
    expect(errorSeen).toBeInstanceOf(Error);
    expect((errorSeen as Error).message).toBe('network error');
  });

  test('keeps middleware active for method references created before use', async () => {
    const { api, requests } = createRecordingApi();
    const get = api.get;
    let middlewareCalls = 0;

    api.use(async (config, next) => {
      middlewareCalls++;

      return next(config);
    });

    await get('/late-middleware');

    expect(middlewareCalls).toBe(1);
    expect(requests.map(({ url }) => url)).toEqual(['/late-middleware']);
  });

  test('returns wrapper from use to allow chaining', () => {
    const api = create({});

    const returned = api
      .use(async (config, next) => next(config))
      .use(async (config, next) => next(config));

    expect(returned).toBe(api);
  });

  test('does not apply middleware to the original axios instance', async () => {
    const { api, requests } = createRecordingApi();
    let middlewareCalls = 0;

    api.use(async (config, next) => {
      middlewareCalls++;

      return next(config);
    });

    await api.get('/wrapped');
    const response = await api.axiosInstance.get('/direct');

    expect(response.data).toEqual({ ok: true });
    expect(middlewareCalls).toBe(1);
    expect(requests.map(({ url }) => url)).toEqual(['/wrapped', '/direct']);
  });
});
