import { describe, expect, it } from "vitest";
import { BaseEntity } from "@/core/base/BaseEntity";
import { BaseValueObject } from "@/core/base/BaseValueObject";

class SampleEntity extends BaseEntity<{ readonly name: string }> {
  constructor(id: string, name: string) {
    super(id, { name });
  }

  get name(): string {
    return this.props.name;
  }
}

class SampleCode extends BaseValueObject<{ readonly code: string }> {
  constructor(code: string) {
    super({ code });
  }
}

describe("BaseEntity & BaseValueObject", () => {
  it("compares entities by id", () => {
    // Arrange
    const first = new SampleEntity("id-1", "Masjid A");
    const sameId = new SampleEntity("id-1", "Masjid B");
    const otherId = new SampleEntity("id-2", "Masjid A");

    // Act & Assert
    expect(first.name).toBe("Masjid A");
    expect(first.equals(sameId)).toBe(true);
    expect(first.equals(otherId)).toBe(false);
    expect(first.equals(undefined)).toBe(false);
  });

  it("compares value objects by structural value", () => {
    // Arrange
    const codeA1 = new SampleCode("367101");
    const codeA2 = new SampleCode("367101");
    const codeB = new SampleCode("367102");

    // Act & Assert
    expect(codeA1.equals(codeA2)).toBe(true);
    expect(codeA1.equals(codeB)).toBe(false);
    expect(codeA1.equals(undefined)).toBe(false);
  });
});
