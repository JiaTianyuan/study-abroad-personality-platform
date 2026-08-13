import type { Metadata } from "next";
import { cookies } from "next/headers";
import { notFound } from "next/navigation";

import { localeFromParam } from "../../../features/assessment/flow";
import { isDevResultPreviewEnabled } from "../../../server/dev-result-preview";
import { developmentPreviewPayloadForSession } from "../../../server/dev-result-preview-payload";
import { failClosedResultEntitlementRepository } from "../../../server/result-assets/entitlement-repository";
import { postgresResultSessionRepository } from "../../../server/result-sessions/postgres-repository";
import { findOwnedResultSession, publicResultFor } from "../../../server/result-sessions/service";
import { resolveResultEntitlementPreview } from "../../../server/result-entitlement-preview";
import { hashVisitorToken, visitorBindingSecret, VISITOR_COOKIE_NAME } from "../../../server/result-sessions/visitor-binding";
import { PersistentResultExperience } from "./persistent-result-experience";
import { personalityRevealPayloadFor } from "../../assessment/personality-reveal-payload";
import type { StoredResultSession } from "../../../server/result-sessions/model";
import "../../assessment/assessment.css";

export const metadata: Metadata = { title: "Result — ROAMTYPE" };
export const dynamic = "force-dynamic";

type Props = Readonly<{
  params: Promise<{ resultSessionId: string }>;
  searchParams: Promise<{ lang?: string; devEntitlement?: string }>;
}>;

export default async function ResultPage({ params, searchParams }: Props) {
  const [{ resultSessionId }, { lang, devEntitlement }, cookieStore] = await Promise.all([params, searchParams, cookies()]);
  const token = cookieStore.get(VISITOR_COOKIE_NAME)?.value;
  if (!token) {
    console.warn("ROAMTYPE_RESULT_SESSION_DIAGNOSTIC", JSON.stringify({ missingCookie: true }));
    notFound();
  }
  let session: StoredResultSession | null;
  try {
    session = await findOwnedResultSession(
      resultSessionId, hashVisitorToken(token, visitorBindingSecret()), postgresResultSessionRepository,
    );
  } catch (error) {
    const safeMessage = String(error instanceof Error ? error.message : error)
      .split(process.env.DATABASE_URL ?? "\u0000ROAMTYPE_NO_DB\u0000")
      .join("<redacted>")
      .split(process.env.ROAMTYPE_VISITOR_BINDING_SECRET ?? "\u0000ROAMTYPE_NO_SECRET\u0000")
      .join("<redacted>");
    console.error(
      "ROAMTYPE_RESULT_SESSION_DIAGNOSTIC",
      JSON.stringify({
        lookupFailed: true,
        databaseUrlPresent: process.env.DATABASE_URL !== undefined,
        visitorBindingSecretPresent:
          process.env.ROAMTYPE_VISITOR_BINDING_SECRET !== undefined,
        errorName: error instanceof Error ? error.constructor.name : typeof error,
        errorMessage: safeMessage.slice(0, 300),
      }),
    );
    notFound();
  }
  if (!session) {
    console.warn("ROAMTYPE_RESULT_SESSION_DIAGNOSTIC", JSON.stringify({ missingSession: true }));
    notFound();
  }
  const devPreviewEnabled = isDevResultPreviewEnabled();
  const activeOfferIds = await failClosedResultEntitlementRepository.findActiveOfferIds(
    session.id,
  );
  const previewState = resolveResultEntitlementPreview(
    devEntitlement,
    devPreviewEnabled,
    activeOfferIds,
  );
  const fullDevResult = devPreviewEnabled
    ? await developmentPreviewPayloadForSession(session)
    : null;
  const devResult = fullDevResult && previewState === "reveal"
    ? personalityRevealPayloadFor(fullDevResult)
    : previewState === "full" ? fullDevResult : null;
  return <PersistentResultExperience
    initialLocale={localeFromParam(lang)}
    publicResult={publicResultFor(session)}
    devResult={devResult}
    devEntitlement={previewState}
  />;
}
