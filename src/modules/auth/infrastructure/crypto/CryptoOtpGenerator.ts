import { createHash, randomInt, timingSafeEqual } from "node:crypto";
import type { OtpGeneratorPort } from "@/modules/auth/domain/interfaces/AuthPorts";

export class CryptoOtpGenerator implements OtpGeneratorPort {
  generateSixDigitOtp(): string {
    return String(randomInt(100000, 1000000));
  }

  hashOtp(otp: string): string {
    return createHash("sha256").update(otp.trim(), "utf8").digest("hex");
  }

  verifyOtpHash(otp: string, expectedHash: string): boolean {
    const actualHash = this.hashOtp(otp);
    const actualBuf = Buffer.from(actualHash, "hex");
    const expectedBuf = Buffer.from(expectedHash, "hex");

    if (actualBuf.length === 0 || actualBuf.length !== expectedBuf.length) {
      return false;
    }

    return timingSafeEqual(actualBuf, expectedBuf);
  }
}
