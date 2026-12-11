import content from '@/content.js';
import { projectHref } from '@/lib/projects.js';
import { SITE_URL } from '@/lib/site.js';

// Built into out/sitemap.xml by the static export, so search engines can find every case study.
export const dynamic = 'force-static';

export default function sitemap() {
  return [
    { url: `${SITE_URL}/`, changeFrequency: 'monthly', priority: 1 },
    ...content.projects.map((p) => ({
      url: `${SITE_URL}${projectHref(p.id)}`,
      changeFrequency: 'yearly',
      priority: 0.8,
    })),
  ];
}
