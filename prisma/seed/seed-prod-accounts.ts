import "dotenv/config";
import { createInterface } from "node:readline/promises";
import { hashPasswordArgon2id } from "./lib/password";
import { createSeedPrismaClient } from "./lib/prisma";

interface ProdAccountInput {
  readonly role: "SUPER_ADMIN" | "ADMIN_LTMNU";
  readonly name: string;
  readonly username: string;
  readonly email: string;
  readonly phone: string | null;
  readonly password: string;
}

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const USERNAME_REGEX = /^[a-zA-Z0-9._-]{4,30}$/;
const PHONE_REGEX = /^(\+62|62|0)8[0-9]{7,13}$/;
const UPPERCASE_REGEX = /[A-Z]/;
const DIGIT_REGEX = /[0-9]/;
const SPECIAL_CHAR_REGEX = /[^A-Za-z0-9]/;

function validateProdPassword(password: string): string | null {
  if (password.length < 8) {
    return "Password production minimal 8 karakter.";
  }
  if (!UPPERCASE_REGEX.test(password)) {
    return "Password wajib mengandung minimal 1 huruf besar (A-Z).";
  }
  if (!DIGIT_REGEX.test(password)) {
    return "Password wajib mengandung minimal 1 angka (0-9).";
  }
  if (!SPECIAL_CHAR_REGEX.test(password)) {
    return "Password wajib mengandung minimal 1 karakter spesial (!@#$...).";
  }
  return null;
}

function normalizePhone(raw?: string | null): string | null {
  if (!raw?.trim()) return null;
  const cleaned = raw.replace(/[\s-]/g, "");
  if (!PHONE_REGEX.test(cleaned)) {
    throw new Error(
      `Format nomor WhatsApp tidak valid: "${raw}". Gunakan format 08xx atau 628xx (10-15 digit).`,
    );
  }
  if (cleaned.startsWith("+62")) {
    return `0${cleaned.slice(3)}`;
  }
  if (cleaned.startsWith("62")) {
    return `0${cleaned.slice(2)}`;
  }
  return cleaned;
}

function validateAccountInput(acc: ProdAccountInput): void {
  if (acc.name.trim().length < 3) {
    throw new Error(`[${acc.role}] Nama lengkap minimal 3 karakter.`);
  }
  if (!USERNAME_REGEX.test(acc.username)) {
    throw new Error(
      `[${acc.role}] Username "${acc.username}" harus 4-30 karakter (huruf, angka, titik, underscore, strip).`,
    );
  }
  if (!EMAIL_REGEX.test(acc.email)) {
    throw new Error(`[${acc.role}] Format email tidak valid: "${acc.email}".`);
  }
  const passErr = validateProdPassword(acc.password);
  if (passErr) {
    throw new Error(`[${acc.role}] ${passErr}`);
  }
}

function readAccountFromEnv(
  role: "SUPER_ADMIN" | "ADMIN_LTMNU",
  prefix: "SEED_SUPER_ADMIN" | "SEED_ADMIN_LTMNU",
  env: NodeJS.ProcessEnv,
): ProdAccountInput | null {
  const name = env[`${prefix}_NAME`]?.trim();
  const username = env[`${prefix}_USERNAME`]?.trim();
  const email = env[`${prefix}_EMAIL`]?.trim().toLowerCase();
  const password = env[`${prefix}_PASSWORD`];
  const phone = env[`${prefix}_PHONE`]?.trim();

  if (!name && !username && !email && !password) {
    return null;
  }

  if (!name || !username || !email || !password) {
    throw new Error(
      `Konfigurasi env ${prefix}_* belum lengkap. Pastikan ${prefix}_NAME, ${prefix}_USERNAME, ${prefix}_EMAIL, dan ${prefix}_PASSWORD terisi semua.`,
    );
  }

  const input: ProdAccountInput = {
    role,
    name,
    username,
    email,
    phone: normalizePhone(phone),
    password,
  };
  validateAccountInput(input);
  return input;
}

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
      const suffix = defaultValue ? ` [${defaultValue}]` : "";
      answer = await rl.question(`${label}${suffix}: `);
    } finally {
      rl.close();
    }

    const trimmed = answer.trim();
    const resolved = trimmed.length > 0 ? trimmed : defaultValue;

    if (validate) {
      const error = validate(resolved);
      if (error) {
        console.warn(`  ! ${error}\n`);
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
          reject(new Error("Proses seeding akun production dibatalkan oleh pengguna."));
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
    const password = await promptHidden(
      `Password ${roleLabel} (min. 8 karakter, 1 huruf besar, 1 angka, 1 simbol): `,
    );
    const error = validateProdPassword(password);
    if (error) {
      console.warn(`  ! ${error}\n`);
      continue;
    }

    const confirm = await promptHidden(`Konfirmasi Password ${roleLabel}: `);
    if (password !== confirm) {
      console.warn("  ! Konfirmasi password tidak cocok. Silakan ulangi.\n");
      continue;
    }

    return password;
  }
}

