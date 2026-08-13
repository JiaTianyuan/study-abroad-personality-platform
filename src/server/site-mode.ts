export const SITE_MODES = ["live", "maintenance", "private"] as const;
export type SiteMode = (typeof SITE_MODES)[number];

export const PAYMENT_CALLBACK_PATH_PREFIXES = [
  "/api/payments/wechat/notify",
  "/api/payments/alipay/notify",
] as const;

const ALWAYS_PUBLIC_PATH_PREFIXES = [
  "/legal/",
  "/maintenance",
  "/private-access",
  "/admin",
  "/admin/",
  "/_next/",
] as const;

const STATIC_PATH_NAMES = ["/favicon.ico"] as const;

export function isPaymentCallbackPath(pathname: string): boolean {
  const normalized = pathname.split("?")[0];
  return PAYMENT_CALLBACK_PATH_PREFIXES.some(
    (prefix) =>
      normalized === prefix ||
      normalized.startsWith(`${prefix}/`) ||
      normalized.startsWith(`${prefix}?`),
  );
}

export function getSiteMode(
  env: Readonly<Record<string, string | undefined>> = process.env,
): SiteMode {
  const raw = env.SITE_MODE?.trim().toLowerCase();
  if (raw === "live" || raw === "maintenance" || raw === "private") {
    return raw;
  }
  if (!raw) {
    return env.NODE_ENV === "production" ? "maintenance" : "live";
  }
  console.error(
    `ROAMTYPE site mode rejected invalid SITE_MODE "${env.SITE_MODE}" and failed closed.`,
  );
  return "maintenance";
}

export function isCommercialOperationsAllowed(mode = getSiteMode()): boolean {
  return mode === "live";
}

export class SiteModeCommercialOperationsError extends Error {
  constructor(readonly mode: SiteMode) {
    super(`Commercial operations are not allowed in ${mode} mode.`);
    this.name = "SiteModeCommercialOperationsError";
  }
}

export function assertCommercialOperationsAllowed(
  mode = getSiteMode(),
): void {
  if (!isCommercialOperationsAllowed(mode)) {
    throw new SiteModeCommercialOperationsError(mode);
  }
}

function isAlwaysPublicPath(pathname: string): boolean {
  return (
    ALWAYS_PUBLIC_PATH_PREFIXES.some((prefix) => pathname.startsWith(prefix)) ||
    STATIC_PATH_NAMES.some((name) => pathname === name) ||
    isPaymentCallbackPath(pathname)
  );
}

function isCommercialCreationPath(pathname: string): boolean {
  return (
    pathname === "/api/result-sessions" ||
    pathname.startsWith("/api/checkout") ||
    pathname.startsWith("/api/orders") ||
    pathname.startsWith("/api/payments/initiate") ||
    pathname.startsWith("/api/payments/create")
  );
}

export type SiteModeRequestDecision =
  | Readonly<{ kind: "allow" }>
  | Readonly<{ kind: "redirect"; to: "/maintenance" | "/private-access" }>
  | Readonly<{
      kind: "block";
      status: 404 | 503;
      errorCode: string;
      message: string;
    }>;

export function decideSiteModeRequest({
  mode,
  pathname,
  method,
  privateAuthenticated,
}: Readonly<{
  mode: SiteMode;
  pathname: string;
  method: string;
  privateAuthenticated: boolean;
}>): SiteModeRequestDecision {
  const normalized = pathname.split("?")[0];
  if (isAlwaysPublicPath(normalized)) {
    return { kind: "allow" };
  }
  if (mode === "live") {
    return { kind: "allow" };
  }
  if (mode === "maintenance") {
    if (normalized.startsWith("/api/")) {
      return {
        kind: "block",
        status: 503,
        errorCode: "SERVICE_UNAVAILABLE",
        message: "Service is temporarily paused.",
      };
    }
    return { kind: "redirect", to: "/maintenance" };
  }

  if (normalized.startsWith("/api/")) {
    if (!privateAuthenticated) {
      return {
        kind: "block",
        status: 404,
        errorCode: "NOT_FOUND",
        message: "Not found.",
      };
    }
    if (method.toUpperCase() === "POST" && isCommercialCreationPath(normalized)) {
      return {
        kind: "block",
        status: 503,
        errorCode: "SERVICE_UNAVAILABLE",
        message: "Service is temporarily paused.",
      };
    }
    return { kind: "allow" };
  }

  if (!privateAuthenticated) {
    return { kind: "redirect", to: "/private-access" };
  }
  return { kind: "allow" };
}
