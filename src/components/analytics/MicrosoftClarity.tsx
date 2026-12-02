"use client";

import Script from "next/script";

/**
 * Loads Microsoft Clarity heatmaps & session recordings.
 * Uses NEXT_PUBLIC_CLARITY_PROJECT_ID when set, defaulting to Webnatix's Clarity project.
 */
export function MicrosoftClarity() {
  const clarityId = (
    process.env.NEXT_PUBLIC_CLARITY_PROJECT_ID || "zmss0ooizn"
  ).trim();

  if (!clarityId) {
    return null;
  }

  return (
    <Script id="microsoft-clarity" strategy="afterInteractive">
      {`
        (function(c,l,a,r,i,t,y){
          c[a]=c[a]||function(){(c[a].q=c[a].q||[]).push(arguments)};
          t=l.createElement(r);t.async=1;t.src="https://www.clarity.ms/tag/"+i;
          y=l.getElementsByTagName(r)[0];y.parentNode.insertBefore(t,y);
        })(window, document, "clarity", "script", "${clarityId}");
      `}
    </Script>
  );
}
