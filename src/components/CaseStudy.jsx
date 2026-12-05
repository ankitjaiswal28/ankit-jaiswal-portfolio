import Link from 'next/link';
import content from '@/content.js';
import { projectHref } from '@/lib/projects.js';
import CaseAnim from './CaseAnim.jsx';

const L = content.labels.case;
const pad = (n) => String(n).padStart(2, '0');

function Section({ title, children, className = '' }) {
  return (
    <section className={`case__section ${className}`}>
      <h2>{title}</h2>
      <div className="case__content">{children}</div>
    </section>
  );
}

/** Case-study page body (server-rendered; only the animation slot is a client component). */
export default function CaseStudy({ project: p, index, total, prev, next }) {
  return (
    <>
      <div className="page-wipe page-wipe--enter" aria-hidden="true" />
      <main className="case">
        <header className="case__hero">
          <a className="case__back" href="/#projects"><span aria-hidden="true">← </span>{content.labels.backToWork}</a>
          <p className="case__num" aria-hidden="true">{pad(index + 1)} <span>/ {pad(total)}</span></p>
          <h1>{p.title}</h1>
          <p className="case__short">{p.short}</p>
          <span className="case__badge">{p.badge}</span>
        </header>

        <CaseAnim anim={p.anim} />

        <Section title={L.overview}><p>{p.overview}</p></Section>

        {p.services && (
          <Section title={L.services}>
            <ul className="case__services">
              {p.services.map((s) => <li key={s.name}><strong>{s.name}</strong><span>{s.text}</span></li>)}
            </ul>
          </Section>
        )}

        <Section title={L.problem}><p>{p.problem}</p></Section>

        <Section title={L.role}>
          <span className="case__badge">{p.badge}</span>
          <ul className="case__list">{p.role.map((r) => <li key={r}>{r}</li>)}</ul>
        </Section>

        <Section title={L.stack}>
          <ul className="case__chips">{p.stack.map((s) => <li key={s} className="case__chip">{s}</li>)}</ul>
        </Section>

        <Section title={L.features}>
          <ul className="case__features">{p.features.map((f) => <li key={f}>{f}</li>)}</ul>
        </Section>

        <Section title={L.challenges} className="case__section--wide">
          <div className="case__challenges">
            {p.challenges.map((c, i) => (
              <article key={c.title} className="case__challenge">
                <span className="case__challenge-num" aria-hidden="true">{pad(i + 1)}</span>
                <h3>{c.title}</h3>
                <dl>
                  <dt>{L.challenge}</dt><dd>{c.challenge}</dd>
                  <dt>{L.solution}</dt><dd>{c.solution}</dd>
                  {c.outcome && (<><dt>{L.outcome}</dt><dd>{c.outcome}</dd></>)}
                </dl>
              </article>
            ))}
          </div>
        </Section>

        <nav className="case__pager" aria-label="Projects">
          <Link className="case__prev" href={projectHref(prev.id)}>
            <span className="case__pager-label"><span aria-hidden="true">← </span>{L.prev}</span>
            <span className="case__pager-title">{prev.title}</span>
          </Link>
          <a className="case__back case__back--center" href="/#projects">{content.labels.backToWork}</a>
          <Link className="case__next" href={projectHref(next.id)}>
            <span className="case__pager-label">{L.next}<span aria-hidden="true"> →</span></span>
            <span className="case__pager-title">{next.title}</span>
          </Link>
        </nav>
      </main>
    </>
  );
}
