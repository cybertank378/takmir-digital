import { describe, expect, it } from "vitest";
import { ConflictError, ForbiddenError, NotFoundError } from "@/core/errors/DomainError";
import { UserRole } from "@/libs/enums";
import { CreateReleaseNoteUseCase } from "@/modules/release-notes/application/usecases/CreateReleaseNoteUseCase";
import { DeleteReleaseNoteUseCase } from "@/modules/release-notes/application/usecases/DeleteReleaseNoteUseCase";
import { GetLatestReleaseNoteUseCase } from "@/modules/release-notes/application/usecases/GetLatestReleaseNoteUseCase";
import { ListReleaseNotesUseCase } from "@/modules/release-notes/application/usecases/ListReleaseNotesUseCase";
import { UpdateReleaseNoteUseCase } from "@/modules/release-notes/application/usecases/UpdateReleaseNoteUseCase";
import type { ReleaseNoteRepositoryPort } from "@/modules/release-notes/domain/interfaces/ReleaseNoteRepositoryPort";
import type { ReleaseNoteDTO } from "@/modules/release-notes/domain/types/ReleaseNoteTypes";
import type { AuthenticatedActor } from "@/security/Permissions";

function makeActor(role: AuthenticatedActor["role"]): AuthenticatedActor {
  return {
    userId: `user-${role.toLowerCase()}`,
    role,
    mosqueId: role === UserRole.PENGURUS_MASJID ? "mosque-1" : null,
    districtCode: role === UserRole.ADMIN_LTMNU ? "367101" : null,
    sessionVersion: 1,
    name: role,
    email: `${role.toLowerCase()}@takmirdigital.id`,
  };
}

function createInMemoryRepo() {
  const store = new Map<string, ReleaseNoteDTO>();
  let seq = 0;

  const repo: ReleaseNoteRepositoryPort = {
    async findLatestActive() {
      const active = Array.from(store.values())
        .filter((n) => n.isActive)
        .sort((a, b) => Date.parse(b.publishedAt) - Date.parse(a.publishedAt));
      return active[0] ?? null;
    },
    async findAll() {
      return Array.from(store.values());
    },
    async findById(id) {
      return store.get(id) ?? null;
    },
    async findByVersion(version) {
      return Array.from(store.values()).find((n) => n.version === version) ?? null;
    },
    async create(input, createdById) {
      seq += 1;
      const now = new Date().toISOString();
      const note: ReleaseNoteDTO = {
        id: `rn-${seq}`,
        version: input.version,
        title: input.title,
        highlights: [...input.highlights],
        isActive: input.isActive ?? true,
        publishedAt: (input.publishedAt ?? new Date()).toISOString(),
        createdById,
        createdAt: now,
        updatedAt: now,
      };
      store.set(note.id, note);
      return note;
    },
    async update(id, input) {
      const current = store.get(id);
      if (!current) throw new Error("Not found");
      const updated: ReleaseNoteDTO = {
        ...current,
        ...(input.version !== undefined ? { version: input.version } : {}),
        ...(input.title !== undefined ? { title: input.title } : {}),
        ...(input.highlights !== undefined ? { highlights: [...input.highlights] } : {}),
        ...(input.isActive !== undefined ? { isActive: input.isActive } : {}),
        updatedAt: new Date().toISOString(),
      };
      store.set(id, updated);
      return updated;
    },
    async delete(id) {
      store.delete(id);
    },
  };

  return {
    repo,
    getLatest: new GetLatestReleaseNoteUseCase(repo),
    list: new ListReleaseNotesUseCase(repo),
    create: new CreateReleaseNoteUseCase(repo),
    update: new UpdateReleaseNoteUseCase(repo),
    remove: new DeleteReleaseNoteUseCase(repo),
  };
}

describe("ReleaseNoteUseCases & RBAC", () => {
  it("allows only SUPER_ADMIN to list, create, update, and delete release notes", async () => {
    const { list, create, update, remove, getLatest } = createInMemoryRepo();
    const superAdmin = makeActor(UserRole.SUPER_ADMIN);
    const adminLtmnu = makeActor(UserRole.ADMIN_LTMNU);
    const pengurus = makeActor(UserRole.PENGURUS_MASJID);

    // Non-superadmin rejected with 403 Forbidden
    for (const actor of [adminLtmnu, pengurus]) {
      const listRes = await list.execute(actor);
      expect(listRes.ok).toBe(false);
      if (!listRes.ok) expect(listRes.error).toBeInstanceOf(ForbiddenError);

      const createRes = await create.execute(actor, {
        version: "2.0.0",
        title: "Update",
        highlights: ["Poin 1"],
      });
      expect(createRes.ok).toBe(false);
      if (!createRes.ok) expect(createRes.error).toBeInstanceOf(ForbiddenError);
    }

    // SUPER_ADMIN creates release note
    const created = await create.execute(superAdmin, {
      version: "2.0.0",
      title: "Pembaruan v2",
      highlights: ["Fitur draf offline", "Popup update"],
      isActive: true,
    });
    expect(created.ok).toBe(true);
    if (!created.ok) return;

    // Duplicate version rejected with ConflictError
    const dup = await create.execute(superAdmin, {
      version: "2.0.0",
      title: "Duplikat",
      highlights: ["X"],
    });
    expect(dup.ok).toBe(false);
    if (!dup.ok) expect(dup.error).toBeInstanceOf(ConflictError);

    // ADMIN_LTMNU & PENGURUS_MASJID can read latest active note
    const latestAdmin = await getLatest.execute(adminLtmnu);
    expect(latestAdmin.ok).toBe(true);
    if (latestAdmin.ok) expect(latestAdmin.value?.version).toBe("2.0.0");

    const latestPengurus = await getLatest.execute(pengurus);
    expect(latestPengurus.ok).toBe(true);
    if (latestPengurus.ok) expect(latestPengurus.value?.version).toBe("2.0.0");

    // Non-superadmin rejected on update & delete
    const forbiddenUpdate = await update.execute(adminLtmnu, created.value.id, { title: "Hack" });
    expect(forbiddenUpdate.ok).toBe(false);
    if (!forbiddenUpdate.ok) expect(forbiddenUpdate.error).toBeInstanceOf(ForbiddenError);

    const forbiddenDelete = await remove.execute(pengurus, created.value.id);
    expect(forbiddenDelete.ok).toBe(false);
    if (!forbiddenDelete.ok) expect(forbiddenDelete.error).toBeInstanceOf(ForbiddenError);

    // SUPER_ADMIN updates and deletes
    const updated = await update.execute(superAdmin, created.value.id, {
      isActive: false,
      title: "Pembaruan v2 Revisi",
    });
    expect(updated.ok).toBe(true);
    if (updated.ok) expect(updated.value.isActive).toBe(false);

    const latestAfterDeactivate = await getLatest.execute(pengurus);
    expect(latestAfterDeactivate.ok).toBe(true);
    if (latestAfterDeactivate.ok) expect(latestAfterDeactivate.value).toBeNull();

    const deleted = await remove.execute(superAdmin, created.value.id);
    expect(deleted.ok).toBe(true);

    const missingDelete = await remove.execute(superAdmin, created.value.id);
    expect(missingDelete.ok).toBe(false);
    if (!missingDelete.ok) expect(missingDelete.error).toBeInstanceOf(NotFoundError);
  });
});
