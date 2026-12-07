import type { AccountStatus, UserRole } from "@prisma/client";
import { logSeedInfo, logSeedWarn } from "../lib/logger";
import { hashPasswordArgon2id } from "../lib/password";

export interface SuperAdminSeedClient {
  user: {
    upsert(args: {
      where: { email: string };
      update: {
        name: string;
        username: string;
        role: UserRole;
        status: AccountStatus;
      };
      create: {
        name: string;
        email: string;
        username: string;
        passwordHash: string;
        role: UserRole;
        status: AccountStatus;
        emailVerifiedAt: Date;
      };
    }): Promise<unknown>;
  };
}

export async function seedSuperAdmin(
  client: SuperAdminSeedClient,
  env: NodeJS.ProcessEnv,
): Promise<boolean> {
  const email = env.SEED_SUPER_ADMIN_EMAIL?.trim();
  const username = env.SEED_SUPER_ADMIN_USERNAME?.trim();
  const name = env.SEED_SUPER_ADMIN_NAME?.trim();
  const password = env.SEED_SUPER_ADMIN_PASSWORD;

  if (!email || !username || !name || !password) {
    logSeedWarn(
      "Skipping SUPER_ADMIN seed: SEED_SUPER_ADMIN_* environment variables are not fully configured.",
    );
    return false;
  }

  const passwordHash = await hashPasswordArgon2id(password);

  await client.user.upsert({
    where: { email },
    update: {
      name,
      username,
      role: "SUPER_ADMIN",
      status: "AKTIF",
    },
    create: {
      name,
      email,
      username,
      passwordHash,
      role: "SUPER_ADMIN",
      status: "AKTIF",
      emailVerifiedAt: new Date(),
    },
  });

  logSeedInfo(`Super Admin ensured for username "${username}".`);
  return true;
}
