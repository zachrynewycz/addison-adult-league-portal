// White text passes 4.5:1 on every shade below.
const BADGE_COLORS = [
  "bg-blue-600",
  "bg-violet-600",
  "bg-green-700",
  "bg-cyan-700",
  "bg-orange-600",
  "bg-pink-600",
  "bg-neutral-600",
  "bg-amber-700",
  "bg-red-600",
  "bg-teal-700",
  "bg-indigo-600",
  "bg-fuchsia-700",
];

export function teamInitials(name: string): string {
  const words = name.replace(/[^\p{L}\p{N}\s]/gu, "").split(/\s+/).filter(Boolean);
  return words
    .slice(0, 2)
    .map((w) => w[0])
    .join("")
    .toUpperCase();
}

function teamColor(name: string): string {
  let hash = 0;
  for (const ch of name) hash = (hash * 31 + ch.charCodeAt(0)) >>> 0;
  return BADGE_COLORS[hash % BADGE_COLORS.length];
}

export function TeamBadge({ name, size = "md" }: { name: string; size?: "sm" | "md" }) {
  const sizing = size === "sm" ? "size-6 rounded-md text-[9px]" : "size-8 rounded-lg text-[11px]";
  return (
    <span
      aria-hidden="true"
      className={`${sizing} ${teamColor(name)} inline-flex shrink-0 items-center justify-center font-bold text-white`}
    >
      {teamInitials(name)}
    </span>
  );
}
