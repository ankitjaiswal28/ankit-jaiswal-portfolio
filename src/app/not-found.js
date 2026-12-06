import Link from 'next/link';
import content from '@/content.js';

const t = content.labels.notFound;

export const metadata = { title: `${t.code} — ${content.identity.name}` };

export default function NotFound() {
  return (
    <main className="notfound">
      <h1>
        <span className="notfound__code">{t.code}</span>
        <span className="notfound__text">{t.heading}</span>
      </h1>
      <Link className="notfound__home" href="/">{t.home}</Link>
    </main>
  );
}
