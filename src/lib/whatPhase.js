// What I Do scroll choreography: progress 0..1 of the pinned section → avatar state.
// The heading and cards are already in place when the pin starts (they slide in while the section scrolls up),
// so the avatar starts moving straight away instead of standing in an empty section:
// 0–5 %: the chair fades in behind him. 3–36 %: he turns toward the desk and sits (scrubbed) while the
// desk + monitor slide in. 36–100 %: typing loop while the cards are read.
export const CHAIR_END = 0.05;
export const SIT_START = 0.03;
export const SIT_END = 0.36;

const clamp01 = (v) => Math.min(1, Math.max(0, v));

export function whatPhase(progress) {
  const p = clamp01(progress);
  const s = clamp01((p - SIT_START) / (SIT_END - SIT_START));
  return { chair: clamp01(p / CHAIR_END), turn: s, sit: s, desk: s, typing: p >= SIT_END };
}
