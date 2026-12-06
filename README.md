# middleware-axios

Axios with express/koa like middleware

## Install

Using npm:

```bash
# npm
npm i -D middleware-axios

# or yarn
yarn add middleware-axios
```

## Usage

Wrap axios instance (interface will be saved):

```js
import { create } from 'middleware-axios';
import { logger } from '#app/logger';

const client = create({
  baseURL: 'https://some-domain.com/api/',
});

// example of logger middleware
client.use(async (config, next, defaults) => {
  // do something before request start...
  logger.info(`request "${config.url}"`);

  const response = await next(config);

  // ...and do something after
  logger.info(`response "${config.url}" is "${response.status}"`);

  return response;
});

// use like normal axios
client.get('/user/12345').then(response => {
  console.log(response.data);
  console.log(response.status);
  console.log(response.statusText);
  console.log(response.headers);
  console.log(response.config);
});

// pure instance access
console.log(client.axiosInstance);
```
