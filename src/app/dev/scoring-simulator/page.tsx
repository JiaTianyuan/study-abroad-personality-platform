import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { isScoringSimulatorEnabled } from "./availability";
import { ScoringSimulator } from "./scoring-simulator";
import "./scoring-simulator.css";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "ROAMTYPE Scoring Simulator · DEV ONLY",
  robots: { index: false, follow: false },
};

export default async function ScoringSimulatorPage() {
  if (!isScoringSimulatorEnabled()) notFound();

  const { buildScoringSimulatorData } = await import("./simulator-data");
  return <ScoringSimulator {...buildScoringSimulatorData()} />;
}
