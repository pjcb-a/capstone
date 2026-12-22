export const profile = {
  name: "John Paul Jacob",
  github: "https://github.com/pjcb-a",
  linkedin: "https://www.linkedin.com/in/john-paul-jacob-12b064407/",
} as const;

export const personalProjects = [
  {
    slug: "kasundo",
    name: "Kasundo",
    description: "A personal debt tracker.",
    category: "Finance",
    detail: "Kasundo is a personal app for keeping track of debts.",
  },
  {
    slug: "streako",
    name: "Streako",
    description: "A discipline-focused Pomodoro timer.",
    category: "Focus",
    detail: "Streako is a Pomodoro timer built to support disciplined focus sessions.",
  },
  {
    slug: "gohan",
    name: "Gohan",
    description: "A simple personal cookbook.",
    category: "Cooking",
    detail: "Gohan is a simple personal cookbook for keeping recipes close at hand.",
  },
] as const;
