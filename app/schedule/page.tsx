import type { Metadata } from "next";
import { PageHeader, Card } from "@/components/shared/page-header";
import { ScheduleTable } from "@/components/schedule/schedule-table";
import { ScheduleToolbar } from "@/components/schedule/schedule-toolbar";
import { ModalHost } from "@/components/shared/modal-host";
import { getSchedule, getStandings } from "@/lib/data";
import { MAX_GAMES_PER_DIVISION, parseDivision } from "@/lib/constants";

export const metadata: Metadata = { title: "Schedule · Addison Adult League" };

export default async function SchedulePage({ searchParams }: PageProps<"/schedule">) {
  const division = parseDivision((await searchParams).division);
  const [games, teams] = await Promise.all([getSchedule(division), getStandings(division)]);
  const played = games.filter((g) => g.status === "final").length;

  return (
    <>
      <PageHeader
        title="Season Schedule"
        path="/schedule"
        division={division}
        meta={`${games.length} of ${MAX_GAMES_PER_DIVISION} demo games · ${played} played · All times Central`}
        actions={<ScheduleToolbar division={division} gameCount={games.length} />}
      />
      <Card>
        <ScheduleTable games={games} />
      </Card>
      <ModalHost division={division} teams={teams.toSorted((a, b) => a.name.localeCompare(b.name))} />
    </>
  );
}
