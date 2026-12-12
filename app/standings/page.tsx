import type { Metadata } from "next";
import { PageHeader, Card } from "@/components/shared/page-header";
import { StandingsTable } from "@/components/standings/standings-table";
import { StandingsToolbar } from "@/components/standings/standings-toolbar";
import { ModalHost } from "@/components/shared/modal-host";
import { getSchedule, getStandings, recentForm } from "@/lib/data";
import { MAX_TEAMS_PER_DIVISION, parseDivision, PLAYOFF_SPOTS } from "@/lib/constants";

export const metadata: Metadata = { title: "Standings · Addison Adult League" };

export default async function StandingsPage({ searchParams }: PageProps<"/standings">) {
  const division = parseDivision((await searchParams).division);
  const [teams, games] = await Promise.all([getStandings(division), getSchedule(division)]);

  return (
    <>
      <PageHeader
        title="League Standings"
        path="/standings"
        division={division}
        meta={`Top ${PLAYOFF_SPOTS} qualify for playoffs · ${teams.length} of ${MAX_TEAMS_PER_DIVISION} demo teams`}
        actions={<StandingsToolbar division={division} teamCount={teams.length} />}
      />
      <Card>
        <StandingsTable teams={teams} form={recentForm(games)} />
      </Card>
      <ModalHost division={division} />
    </>
  );
}
