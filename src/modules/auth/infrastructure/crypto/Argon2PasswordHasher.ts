import { hash, verify } from "@node-rs/argon2";
import type { PasswordHasherPort } from "@/core/application/ports/PasswordHasherPort";

// 2 = Argon2id in @node-rs/argon2 (avoids ambient const enum under isolatedModules)
const ARGON2ID_ALGORITHM = 2;

export class Argon2PasswordHasher implements PasswordHasherPort {
  async hash(plainPassword: string): Promise<string> {
    return hash(plainPassword, {
      algorithm: ARGON2ID_ALGORITHM,
      memoryCost: 65536,
      timeCost: 3,
      parallelism: 1,
    });
  }

  async verify(passwordHash: string, plainPassword: string): Promise<boolean> {
    try {
      return await verify(passwordHash, plainPassword);
    } catch {
      return false;
    }
  }
}
