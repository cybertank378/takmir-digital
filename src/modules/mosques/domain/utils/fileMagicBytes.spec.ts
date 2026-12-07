import { describe, expect, it } from "vitest";
import { detectMagicFileType } from "@/modules/mosques/domain/utils/fileMagicBytes";

describe("detectMagicFileType", () => {
  it("detects JPEG, PNG, WebP, and PDF from magic bytes", () => {
    const jpeg = new Uint8Array([0xff, 0xd8, 0xff, 0xe0, 0x00]);
    const png = new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
    const webp = new Uint8Array([
      0x52, 0x49, 0x46, 0x46, 0x00, 0x00, 0x00, 0x00, 0x57, 0x45, 0x42, 0x50,
    ]);
    const pdf = new Uint8Array([0x25, 0x50, 0x44, 0x46, 0x2d]);

    expect(detectMagicFileType(jpeg)).toEqual({
      mimeType: "image/jpeg",
      extension: "jpg",
    });
    expect(detectMagicFileType(png)).toEqual({
      mimeType: "image/png",
      extension: "png",
    });
    expect(detectMagicFileType(webp)).toEqual({
      mimeType: "image/webp",
      extension: "webp",
    });
    expect(detectMagicFileType(pdf)).toEqual({
      mimeType: "application/pdf",
      extension: "pdf",
    });
  });

  it("rejects spoofed text/script payloads or truncated buffers", () => {
    const svgScript = new TextEncoder().encode("<svg><script>alert(1)</script></svg>");
    const tooShort = new Uint8Array([0xff, 0xd8]);

    expect(detectMagicFileType(svgScript)).toBeNull();
    expect(detectMagicFileType(tooShort)).toBeNull();
  });
});
