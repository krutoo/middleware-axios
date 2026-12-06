import type { AxiosRequestConfig } from 'axios';
import type { MethodName } from './types.ts';

export const ArgsToConfig = {
  withBody(
    method: MethodName,
    [url, data, config]: [url?: string, data?: any, config?: AxiosRequestConfig],
  ): AxiosRequestConfig {
    return {
      url,
      method,
      data,
      ...config,
    };
  },

  withoutBody(
    method: MethodName,
    [url, config]: [url?: string, config?: AxiosRequestConfig],
  ): AxiosRequestConfig {
    return {
      url,
      method,
      ...config,
    };
  },
};
