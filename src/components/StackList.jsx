'use client';

import { useState } from 'react';
import content from '@/content.js';
import { ALL, filterGroups } from '@/lib/stack.js';

const { stack, labels } = content;

/** Filterable skill groups (lives in About, below the statement + balls row). */
export default function StackList() {
  const [filter, setFilter] = useState(ALL);
  const shown = filterGroups(stack.groups, filter);

  return (
    <div className="stack__list">
      <div className="stack__filters" role="group" aria-label={labels.stack.heading}>
        {[ALL, ...stack.groups.map((g) => g.name)].map((key) => (
          <button key={key} type="button" className="stack__filter" aria-pressed={filter === key} onClick={() => setFilter(key)}>
            {key === ALL ? labels.stack.all : key}
          </button>
        ))}
      </div>
      <div className="stack__groups">
        {stack.groups.map((g) => (
          <div key={g.name} className="stack__group" hidden={!shown.includes(g)}>
            <h3>{g.name}</h3>
            <ul>{g.items.map((it) => <li key={it} className="stack__chip">{it}</li>)}</ul>
          </div>
        ))}
      </div>
    </div>
  );
}
