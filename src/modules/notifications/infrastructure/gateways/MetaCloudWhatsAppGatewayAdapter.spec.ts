import { afterEach, describe, expect, it, vi } from "vitest";
import { MetaCloudWhatsAppGatewayAdapter } from "@/modules/notifications/infrastructure/gateways/MetaCloudWhatsAppGatewayAdapter";

describe("MetaCloudWhatsAppGatewayAdapter", () => {
    afterEach(() => {
        vi.unstubAllEnvs();
        vi.restoreAllMocks();
    });

    it("mengirim pesan teks ke endpoint Meta Cloud API dan mengembalikan messageId saat sukses", async () => {
        // Arrange
        const mockFetch = vi.fn<typeof fetch>().mockResolvedValue(
            new Response(
                JSON.stringify({
                    messaging_product: "whatsapp",
                    contacts: [{ input: "6281234567890", wa_id: "6281234567890" }],
                    messages: [{ id: "wamid.HBgNNjI4MTIzNDU2Nzg5MBUCABEYEjk=" }],
                }),
                {
                    status: 200,
                    headers: { "Content-Type": "application/json" },
                },
            ),
        );

        const adapter = new MetaCloudWhatsAppGatewayAdapter({
            provider: "cloud_api",
            accessToken: "EAAB_TEST_TOKEN",
            phoneNumberId: "109876543210",
            apiVersion: "v21.0",
            fetchImpl: mockFetch,
        });

        // Act
        const result = await adapter.sendTextMessage({
            to: "6281234567890",
            body: "Assalamu'alaikum, data masjid Anda telah terverifikasi.",
        });

        // Assert
        expect(result).toEqual({
            ok: true,
            messageId: "wamid.HBgNNjI4MTIzNDU2Nzg5MBUCABEYEjk=",
        });

        expect(mockFetch).toHaveBeenCalledTimes(1);
        const [calledUrl, calledInit] = mockFetch.mock.calls[0] ?? [];
        expect(calledUrl).toBe(
            "https://graph.facebook.com/v21.0/109876543210/messages",
        );
        expect(calledInit?.method).toBe("POST");
        expect(calledInit?.headers).toEqual({
            Authorization: "Bearer EAAB_TEST_TOKEN",
            "Content-Type": "application/json",
        });

        const parsedBody = JSON.parse(String(calledInit?.body));
        expect(parsedBody).toEqual({
            messaging_product: "whatsapp",
            recipient_type: "individual",
            to: "6281234567890",
            type: "text",
            text: {
                preview_url: false,
                body: "Assalamu'alaikum, data masjid Anda telah terverifikasi.",
            },
        });
    });

    it("membaca WA_PROVIDER, WA_CLOUD_ACCESS_TOKEN, dan WA_CLOUD_PHONE_NUMBER_ID dari .env", async () => {
        // Arrange
        vi.stubEnv("WA_PROVIDER", "cloud_api");
        vi.stubEnv("WA_CLOUD_ACCESS_TOKEN", "ENV_TOKEN_999");
        vi.stubEnv("WA_CLOUD_PHONE_NUMBER_ID", "555666777");
        vi.stubEnv("WA_CLOUD_API_VERSION", "v22.0");

        const mockFetch = vi.fn<typeof fetch>().mockResolvedValue(
            new Response(
                JSON.stringify({
                    messages: [{ id: "wamid.ENV_MSG_1" }],
                }),
                { status: 200 },
            ),
        );

        const adapter = new MetaCloudWhatsAppGatewayAdapter({
            fetchImpl: mockFetch,
        });

        // Act
        const result = await adapter.sendTextMessage({
            to: "628111222333",
            body: "Tes environment",
        });

        // Assert
        expect(result).toEqual({
            ok: true,
            messageId: "wamid.ENV_MSG_1",
        });
        expect(mockFetch).toHaveBeenCalledWith(
            "https://graph.facebook.com/v22.0/555666777/messages",
            expect.objectContaining({
                headers: expect.objectContaining({
                    Authorization: "Bearer ENV_TOKEN_999",
                }),
            }),
        );
    });

    it("menolak pengiriman jika WA_PROVIDER bukan cloud_api", async () => {
        // Arrange
        vi.stubEnv("WA_PROVIDER", "baileys");
        vi.stubEnv("WA_CLOUD_ACCESS_TOKEN", "TOKEN");
        vi.stubEnv("WA_CLOUD_PHONE_NUMBER_ID", "12345");

        const mockFetch = vi.fn<typeof fetch>();
        const adapter = new MetaCloudWhatsAppGatewayAdapter({
            fetchImpl: mockFetch,
        });

        // Act
        const result = await adapter.sendTextMessage({
            to: "6281234567890",
            body: "Tes provider",
        });

        // Assert
        expect(result.ok).toBe(false);
        if (!result.ok) {
            expect(result.error).toContain('WA_PROVIDER="baileys"');
        }
        expect(mockFetch).not.toHaveBeenCalled();
    });

    it("mengembalikan error tanpa memanggil fetch saat WA_CLOUD_ACCESS_TOKEN atau WA_CLOUD_PHONE_NUMBER_ID kosong", async () => {
        // Arrange
        vi.stubEnv("WA_PROVIDER", "cloud_api");
        vi.stubEnv("WA_CLOUD_ACCESS_TOKEN", "");
        vi.stubEnv("WA_CLOUD_PHONE_NUMBER_ID", "");

        const mockFetch = vi.fn<typeof fetch>();
        const adapter = new MetaCloudWhatsAppGatewayAdapter({
            fetchImpl: mockFetch,
        });

        // Act
        const result = await adapter.sendTextMessage({
            to: "6281234567890",
            body: "Pesan uji",
        });

        // Assert
        expect(result.ok).toBe(false);
        if (!result.ok) {
            expect(result.error).toContain("WA_CLOUD_ACCESS_TOKEN");
        }
        expect(mockFetch).not.toHaveBeenCalled();
    });

    it("mengembalikan error tanpa memanggil fetch saat nomor tujuan atau isi pesan kosong", async () => {
        // Arrange
        const mockFetch = vi.fn<typeof fetch>();
        const adapter = new MetaCloudWhatsAppGatewayAdapter({
            provider: "cloud_api",
            accessToken: "TOKEN",
            phoneNumberId: "12345",
            fetchImpl: mockFetch,
        });

        // Act
        const emptyRecipient = await adapter.sendTextMessage({
            to: "   ",
            body: "Halo",
        });
        const emptyBody = await adapter.sendTextMessage({
            to: "6281234567890",
            body: "   ",
        });

        // Assert
        expect(emptyRecipient.ok).toBe(false);
        expect(emptyBody.ok).toBe(false);
        expect(mockFetch).not.toHaveBeenCalled();
    });

    it("mengekstrak pesan dan kode error Meta Graph API saat server merespons HTTP non-2xx", async () => {
        // Arrange
        const mockFetch = vi.fn<typeof fetch>().mockResolvedValue(
            new Response(
                JSON.stringify({
                    error: {
                        message: "Invalid OAuth access token - Cannot parse access token",
                        type: "OAuthException",
                        code: 190,
                    },
                }),
                { status: 401 },
            ),
        );

        const adapter = new MetaCloudWhatsAppGatewayAdapter({
            provider: "cloud_api",
            accessToken: "EXPIRED_TOKEN",
            phoneNumberId: "12345",
            fetchImpl: mockFetch,
        });

        // Act
        const result = await adapter.sendTextMessage({
            to: "6281234567890",
            body: "Halo",
        });

        // Assert
        expect(result).toEqual({
            ok: false,
            error:
                "Meta API (190): Invalid OAuth access token - Cannot parse access token",
        });
    });

    it("mengembalikan error saat HTTP 200 tidak menyertakan messages[0].id", async () => {
        // Arrange
        const mockFetch = vi.fn<typeof fetch>().mockResolvedValue(
            new Response(JSON.stringify({ messaging_product: "whatsapp" }), {
                status: 200,
            }),
        );

        const adapter = new MetaCloudWhatsAppGatewayAdapter({
            provider: "cloud_api",
            accessToken: "TOKEN",
            phoneNumberId: "12345",
            fetchImpl: mockFetch,
        });

        // Act
        const result = await adapter.sendTextMessage({
            to: "6281234567890",
            body: "Halo",
        });

        // Assert
        expect(result.ok).toBe(false);
        if (!result.ok) {
            expect(result.error).toContain("tidak menyertakan message ID");
        }
    });

    it("menangani network error dan timeout AbortError secara aman tanpa melempar exception", async () => {
        // Arrange
        const abortError = new Error("The operation was aborted");
        abortError.name = "AbortError";

        const mockFetch = vi
            .fn<typeof fetch>()
            .mockRejectedValueOnce(new Error("ECONNRESET"))
            .mockRejectedValueOnce(abortError);

        const adapter = new MetaCloudWhatsAppGatewayAdapter({
            provider: "cloud_api",
            accessToken: "TOKEN",
            phoneNumberId: "12345",
            timeoutMs: 5000,
            fetchImpl: mockFetch,
        });

        // Act
        const networkResult = await adapter.sendTextMessage({
            to: "6281234567890",
            body: "Halo",
        });
        const timeoutResult = await adapter.sendTextMessage({
            to: "6281234567890",
            body: "Halo",
        });

        // Assert
        expect(networkResult).toEqual({
            ok: false,
            error: "Gagal menghubungi Meta WhatsApp Cloud API: ECONNRESET",
        });
        expect(timeoutResult).toEqual({
            ok: false,
            error:
                "Permintaan ke Meta WhatsApp Cloud API melebihi batas waktu (5000ms).",
        });
    });
});