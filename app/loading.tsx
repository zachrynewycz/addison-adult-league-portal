export default function Loading() {
  return (
    <div aria-busy="true" aria-label="Loading" className="animate-pulse motion-reduce:animate-none">{/* unslop-anything-ignore decorative-pulse */}
      <div className="h-3 w-32 rounded bg-neutral-200" />
      <div className="mt-3 h-8 w-64 rounded bg-neutral-200" />
      <div className="mt-10 h-11 w-80 max-w-full rounded-xl bg-neutral-200" />
      <div className="mt-4 h-96 rounded-2xl border border-neutral-200 bg-white" />
    </div>
  );
}
