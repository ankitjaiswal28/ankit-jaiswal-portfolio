import { notFound } from 'next/navigation';
import content from '@/content.js';
import { getProject, neighbors } from '@/lib/projects.js';
import { OG_IMAGE } from '@/lib/site.js';
import Chrome from '@/components/Chrome.jsx';
import CaseStudy from '@/components/CaseStudy.jsx';

// Static export: one page per project, anything else is a 404.
export const dynamicParams = false;

export function generateStaticParams() {
  return content.projects.map((p) => ({ id: p.id }));
}

export async function generateMetadata({ params }) {
  const { id } = await params;
  const p = getProject(id);
  if (!p) return {};
  const title = `${p.title} — ${content.identity.name}`;
  const path = `/projects/${p.id}/`;
  // openGraph here replaces the layout's block entirely, so the share image is repeated.
  return {
    title,
    description: p.short,
    alternates: { canonical: path },
    openGraph: { title, description: p.short, type: 'article', url: path, images: [OG_IMAGE] },
    twitter: { card: 'summary_large_image', title, description: p.short, images: [OG_IMAGE.url] },
  };
}

export default async function ProjectPage({ params }) {
  const { id } = await params;
  const project = getProject(id);
  if (!project) notFound();
  const index = content.projects.indexOf(project);
  return (
    <>
      <Chrome home={false} />
      <CaseStudy project={project} index={index} total={content.projects.length} {...neighbors(id)} />
    </>
  );
}
