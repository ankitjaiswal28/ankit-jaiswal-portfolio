import content from '../content.js';

const list = content.projects;

export const getProject = (id) => list.find((p) => p.id === id);
export const projectHref = (id) => `/projects/${id}/`;

/** Previous / next project, wrapping around the list. */
export function neighbors(id) {
  const i = list.findIndex((p) => p.id === id);
  return { prev: list[(i - 1 + list.length) % list.length], next: list[(i + 1) % list.length] };
}
