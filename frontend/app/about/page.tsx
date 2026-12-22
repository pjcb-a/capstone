import type { Metadata } from "next";
import { profile } from "@/lib/portfolio";
import styles from "@/components/portfolio/PortfolioHome.module.css";

export const metadata: Metadata = { title: "About" };

export default function AboutPage() {
  return (
    <section className={styles.simplePage}>
      <p className={styles.eyebrow}>About</p>
      <h1>{profile.name}</h1>
      <p className={styles.intro}>I build practical personal apps for everyday life. My current projects cover debt tracking, focused work sessions, and keeping recipes.</p>
      <div className={styles.heroActions}>
        <a className={styles.textAction} href={profile.github} target="_blank" rel="noreferrer">GitHub ↗</a>
        <a className={styles.textAction} href={profile.linkedin} target="_blank" rel="noreferrer">LinkedIn ↗</a>
      </div>
    </section>
  );
}
