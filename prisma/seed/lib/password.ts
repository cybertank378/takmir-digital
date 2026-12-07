import { hash } from "@node-rs/argon2";

const MIN_PASSWORD_LENGTH = 12;
// Numeric value 2 corresponds to Argon2id in @node-rs/argon2 (avoids const enum under isolatedModules).
const ARGON2ID_ALGORITHM = 2;

/**
 * Hashes passwords using Argon2id with OWASP / security.md minimum parameters:
 * memory >= 64 MiB (65536 KiB), iterations >= 3, parallelism = 1.
 */
export async function hashPasswordArgon2id(plainPassword: string): Promise<string> {
  if (plainPassword.length < MIN_PASSWORD_LENGTH) {
    throw new Error(`Password minimal ${MIN_PASSWORD_LENGTH} karakter sesuai kebijakan keamanan.`);
  }

  return hash(plainPassword, {
    algorithm: ARGON2ID_ALGORITHM,
    memoryCost: 65536,
    timeCost: 3,
    parallelism: 1,
  });
}
