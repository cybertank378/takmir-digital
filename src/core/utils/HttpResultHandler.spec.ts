import { describe, expect, it } from "vitest";
import { err, ok } from "@/core/base/Result";
import { ForbiddenError, NotFoundError } from "@/core/errors/DomainError";
import { ValidationError } from "@/core/errors/ValidationError";
import { resultToHttpResponse } from "@/core/utils/HttpResultHandler";

describe("resultToHttpResponse", () => {
  it("maps Ok result to JSON response with custom status", async () => {
    // Arrange
    const result = ok({ id: "user-1" });

    // Act
    const response = resultToHttpResponse(result, 201);
    const body = await response.json();

    // Assert
    expect(response.status).toBe(201);
    expect(body).toEqual({ ok: true, data: { id: "user-1" } });
  });

  it("maps ValidationError to 400 with fieldErrors", async () => {
    // Arrange
    const result = err(
      new ValidationError("Input tidak valid", {
        email: ["Email wajib diisi"],
      }),
    );

    // Act
    const response = resultToHttpResponse(result);
    const body = await response.json();

    // Assert
    expect(response.status).toBe(400);
    expect(body).toEqual({
      ok: false,
      code: "VALIDATION_ERROR",
      message: "Input tidak valid",
      fieldErrors: { email: ["Email wajib diisi"] },
    });
  });

  it("maps DomainError subclasses without leaking stack traces", async () => {
    // Arrange
    const forbidden = resultToHttpResponse(err(new ForbiddenError("Akses ditolak")));
    const notFound = resultToHttpResponse(err(new NotFoundError("Tidak ditemukan")));

    // Act & Assert
    expect(forbidden.status).toBe(403);
    expect(await forbidden.json()).toEqual({
      ok: false,
      code: "FORBIDDEN",
      message: "Akses ditolak",
    });
    expect(notFound.status).toBe(404);
  });
});
