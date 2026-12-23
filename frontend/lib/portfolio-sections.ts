import { personalProjects } from "./portfolio";

export const portfolioSections = [
  { section: "home", title: "Home", href: "/", summary: "John Paul Jacob's portfolio and personal projects.", status: "Published" },
  { section: "projects", title: "Projects", href: "/projects", summary: "Personal projects in development, including Kasundo, Streako, and Gohan.", status: "Published" },
  ...personalProjects.map(project => ({ section: project.slug, title: project.name, href: `/projects/${project.slug}`, summary: project.description, status: "In progress" as const })),
  { section: "experience", title: "Experience", href: "/experience", summary: "A placeholder for roles, skills, and a future timeline.", status: "In progress" },
  { section: "about", title: "About", href: "/about", summary: "An introduction to John Paul Jacob and his personal projects.", status: "Published" },
  { section: "contact", title: "Contact", href: "/contact", summary: "Send John Paul Jacob a message or connect on LinkedIn or GitHub.", status: "Published" },
  { section: "ai guide", title: "AI Guide", href: "/chat", summary: "Ask questions about the published portfolio in a live chat.", status: "Published" },
] as const;

export const SECTION_NOT_FOUND_MESSAGE = "That section is not published on this portfolio yet.";

export function lookupPortfolioSection(section: string) {
  const key = section.toLowerCase().replace(/^the\s+/, "").replace(/\s+page$/, "").trim();
  const aliases: Record<string, string> = { work: "projects", project: "projects", skills: "experience", bio: "about", me: "about", reach: "contact", chat: "ai guide", guide: "ai guide" };
  const lookup = aliases[key] ?? key;
  const match = portfolioSections.find((item) => item.section === lookup);

  if (!match) {
    throw new Error(SECTION_NOT_FOUND_MESSAGE);
  }

  return { title: match.title, href: match.href, summary: match.summary, status: match.status };
}
