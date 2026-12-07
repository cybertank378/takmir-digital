import { describe, expect, it } from "vitest";
import { z } from "zod";
import { AppError } from "@/core/errors/AppError";
import {
  ConflictError,
  DomainError,
  ForbiddenError,
  NotFoundError,
  OptimisticLockError,
  UnauthorizedError,
} from "@/core/errors/DomainError";
import { handleZodError } from "@/core/errors/handleZodError";
import { ValidationError } from "@/core/errors/ValidationError";

describe("DomainError hierarchy", () => {
  it("constructs ValidationError with status 400 and fieldErrors", () => {
    // Arrange
    const fieldErrors = { name: ["Nama masjid wajib diisi"] };

    // Act
    const error = new ValidationError("Validasi gagal", fieldErrors);

    // Assert
    expect(error).toBeInstanceOf(Error);
    expect(error).toBeInstanceOf(DomainError);
    expect(error).toBeInstanceOf(ValidationError);
    expect(error.code).toBe("VALIDATION_ERROR");
    expect(error.statusCode).toBe(400);
    expect(error.fieldErrors).toEqual(fieldErrors);
  });

  it("constructs UnauthorizedError, ForbiddenError, NotFoundError, ConflictError, and OptimisticLockError with expected HTTP codes", () => {
    // Arrange & Act
    const unauthorized = new UnauthorizedError();
    const forbidden = new ForbiddenError("Akses ditolak");
    const notFound = new NotFoundError("Masjid tidak ditemukan");
    const conflict = new ConflictError("Email sudah terdaftar");
    const lockError = new OptimisticLockError();

    // Assert
    expect(unauthorized.statusCode).toBe(401);
    expect(unauthorized.code).toBe("UNAUTHORIZED");
    expect(forbidden.statusCode).toBe(403);
    expect(forbidden.code).toBe("FORBIDDEN");
    expect(notFound.statusCode).toBe(404);
    expect(notFound.code).toBe("NOT_FOUND");
    expect(conflict.statusCode).toBe(409);
    expect(conflict.code).toBe("CONFLICT");
    expect(lockError.statusCode).toBe(409);
    expect(lockError.code).toBe("OPTIMISTIC_LOCK_ERROR");
  });

  it("constructs AppError for unexpected infrastructure failures", () => {
    // Arrange & Act
    const error = new AppError("INTERNAL_ERROR", "Koneksi database terputus", 503);

    // Assert
    expect(error).toBeInstanceOf(Error);
    expect(error.code).toBe("INTERNAL_ERROR");
    expect(error.statusCode).toBe(503);
    expect(error.message).toBe("Koneksi database terputus");
  });

  it("maps ZodError into ValidationError with field-level messages", () => {
    // Arrange
    const schema = z.object({
      email: z.string().email("Format email tidak valid"),
      password: z.string().min(12, "Password minimal 12 karakter"),
    });
    const parsed = schema.safeParse({ email: "bukan-email", password: "123" });
    if (parsed.success) {
      throw new Error("Expected schema validation to fail");
    }

    // Act
    const validationError = handleZodError(parsed.error);

    // Assert
    expect(validationError).toBeInstanceOf(ValidationError);
    expect(validationError.statusCode).toBe(400);
    expect(validationError.fieldErrors.email).toContain("Format email tidak valid");
    expect(validationError.fieldErrors.password).toContain("Password minimal 12 karakter");
  });

  it("groups multiple Zod issues on the same field and maps root-level errors to _root", () => {
    // Arrange
    const schema = z
      .string()
      .min(5, "Minimal 5 karakter")
      .regex(/^[a-z]+$/, "Hanya huruf kecil");
    const parsed = schema.safeParse("12");
    if (parsed.success) {
      throw new Error("Expected schema validation to fail");
    }

    // Act
    const validationError = handleZodError(parsed.error);

    // Assert
    expect(validationError.fieldErrors._root).toEqual(["Minimal 5 karakter", "Hanya huruf kecil"]);
  });
});
