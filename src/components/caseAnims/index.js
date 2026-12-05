// Signature animation per case study. Each module exports
//   mount(container: HTMLElement) => { play(): void, destroy(): void }
// Task 8: stubs only — the real animations arrive in Task 9.
const loaders = {
  ecm: () => import('./stub.js'),
  fams: () => import('./stub.js'),
  vms: () => import('./stub.js'),
  syncvault: () => import('./stub.js'),
  onboarding: () => import('./stub.js'),
  addins: () => import('./stub.js'),
};

export async function loadAnim(name) {
  const load = loaders[name];
  return load ? load() : null;
}
