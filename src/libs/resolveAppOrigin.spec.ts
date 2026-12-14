import { describe, expect, it } from "vitest";
import { resolvePublicAppOrigin } from "@/libs/resolveAppOrigin";

describe("resolvePublicAppOrigin", () => {
  it("prefers NEXT_PUBLIC_APP_URL when configured to a production domain", () => {
    expect(
      resolvePublicAppOrigin("https://mosque.aksaventra.ai.id/", "https://other.example.com"),
    ).toBe("https://mosque.aksaventra.ai.id");
  });

  it("overrides stale localhost build-time env with browser origin on a live domain", () => {
    expect(resolvePublicAppOrigin("http://localhost:3001", "https://mosque.aksaventra.ai.id")).toBe(
      "https://mosque.aksaventra.ai.id",
    );
  });

  it("prefers actual browser localhost port over mismatched localhost env port", () => {
    expect(resolvePublicAppOrigin("http://localhost:3001", "http://localhost:3006")).toBe(
      "http://localhost:3006",
    );
  });

  it("falls back to browser origin when env is empty", () => {
    expect(resolvePublicAppOrigin("", "https://mosque.aksaventra.ai.id")).toBe(
      "https://mosque.aksaventra.ai.id",
    );
  });
});
