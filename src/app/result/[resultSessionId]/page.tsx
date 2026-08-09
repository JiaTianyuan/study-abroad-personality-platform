import type { Metadata } from "next";
import { cookies } from "next/headers";
import { notFound } from "next/navigation";

import { localeFromParam } from "../../../features/assessment/flow";
import { isDevResultPreviewEnabled } from "../../../server/dev-result-preview";
import { postgresResultSessionRepository } from "../../../server/result-sessions/postgres-repository";
import { findOwnedResultSession, publicResultFor } from "../../../server/result-sessions/service";
import { hashVisitorToken, visitorBindingSecret, VISITOR_COOKIE_NAME } from "../../../server/result-sessions/visitor-binding";
import { PersistentResultExperience } from "./persistent-result-experience";
import type { StoredResultSession } from "../../../server/result-sessions/model";
import "../../assessment/assessment.css";

export const metadata: Metadata = { title: "Result — ROAMTYPE" };
export const dynamic = "force-dynamic";

type Props = Readonly<{
  params: Promise<{ resultSessionId: string }>;
  searchParams: Promise<{ lang?: string }>;
}>;

export default async function ResultPage({ params, searchParams }: Props) {
  const [{ resultSessionId }, { lang }, cookieStore] = await Promise.all([params, searchParams, cookies()]);
  const token = cookieStore.get(VISITOR_COOKIE_NAME)?.value;
  if (!token) notFound();
  let session: StoredResultSession | null;
  try {
    session = await findOwnedResultSession(
      resultSessionId, hashVisitorToken(token, visitorBindingSecret()), postgresResultSessionRepository,
    );
  } catch {
    notFound();
  }
  if (!session) notFound();
  return <PersistentResultExperience
    initialLocale={localeFromParam(lang)}
    publicResult={publicResultFor(session)}
    devResultPreviewEnabled={isDevResultPreviewEnabled()}
  />;
}
