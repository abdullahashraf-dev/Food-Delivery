
import { pathToFileURL } from 'node:url';

export async function resolve(specifier, context, nextResolve) {
  const nextContext = { ...context };
  if (typeof nextContext.parentURL === 'string' && !nextContext.parentURL.includes('://')) {
    nextContext.parentURL = pathToFileURL(nextContext.parentURL).href;
  }
  return nextResolve(specifier, nextContext);
}
