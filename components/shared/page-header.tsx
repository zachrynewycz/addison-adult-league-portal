import Link from "next/link";
import type { ReactNode } from "react";
import { DIVISIONS, type Division } from "@/lib/constants";
import { currentSeasonLabel } from "@/lib/dates";

interface Props {
  title: string;
  path: string;
  division: Division;
  meta: ReactNode;
  actions?: ReactNode;
}

export function PageHeader({ title, path, division, meta, actions }: Props) {
  return (
    <>
      <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-semibold tracking-[0.15em] text-blue-800 uppercase">{currentSeasonLabel()} Season</p>
          <h1 className="mt-2 text-3xl font-bold tracking-tight text-neutral-900">{title}</h1>
        </div>
        {actions && <div className="flex flex-wrap gap-2.5">{actions}</div>}
      </div>

      <div className="mt-8 mb-4 flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <nav aria-label="Division" className="inline-flex w-full rounded-xl bg-neutral-200/70 p-1 sm:w-auto">
          {DIVISIONS.map((d) => (
            <Link
              key={d}
              href={`${path}?division=${d}`}
              scroll={false}
              aria-current={d === division ? "page" : undefined}
              className={`flex h-10 flex-1 items-center justify-center rounded-lg px-4 text-sm whitespace-nowrap transition-colors duration-150 sm:h-9 sm:flex-none ${
                d === division ? "bg-white font-semibold text-neutral-900 shadow-sm" : "text-neutral-600 hover:text-neutral-900"
              }`}
            >
              Division {d}
            </Link>
          ))}
        </nav>
        <p className="text-sm text-neutral-500">{meta}</p>
      </div>
    </>
  );
}

export function Card({ children }: { children: ReactNode }) {
  return <div className="overflow-hidden rounded-2xl border border-neutral-200 bg-white shadow-sm">{children}</div>;
}

export function EmptyState({ title, hint }: { title: string; hint?: string }) {
  return (
    <div className="px-6 py-16 text-center">
      <p className="font-semibold text-neutral-900">{title}</p>
      {hint && <p className="mt-1 text-sm text-neutral-500">{hint}</p>}
    </div>
  );
}
