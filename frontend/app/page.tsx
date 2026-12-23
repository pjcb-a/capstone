import OrbitArtwork from "@/components/portfolio/OrbitArtwork";
import Link from "next/link";
import ProjectCard from "@/components/portfolio/ProjectCard";
import { personalProjects, profile } from "@/lib/portfolio";
import styles from "@/components/portfolio/PortfolioHome.module.css";

export default function HomePage() {
  return (
    <div className={styles.home}>
      <section className={styles.hero} aria-labelledby="home-title">
        <div className={styles.heroCopy}>
          <p className={styles.eyebrow}><span className={styles.statusDot} /> Personal portfolio</p>
          <h1 id="home-title">John Paul<br />Jacob<span className={styles.period}>.</span></h1>
          <p className={styles.intro}>I build practical apps for everyday life.</p>
          <div className={styles.heroActions}>
            <a className={styles.primaryAction} href="#work">Explore projects <span aria-hidden="true">↓</span></a>
            <a className={styles.textAction} href={profile.github} target="_blank" rel="noreferrer">GitHub <span aria-hidden="true">↗</span></a>
          </div>
        </div>
        <OrbitArtwork />
      </section>
      <section id="work" className={styles.work} aria-labelledby="work-title">
        <div className={styles.workHeading}>
          <h2 id="work-title">Personal projects</h2>
          <Link className={styles.allProjects} href="/projects">View all projects <span aria-hidden="true">→</span></Link>
        </div>
        <div className={styles.projectGrid}>
          {personalProjects.map(project => <ProjectCard key={project.slug} project={project} />)}
        </div>
      </section>
    </div>
  );
}
