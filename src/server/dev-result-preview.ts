/** Server-only feature gate. Do not re-export from a client/public barrel. */
export function isDevResultPreviewEnabled(): boolean {
  return (
    process.env.NODE_ENV !== "production" &&
    process.env.ROAMTYPE_DEV_RESULT_PREVIEW === "1"
  );
}
