// What I Do scroll choreography: progress 0..1 of the pinned section → avatar state.
// 0–8 %: the chair fades in behind him while he stands facing the viewer.
// 8–32 %: he turns toward the desk and sits (scrubbed) while the desk + monitor slide in. 32–100 %: typing loop.
export const CHAIR_END = 0.08;
export const SIT_START = 0.08;
export const SIT_END = 0.32;

const clamp01 = (v) => Math.min(1, Math.max(0, v));

export function whatPhase(progress) {
  const p = clamp01(progress);
  const s = clamp01((p - SIT_START) / (SIT_END - SIT_START));
  return { chair: clamp01(p / CHAIR_END), turn: s, sit: s, desk: s, typing: p >= SIT_END };
}
