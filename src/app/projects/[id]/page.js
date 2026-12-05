import { notFound } from 'next/navigation';
import content from '@/content.js';
import { getProject, neighbors } from '@/lib/projects.js';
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
  return {
    title: `${p.title} — ${content.identity.name}`,
    description: p.short,
    openGraph: { title: `${p.title} — ${content.identity.name}`, description: p.short, type: 'article' },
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
