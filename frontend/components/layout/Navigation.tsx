import Link from "next/link";
import { profile } from "@/lib/portfolio";

export default function Navigation() {
  return (
    <nav className="site-nav" aria-label="Main navigation">
      <ul>
        <li><Link href="/#work">Work</Link></li>
        <li><Link href="/about">About</Link></li>
        <li><Link href="/contact">Contact</Link></li>
        <li><Link href="/chat">AI Guide</Link></li>
        {/* The lab serves a standalone HTML document. */}
        {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
        <li><a href="/motion-lab">Motion Lab</a></li>
        <li><a className="nav-connect" href={profile.linkedin} target="_blank" rel="noreferrer">LinkedIn <span aria-hidden="true">↗</span></a></li>
      </ul>
    </nav>
  );
}
