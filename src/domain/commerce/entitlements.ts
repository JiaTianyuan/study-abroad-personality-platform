import type { EntitlementState } from "../entitlements";
import type { EntitlementLevel, ProductCode } from "./types";

export class PurchaseEligibilityError extends Error {
  constructor(
    readonly code:
      | "UPGRADE_REQUIRES_REVEAL"
      | "ALREADY_OWNED"
      | "NO_ACTIVE_PURCHASE",
    message: string,
  ) {
    super(message);
    this.name = "PurchaseEligibilityError";
  }
}

export function entitlementLevelFromState(
  state: EntitlementState,
): EntitlementLevel | null {
  if (state === "PERSONALITY_REVEAL") return "personality_reveal";
  if (state === "FULL_RESULT") return "full_result";
  return null;
}

export function allowedProductsForLevel(
  level: EntitlementLevel | null,
): readonly ProductCode[] {
  if (level === null) return ["personality_reveal"];
  if (level === "personality_reveal") return ["full_result_upgrade"];
  return [];
}

export function assertPurchaseEligible(
  currentLevel: EntitlementLevel | null,
  productCode: ProductCode,
): void {
  if (currentLevel === "full_result") {
    throw new PurchaseEligibilityError(
      "ALREADY_OWNED",
      "This Result Session already owns the Full Result.",
    );
  }
  if (productCode === "full_result_upgrade" && currentLevel !== "personality_reveal") {
    throw new PurchaseEligibilityError(
      "UPGRADE_REQUIRES_REVEAL",
      "The Full Result upgrade requires Personality Reveal first.",
    );
  }
  if (productCode === "personality_reveal" && currentLevel === "personality_reveal") {
    throw new PurchaseEligibilityError(
      "ALREADY_OWNED",
      "This Result Session already owns Personality Reveal.",
    );
  }
}

export function entitlementTransition(
  currentLevel: EntitlementLevel | null,
  productCode: ProductCode,
): EntitlementLevel {
  assertPurchaseEligible(currentLevel, productCode);
  if (productCode === "personality_reveal") return "personality_reveal";
  return "full_result";
}

export function entitlementIncludes(
  level: EntitlementLevel | null,
  target: EntitlementLevel,
): boolean {
  if (target === "personality_reveal") {
    return level === "personality_reveal" || level === "full_result";
  }
  return level === "full_result";
}
