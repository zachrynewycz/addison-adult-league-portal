export const DIVISIONS = [1, 2, 3] as const;
export type Division = (typeof DIVISIONS)[number];

export const RINKS = ["OLY", "NHL"] as const;
export type Rink = (typeof RINKS)[number];

export const GAME_STATUSES = ["scheduled", "in_progress", "final", "postponed"] as const;
export type GameStatus = (typeof GAME_STATUSES)[number];

export const GAME_STATUS_LABELS: Record<GameStatus, string> = {
  scheduled: "Scheduled",
  in_progress: "In progress",
  final: "Final",
  postponed: "Postponed",
};

/** Stored in the legacy `status` field: how a final game was decided. */
export const OVERTIME_TYPES = ["", "OT", "SO"] as const;
export type OvertimeType = (typeof OVERTIME_TYPES)[number];

export const PLAYOFF_SPOTS = 4;
export const POINTS_PER_WIN = 2;
export const POINTS_PER_OT_LOSS = 1;
export const RECENT_FORM_GAMES = 5;

/** All game times are entered and displayed in the arena's local time. */
export const LEAGUE_TIME_ZONE = "America/Chicago";

export const COLLECTIONS = { schedule: "schedule", standings: "standings" } as const;

/** Public demo: anyone can edit, so each division is capped. Enforced server-side. */
export const MAX_GAMES_PER_DIVISION = 25;
export const MAX_TEAMS_PER_DIVISION = 12;

export const PLAYOFF_SHEETS: Record<Division, string> = {
  1: "https://docs.google.com/spreadsheets/d/e/2PACX-1vT-RU9Wm6NmSRHt51S-iV-9I8RhAGSGZxJAftvrzq9rf6ti1bEhMHi4mIWvf6UCxulnBxSryqGGlUJq/pubhtml",
  2: "https://docs.google.com/spreadsheets/d/e/2PACX-1vTzpvxv1SJoWYBFY-D3KiJ_KmO47DjWxHD-_3k0okJY3_Vld8XXwHZh_aYdXNTNJRG6PqfrjGxMIhlG/pubhtml",
  3: "https://docs.google.com/spreadsheets/d/e/2PACX-1vQEgnARwIGPlx-PW3NMgi5s-DQbbXrLk7jFN6fnwlUsqJRwsYNpUd7--qO646JGSgpFe2wMTMJQ0YJd/pubhtml",
};

export function parseDivision(value: string | string[] | undefined): Division {
  const n = Number(Array.isArray(value) ? value[0] : value);
  return (DIVISIONS as readonly number[]).includes(n) ? (n as Division) : 1;
}
