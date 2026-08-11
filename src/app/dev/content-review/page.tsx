import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { isContentReviewEnabled } from "./availability";
import { ContentReviewGallery } from "./content-review-gallery";
import "./content-review.css";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "ROAMTYPE Content Review · DEV ONLY",
  robots: { index: false, follow: false },
};

export default async function ContentReviewPage() {
  if (!isContentReviewEnabled()) notFound();

  const { buildContentReviewLibrary } = await import("./review-data");
  return <ContentReviewGallery personalities={buildContentReviewLibrary()} />;
}
