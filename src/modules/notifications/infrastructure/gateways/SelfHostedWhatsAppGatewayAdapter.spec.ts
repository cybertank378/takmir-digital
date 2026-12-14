import { afterEach, describe, expect, it, vi } from "vitest";
import { SelfHostedWhatsAppGatewayAdapter } from "@/modules/notifications/infrastructure/gateways/SelfHostedWhatsAppGatewayAdapter";

describe("SelfHostedWhatsAppGatewayAdapter", () => {
  afterEach(() => {
    vi.unstubAllEnvs();
    vi.restoreAllMocks();
  });

  it("mengirim pesan teks ke endpoint WAHA /api/sendText, menormalisasi nomor 08xx ke 628xx@c.us, dan mengembalikan messageId", async () => {
    const mockFetch = vi.fn<typeof fetch>().mockResolvedValue(
      new Response(
        JSON.stringify({
          id: "true_6281234567890@c.us_3EB0C767D097B7C7C030",
        }),
        {
          status: 201,
          headers: { "Content-Type": "application/json" },
        },
      ),
    );

    const adapter = new SelfHostedWhatsAppGatewayAdapter({
      provider: "self_hosted",
      baseUrl: "http://localhost:3008/",
      apiKey: "SECRET_WAHA_KEY",
      session: "takmir",
      fetchImpl: mockFetch,
    });

    const result = await adapter.sendTextMessage({
      to: "0812-3456-7890",
      body: "Assalamu'alaikum, data masjid Anda telah terverifikasi.",
    });

    expect(result).toEqual({
      ok: true,
      messageId: "true_6281234567890@c.us_3EB0C767D097B7C7C030",
    });

    expect(mockFetch).toHaveBeenCalledTimes(1);
    const [calledUrl, calledInit] = mockFetch.mock.calls[0] ?? [];
    expect(calledUrl).toBe("http://localhost:3008/api/sendText");
    expect(calledInit?.method).toBe("POST");
    expect(calledInit?.headers).toEqual({
      "Content-Type": "application/json",
      "X-Api-Key": "SECRET_WAHA_KEY",
    });

    const parsedBody = JSON.parse(String(calledInit?.body));
    expect(parsedBody).toEqual({
      session: "takmir",
      chatId: "6281234567890@c.us",
      text: "Assalamu'alaikum, data masjid Anda telah terverifikasi.",
    });
  });

  it("membaca konfigurasi WA_SELF_HOSTED_* dari .env dan mendukung format id._serialized", async () => {
    vi.stubEnv("WA_PROVIDER", "self_hosted");
    vi.stubEnv("WA_SELF_HOSTED_BASE_URL", "http://127.0.0.1:3008");
    vi.stubEnv("WA_SELF_HOSTED_API_KEY", "ENV_API_KEY");
    vi.stubEnv("WA_SELF_HOSTED_SESSION", "default");

    const mockFetch = vi.fn<typeof fetch>().mockResolvedValue(
      new Response(
        JSON.stringify({
          id: { _serialized: "waha.msg.serialized.1" },
        }),
        { status: 200 },
      ),
    );

    const adapter = new SelfHostedWhatsAppGatewayAdapter({
      fetchImpl: mockFetch,
    });

    const result = await adapter.sendTextMessage({
      to: "628111222333",
      body: "Tes environment self-hosted",
    });

    expect(result).toEqual({
      ok: true,
      messageId: "waha.msg.serialized.1",
    });
  });

  it("menolak pengiriman jika WA_PROVIDER bukan self_hosted atau WA_SELF_HOSTED_BASE_URL kosong", async () => {
    const mockFetch = vi.fn<typeof fetch>();
    const wrongProvider = new SelfHostedWhatsAppGatewayAdapter({
      provider: "cloud_api",
      baseUrl: "http://localhost:3008",
      fetchImpl: mockFetch,
    });
    const missingUrl = new SelfHostedWhatsAppGatewayAdapter({
      provider: "self_hosted",
      baseUrl: "",
      fetchImpl: mockFetch,
    });

    const providerRes = await wrongProvider.sendTextMessage({
      to: "6281234567890",
      body: "Halo",
    });
    const urlRes = await missingUrl.sendTextMessage({
      to: "6281234567890",
      body: "Halo",
    });

    expect(providerRes.ok).toBe(false);
    expect(urlRes.ok).toBe(false);
    expect(mockFetch).not.toHaveBeenCalled();
  });

  it("menangani HTTP non-2xx, network error, dan timeout AbortError secara aman", async () => {
    const abortError = new Error("Aborted");
    abortError.name = "AbortError";

    const mockFetch = vi
      .fn<typeof fetch>()
      .mockResolvedValueOnce(
        new Response(JSON.stringify({ message: "Session is not WORKING" }), { status: 422 }),
      )
      .mockRejectedValueOnce(new Error("ECONNREFUSED"))
      .mockRejectedValueOnce(abortError);

    const adapter = new SelfHostedWhatsAppGatewayAdapter({
      provider: "self_hosted",
      baseUrl: "http://localhost:3008",
      timeoutMs: 3000,
      fetchImpl: mockFetch,
    });

    const httpErr = await adapter.sendTextMessage({
      to: "6281234567890",
      body: "Halo",
    });
    const netErr = await adapter.sendTextMessage({
      to: "6281234567890",
      body: "Halo",
    });
    const timeoutErr = await adapter.sendTextMessage({
      to: "6281234567890",
      body: "Halo",
    });

    expect(httpErr).toEqual({
      ok: false,
      error: "Self-Hosted WA API: Session is not WORKING",
    });
    expect(netErr).toEqual({
      ok: false,
      error: "Gagal menghubungi Self-Hosted WhatsApp Gateway: ECONNREFUSED",
    });
    expect(timeoutErr).toEqual({
      ok: false,
      error: "Permintaan ke Self-Hosted WhatsApp Gateway melebihi batas waktu (3000ms).",
    });
  });

  it("fallback ke WAHA_API_URL saat WA_SELF_HOSTED_BASE_URL kosong dan menormalisasi akhiran /api", async () => {
    vi.stubEnv("WA_PROVIDER", "self_hosted");
    vi.stubEnv("WA_SELF_HOSTED_BASE_URL", "");
    vi.stubEnv("WAHA_API_URL", "http://localhost:3008/api/");
    vi.stubEnv("WA_SELF_HOSTED_API_KEY", "");
    vi.stubEnv("WAHA_API_KEY", "ALT_WAHA_KEY");

    const mockFetch = vi
      .fn<typeof fetch>()
      .mockResolvedValue(new Response(JSON.stringify({ id: "waha.fallback.1" }), { status: 201 }));

    const adapter = new SelfHostedWhatsAppGatewayAdapter({ fetchImpl: mockFetch });
    const result = await adapter.sendTextMessage({
      to: "081234567890",
      body: "Tes fallback env WAHA",
    });

    expect(result).toEqual({ ok: true, messageId: "waha.fallback.1" });
    const [calledUrl, calledInit] = mockFetch.mock.calls[0] ?? [];
    expect(calledUrl).toBe("http://localhost:3008/api/sendText");
    expect(calledInit?.headers).toEqual({
      "Content-Type": "application/json",
      "X-Api-Key": "ALT_WAHA_KEY",
    });
  });

    it("fallback ke WAHA_API_URL saat WA_SELF_HOSTED_BASE_URL kosong dan menormalisasi akhiran /api", async () => {
        vi.stubEnv("WA_PROVIDER", "self_hosted");
        vi.stubEnv("WA_SELF_HOSTED_BASE_URL", "");
        vi.stubEnv("WAHA_API_URL", "http://localhost:3008/api/");
        vi.stubEnv("WA_SELF_HOSTED_API_KEY", "");
        vi.stubEnv("WAHA_API_KEY", "ALT_WAHA_KEY");

        const mockFetch = vi.fn<typeof fetch>().mockResolvedValue(
            new Response(JSON.stringify({ id: "waha.fallback.1" }), { status: 201 }),
        );

        const adapter = new SelfHostedWhatsAppGatewayAdapter({ fetchImpl: mockFetch });
        const result = await adapter.sendTextMessage({
            to: "081234567890",
            body: "Tes fallback env WAHA",
        });

        expect(result).toEqual({ ok: true, messageId: "waha.fallback.1" });
        const [calledUrl, calledInit] = mockFetch.mock.calls[0] ?? [];
        expect(calledUrl).toBe("http://localhost:3008/api/sendText");
        expect(calledInit?.headers).toEqual({
            "Content-Type": "application/json",
            "X-Api-Key": "ALT_WAHA_KEY",
        });
    });
});
