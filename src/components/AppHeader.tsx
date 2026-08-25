"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const links = [
  {
    label: "Dashboard",
    href: "/",
  },
  {
    label: "Imports",
    href: "/imports",
  },
  {
    label: "Candidats",
    href: "/candidates",
  },
  {
    label: "Offres",
    href: "/jobs",
  },
];

function isActive(
  pathname: string,
  href: string
) {
  if (href === "/") {
    return pathname === "/";
  }

  return (
    pathname === href ||
    pathname.startsWith(`${href}/`)
  );
}

export default function AppHeader() {
  const pathname = usePathname();

  return (
    <header className="sticky top-0 z-30 border-b border-gray-200 bg-white/95 backdrop-blur lg:hidden">
      <div className="flex h-16 items-center justify-between px-4">
        <Link
          href="/"
          className="flex items-center gap-3"
        >
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gray-950 text-sm font-bold text-white">
            R
          </div>

          <div>
            <p className="text-sm font-semibold tracking-tight text-gray-950">
              Recruitment AI
            </p>

            <p className="text-[11px] text-gray-400">
              Recruitment Assistant
            </p>
          </div>
        </Link>
      </div>

      <nav className="overflow-x-auto border-t border-gray-100 px-3">
        <div className="flex min-w-max gap-1 py-2">
          {links.map((link) => {
            const active = isActive(
              pathname,
              link.href
            );

            return (
              <Link
                key={link.href}
                href={link.href}
                className={[
                  "rounded-lg px-3 py-2 text-sm font-medium transition",
                  active
                    ? "bg-gray-950 text-white"
                    : "text-gray-500 hover:bg-gray-100 hover:text-gray-950",
                ].join(" ")}
              >
                {link.label}
              </Link>
            );
          })}
        </div>
      </nav>
    </header>
  );
}