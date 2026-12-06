import { after, afterEach, before } from 'node:test';
import { server } from '../src/mocks/server.ts';

before(() => server.listen());
afterEach(() => server.resetHandlers());
after(() => server.close());
