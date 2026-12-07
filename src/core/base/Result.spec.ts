import { describe, expect, it } from "vitest";
import { err, flatMapResult, isErr, isOk, mapResult, ok, type Result } from "@/core/base/Result";

describe("Result<T, E>", () => {
  it("creates an Ok result and narrows types via isOk", () => {
    // Arrange
    const payload = { id: "masjid-01", name: "Masjid Agung Al-Ittihad" };

    // Act
    const result: Result<typeof payload, string> = ok(payload);

    // Assert
    expect(result.ok).toBe(true);
    expect(isOk(result)).toBe(true);
    expect(isErr(result)).toBe(false);
    if (result.ok) {
      expect(result.value).toEqual(payload);
    }
  });

  it("creates an Err result and narrows types via isErr", () => {
    // Arrange
    const errorMessage = "Data masjid tidak ditemukan";

    // Act
    const result: Result<number, string> = err(errorMessage);

    // Assert
    expect(result.ok).toBe(false);
    expect(isErr(result)).toBe(true);
    expect(isOk(result)).toBe(false);
    if (!result.ok) {
      expect(result.error).toBe(errorMessage);
    }
  });

  it("transforms Ok values with mapResult and preserves Err values", () => {
    // Arrange
    const success = ok(10);
    const failure: Result<number, string> = err("GAGAL");

    // Act
    const mappedSuccess = mapResult(success, (value: number) => value * 2);
    const mappedFailure = mapResult(failure, (value: number) => value * 2);

    // Assert
    expect(mappedSuccess).toEqual(ok(20));
    expect(mappedFailure).toEqual(err("GAGAL"));
  });

  it("chains computations with flatMapResult", () => {
    // Arrange
    const divide = (a: number, b: number): Result<number, string> =>
      b === 0 ? err("DIVISION_BY_ZERO") : ok(a / b);
    const initialErr: Result<number, string> = err("INITIAL_ERROR");

    // Act
    const chainedOk = flatMapResult(ok(20), (n) => divide(n, 4));
    const chainedErr = flatMapResult(ok(20), (n) => divide(n, 0));
    const skippedErr = flatMapResult(initialErr, (n: number) => divide(n, 2));

    // Assert
    expect(chainedOk).toEqual(ok(5));
    expect(chainedErr).toEqual(err("DIVISION_BY_ZERO"));
    expect(skippedErr).toEqual(err("INITIAL_ERROR"));
  });
});
