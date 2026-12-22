import Link from "next/link";
import { profile } from "@/lib/portfolio";

export default function Navigation() {
  return (
    <nav className="site-nav" aria-label="Main navigation">
      <ul>
        <li><Link href="/#work">Work</Link></li>
        <li><Link href="/about">About</Link></li>
        <li><Link href="/chat">AI Guide</Link></li>
        <li><a className="nav-connect" href={profile.linkedin} target="_blank" rel="noreferrer">LinkedIn <span aria-hidden="true">↗</span></a></li>
      </ul>
    </nav>
  );
}
