// Signature animation per case study. Each module exports
//   mount(container: HTMLElement) => { play(): void, destroy(): void }
const loaders = {
  ecm: () => import('./ecm.js'),
  fams: () => import('./fams.js'),
  vms: () => import('./vms.js'),
  syncvault: () => import('./syncvault.js'),
  onboarding: () => import('./onboarding.js'),
  addins: () => import('./addins.js'),
};

export async function loadAnim(name) {
  const load = loaders[name];
  return load ? load() : null;
}
