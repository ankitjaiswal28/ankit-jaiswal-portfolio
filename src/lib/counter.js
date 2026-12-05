/** Counter text at `progress` (0..1): rounded down, suffix only once complete. */
export function formatCounter(value, progress, suffix = '') {
  const p = Math.min(1, Math.max(0, progress));
  return p >= 1 ? `${value}${suffix}` : String(Math.floor(value * p));
}
