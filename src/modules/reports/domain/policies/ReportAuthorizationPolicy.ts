import { ForbiddenError } from "@/core/errors/DomainError";
import { UserRole } from "@/libs/enums";
import type { ReportScope } from "@/modules/reports/domain/types/ReportExportTypes";
import type { NormalizedReportFilter } from "@/modules/reports/domain/types/ReportFilter";
import type { ReportActor } from "@/modules/reports/domain/types/ReportMetadata";

export const ReportAuthorizationPolicy = {
  canExport(actor: ReportActor): boolean {
    if (actor.role === UserRole.SUPER_ADMIN || actor.role === UserRole.ADMIN_LTMNU) {
      return true;
    }
    if (actor.role === UserRole.PENGURUS_MASJID) {
      return Boolean(actor.mosqueId);
    }
    return false;
  },

  assertCanExport(actor: ReportActor): ForbiddenError | null {
    if (!this.canExport(actor)) {
      if (actor.role === UserRole.PENGURUS_MASJID && !actor.mosqueId) {
        return new ForbiddenError("Akun pengurus belum terhubung dengan data masjid/musholla.");
      }
      return new ForbiddenError("Anda tidak memiliki izin untuk mengunduh laporan resmi.");
    }
    return null;
  },

  resolveScope(actor: ReportActor): ReportScope {
    if (actor.role === UserRole.SUPER_ADMIN) return "SUPER_ADMIN";
    if (actor.role === UserRole.ADMIN_LTMNU) return "ADMIN_LTMNU";
    return "PENGURUS_MASJID";
  },

  applyScopeFilter(actor: ReportActor, filter: NormalizedReportFilter): NormalizedReportFilter {
    if (actor.role === UserRole.PENGURUS_MASJID) {
      // Pengurus Masjid hanya boleh mengakses laporan masjid miliknya sendiri
      return {
        mosqueId: actor.mosqueId ?? undefined,
      };
    }
    return filter;
  },
};
