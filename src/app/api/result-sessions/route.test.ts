import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { QUICK_V2_ASSESSMENT } from "../../../content/assessment";
import { createStudyAbroadStateSnapshot } from "../../../domain/study-abroad-state";
import { postgresResultSessionRepository } from "../../../server/result-sessions/postgres-repository";
import { POST } from "./route";

const id = "018f47a2-91ab-7abc-8def-1234567890ab";
const input = {
  assessmentMode: "quick",
  personalityAnswers: QUICK_V2_ASSESSMENT.personalityQuestionBank.questions.map(({ id }, index) => ({ questionId: id, value: index % 2 ? "no" as const : "yes" as const })),
  studyAbroadState: createStudyAbroadStateSnapshot({ stage: "in-abroad", primaryFocus: "academics-coursework", secondaryFocus: null, activityPhase: "active" }),
  avatarPresentation: "feminine" as const,
};

beforeEach(() => {
  vi.stubEnv("ROAMTYPE_VISITOR_BINDING_SECRET", "s".repeat(32));
  vi.spyOn(postgresResultSessionRepository, "create").mockImplementation(async (value) => ({ ...value, id, createdAt: new Date() }));
});
afterEach(() => { vi.restoreAllMocks(); vi.unstubAllEnvs(); });

describe("POST /api/result-sessions", () => {
  it("creates an opaque session and sets a hardened anonymous cookie", async () => {
    const response = await POST(new Request("http://localhost/api/result-sessions", {
      method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(input),
    }));
    const payload = await response.json();
    expect(response.status).toBe(201);
    expect(payload.resultSessionId).toBe(id);
    expect(JSON.stringify(payload)).not.toMatch(/NWGC|typeCode|personalityName/);
    expect(response.headers.get("set-cookie")).toContain("roamtype_visitor=");
    expect(response.headers.get("set-cookie")).toContain("Path=/");
    expect(response.headers.get("set-cookie")).toContain("HttpOnly");
    expect(response.headers.get("set-cookie")).toContain("SameSite=lax");
    expect(response.headers.get("Cache-Control")).toBe("no-store");
  });

  it("reuses a valid visitor cookie without rotating it", async () => {
    const response = await POST(new Request("http://localhost/api/result-sessions", {
      method: "POST", headers: { "Content-Type": "application/json", Cookie: `roamtype_visitor=${"A".repeat(43)}` }, body: JSON.stringify(input),
    }));
    expect(response.status).toBe(201);
    expect(response.headers.get("set-cookie")).toBeNull();
  });

  it("replaces a malformed token and stores only its HMAC binding", async () => {
    const response = await POST(new Request("http://localhost/api/result-sessions", {
      method: "POST", headers: { "Content-Type": "application/json", Cookie: "roamtype_visitor=weak" }, body: JSON.stringify(input),
    }));
    expect(response.headers.get("set-cookie")).toContain("roamtype_visitor=");
    const persisted = vi.mocked(postgresResultSessionRepository.create).mock.calls.at(-1)?.[0];
    expect(persisted?.ownerBindingHash).toMatch(/^[0-9a-f]{64}$/);
    expect(persisted?.ownerBindingHash).not.toContain("roamtype_visitor");
    expect(persisted?.ownerBindingHash).not.toBe("weak");
  });

  it("marks newly issued ownership cookies Secure in production", async () => {
    vi.stubEnv("NODE_ENV", "production");
    vi.stubEnv("SITE_MODE", "live");
    const response = await POST(new Request("https://roamtype.example/api/result-sessions", {
      method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(input),
    }));
    expect(response.headers.get("set-cookie")).toContain("Secure");
  });

  it("rejects malformed JSON and client-claimed identity", async () => {
    const malformed = await POST(new Request("http://localhost/api/result-sessions", { method: "POST", body: "{" }));
    expect(malformed.status).toBe(400);
    const claimed = await POST(new Request("http://localhost/api/result-sessions", {
      method: "POST", body: JSON.stringify({ ...input, typeCode: "NWGC" }), headers: { "Content-Type": "application/json" },
    }));
    expect(claimed.status).toBe(400);
  });

  it("fails closed with a safe 503 when persistence fails", async () => {
    vi.mocked(postgresResultSessionRepository.create).mockRejectedValue(new Error("secret db detail"));
    const response = await POST(new Request("http://localhost/api/result-sessions", {
      method: "POST", body: JSON.stringify(input), headers: { "Content-Type": "application/json" },
    }));
    expect(response.status).toBe(503);
    expect(await response.text()).not.toContain("secret db detail");
  });

  it("fails closed with a safe 503 when production persistence is not configured", async () => {
    vi.mocked(postgresResultSessionRepository.create).mockRestore();
    vi.stubEnv("DATABASE_URL", "");
    vi.stubEnv("SITE_MODE", "live");
    const response = await POST(new Request("http://localhost/api/result-sessions", {
      method: "POST", body: JSON.stringify(input), headers: { "Content-Type": "application/json" },
    }));
    expect(response.status).toBe(503);
    expect(await response.text()).not.toContain("Result session persistence is not configured");
  });

  it("blocks new result session creation when the site is not live", async () => {
    vi.stubEnv("SITE_MODE", "maintenance");
    const response = await POST(new Request("http://localhost/api/result-sessions", {
      method: "POST", body: JSON.stringify(input), headers: { "Content-Type": "application/json" },
    }));
    expect(response.status).toBe(503);
  });
});
