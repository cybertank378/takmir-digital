import { describe, expect, it } from "vitest";
import { Coordinates } from "@/modules/mosques/domain/value-objects/Coordinates";

describe("Coordinates Value Object", () => {
  it("accepts valid Kota Tangerang coordinates", () => {
    // Arrange & Act
    const res = Coordinates.create(-6.178306, 106.631889);

    // Assert
    expect(res.ok).toBe(true);
    if (res.ok) {
      expect(res.value.value).toEqual({
        latitude: -6.178306,
        longitude: 106.631889,
      });
    }
  });

  it("rejects out-of-range latitude/longitude and (0, 0)", () => {
    // Act & Assert
    expect(Coordinates.create(-91, 106.6).ok).toBe(false);
    expect(Coordinates.create(91, 106.6).ok).toBe(false);
    expect(Coordinates.create(-6.1, -181).ok).toBe(false);
    expect(Coordinates.create(-6.1, 181).ok).toBe(false);
    expect(Coordinates.create(0, 0).ok).toBe(false);
  });
});
