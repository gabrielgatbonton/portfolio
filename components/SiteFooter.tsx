import Link from "next/link";
import { site } from "@/lib/site";

export function SiteFooter() {
  const external = [
    { href: site.links.linkedin, label: "LinkedIn" },
    { href: site.links.github, label: "GitHub" },
    { href: `mailto:${site.links.email}`, label: "Email" },
  ];

  return (
    <footer className="mt-24 border-t border-border">
      {/* text-sm goes inside the container: on it, 70ch would be narrower than the header and main. */}
      <div className="container-doc py-8">
        <div className="flex flex-wrap justify-between gap-4 text-sm text-muted">
          <p>© {new Date().getFullYear()} {site.name}</p>
          <ul className="flex flex-wrap gap-x-5 gap-y-1">
            <li>
              <Link href="/how-this-site-is-built/" className="hover:text-foreground">
                How this site is built
              </Link>
            </li>
            {external.map((l) => (
              <li key={l.label}>
                <a href={l.href} className="hover:text-foreground">
                  {l.label}
                </a>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </footer>
  );
}
