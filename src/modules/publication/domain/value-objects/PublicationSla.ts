import type { PublicationStatus } from "@/libs/enums";
import type { PublicationSlaState } from "@/modules/publication/domain/types/PublicationMetadata";

const SLA_HOURS = 24;
const DUE_SOON_THRESHOLD_MS = 4 * 60 * 60 * 1000;

export class PublicationSla {
    private constructor(
        public readonly submittedAt: Date,
        public readonly dueAt: Date,
    ) { }

    static createFromSubmission(submittedAt: Date = new Date()): PublicationSla {
        const dueAt = new Date(submittedAt.getTime() + SLA_HOURS * 60 * 60 * 1000);
        return new PublicationSla(submittedAt, dueAt);
    }

    static restore(submittedAt: Date, dueAt: Date): PublicationSla {
        return new PublicationSla(submittedAt, dueAt);
    }

    getRemainingMs(now: Date = new Date()): number {
        return this.dueAt.getTime() - now.getTime();
    }

    getState(status: PublicationStatus, now: Date = new Date()): PublicationSlaState {
        if (status === "DISETUJUI" || status === "DITOLAK") {
            return "COMPLETED";
        }
        const remainingMs = this.getRemainingMs(now);
        if (remainingMs < 0) {
            return "OVERDUE";
        }
        if (remainingMs <= DUE_SOON_THRESHOLD_MS) {
            return "DUE_SOON";
        }
        return "ON_TRACK";
    }
}