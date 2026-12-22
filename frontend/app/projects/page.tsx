import type { Metadata } from "next";
import ProjectCard from "@/components/portfolio/ProjectCard";
import { personalProjects } from "@/lib/portfolio";
import styles from "@/components/portfolio/PortfolioHome.module.css";

export const metadata: Metadata = { title: "Projects" };

export default function ProjectsPage() {
  return (
    <section className={styles.listPage} aria-labelledby="projects-title">
      <h1 id="projects-title">Personal projects</h1>
      <div className={styles.projectGrid}>
        {personalProjects.map(project => <ProjectCard key={project.slug} project={project} />)}
      </div>
    </section>
  );
}
