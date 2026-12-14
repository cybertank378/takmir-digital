import type {
  WhatsAppGatewayPort,
  WhatsAppSendResult,
  WhatsAppTextMessageInput,
} from "@/modules/notifications/domain/interfaces/NotificationInterfaces";

export interface SelfHostedWhatsAppConfig {
  readonly provider?: string;
  readonly baseUrl?: string;
  readonly apiKey?: string;
  readonly session?: string;
  readonly timeoutMs?: number;
  readonly fetchImpl?: typeof fetch;
}

const DEFAULT_PROVIDER = "self_hosted";
const DEFAULT_SESSION = "default";
const DEFAULT_TIMEOUT_MS = 10_000;

function isPlainObject(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function firstNonEmpty(...candidates: readonly (string | undefined)[]): string {
  for (const candidate of candidates) {
    if (typeof candidate === "string" && candidate.trim().length > 0) {
      return candidate.trim();
    }
  }
  return "";
}

function normalizeWahaBaseUrl(rawUrl: string): string {
  return rawUrl
    .trim()
    .replace(/\/api\/sendText\/?$/i, "")
    .replace(/\/api\/?$/i, "")
    .replace(/\/+$/, "");
}

function normalizeToChatId(rawPhone: string): string {
  const trimmed = rawPhone.trim();
  if (trimmed.includes("@")) {
    return trimmed;
  }

  const digitsOnly = trimmed.replace(/\D/g, "");
  if (!digitsOnly) {
    return "";
  }

  const international = digitsOnly.startsWith("0") ? `62${digitsOnly.slice(1)}` : digitsOnly;

  return `${international}@c.us`;
}

function extractSelfHostedMessageId(payload: unknown): string | null {
  if (!isPlainObject(payload)) {
    return null;
  }

  if (typeof payload.id === "string" && payload.id.trim().length > 0) {
    return payload.id.trim();
  }

  if (isPlainObject(payload.id) && typeof payload.id._serialized === "string") {
    const serialized = payload.id._serialized.trim();
    if (serialized.length > 0) {
      return serialized;
    }
  }

  if (typeof payload.messageId === "string" && payload.messageId.trim().length > 0) {
    return payload.messageId.trim();
  }

  if (isPlainObject(payload.key) && typeof payload.key.id === "string") {
    const keyId = payload.key.id.trim();
    if (keyId.length > 0) {
      return keyId;
    }
  }

  return null;
}

function extractSelfHostedErrorMessage(payload: unknown, fallbackStatus: number): string {
  if (isPlainObject(payload)) {
    if (typeof payload.message === "string" && payload.message.trim().length > 0) {
      return `Self-Hosted WA API: ${payload.message.trim()}`;
    }

    if (typeof payload.error === "string" && payload.error.trim().length > 0) {
      return `Self-Hosted WA API: ${payload.error.trim()}`;
    }

    if (
      isPlainObject(payload.error) &&
      typeof payload.error.message === "string" &&
      payload.error.message.trim().length > 0
    ) {
      return `Self-Hosted WA API: ${payload.error.message.trim()}`;
    }
  }

  return `Self-Hosted WhatsApp Gateway gagal merespons (HTTP ${fallbackStatus}).`;
}

export class SelfHostedWhatsAppGatewayAdapter implements WhatsAppGatewayPort {
  private readonly config: SelfHostedWhatsAppConfig;
  private readonly timeoutMs: number;
  private readonly fetchFn: typeof fetch;

  constructor(config: SelfHostedWhatsAppConfig = {}) {
    this.config = config;
    this.timeoutMs = config.timeoutMs ?? DEFAULT_TIMEOUT_MS;
    this.fetchFn = config.fetchImpl ?? fetch;
  }

  private resolveRuntimeConfig(): {
    readonly provider: string;
    readonly baseUrl: string;
    readonly apiKey: string;
    readonly session: string;
  } {
    const provider = (
      this.config.provider !== undefined
        ? this.config.provider
        : firstNonEmpty(process.env.WA_PROVIDER, DEFAULT_PROVIDER)
    )
      .trim()
      .toLowerCase();

    const rawBaseUrl =
      this.config.baseUrl !== undefined
        ? this.config.baseUrl
        : firstNonEmpty(
            process.env.WA_SELF_HOSTED_BASE_URL,
            process.env.WAHA_API_URL,
            process.env.WAHA_BASE_URL,
            process.env.WAHA_URL,
          );

    const apiKey =
      this.config.apiKey !== undefined
        ? this.config.apiKey.trim()
        : firstNonEmpty(process.env.WA_SELF_HOSTED_API_KEY, process.env.WAHA_API_KEY);

    const session =
      this.config.session !== undefined
        ? this.config.session.trim()
        : firstNonEmpty(
            process.env.WA_SELF_HOSTED_SESSION,
            process.env.WAHA_SESSION,
            DEFAULT_SESSION,
          );

    return {
      provider: provider || DEFAULT_PROVIDER,
      baseUrl: normalizeWahaBaseUrl(rawBaseUrl),
      apiKey,
      session: session || DEFAULT_SESSION,
    };
  }

  async sendTextMessage(input: WhatsAppTextMessageInput): Promise<WhatsAppSendResult> {
    const { provider, baseUrl, apiKey, session } = this.resolveRuntimeConfig();

    if (provider !== DEFAULT_PROVIDER) {
      return {
        ok: false,
        error: `Konfigurasi WA_PROVIDER="${provider}" tidak sesuai untuk SelfHostedWhatsAppGatewayAdapter (harus "self_hosted").`,
      };
    }

    if (!baseUrl) {
      return {
        ok: false,
        error:
          "Konfigurasi Self-Hosted WhatsApp Gateway belum lengkap (WA_SELF_HOSTED_BASE_URL / WAHA_API_URL kosong).",
      };
    }

    const chatId = normalizeToChatId(input.to);
    const text = input.body.trim();

    if (!chatId || !text) {
      return {
        ok: false,
        error: "Nomor tujuan dan isi pesan WhatsApp wajib diisi.",
      };
    }

    const endpoint = `${baseUrl}/api/sendText`;
    const headers: Record<string, string> = {
      "Content-Type": "application/json",
    };
    if (apiKey) {
      headers["X-Api-Key"] = apiKey;
    }

    const controller = new AbortController();
    const timeoutId = setTimeout(() => {
      controller.abort();
    }, this.timeoutMs);

    try {
      const response = await this.fetchFn(endpoint, {
        method: "POST",
        headers,
        body: JSON.stringify({
          session,
          chatId,
          text,
        }),
        signal: controller.signal,
      });

      let parsedPayload: unknown = null;
      try {
        parsedPayload = await response.json();
      } catch {
        parsedPayload = null;
      }

      if (!response.ok) {
        return {
          ok: false,
          error: extractSelfHostedErrorMessage(parsedPayload, response.status),
        };
      }

      const messageId = extractSelfHostedMessageId(parsedPayload);
      if (!messageId) {
        return {
          ok: false,
          error: "Respons Self-Hosted WhatsApp Gateway tidak menyertakan message ID.",
        };
      }

      return {
        ok: true,
        messageId,
      };
    } catch (error: unknown) {
      if (error instanceof Error && error.name === "AbortError") {
        return {
          ok: false,
          error: `Permintaan ke Self-Hosted WhatsApp Gateway melebihi batas waktu (${this.timeoutMs}ms).`,
        };
      }

      const reason = error instanceof Error ? error.message : "Kesalahan jaringan tidak diketahui.";

      return {
        ok: false,
        error: `Gagal menghubungi Self-Hosted WhatsApp Gateway: ${reason}`,
      };
    } finally {
      clearTimeout(timeoutId);
    }
  }
}
