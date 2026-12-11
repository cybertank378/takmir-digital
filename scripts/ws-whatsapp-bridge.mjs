import { WebSocketServer } from "ws";

const PORT = Number(process.env.WS_NOTIFICATION_PORT ?? 3080);
const BRIDGE_SECRET = process.env.WS_NOTIFICATION_SECRET ?? "";
const WA_GATEWAY_URL = process.env.WA_GATEWAY_URL ?? "";
const WA_GATEWAY_TOKEN = process.env.WA_GATEWAY_TOKEN ?? "";

const wss = new WebSocketServer({ port: PORT });

/**
 * Mengirim satu pesan WhatsApp ke gateway HTTP/provider (opsional jika worker WA terpisah).
 */
async function sendWhatsAppViaProvider(phone, text) {
    if (!WA_GATEWAY_URL) {
        return {
            delivered: true,
            providerMessageId: `ws-local-${Date.now()}-${phone}`,
        };
    }

    const response = await fetch(WA_GATEWAY_URL, {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
            ...(WA_GATEWAY_TOKEN ? { Authorization: WA_GATEWAY_TOKEN } : {}),
        },
        body: JSON.stringify({
            target: phone,
            message: text,
        }),
    });

    const body = await response.json().catch(() => null);
    if (!response.ok) {
        return {
            delivered: false,
            errorMessage: body?.message || `HTTP ${response.status}`,
        };
    }

    return {
        delivered: true,
        providerMessageId: body?.id ?? body?.messageId ?? `wa-${Date.now()}`,
    };
}

/**
 * Menangani event notification:whatsapp:dispatch dan menyiarkannya ke klien WebSocket terhubung.
 */
async function handleDispatchEvent(socket, rawMessage) {
    const secretValid = !BRIDGE_SECRET || rawMessage.secret === BRIDGE_SECRET;
    if (!secretValid) {
        socket.send(
            JSON.stringify({
                type: "notification:whatsapp:error",
                message: "Token autentikasi WebSocket tidak valid.",
            }),
        );
        return;
    }

    const payload = rawMessage.data;
    const recipients = Array.isArray(payload?.recipients) ? payload.recipients : [];
    const text = typeof payload?.formattedWhatsAppText === "string" ? payload.formattedWhatsAppText : "";
    const sentAt = new Date().toISOString();

    const deliveries = [];
    for (const recipient of recipients) {
        const outcome = await sendWhatsAppViaProvider(recipient.phone, text);
        deliveries.push({
            recipientId: recipient.recipientId,
            recipientName: recipient.name,
            recipientRole: recipient.role,
            phone: recipient.phone,
            delivered: outcome.delivered,
            providerMessageId: outcome.providerMessageId,
            errorMessage: outcome.errorMessage,
            sentAt,
        });
    }

    const broadcastMessage = JSON.stringify({
        type: "notification:whatsapp:result",
        notificationId: payload?.notificationId,
        code: payload?.code,
        eventType: payload?.eventType,
        targetRoles: payload?.targetRoles ?? ["SUPER_ADMIN", "ADMIN_LTMNU"],
        deliveries,
        timestamp: sentAt,
    });

    for (const client of wss.clients) {
        if (client.readyState === client.OPEN) {
            client.send(broadcastMessage);
        }
    }
}

wss.on("connection", (socket) => {
    socket.on("message", async (data) => {
        try {
            const parsed = JSON.parse(String(data));
            if (parsed?.type === "notification:whatsapp:dispatch") {
                await handleDispatchEvent(socket, parsed);
            }
        } catch {
            socket.send(
                JSON.stringify({
                    type: "notification:whatsapp:error",
                    message: "Format pesan WebSocket tidak valid.",
                }),
            );
        }
    });
});

console.log(`WebSocket WhatsApp bridge aktif di ws://localhost:${PORT}`);