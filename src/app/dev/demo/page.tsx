import Link from "next/link";
import { notFound } from "next/navigation";

import { isDevResultPreviewEnabled } from "../../../server/dev-result-preview";
import "../../site-mode/site-mode.css";

export const dynamic = "force-dynamic";

export default function ReviewerDemoPage() {
  if (!isDevResultPreviewEnabled()) notFound();
  return (
    <main className="site-mode-shell">
      <section className="site-mode-card">
        <h1>ROAMTYPE Reviewer Demo</h1>
        <p>Development-only shortcuts for reviewing the project locally.</p>
        <nav className="site-mode-legal" aria-label="Reviewer demo links">
          <Link href="/recruiter">Recruiter engineering tour</Link>
          <Link href="/recruiter/sample-result">Sample result</Link>
          <Link href="/assessment?lang=zh-CN">Start assessment</Link>
          <Link href="/dev/content-review">81-type content review</Link>
          <Link href="/dev/favorite-eight-assets">Favorite Eight assets</Link>
          <Link href="/dev/scoring-simulator">Scoring simulator</Link>
          <Link href="/legal/terms">Legal docs</Link>
        </nav>
      </section>
    </main>
  );
}
