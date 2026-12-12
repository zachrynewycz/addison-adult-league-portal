"use client";

import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { useUiStore } from "@/lib/store";
import { CloseIcon, MenuIcon } from "@/components/shared/icons";

const LINKS = [
  { href: "/schedule", label: "Schedule" },
  { href: "/standings", label: "Standings" },
  { href: "/playoffs", label: "Playoffs" },
];

export function TopNav() {
  const pathname = usePathname();
  const division = useSearchParams().get("division");
  const { menuOpen, setMenuOpen } = useUiStore();

  const links = LINKS.map(({ href, label }) => {
    const active = pathname.startsWith(href);
    return (
      <Link
        key={href}
        href={division ? `${href}?division=${division}` : href}
        aria-current={active ? "page" : undefined}
        onClick={() => setMenuOpen(false)}
        className={`flex h-11 items-center rounded-lg px-4 text-[15px] transition-colors duration-150 md:h-9 ${
          active ? "bg-white/10 font-semibold text-white" : "text-neutral-400 hover:text-white"
        }`}
      >
        {label}
      </Link>
    );
  });

  return (
    <header className="bg-neutral-900">
      <div className="mx-auto flex h-16 max-w-[100rem] items-center justify-between px-4 sm:px-10">
        <Link href="/schedule" className="flex items-center gap-3 rounded-lg">
          <span aria-hidden="true" className="flex size-9 items-center justify-center rounded-lg bg-white text-neutral-900">
            {/* Crossed sticks over a puck, on center ice */}
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.25} strokeLinecap="round" strokeLinejoin="round" className="size-7">
              <path d="M0 12h24" className="stroke-red-500" strokeWidth={1.5} strokeLinecap="butt" />
              <path d="M6 3l8.5 13.5h4" />
              <path d="M18 3L9.5 16.5h-4" />
              <ellipse cx="12" cy="20" rx="3" ry="1.25" fill="currentColor" stroke="none" />
            </svg>
          </span>
          <span className="text-[15px] font-bold tracking-tight text-white">Addison Adult League</span>
        </Link>

        <nav aria-label="Main" className="hidden items-center gap-1 md:flex">
          {links}
        </nav>
        <div className="hidden md:block">
          <DemoBadge />
        </div>

        <button
          type="button"
          className="-mr-2 flex size-11 items-center justify-center rounded-lg text-neutral-300 md:hidden"
          aria-label={menuOpen ? "Close menu" : "Open menu"}
          aria-expanded={menuOpen}
          aria-controls="mobile-menu"
          onClick={() => setMenuOpen(!menuOpen)}
        >
          {menuOpen ? <CloseIcon className="size-5" /> : <MenuIcon className="size-5" />}
        </button>
      </div>

      {menuOpen && (
        <div id="mobile-menu" className="border-t border-white/10 px-4 pt-2 pb-4 md:hidden">
          <nav aria-label="Main" className="flex flex-col gap-1">
            {links}
          </nav>
          <div className="mt-3 border-t border-white/10 pt-3">
            <DemoBadge />
          </div>
        </div>
      )}
    </header>
  );
}

function DemoBadge() {
  return (
    <span className="inline-flex items-center rounded-full bg-white/10 px-3 py-1.5 text-xs font-semibold text-neutral-200">
      Demo · anyone can edit
    </span>
  );
}
