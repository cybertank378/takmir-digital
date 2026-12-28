import { describe, expect, it } from "vitest";
import { err, ok } from "@/core/base/Result";
import { ForbiddenError, NotFoundError } from "@/core/errors/DomainError";
import { ValidationError } from "@/core/errors/ValidationError";
import { resultToHttpResponse } from "@/core/utils/HttpResultHandler";

function expectNoStoreHeaders(response: Response): void {
  expect(response.headers.get("Cache-Control")).toBe(
    "no-store, no-cache, must-revalidate, proxy-revalidate, max-age=0",
  );
  expect(response.headers.get("CDN-Cache-Control")).toBe("no-store");
  expect(response.headers.get("Pragma")).toBe("no-cache");
  expect(response.headers.get("Expires")).toBe("0");
}

describe("resultToHttpResponse", () => {
  it("maps Ok result to JSON response with custom status and no-store headers", async () => {
    // Arrange
    const result = ok({ id: "user-1" });

    // Act
    const response = resultToHttpResponse(result, 201);
    const body = await response.json();

    // Assert
    expect(response.status).toBe(201);
    expect(body).toEqual({ ok: true, data: { id: "user-1" } });
    expectNoStoreHeaders(response);
  });

  it("maps ValidationError to 400 with fieldErrors and no-store headers", async () => {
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
    expectNoStoreHeaders(response);
  });

  it("maps DomainError subclasses without leaking stack traces and sets no-store headers", async () => {
    // Arrange
    const forbiddenResult = err(new ForbiddenError("Akses ditolak"));
    const notFoundResult = err(new NotFoundError("Tidak ditemukan"));

    // Act
    const forbidden = resultToHttpResponse(forbiddenResult);
    const notFound = resultToHttpResponse(notFoundResult);

    // Assert
    expect(forbidden.status).toBe(403);
    expect(await forbidden.json()).toEqual({
      ok: false,
      code: "FORBIDDEN",
      message: "Akses ditolak",
    });
    expectNoStoreHeaders(forbidden);

    expect(notFound.status).toBe(404);
    expectNoStoreHeaders(notFound);
  });
});
