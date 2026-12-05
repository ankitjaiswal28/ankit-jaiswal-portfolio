export const ALL = 'All';

/** Groups to show for a filter key: one group by name, or all of them for 'All' / an unknown key. */
export function filterGroups(groups, key) {
  if (key === ALL) return groups;
  const hit = groups.filter((g) => g.name === key);
  return hit.length ? hit : groups;
}
