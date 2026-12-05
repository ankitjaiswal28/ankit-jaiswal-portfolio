// What I Do scroll choreography: progress 0..1 of the pinned section → avatar state.
// 0–30 %: turn toward the desk, sit down (scrubbed), desk rises in. 30–100 %: typing loop.
export const SIT_END = 0.3;

export function whatPhase(progress) {
  const p = Math.min(1, Math.max(0, progress));
  const s = Math.min(1, p / SIT_END);
  return { turn: s, sit: s, desk: s, typing: p >= SIT_END };
}
