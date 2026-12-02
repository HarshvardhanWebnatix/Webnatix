"use client";

import dynamic from "next/dynamic";

const LeadCaptureModal = dynamic(
  () => import("@/components/ui/LeadCaptureModal").then((m) => m.LeadCaptureModal),
  { ssr: false }
);

const TelegramChatWidget = dynamic(
  () => import("@/components/ui/TelegramChatWidget").then((m) => m.TelegramChatWidget),
  { ssr: false }
);

/** Lazily loads non-critical floating overlays after initial page paint. */
export function DeferredOverlays() {
  return (
    <>
      <LeadCaptureModal />
      <TelegramChatWidget />
    </>
  );
}
