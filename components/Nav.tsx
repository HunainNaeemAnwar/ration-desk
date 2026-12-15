"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const LINKS = [
  { href: "/", label: "Home" },
  { href: "/families", label: "Families" },
  { href: "/stock", label: "Stock" },
  { href: "/distribute", label: "Distribute" },
  { href: "/report", label: "Report" },
];

export function Nav() {
  const pathname = usePathname();

  return (
    <header className="site-header">
      <div className="site-brand">Ration Desk</div>
      <nav className="site-nav" aria-label="Primary">
        {LINKS.map((link) => {
          const active = pathname === link.href;
          return (
            <Link
              key={link.href}
              href={link.href}
              className={active ? "nav-link nav-link-active" : "nav-link"}
            >
              {link.label}
            </Link>
          );
        })}
      </nav>
    </header>
  );
}
