import Link from "next/link";
import { personalProjects } from "@/lib/portfolio";
import ProjectArtwork from "./ProjectArtwork";
import styles from "./PortfolioHome.module.css";

export default function ProjectCard({ project }: { project: (typeof personalProjects)[number] }) {
  return (
    <Link className={styles.projectCard} href={`/projects/${project.slug}`}>
      <ProjectArtwork slug={project.slug} />
      <div className={styles.cardContent}>
        <div className={styles.cardTitle}>
          <h3>{project.name}</h3>
          <span className={styles.cardArrow} aria-hidden="true">↗</span>
        </div>
        <p>{project.description}</p>
      </div>
    </Link>
  );
}
