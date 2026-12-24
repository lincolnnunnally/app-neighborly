// Lets `node --experimental-strip-types` load the app's extensionless and "@/" TS imports.
export async function resolve(specifier, context, next) {
  if (specifier.startsWith("@/")) specifier = new URL(`../src/${specifier.slice(2)}`, import.meta.url).href;
  try {
    return await next(specifier, context);
  } catch (err) {
    if (/^(\.{1,2}\/|file:)/.test(specifier) && !/\.[cm]?[jt]sx?$/.test(specifier)) {
      return next(`${specifier}.ts`, context);
    }
    throw err;
  }
}
