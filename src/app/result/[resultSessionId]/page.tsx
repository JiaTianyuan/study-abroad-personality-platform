import type { Metadata } from "next";
import { cookies } from "next/headers";
import { notFound } from "next/navigation";

import { localeFromParam } from "../../../features/assessment/flow";
import { isDevResultPreviewEnabled } from "../../../server/dev-result-preview";
import { developmentPreviewPayloadForSession, portfolioFullResultPayloadForSession } from "../../../server/dev-result-preview-payload";
import { portfolioResultEntitlementRepository } from "../../../server/result-assets/entitlement-repository";
import { postgresResultSessionRepository } from "../../../server/result-sessions/postgres-repository";
import { findOwnedResultSession, publicResultFor } from "../../../server/result-sessions/service";
import { resolveResultEntitlementPreview } from "../../../server/result-entitlement-preview";
import { hashVisitorToken, visitorBindingSecret, VISITOR_COOKIE_NAME } from "../../../server/result-sessions/visitor-binding";
import { PersistentResultExperience } from "./persistent-result-experience";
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
  const devPreviewEnabled = isDevResultPreviewEnabled();
  const activeOfferIds = await portfolioResultEntitlementRepository.findActiveOfferIds(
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
  const fullResult =
    fullDevResult && previewState !== "free"
      ? fullDevResult
      : previewState === "full"
        ? await portfolioFullResultPayloadForSession(session)
        : null;
  return <PersistentResultExperience
    initialLocale={localeFromParam(lang)}
    publicResult={publicResultFor(session)}
    fullResult={fullResult}
  />;
}
