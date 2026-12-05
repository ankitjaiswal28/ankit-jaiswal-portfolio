/** Placeholder signature animation (replaced per project in Task 9). */
export function mount(container) {
  container.classList.add('case__anim--stub');
  return {
    play() {},
    destroy() { container.classList.remove('case__anim--stub'); },
  };
}
