import type { Metadata } from "next";
import "./globals.css";
import Header from "@/components/layout/Header";
import { profile } from "@/lib/portfolio";

export const metadata: Metadata = {
  title: { default: "John Paul Jacob — Portfolio", template: "%s | John Paul Jacob" },
  description: "John Paul Jacob's portfolio of practical personal apps.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>
        <Header />
        <main>{children}</main>
        <footer className="site-footer">
          <div className="site-footer-inner">
            <p>{profile.name}</p>
            <div className="footer-links">
              <a href={profile.github} target="_blank" rel="noreferrer">GitHub ↗</a>
              <a href={profile.linkedin} target="_blank" rel="noreferrer">LinkedIn ↗</a>
            </div>
          </div>
        </footer>
      </body>
    </html>
  );
}
