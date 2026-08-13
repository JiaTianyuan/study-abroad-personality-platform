"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";

export function AdminAutoRefresh() {
  const router = useRouter();
  useEffect(() => {
    const interval = window.setInterval(() => router.refresh(), 15_000);
    return () => window.clearInterval(interval);
  }, [router]);
  return null;
}

export function AdminRefreshButton({
  label,
}: Readonly<{ label: string }>) {
  const router = useRouter();
  return (
    <button type="button" onClick={() => router.refresh()}>
      {label}
    </button>
  );
}
