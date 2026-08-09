import type { Metadata } from "next";

import { localeFromParam, modeFromParam } from "../../features/assessment/flow";
import { isDevResultPreviewEnabled } from "../../server/dev-result-preview";
import { AssessmentExperience } from "./assessment-experience";
import "./assessment.css";

export const metadata: Metadata = {
  title: "Assessment — ROAMTYPE",
  description: "The ROAMTYPE study-abroad personality assessment.",
};

type AssessmentPageProps = Readonly<{
  searchParams: Promise<{ lang?: string; mode?: string }>;
}>;

export default async function AssessmentPage({ searchParams }: AssessmentPageProps) {
  const { lang, mode } = await searchParams;
  return (
    <AssessmentExperience
      initialLocale={localeFromParam(lang)}
      initialMode={modeFromParam(mode)}
      devResultPreviewEnabled={isDevResultPreviewEnabled()}
    />
  );
}
