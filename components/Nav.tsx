"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const LINKS = [
  { href: "/", label: "Overview" },
  { href: "/families", label: "Families" },
  { href: "/stock", label: "Stock" },
  { href: "/distribute", label: "Distribute" },
  { href: "/report", label: "Report" },
];

export function Nav() {
  const pathname = usePathname();

  return (
    <header className="site-header">
      <Link href="/" className="site-brand">
        <span className="brand-mark" aria-hidden="true">
          RD
        </span>
        <span className="brand-text">
          <span className="brand-title">Ration Desk</span>
          <span className="brand-sub">Karachi Welfare</span>
        </span>
      </Link>
      <nav className="site-nav" aria-label="Primary">
        {LINKS.map((link) => {
          const active = pathname === link.href;
          return (
            <Link
              key={link.href}
              href={link.href}
              className={active ? "nav-link nav-link-active" : "nav-link"}
              aria-current={active ? "page" : undefined}
            >
              {link.label}
            </Link>
          );
        })}
      </nav>
    </header>
  );
}
