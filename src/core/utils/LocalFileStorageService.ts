import { randomUUID } from "node:crypto";
import { mkdir, readFile, unlink, writeFile } from "node:fs/promises";
import path from "node:path";
import type { FileStorageInterface, StoredFileResult } from "@/core/utils/FileStorageInterface";

const SAFE_KEY_REGEX = /^[a-f0-9-]+\.[a-z0-9]+$/i;

export class LocalFileStorageService implements FileStorageInterface {
  private readonly rootDir: string;

  constructor(rootDir = process.env.STORAGE_ROOT ?? "storage/uploads") {
    this.rootDir = path.resolve(/*turbopackIgnore: true*/ rootDir);
  }

  private resolveSafePath(storageKey: string): string {
    if (!SAFE_KEY_REGEX.test(storageKey)) {
      throw new Error("Invalid storageKey: path traversal detected");
    }

    const resolved = path.resolve(/*turbopackIgnore: true*/ this.rootDir, storageKey);
    const rootWithSep = this.rootDir.endsWith(path.sep)
      ? this.rootDir
      : `${this.rootDir}${path.sep}`;

    if (!resolved.startsWith(rootWithSep)) {
      throw new Error("Resolved path escapes storage root");
    }

    return resolved;
  }

  async save(buffer: Uint8Array, extension: string): Promise<StoredFileResult> {
    const cleanExt = extension.replace(/^\./, "").toLowerCase();
    if (!/^[a-z0-9]+$/.test(cleanExt)) {
      throw new Error("Invalid file extension");
    }

    await mkdir(this.rootDir, { recursive: true });
    const storageKey = `${randomUUID()}.${cleanExt}`;
    const targetPath = this.resolveSafePath(storageKey);

    await writeFile(targetPath, buffer);
    return {
      storageKey,
      sizeBytes: buffer.byteLength,
    };
  }

  async read(storageKey: string): Promise<Uint8Array | null> {
    const targetPath = this.resolveSafePath(storageKey);
    try {
      const data = await readFile(targetPath);
      return new Uint8Array(data);
    } catch {
      return null;
    }
  }

  async remove(storageKey: string): Promise<void> {
    const targetPath = this.resolveSafePath(storageKey);
    try {
      await unlink(targetPath);
    } catch {
      // Ignore missing file on cleanup
    }
  }
}
