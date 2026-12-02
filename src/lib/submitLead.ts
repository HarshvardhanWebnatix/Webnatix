export interface SubmitLeadPayload {
  source: string;
  name: string;
  email: string;
  countryCode: string;
  phone: string;
  message?: string;
  protectNda?: boolean;
  fileName?: string | null;
  jobTitle?: string;
  department?: string;
  linkedin?: string;
  experience?: string;
}

export interface SubmitLeadResult {
  ok: boolean;
  error?: string;
}

/** Submit a lead or application payload to the server-side Telegram relay API. */
export async function submitLead(payload: SubmitLeadPayload): Promise<SubmitLeadResult> {
  try {
    const response = await fetch("/api/contact", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        ...payload,
        pageUrl: typeof window !== "undefined" ? window.location.href : "",
      }),
    });

    const data = (await response.json()) as { ok?: boolean; error?: string };
    if (!response.ok || !data.ok) {
      return {
        ok: false,
        error:
          data.error ||
          "Unable to submit your request right now. Please email info@webnatix.com or reach us on WhatsApp.",
      };
    }

    return { ok: true };
  } catch {
    return {
      ok: false,
      error: "Network error while sending. Please try again or email info@webnatix.com.",
    };
  }
}
