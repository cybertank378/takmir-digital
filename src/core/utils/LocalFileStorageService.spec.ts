import { mkdtemp, rm } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { LocalFileStorageService } from "@/core/utils/LocalFileStorageService";

describe("LocalFileStorageService", () => {
  let tempDir = "";
  let storage: LocalFileStorageService;

  beforeAll(async () => {
    tempDir = await mkdtemp(path.join(os.tmpdir(), "takmir-storage-test-"));
    storage = new LocalFileStorageService(tempDir);
  });

  afterAll(async () => {
    if (tempDir) {
      await rm(tempDir, { recursive: true, force: true });
    }
  });

  it("saves, reads, and removes files using UUID storageKey", async () => {
    // Arrange
    const bytes = new Uint8Array([0xff, 0xd8, 0xff, 0xe0]);

    // Act
    const saved = await storage.save(bytes, "jpg");
    const readBack = await storage.read(saved.storageKey);

    // Assert
    expect(saved.storageKey).toMatch(/^[a-f0-9-]+\.jpg$/);
    expect(saved.sizeBytes).toBe(4);
    expect(readBack).toEqual(bytes);

    await storage.remove(saved.storageKey);
    expect(await storage.read(saved.storageKey)).toBeNull();
  });

  it("rejects path traversal attempts on read/remove", async () => {
    // Act & Assert
    await expect(storage.read("../.env")).rejects.toThrow(/traversal|Invalid/i);
    await expect(storage.remove("../../etc/passwd")).rejects.toThrow(/traversal|Invalid/i);
    await expect(storage.save(new Uint8Array([1]), "jpg/../sh")).rejects.toThrow(/Invalid/i);
  });
});
