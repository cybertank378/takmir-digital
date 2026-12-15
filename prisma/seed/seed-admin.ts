import "dotenv/config";
import { createInterface } from "node:readline/promises";
import { hashPasswordArgon2id } from "./lib/password";
import { createSeedPrismaClient } from "./lib/prisma";

interface AdminAccountInput {
    readonly role: "SUPER_ADMIN" | "ADMIN_LTMNU";
    readonly name: string;
    readonly username: string;
    readonly email: string;
    readonly password: string;
}

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const USERNAME_REGEX = /^[a-zA-Z0-9._-]{3,32}$/;

async function promptText(
    label: string,
    defaultValue: string,
    validate?: (value: string) => string | null,
): Promise<string> {
    while (true) {
        const rl = createInterface({
            input: process.stdin,
            output: process.stdout,
        });

        let answer = "";
        try {
            answer = await rl.question(`${label} [${defaultValue}]: `);
        } finally {
            rl.close();
        }

        const trimmed = answer.trim();
        const resolved = trimmed.length > 0 ? trimmed : defaultValue;

        if (validate) {
            const error = validate(resolved);
            if (error) {
                console.warn(`${error}\n`);
                continue;
            }
        }

        return resolved;
    }
}

function promptHidden(label: string): Promise<string> {
    return new Promise((resolve, reject) => {
        const stdin = process.stdin;
        const stdout = process.stdout;

        stdout.write(label);

        if (!stdin.isTTY) {
            let fallback = "";
            stdin.setEncoding("utf8");
            stdin.resume();
            const onData = (chunk: string) => {
                fallback += chunk;
                if (fallback.includes("\n")) {
                    stdin.pause();
                    stdin.removeListener("data", onData);
                    resolve(fallback.trim());
                }
            };
            stdin.on("data", onData);
            return;
        }

        let value = "";
        stdin.setRawMode(true);
        stdin.resume();
        stdin.setEncoding("utf8");

        const cleanup = () => {
            stdin.setRawMode(false);
            stdin.pause();
            stdin.removeListener("data", onData);
        };

        const onData = (chunk: string) => {
            for (const char of chunk) {
                if (char === "\u0003") {
                    cleanup();
                    stdout.write("\n");
                    reject(new Error("Proses seeding dibatalkan oleh pengguna."));
                    return;
                }
                if (char === "\r" || char === "\n") {
                    cleanup();
                    stdout.write("\n");
                    resolve(value);
                    return;
                }
                if (char === "\u0008" || char === "\u007f") {
                    if (value.length > 0) {
                        value = value.slice(0, -1);
                        stdout.write("\b \b");
                    }
                    continue;
                }
                if (char >= " ") {
                    value += char;
                    stdout.write("*");
                }
            }
        };

        stdin.on("data", onData);
    });
}

async function promptPasswordConfirmed(roleLabel: string): Promise<string> {
    while (true) {
        const password = await promptHidden(`Password ${roleLabel} (min. 10 karakter): `);
        if (password.length < 10) {
            console.warn("Password terlalu pendek. Minimal 10 karakter.\n");
            continue;
        }

        const confirm = await promptHidden(`Konfirmasi Password ${roleLabel}: `);
        if (password !== confirm) {
            console.warn("Konfirmasi password tidak cocok. Silakan ulangi.\n");
            continue;
        }

        return password;
    }
}

async function collectAccountInput(
    role: "SUPER_ADMIN" | "ADMIN_LTMNU",
    defaults: { readonly name: string; readonly username: string; readonly email: string },
): Promise<AdminAccountInput> {
    console.info(`\n--- Konfigurasi Akun ${role} ---`);

    const name = await promptText("Nama Lengkap", defaults.name, (val) =>
        val.length < 3 ? "Nama lengkap minimal 3 karakter." : null,
    );

    const username = await promptText("Username", defaults.username, (val) =>
        USERNAME_REGEX.test(val)
            ? null
            : "Username harus 3-32 karakter (huruf, angka, titik, underscore, atau strip).",
    );

    const email = (
        await promptText("Email", defaults.email, (val) =>
            EMAIL_REGEX.test(val) ? null : "Format email tidak valid.",
        )
    )
        .trim()
        .toLowerCase();

    const password = await promptPasswordConfirmed(role);

    return { role, name, username, email, password };
}

async function seedAdminAccounts() {
    const prisma = createSeedPrismaClient();

    try {
        const superAdmin = await collectAccountInput("SUPER_ADMIN", {
            name: "Super Admin TakmirDigital",
            username: "superadmin",
            email: "superadmin@takmirdigital.id",
        });

        const adminLtmnu = await collectAccountInput("ADMIN_LTMNU", {
            name: "Admin LTMNU Kota Tangerang",
            username: "admin_ltmnu",
            email: "admin.ltmnu@takmirdigital.id",
        });

        const accounts: readonly AdminAccountInput[] = [superAdmin, adminLtmnu];
        const now = new Date();
        const seeded: Array<{ role: string; username: string; email: string }> = [];

        for (const acc of accounts) {
            const passwordHash = await hashPasswordArgon2id(acc.password);

            await prisma.user.upsert({
                where: { email: acc.email },
                update: {
                    name: acc.name,
                    username: acc.username,
                    passwordHash,
                    role: acc.role,
                    status: "AKTIF",
                    mosqueId: null,
                    emailVerifiedAt: now,
                },
                create: {
                    name: acc.name,
                    email: acc.email,
                    username: acc.username,
                    passwordHash,
                    role: acc.role,
                    status: "AKTIF",
                    mosqueId: null,
                    emailVerifiedAt: now,
                },
            });

            seeded.push({
                role: acc.role,
                username: acc.username,
                email: acc.email,
            });
        }

        console.info("\n[seed:admin] Berhasil menyimpan akun admin:", seeded);
    } finally {
        await prisma.$disconnect();
    }
}

seedAdminAccounts().catch((error: unknown) => {
    console.error("[seed:admin] Gagal:", error);
    process.exitCode = 1;
});