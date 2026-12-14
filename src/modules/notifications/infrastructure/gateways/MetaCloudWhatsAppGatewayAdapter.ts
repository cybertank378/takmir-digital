import type {
    WhatsAppGatewayPort,
    WhatsAppSendResult,
    WhatsAppTextMessageInput,
} from "@/modules/notifications/domain/interfaces/NotificationInterfaces";

export interface MetaCloudWhatsAppConfig {
    readonly provider?: string;
    readonly accessToken?: string;
    readonly phoneNumberId?: string;
    readonly apiVersion?: string;
    readonly baseUrl?: string;
    readonly timeoutMs?: number;
    readonly fetchImpl?: typeof fetch;
}

const DEFAULT_PROVIDER = "cloud_api";
const DEFAULT_API_VERSION = "v21.0";
const DEFAULT_BASE_URL = "https://graph.facebook.com";
const DEFAULT_TIMEOUT_MS = 10_000;

function isPlainObject(value: unknown): value is Record<string, unknown> {
    return typeof value === "object" && value !== null && !Array.isArray(value);
}

function extractMetaMessageId(payload: unknown): string | null {
    if (!isPlainObject(payload)) {
        return null;
    }

    const messages = payload.messages;
    if (!Array.isArray(messages) || messages.length === 0) {
        return null;
    }

    const firstMessage: unknown = messages[0];
    if (!isPlainObject(firstMessage)) {
        return null;
    }

    return typeof firstMessage.id === "string" && firstMessage.id.trim().length > 0
        ? firstMessage.id.trim()
        : null;
}

function extractMetaErrorMessage(
    payload: unknown,
    fallbackStatus: number,
): string {
    if (isPlainObject(payload) && isPlainObject(payload.error)) {
        const metaMessage = payload.error.message;
        const metaCode = payload.error.code;

        if (typeof metaMessage === "string" && metaMessage.trim().length > 0) {
            return typeof metaCode === "number" || typeof metaCode === "string"
                ? `Meta API (${String(metaCode)}): ${metaMessage.trim()}`
                : `Meta API: ${metaMessage.trim()}`;
        }
    }

    return `Meta WhatsApp Cloud API gagal merespons (HTTP ${fallbackStatus}).`;
}

export class MetaCloudWhatsAppGatewayAdapter implements WhatsAppGatewayPort {
    private readonly provider: string;
    private readonly accessToken: string;
    private readonly phoneNumberId: string;
    private readonly apiVersion: string;
    private readonly baseUrl: string;
    private readonly timeoutMs: number;
    private readonly fetchFn: typeof fetch;

    constructor(config: MetaCloudWhatsAppConfig = {}) {
        this.provider = (
            config.provider ??
            process.env.WA_PROVIDER ??
            DEFAULT_PROVIDER
        )
            .trim()
            .toLowerCase();
        this.accessToken = (
            config.accessToken ??
            process.env.WA_CLOUD_ACCESS_TOKEN ??
            ""
        ).trim();
        this.phoneNumberId = (
            config.phoneNumberId ??
            process.env.WA_CLOUD_PHONE_NUMBER_ID ??
            ""
        ).trim();
        this.apiVersion = (
            config.apiVersion ??
            process.env.WA_CLOUD_API_VERSION ??
            DEFAULT_API_VERSION
        ).trim();
        this.baseUrl = (config.baseUrl ?? DEFAULT_BASE_URL).replace(/\/+$/, "");
        this.timeoutMs = config.timeoutMs ?? DEFAULT_TIMEOUT_MS;
        this.fetchFn = config.fetchImpl ?? fetch;
    }

    async sendTextMessage(
        input: WhatsAppTextMessageInput,
    ): Promise<WhatsAppSendResult> {
        if (this.provider !== DEFAULT_PROVIDER) {
            return {
                ok: false,
                error: `Konfigurasi WA_PROVIDER="${this.provider}" tidak sesuai untuk MetaCloudWhatsAppGatewayAdapter (harus "cloud_api").`,
            };
        }

        if (!this.accessToken || !this.phoneNumberId) {
            return {
                ok: false,
                error:
                    "Konfigurasi WhatsApp Cloud API belum lengkap (WA_CLOUD_ACCESS_TOKEN atau WA_CLOUD_PHONE_NUMBER_ID kosong).",
            };
        }

        const to = input.to.trim();
        const body = input.body.trim();

        if (!to || !body) {
            return {
                ok: false,
                error: "Nomor tujuan dan isi pesan WhatsApp wajib diisi.",
            };
        }

        const endpoint = `${this.baseUrl}/${this.apiVersion}/${encodeURIComponent(this.phoneNumberId)}/messages`;
        const controller = new AbortController();
        const timeoutId = setTimeout(() => {
            controller.abort();
        }, this.timeoutMs);

        try {
            const response = await this.fetchFn(endpoint, {
                method: "POST",
                headers: {
                    Authorization: `Bearer ${this.accessToken}`,
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({
                    messaging_product: "whatsapp",
                    recipient_type: "individual",
                    to,
                    type: "text",
                    text: {
                        preview_url: false,
                        body,
                    },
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
                    error: extractMetaErrorMessage(parsedPayload, response.status),
                };
            }

            const messageId = extractMetaMessageId(parsedPayload);
            if (!messageId) {
                return {
                    ok: false,
                    error:
                        "Respons Meta WhatsApp Cloud API tidak menyertakan message ID.",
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
                    error: `Permintaan ke Meta WhatsApp Cloud API melebihi batas waktu (${this.timeoutMs}ms).`,
                };
            }

            const reason =
                error instanceof Error
                    ? error.message
                    : "Kesalahan jaringan tidak diketahui.";

            return {
                ok: false,
                error: `Gagal menghubungi Meta WhatsApp Cloud API: ${reason}`,
            };
        } finally {
            clearTimeout(timeoutId);
        }
    }
}