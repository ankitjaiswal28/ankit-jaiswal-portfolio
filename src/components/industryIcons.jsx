// Simple outline icons for the Industries cards (24×24, stroke = currentColor).
const P = { fill: 'none', stroke: 'currentColor', strokeWidth: 1.6, strokeLinecap: 'round', strokeLinejoin: 'round' };

const ICONS = {
  health: (
    <>
      <path {...P} d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z" />
      <path {...P} d="M8.5 11.5h2l1-2 1.5 4 1-2h1.5" />
    </>
  ),
  shield: (
    <>
      <path {...P} d="M12 3l7 3v5c0 4.6-3 8.2-7 10-4-1.8-7-5.4-7-10V6l7-3z" />
      <path {...P} d="M9 12l2 2 4-4" />
    </>
  ),
  factory: (
    <>
      <path {...P} d="M3 20h18M4 20V11l5 3V11l5 3V7h3l1 13" />
      <path {...P} d="M7.5 17h1M11.5 17h1M15.5 17h1" />
    </>
  ),
  gov: (
    <>
      <path {...P} d="M3 9l9-5 9 5H3zM4 20h16M5 18h14" />
      <path {...P} d="M6.5 10.5v6M10 10.5v6M14 10.5v6M17.5 10.5v6" />
    </>
  ),
  people: (
    <>
      <circle {...P} cx="9" cy="8" r="3" />
      <path {...P} d="M3.5 19a5.5 5.5 0 0 1 11 0" />
      <circle {...P} cx="16.5" cy="9" r="2.4" />
      <path {...P} d="M15.5 14.2A4.5 4.5 0 0 1 20.5 19" />
    </>
  ),
};

export default function IndustryIcon({ name }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
      {ICONS[name]}
    </svg>
  );
}
