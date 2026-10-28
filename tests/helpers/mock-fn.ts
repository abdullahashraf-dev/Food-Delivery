import { mock } from 'node:test';

type AnyFunction = (...args: any[]) => any;

// `mock.fn()` from @types/node 26 defaults to (...args: any[]) => undefined,
// which rejects async implementations. This wrapper widens the default so
// service mocks can return promises (or throw) without type errors.
export const mockFn = <F extends AnyFunction = AnyFunction>(implementation?: F) =>
  mock.fn<F>(implementation);
