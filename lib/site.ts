/** Site-wide settings. Only values Gabriel has confirmed; gaps are TODOs. */
export const site = {
  name: "Gabriel Gatbonton",
  role: "Cloud Platform and Management Software Engineer",
  description:
    "Gabriel Gatbonton, Cloud Platform and Management Software Engineer. Architecture case studies with diagrams and trade-offs.",
  url: "https://gabrielgatbonton.com",
  links: {
    linkedin: "https://www.linkedin.com/in/gabrielgatbonton",
    github: "https://github.com/gabrielgatbonton",
    email: "ggatbonton.cs@gmail.com",
  },
} as const;

export const nav = [
  { href: "/case-studies/", label: "Case studies" },
  { href: "/work/", label: "Work" },
  { href: "/about/", label: "About" },
  { href: "/resume/", label: "Resume" },
  { href: "/contact/", label: "Contact" },
] as const;
