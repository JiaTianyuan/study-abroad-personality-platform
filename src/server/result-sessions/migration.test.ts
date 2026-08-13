import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

describe("result session migration", () => {
  const sql = readFileSync(join(process.cwd(), "supabase/migrations/20260809000000_create_result_sessions.sql"), "utf8");
  it("uses a private, RLS-enabled table with ownership and expiry indexes", () => {
    expect(sql).toContain("roamtype_private.result_sessions");
    expect(sql).toContain("enable row level security");
    expect(sql).toContain("owner_binding_hash");
    expect(sql).toContain("expires_at_idx");
  });
  it("does not create payment, entitlement, or raw-answer columns", () => {
    expect(sql).not.toMatch(/raw_answers|payment_status|order_id|entitlement_id/);
  });

  it("adds only a derived Favorite Eight JSONB profile without changing grants", () => {
    const sql = readFileSync(
      join(process.cwd(), "supabase/migrations/20260811000000_add_favorite_eight_profile.sql"),
      "utf8",
    );
    expect(sql).toContain("add column favorite_eight_profile jsonb");
    expect(sql).toContain("jsonb_typeof(favorite_eight_profile) = 'object'");
    expect(sql).toContain("Never raw question answers");
    expect(sql).not.toMatch(/grant\s/i);
    expect(sql).not.toMatch(/raw_answers|answers_json|personality_answers/i);
  });
});
