import { LEAGUE_TIME_ZONE } from "./constants";

const partsFormatter = new Intl.DateTimeFormat("en-US", {
  timeZone: LEAGUE_TIME_ZONE,
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
  hour: "2-digit",
  minute: "2-digit",
  hourCycle: "h23",
});

function zonedParts(date: Date) {
  const p = Object.fromEntries(partsFormatter.formatToParts(date).map(({ type, value }) => [type, Number(value)]));
  return { year: p.year, month: p.month, day: p.day, hour: p.hour, minute: p.minute };
}

const pad = (n: number) => String(n).padStart(2, "0");

/** "yyyy-MM-dd" and "HH:mm" in league time, for form inputs. */
export function toLeagueInputs(iso: string) {
  const p = zonedParts(new Date(iso));
  return { date: `${p.year}-${pad(p.month)}-${pad(p.day)}`, time: `${pad(p.hour)}:${pad(p.minute)}` };
}

/** League-local date + time inputs → UTC Date. */
// ponytail: one-pass offset lookup, can be off by an hour for times inside the 1am DST switch; no games are scheduled then.
export function fromLeagueInputs(date: string, time: string): Date {
  const [y, m, d] = date.split("-").map(Number);
  const [hh, mm] = time.split(":").map(Number);
  const guess = Date.UTC(y, m - 1, d, hh, mm);
  const p = zonedParts(new Date(guess));
  const offset = Date.UTC(p.year, p.month - 1, p.day, p.hour, p.minute) - guess;
  return new Date(guess - offset);
}

const dayFormatter = new Intl.DateTimeFormat("en-US", { timeZone: LEAGUE_TIME_ZONE, weekday: "short", month: "short", day: "numeric" });
const shortFormatter = new Intl.DateTimeFormat("en-US", { timeZone: LEAGUE_TIME_ZONE, month: "short", day: "numeric" });
const timeFormatter = new Intl.DateTimeFormat("en-US", { timeZone: LEAGUE_TIME_ZONE, hour: "numeric", minute: "2-digit" });

export const formatDay = (iso: string) => dayFormatter.format(new Date(iso)); // Mon, Sep 11
export const formatShortDate = (iso: string) => shortFormatter.format(new Date(iso)); // Sep 11
export const formatTime = (iso: string) => timeFormatter.format(new Date(iso)); // 10:40 PM

/** Monday-start week id (days since epoch of that Monday), in league time. */
export function weekId(iso: string): number {
  const p = zonedParts(new Date(iso));
  const dayNumber = Date.UTC(p.year, p.month - 1, p.day) / 86_400_000;
  const mondayOffset = (new Date(Date.UTC(p.year, p.month - 1, p.day)).getUTCDay() + 6) % 7;
  return dayNumber - mondayOffset;
}

export function currentSeasonLabel(now = new Date()): string {
  const { year, month } = zonedParts(now);
  const season = month >= 3 && month <= 5 ? "Spring" : month >= 6 && month <= 8 ? "Summer" : month >= 9 && month <= 11 ? "Fall" : "Winter";
  return `${season} ${year}`;
}
