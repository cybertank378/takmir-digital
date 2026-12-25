import { describe, expect, it } from "vitest";
import { runSeed, type SeedDatabaseClient } from "../seed";
import { ACTIVITY_INDICATORS } from "./data/activityIndicators";

interface InMemoryStore {
  districts: Map<string, { code: string; name: string }>;
  subDistricts: Map<string, { code: string; name: string; districtCode: string }>;
  referenceItems: Map<string, { type: string; code: string; label: string }>;
  facilityMasters: Map<string, { code: string; category: string; name: string }>;
  activityIndicators: Map<string, { questionCode: string; sectionCode: string; label: string }>;
  users: Map<string, { email: string; username: string; passwordHash: string; role: string }>;
}

function createInMemorySeedClient(): {
  client: SeedDatabaseClient;
  store: InMemoryStore;
} {
  const store: InMemoryStore = {
    districts: new Map(),
    subDistricts: new Map(),
    referenceItems: new Map(),
    facilityMasters: new Map(),
    activityIndicators: new Map(),
    users: new Map(),
  };

  const client: SeedDatabaseClient = {
    district: {
      async upsert({ where, update, create }) {
        const existing = store.districts.get(where.code);
        const record = existing
          ? { ...existing, ...update }
          : { code: create.code, name: create.name };
        store.districts.set(where.code, record);
        return record;
      },
    },
    subDistrict: {
      async upsert({ where, update, create }) {
        const existing = store.subDistricts.get(where.code);
        const record = existing
          ? { ...existing, ...update }
          : {
              code: create.code,
              name: create.name,
              districtCode: create.districtCode,
            };
        store.subDistricts.set(where.code, record);
        return record;
      },
    },
    referenceItem: {
      async upsert({ where, update, create }) {
        const key = `${where.type_code.type}:${where.type_code.code}`;
        const existing = store.referenceItems.get(key);
        const record = existing
          ? { ...existing, label: update.label }
          : { type: create.type, code: create.code, label: create.label };
        store.referenceItems.set(key, record);
        return record;
      },
    },
    facilityMaster: {
      async upsert({ where, update, create }) {
        const existing = store.facilityMasters.get(where.code);
        const record = existing
          ? { ...existing, category: update.category, name: update.name }
          : {
              code: create.code,
              category: create.category,
              name: create.name,
            };
        store.facilityMasters.set(where.code, record);
        return record;
      },
    },
    activityIndicator: {
      async upsert({ where, update, create }) {
        const existing = store.activityIndicators.get(where.questionCode);
        const record = existing
          ? { ...existing, sectionCode: update.sectionCode, label: update.label }
          : {
              questionCode: create.questionCode,
              sectionCode: create.sectionCode,
              label: create.label,
            };
        store.activityIndicators.set(where.questionCode, record);
        return record;
      },
    },
    user: {
      async upsert({ where, update, create }) {
        const existing = store.users.get(where.email);
        const record = existing
          ? {
              ...existing,
              username: update.username,
              role: update.role,
            }
          : {
              email: create.email,
              username: create.username,
              passwordHash: create.passwordHash,
              role: create.role,
            };
        store.users.set(where.email, record);
        return record;
      },
    },
  };

  return { client, store };
}

describe("Master Seeder Idempotency & Data Integrity", () => {
  it("seeds 13 districts, 104 sub-districts, 131 references, 56 facility masters, and 1 super admin idempotently across two consecutive runs", async () => {
    // Arrange
    const { client, store } = createInMemorySeedClient();
    const testPlainPassword = "TestSuperAdminPassword#2026";
    const mockEnv: NodeJS.ProcessEnv = {
      NODE_ENV: "test",
      SEED_SUPER_ADMIN_EMAIL: "superadmin@ltmnutangerang.or.id",
      SEED_SUPER_ADMIN_USERNAME: "superadmin",
      SEED_SUPER_ADMIN_NAME: "Super Admin LTMNU",
      SEED_SUPER_ADMIN_PASSWORD: testPlainPassword,
    };

    // Act
    const firstRun = await runSeed(client, mockEnv);
    const secondRun = await runSeed(client, mockEnv);

    // Assert
    expect(firstRun).toEqual({
      districts: 13,
      subDistricts: 104,
      references: 131,
      facilityMasters: 56,
      activityIndicators: 28,
      superAdminSeeded: true,
    });
    expect(secondRun).toEqual(firstRun);
    expect(store.districts.size).toBe(13);
    expect(store.subDistricts.size).toBe(104);
    expect(store.referenceItems.size).toBe(131);
    expect(store.facilityMasters.size).toBe(56);
    expect(store.activityIndicators.size).toBe(28);
    expect(store.users.size).toBe(1);

    const savedAdmin = store.users.get("superadmin@ltmnutangerang.or.id");
    expect(savedAdmin).toBeDefined();
    expect(savedAdmin?.role).toBe("SUPER_ADMIN");
    expect(savedAdmin?.passwordHash).toMatch(/^\$argon2id\$/);
    expect(savedAdmin?.passwordHash).not.toBe(testPlainPassword);
  });

  it("skips super admin seed when env variables are absent", async () => {
    // Arrange
    const { client, store } = createInMemorySeedClient();

    // Act
    const summary = await runSeed(client, { NODE_ENV: "test" });

    // Assert
    expect(summary.superAdminSeeded).toBe(false);
    expect(store.users.size).toBe(0);
  });

  it("rejects super admin password shorter than 12 characters", async () => {
    // Arrange
    const { client } = createInMemorySeedClient();
    const weakEnv: NodeJS.ProcessEnv = {
      NODE_ENV: "test",
      SEED_SUPER_ADMIN_EMAIL: "admin@ltmnutangerang.or.id",
      SEED_SUPER_ADMIN_USERNAME: "admin",
      SEED_SUPER_ADMIN_NAME: "Admin",
      SEED_SUPER_ADMIN_PASSWORD: "short",
    };

    // Act & Assert
    await expect(runSeed(client, weakEnv)).rejects.toThrow(/minimal 12 karakter/i);
  });

  it("provides activity indicators across Bidang A-G", () => {
    // Act
    const countsBySection = ACTIVITY_INDICATORS.reduce<Record<string, number>>((acc, item) => {
      acc[item.sectionCode] = (acc[item.sectionCode] ?? 0) + 1;
      return acc;
    }, {});

    // Assert
    expect(ACTIVITY_INDICATORS.length).toBeGreaterThan(0);
    expect(Object.keys(countsBySection).sort()).toEqual(["A", "B", "C", "D", "E", "F", "G"]);
  });
});
