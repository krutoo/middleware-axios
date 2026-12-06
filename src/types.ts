import type { AxiosInstance, AxiosRequestConfig, AxiosResponse } from 'axios';

export type MethodName = 'get' | 'delete' | 'head' | 'options' | 'post' | 'put' | 'patch';

export interface Next<R> {
  (config: AxiosRequestConfig): Promise<AxiosResponse<R>>;
}

export interface Middleware<R> {
  (
    config: AxiosRequestConfig,
    next: Next<R>,
    instanceDefaults: AxiosInstance['defaults'],
  ): Promise<AxiosResponse<R>>;
}

export interface AxiosInstanceWrapper {
  request: AxiosInstance['request'];
  get: AxiosInstance['get'];
  delete: AxiosInstance['delete'];
  head: AxiosInstance['head'];
  options: AxiosInstance['options'];
  post: AxiosInstance['post'];
  put: AxiosInstance['put'];
  patch: AxiosInstance['patch'];

  axiosInstance: AxiosInstance;

  use: <R = any>(middleware: Middleware<R>) => AxiosInstanceWrapper;
}
