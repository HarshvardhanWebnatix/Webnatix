/** Escape HTML special characters for safe Telegram HTML parse_mode delivery. */
export function escapeTelegramHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

export interface TelegramSendResult {
  ok: boolean;
  error?: string;
}

/**
 * Send an HTML-formatted notification message to the configured Telegram chat
 * via the @Webnatx_bot HTTP API.
 */
export async function sendTelegramMessage(htmlText: string): Promise<TelegramSendResult> {
  const token = process.env.TELEGRAM_BOT_TOKEN?.trim();
  const chatId = process.env.TELEGRAM_CHAT_ID?.trim();

  if (!token || !chatId) {
    return {
      ok: false,
      error: "Telegram environment variables (TELEGRAM_BOT_TOKEN / TELEGRAM_CHAT_ID) are not configured.",
    };
  }

  try {
    const response = await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        chat_id: chatId,
        text: htmlText,
        parse_mode: "HTML",
        disable_web_page_preview: true,
      }),
    });

    const data = (await response.json()) as { ok?: boolean; description?: string };
    if (!response.ok || !data.ok) {
      return {
        ok: false,
        error: data.description || `Telegram API responded with status ${response.status}`,
      };
    }

    return { ok: true };
  } catch (error) {
    return {
      ok: false,
      error: error instanceof Error ? error.message : "Failed to reach Telegram API",
    };
  }
}
