import type { Metadata } from "next";

import { localeFromParam } from "../../features/assessment/flow";
import { AssessmentExperience } from "./assessment-experience";
import "./assessment.css";

export const metadata: Metadata = {
  title: "Assessment — ROAMTYPE",
  description: "The 28-question ROAMTYPE study-abroad personality assessment.",
};

type AssessmentPageProps = Readonly<{
  searchParams: Promise<{ lang?: string }>;
}>;

export default async function AssessmentPage({ searchParams }: AssessmentPageProps) {
  const { lang } = await searchParams;
  return <AssessmentExperience initialLocale={localeFromParam(lang)} />;
}
