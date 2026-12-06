import '@/styles/tokens.css';
import '@/styles/base.css';
import '@/styles/sections/loader.css';
import '@/styles/sections/hero.css';
import '@/styles/sections/about.css';
import '@/styles/sections/what.css';
import '@/styles/sections/career.css';
import '@/styles/sections/education.css';
import '@/styles/sections/industries.css';
import '@/styles/sections/projects.css';
import '@/styles/sections/stack.css';
import '@/styles/sections/resume.css';
import '@/styles/sections/contact.css';
import '@/styles/sections/case-study.css';
import '@/styles/sections/case-anims.css';
import '@/styles/sections/notfound.css';
import content from '@/content.js';

const { identity } = content;

export const metadata = {
  title: identity.pageTitle,
  description: 'Ankit Jaiswal — Team Lead and Solution Architect building scalable, secure enterprise software: ECM/DMS platforms, AI document processing, SSO integrations.',
  icons: { icon: '/favicon.svg' },
  openGraph: {
    title: identity.pageTitle,
    description: identity.tagline,
    type: 'website',
  },
};

export const viewport = { themeColor: '#0C0A09', width: 'device-width', initialScale: 1 };

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
