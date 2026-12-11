// scripts/wa-baileys-worker.mjs
import http from "node:http";
import { Boom } from "@hapi/boom";
import makeWASocket, {
    DisconnectReason,
    fetchLatestBaileysVersion,
    useMultiFileAuthState,
} from "@whiskeysockets/baileys";
import qrcode from "qrcode-terminal";

const WORKER_PORT = Number(process.env.WA_WORKER_PORT ?? 3090);
const AUTH_DIR = process.env.WA_AUTH_DIR ?? ".baileys-auth";
const GATEWAY_TOKEN = process.env.WA_GATEWAY_TOKEN ?? "";

let sock = null;
let isConnected = false;

function normalizeIndoPhoneDigits(rawPhone) {
    const digits = String(rawPhone ?? "").replace(/\D+/g, "");
    if (!digits) {
        return null;
    }
    if (digits.startsWith("0")) {
        return `62${digits.slice(1)}`;
    }
    if (digits.startsWith("8")) {
        return `62${digits}`;
    }
    return digits;
}

async function startWhatsAppSocket() {
    const { state, saveCreds } = await useMultiFileAuthState(AUTH_DIR);
    const { version } = await fetchLatestBaileysVersion();

    const client = makeWASocket({
        version,
        auth: state,
        markOnlineOnConnect: false,
    });

    sock = client;
    client.ev.on("creds.update", saveCreds);

    client.ev.on("connection.update", (update) => {
        const { connection, lastDisconnect, qr } = update;

        if (qr) {
            console.log("[WA WORKER] Scan QR berikut di WhatsApp -> Linked Devices:");
            qrcode.generate(qr, { small: true });
        }

        if (connection === "open") {
            isConnected = true;
            console.log("[WA WORKER] Terhubung ke WhatsApp Web.");
        } else if (connection === "close") {
            isConnected = false;
            const statusCode =
                lastDisconnect?.error instanceof Boom
                    ? lastDisconnect.error.output?.statusCode
                    : undefined;
            const shouldReconnect = statusCode !== DisconnectReason.loggedOut;
            console.warn(
                `[WA WORKER] Koneksi tertutup (kode: ${statusCode ?? "unknown"}). Reconnect: ${shouldReconnect}`,
            );
            if (shouldReconnect) {
                setTimeout(() => {
                    void startWhatsAppSocket();
                }, 2500);
            }
        }
    });
}

function readJsonBody(req) {
    return new Promise((resolve, reject) => {
        let raw = "";
        req.on("data", (chunk) => {
            raw += String(chunk);
        });
        req.on("end", () => {
            try {
                resolve(raw ? JSON.parse(raw) : {});
            } catch (err) {
                reject(err);
            }
        });
        req.on("error", reject);
    });
}

const server = http.createServer(async (req, res) => {
    res.setHeader("Content-Type", "application/json; charset=utf-8");

    const pathname =
        new URL(req.url ?? "/", `http://localhost:${WORKER_PORT}`).pathname.replace(/\/+$/, "") ||
        "/";

    if (req.method === "GET" && pathname === "/health") {
        res.writeHead(200);
        res.end(JSON.stringify({ ok: true, connected: isConnected }));
        return;
    }

    if (req.method !== "POST" || pathname !== "/send-message") {
        res.writeHead(404);
        res.end(
            JSON.stringify({
                ok: false,
                message: "Endpoint tidak ditemukan.",
                method: req.method,
                pathname,
            }),
        );
        return;
    }

    if (GATEWAY_TOKEN) {
        const authHeader = req.headers.authorization ?? "";
        const expectedBearer = GATEWAY_TOKEN.startsWith("Bearer ")
            ? GATEWAY_TOKEN
            : `Bearer ${GATEWAY_TOKEN}`;
        if (authHeader !== expectedBearer && authHeader !== GATEWAY_TOKEN) {
            res.writeHead(401);
            res.end(JSON.stringify({ ok: false, message: "Token WA gateway tidak valid." }));
            return;
        }
    }

    if (!sock || !isConnected) {
        res.writeHead(503);
        res.end(JSON.stringify({ ok: false, message: "Sesi WhatsApp belum terhubung." }));
        return;
    }

    try {
        const body = await readJsonBody(req);
        const target = body.target ?? body.phone;
        const message = String(body.message ?? "");
        const digits = normalizeIndoPhoneDigits(target);

        if (!digits || !message.trim()) {
            res.writeHead(400);
            res.end(JSON.stringify({ ok: false, message: "Nomor tujuan dan pesan wajib diisi." }));
            return;
        }

        const checks = await sock.onWhatsApp(digits);
        const registered = Array.isArray(checks) ? checks.find((item) => item.exists) : null;
        const jid = registered?.jid ?? `${digits}@s.whatsapp.net`;

        if (Array.isArray(checks) && checks.length > 0 && !registered) {
            console.warn(`[WA WORKER] Nomor ${digits} tidak terdaftar sebagai akun WhatsApp aktif.`);
        }

        const sent = await sock.sendMessage(jid, { text: message });
        const messageId = sent?.key?.id ?? `baileys-${Date.now()}`;
        console.log(`[WA WORKER] Pesan terkirim ke ${jid} (id: ${messageId})`);

        res.writeHead(200);
        res.end(
            JSON.stringify({
                ok: true,
                id: messageId,
                jid,
                existsOnWhatsApp: Boolean(registered),
            }),
        );
    } catch (err) {
        const errorMessage =
            err instanceof Error ? err.message : "Gagal mengirim pesan WhatsApp.";
        console.error(`[WA WORKER] Gagal mengirim pesan: ${errorMessage}`);
        res.writeHead(500);
        res.end(
            JSON.stringify({
                ok: false,
                message: errorMessage,
            }),
        );
    }
});

server.listen(WORKER_PORT, () => {
    console.log(`[WA WORKER] HTTP endpoint aktif di http://localhost:${WORKER_PORT}/send-message`);
    void startWhatsAppSocket();
});