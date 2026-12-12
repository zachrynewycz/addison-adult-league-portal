import type { Metadata } from "next";
import { PageHeader, Card } from "@/components/shared/page-header";
import { ShareButton } from "./share-button";
import { parseDivision, PLAYOFF_SHEETS } from "@/lib/constants";

export const metadata: Metadata = { title: "Playoffs · Addison Adult League" };

export default async function PlayoffsPage({ searchParams }: PageProps<"/playoffs">) {
  const division = parseDivision((await searchParams).division);

  return (
    <>
      <PageHeader
        title="Playoff Bracket"
        path="/playoffs"
        division={division}
        meta="Bracket from the league’s Google Sheet"
        actions={<ShareButton />}
      />
      <Card>
        <iframe
          key={division}
          src={PLAYOFF_SHEETS[division]}
          title={`Division ${division} playoff bracket`}
          loading="lazy"
          sandbox="allow-scripts allow-same-origin allow-popups"
          className="block h-180 w-full"
        />
      </Card>
    </>
  );
}
