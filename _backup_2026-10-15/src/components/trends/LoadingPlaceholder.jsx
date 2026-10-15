import React from "react";

export default function LoadingPlaceholder({ chart = false }) {
  return (
    <div role="status" aria-label="Loading" className={chart ? "space-y-3 py-4" : "py-1"}>
      <span aria-hidden="true" className="block h-6 w-16 rounded bg-muted motion-safe:animate-pulse" />
      {chart && <span aria-hidden="true" className="block h-40 w-full rounded-lg bg-muted/60 motion-safe:animate-pulse" />}
    </div>
  );
}