import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import ProjectArtwork from "@/components/portfolio/ProjectArtwork";
import styles from "@/components/portfolio/PortfolioHome.module.css";
import { personalProjects } from "@/lib/portfolio";

type Props = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return personalProjects.map(({ slug }) => ({ slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  return { title: personalProjects.find(project => project.slug === slug)?.name ?? "Project" };
}

export default async function ProjectDetailsPage({ params }: Props) {
  const { slug } = await params;
  const project = personalProjects.find(item => item.slug === slug);
  if (!project) notFound();

  return (
    <article className={styles.detailPage}>
      <Link className={styles.backLink} href="/projects">← Back to projects</Link>
      <div className={styles.detailHeading}>
        <p className={styles.eyebrow}>{project.category} · In development</p>
        <h1>{project.name}</h1>
        <p className={styles.intro}>{project.detail}</p>
      </div>
      <ProjectArtwork slug={project.slug} />
    </article>
  );
}
