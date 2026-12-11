/** Counter text at `progress` (0..1): rounded down, never below 1, suffix only once complete. */
export function formatCounter(value, progress, suffix = '') {
  const p = Math.min(1, Math.max(0, progress));
  if (p >= 1) return `${value}${suffix}`;
  return String(Math.max(Math.min(1, value), Math.floor(value * p))); // starts at 1, never a bare "0"
}
