"use client";

import { useEffect } from "react";

export default function ErrorPage({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => console.error(error), [error]);

  return (
    <div className="rounded-2xl border border-neutral-200 bg-white px-6 py-16 text-center shadow-sm">
      <h1 className="text-lg font-semibold text-neutral-900">We couldn&apos;t load league data</h1>
      <p className="mt-1 text-sm text-neutral-500">Check your connection and try again. If it keeps happening, contact the league office.</p>
      <button type="button" onClick={reset} className="btn-primary mt-6">
        Try again
      </button>
    </div>
  );
}
