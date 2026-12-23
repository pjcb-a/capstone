import type { Metadata } from "next";
import ContactForm from "@/components/contact/ContactForm";
import { profile } from "@/lib/portfolio";
import styles from "@/components/portfolio/PortfolioHome.module.css";

export const metadata: Metadata = { title: "Contact" };

export default function ContactPage() {
  return (
    <section className={styles.simplePage}>
      <p className={styles.eyebrow}>Contact</p>
      <h1>Connect with me</h1>
      <p className={styles.intro}>Have a project or question? Send me a message.</p>
      <ContactForm />
      <div className={styles.heroActions}>
        <a className={styles.primaryAction} href={profile.linkedin} target="_blank" rel="noreferrer">LinkedIn <span aria-hidden="true">↗</span></a>
        <a className={styles.textAction} href={profile.github} target="_blank" rel="noreferrer">GitHub ↗</a>
      </div>
    </section>
  );
}