async function promptAccountInput(
  role: "SUPER_ADMIN" | "ADMIN_LTMNU",
  defaults: {
    readonly name: string;
    readonly username: string;
    readonly email: string;
    readonly phone: string;
  },
): Promise<ProdAccountInput> {
  console.info(`\n=== Konfigurasi Akun Production: ${role} ===`);

  const name = await promptText("Nama Lengkap", defaults.name, (val) =>
    val.length < 3 ? "Nama lengkap minimal 3 karakter." : null,
  );

  const username = await promptText("Username", defaults.username, (val) =>
    USERNAME_REGEX.test(val)
      ? null
      : "Username harus 4-30 karakter (huruf, angka, titik, underscore, atau strip).",
  );

  const email = (
    await promptText("Email", defaults.email, (val) =>
      EMAIL_REGEX.test(val) ? null : "Format email tidak valid.",
    )
  ).toLowerCase();

  const rawPhone = await promptText(
    "No. WhatsApp (opsional, untuk notifikasi WAHA, format 08xx)",
    defaults.phone,
    (val) => {
      if (!val.trim()) return null;
      const cleaned = val.replace(/[\s-]/g, "");
      return PHONE_REGEX.test(cleaned)
        ? null
        : "Format nomor WA tidak valid. Contoh: 081234567890 (atau kosongkan).";
    },
  );

  const password = await promptPasswordConfirmed(role);

  return {
    role,
    name,
    username,
    email,
    phone: normalizePhone(rawPhone),
    password,
  };
}

async function seedProductionAccounts() {
  const prisma = createSeedPrismaClient();

  try {
    const envSuperAdmin = readAccountFromEnv("SUPER_ADMIN", "SEED_SUPER_ADMIN", process.env);
    const envAdminLtmnu = readAccountFromEnv("ADMIN_LTMNU", "SEED_ADMIN_LTMNU", process.env);

    const superAdmin =
      envSuperAdmin ??
      (await promptAccountInput("SUPER_ADMIN", {
        name: "Super Admin LTMNU Kota Tangerang",
        username: "superadmin",
        email: "superadmin@ltmnutangerang.or.id",
        phone: "",
      }));

    const adminLtmnu =
      envAdminLtmnu ??
      (await promptAccountInput("ADMIN_LTMNU", {
        name: "Admin LTMNU Kota Tangerang",
        username: "admin_ltmnu",
        email: "admin@ltmnutangerang.or.id",
        phone: "",
      }));

    if (superAdmin.email === adminLtmnu.email || superAdmin.username === adminLtmnu.username) {
      throw new Error("Email dan username Super Admin tidak boleh sama dengan Admin LTMNU.");
    }

    const accounts: readonly ProdAccountInput[] = [superAdmin, adminLtmnu];
    const now = new Date();
    const summary: Array<{
      role: string;
      name: string;
      username: string;
      email: string;
      phone: string | null;
      action: "created" | "updated";
    }> = [];

    for (const acc of accounts) {
      const passwordHash = await hashPasswordArgon2id(acc.password);
      const existing = await prisma.user.findFirst({
        where: {
          OR: [{ email: acc.email }, { username: acc.username }],
        },
        select: { id: true, sessionVersion: true },
      });

      if (existing) {
        await prisma.user.update({
          where: { id: existing.id },
          data: {
            name: acc.name,
            email: acc.email,
            username: acc.username,
            phone: acc.phone,
            passwordHash,
            role: acc.role,
            status: "AKTIF",
            mosqueId: null,
            emailVerifiedAt: now,
            sessionVersion: existing.sessionVersion + 1,
          },
        });
        summary.push({
          role: acc.role,
          name: acc.name,
          username: acc.username,
          email: acc.email,
          phone: acc.phone,
          action: "updated",
        });
      } else {
        await prisma.user.create({
          data: {
            name: acc.name,
            email: acc.email,
            username: acc.username,
            phone: acc.phone,
            passwordHash,
            role: acc.role,
            status: "AKTIF",
            mosqueId: null,
            emailVerifiedAt: now,
          },
        });
        summary.push({
          role: acc.role,
          name: acc.name,
          username: acc.username,
          email: acc.email,
          phone: acc.phone,
          action: "created",
        });
      }
    }

    console.info("\n[db:seed:prod] Akun production berhasil disimpan:");
    console.table(summary);
  } finally {
    await prisma.$disconnect();
  }
}

seedProductionAccounts().catch((error: unknown) => {
  console.error("[db:seed:prod] Gagal:", error instanceof Error ? error.message : error);
  process.exitCode = 1;
});
