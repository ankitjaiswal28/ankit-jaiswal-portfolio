// Cross-component boot signals (client only).
// Loader resolves `loaderDone` with its task results: [fontsResult, avatarArrayBuffer|null].

let resolveLoaded;
export const loaderDone = typeof window === 'undefined'
  ? new Promise(() => {})
  : new Promise((r) => { resolveLoaded = r; });

export function markLoaded(results) { resolveLoaded?.(results); }

let lenisInstance = null;
export const setLenis = (l) => { lenisInstance = l; };
export const getLenis = () => lenisInstance;
