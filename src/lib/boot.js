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

// The hero's AvatarStage (or null if the GLB/WebGL failed) — shared with the What I Do section.
let resolveAvatar;
export const avatarReady = typeof window === 'undefined'
  ? new Promise(() => {})
  : new Promise((r) => { resolveAvatar = r; });
export const setAvatar = (stage) => resolveAvatar?.(stage);
