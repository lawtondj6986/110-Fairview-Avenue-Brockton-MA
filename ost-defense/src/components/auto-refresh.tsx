"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

/** Re-fetches the current server-rendered view on an interval while the tab is visible. */
export function AutoRefresh({ seconds = 30 }: { seconds?: number }) {
  const router = useRouter();
  const [stamp, setStamp] = useState<string>("");

  useEffect(() => {
    const tick = () => {
      if (document.visibilityState !== "visible") return;
      router.refresh();
      setStamp(new Date().toLocaleTimeString([], { hour: "numeric", minute: "2-digit", second: "2-digit" }));
    };
    const id = window.setInterval(tick, seconds * 1000);
    document.addEventListener("visibilitychange", tick);
    return () => {
      window.clearInterval(id);
      document.removeEventListener("visibilitychange", tick);
    };
  }, [router, seconds]);

  return (
    <span className="inline-flex items-center gap-2 text-xs text-muted" title={`Refreshes every ${seconds} seconds`}>
      <span className="size-2 animate-pulse rounded-full bg-ok" aria-hidden />
      Live{stamp ? ` · updated ${stamp}` : ""}
    </span>
  );
}
