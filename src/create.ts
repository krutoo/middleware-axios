import axios, { type AxiosResponse, type CreateAxiosDefaults } from 'axios';
import type { AxiosInstanceWrapper, Middleware } from './types.ts';
import { ArgsToConfig } from './utils.ts';

export function create(instanceConfig?: CreateAxiosDefaults): AxiosInstanceWrapper {
  const axiosInstance = axios.create(instanceConfig);

  let request = axiosInstance.request.bind(axiosInstance);

  const use = <R>(middleware: Middleware<R>): AxiosInstanceWrapper => {
    const wrapped = request;

    request = (async (config): Promise<AxiosResponse<R>> => {
      const response = await middleware(config, wrapped, { axiosInstance });

      return response;
    }) as typeof request;

    return wrapper;
  };

  const wrapper: AxiosInstanceWrapper = {
    axiosInstance,
    use,

    // IMPORTANT: each method should call actual function from "request" variable
    request: config => request(config),
    get: (...args) => request(ArgsToConfig.withoutBody('get', args)),
    delete: (...args) => request(ArgsToConfig.withoutBody('delete', args)),
    head: (...args) => request(ArgsToConfig.withoutBody('head', args)),
    options: (...args) => request(ArgsToConfig.withoutBody('options', args)),
    post: (...args) => request(ArgsToConfig.withBody('post', args)),
    put: (...args) => request(ArgsToConfig.withBody('put', args)),
    patch: (...args) => request(ArgsToConfig.withBody('patch', args)),
  };

  return wrapper;
}
