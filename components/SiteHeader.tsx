import Link from "next/link";
import { nav, site } from "@/lib/site";

export function SiteHeader() {
  return (
    <header className="border-b border-border">
      <div className="container-doc flex flex-wrap items-baseline justify-between gap-x-6 gap-y-2 py-5">
        <Link href="/" className="font-semibold tracking-tight hover:text-accent">
          {site.name}
        </Link>
        <nav aria-label="Main">
          {/* gap-x-3 below 640px keeps all five links on one line at 360px wide. */}
          <ul className="flex flex-wrap gap-x-3 gap-y-1 text-sm text-muted sm:gap-x-5">
            {nav.map((item) => (
              <li key={item.href}>
                <Link href={item.href} className="inline-flex min-h-6 items-center hover:text-foreground">
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </div>
    </header>
  );
}
