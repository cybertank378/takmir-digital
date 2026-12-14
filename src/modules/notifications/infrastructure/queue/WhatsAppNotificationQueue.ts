import { after } from "next/server";
import type {
    NotificationRepositoryPort,
    WhatsAppGatewayPort,
    WhatsAppQueueDrainSummary,
    WhatsAppQueueJob,
    WhatsAppQueuePort,
    WhatsAppQueueStats,
} from "@/modules/notifications/domain/interfaces/NotificationInterfaces";
import { NotificationPhoneNumber } from "@/modules/notifications/domain/value-objects/NotificationPhoneNumber";

export interface WhatsAppNotificationQueueOptions {
    /** Jeda rate-limit antar pengiriman WAHA dalam milidetik (default 1500ms) */
    readonly delayMs?: number;
    /** Maksimal percobaan pengiriman per notifikasi sebelum ditandai FAILED (default 3) */
    readonly maxAttempts?: number;
    /** Base delay exponential backoff retry dalam milidetik (default 5000ms) */
    readonly retryBaseDelayMs?: number;
    /** Injectable sleep function agar unit test berjalan instan */
    readonly sleepFn?: (ms: number) => Promise<void>;
    /** Injectable clock agar unit test deterministik */
    readonly nowFn?: () => Date;
    /** Injectable background scheduler (default: Next.js after() + fallback setTimeout) */
    readonly scheduleBackgroundFn?: (task: () => Promise<void>) => void;
    /** Apakah timer retry otomatis diaktifkan di dalam proses Node.js */
    readonly enableInProcessRetryTimers?: boolean;
}

const DEFAULT_DELAY_MS = 1_500;
const DEFAULT_MAX_ATTEMPTS = 3;
const DEFAULT_RETRY_BASE_DELAY_MS = 5_000;

const defaultSleep = (ms: number): Promise<void> =>
    new Promise((resolve) => {
        const timer = setTimeout(resolve, ms);
        if (typeof timer === "object" && "unref" in timer && typeof timer.unref === "function") {
            timer.unref();
        }
    });

function defaultScheduleBackground(task: () => Promise<void>): void {
    const safeRunner = async () => {
        try {
            await task();
        } catch (error: unknown) {
            console.error("[WhatsAppNotificationQueue] Unhandled background worker error:", error);
        }
    };

    try {
        after(safeRunner);
        return;
    } catch {
        // Di luar konteks request Next.js (misal unit test / background timer / CLI script),
        // fallback aman ke timer non-blocking yang tidak menahan exit proses Node.js.
    }

    const timer = setTimeout(() => {
        void safeRunner();
    }, 0);
    if (typeof timer === "object" && "unref" in timer && typeof timer.unref === "function") {
        timer.unref();
    }
}

export class WhatsAppNotificationQueue implements WhatsAppQueuePort {
    private readonly pendingJobs: WhatsAppQueueJob[] = [];
    private readonly queuedIds = new Set<string>();
    private readonly retryTimers = new Map<string, ReturnType<typeof setTimeout>>();
    private processing = false;

    private readonly delayMs: number;
    private readonly maxAttempts: number;
    private readonly retryBaseDelayMs: number;
    private readonly sleepFn: (ms: number) => Promise<void>;
    private readonly nowFn: () => Date;
    private readonly scheduleBackgroundFn: (task: () => Promise<void>) => void;
    private readonly enableInProcessRetryTimers: boolean;

    constructor(
        private readonly repository: NotificationRepositoryPort,
        private readonly gateway: WhatsAppGatewayPort,
        options: WhatsAppNotificationQueueOptions = {},
    ) {
        this.delayMs = Math.max(0, Math.floor(options.delayMs ?? DEFAULT_DELAY_MS));
        this.maxAttempts = Math.max(1, Math.floor(options.maxAttempts ?? DEFAULT_MAX_ATTEMPTS));
        this.retryBaseDelayMs = Math.max(
            0,
            Math.floor(options.retryBaseDelayMs ?? DEFAULT_RETRY_BASE_DELAY_MS),
        );
        this.sleepFn = options.sleepFn ?? defaultSleep;
        this.nowFn = options.nowFn ?? (() => new Date());
        this.scheduleBackgroundFn = options.scheduleBackgroundFn ?? defaultScheduleBackground;
        this.enableInProcessRetryTimers = options.enableInProcessRetryTimers ?? true;
    }

    enqueue(jobs: readonly WhatsAppQueueJob[]): void {
        let addedCount = 0;

        for (const job of jobs) {
            if (!job.notificationId || this.queuedIds.has(job.notificationId)) {
                continue;
            }
            this.queuedIds.add(job.notificationId);
            this.pendingJobs.push({
                notificationId: job.notificationId,
                to: job.to,
                body: job.body,
                attempt: job.attempt ?? 0,
            });
            addedCount += 1;
        }

        if (addedCount > 0 && !this.processing) {
            this.scheduleBackgroundFn(async () => {
                await this.processMemoryQueue();
            });
        }
    }

    async processMemoryQueue(): Promise<WhatsAppQueueDrainSummary> {
        if (this.processing) {
            return {
                processedCount: 0,
                sentCount: 0,
                retriedCount: 0,
                failedCount: 0,
                skippedCount: 0,
                remainingQueuedCount: this.pendingJobs.length,
            };
        }

        this.processing = true;
        let processedCount = 0;
        let sentCount = 0;
        let retriedCount = 0;
        let failedCount = 0;
        let skippedCount = 0;
        let sendAttemptCount = 0;

        try {
            while (this.pendingJobs.length > 0) {
                const job = this.pendingJobs.shift();
                if (!job) break;

                if (sendAttemptCount > 0 && this.delayMs > 0) {
                    await this.sleepFn(this.delayMs);
                }
                sendAttemptCount += 1;

                const outcome = await this.executeSingleJob(job);
                processedCount += 1;

                if (outcome === "SENT") {
                    sentCount += 1;
                } else if (outcome === "RETRIED") {
                    retriedCount += 1;
                } else if (outcome === "SKIPPED") {
                    skippedCount += 1;
                } else {
                    failedCount += 1;
                }

                this.queuedIds.delete(job.notificationId);
            }
        } finally {
            this.processing = false;
        }

        return {
            processedCount,
            sentCount,
            retriedCount,
            failedCount,
            skippedCount,
            remainingQueuedCount: this.pendingJobs.length,
        };
    }

    async drainDueJobs(limit = 50): Promise<WhatsAppQueueDrainSummary> {
        let processedCount = 0;
        let sentCount = 0;
        let retriedCount = 0;
        let failedCount = 0;
        let skippedCount = 0;

        // 1. Kuras dulu antrean in-memory yang sedang menunggu
        if (this.pendingJobs.length > 0 && !this.processing) {
            const memoryResult = await this.processMemoryQueue();
            processedCount += memoryResult.processedCount;
            sentCount += memoryResult.sentCount;
            retriedCount += memoryResult.retriedCount;
            failedCount += memoryResult.failedCount;
            skippedCount += memoryResult.skippedCount;
        }

        // 2. Ambil notifikasi PENDING yang jatuh tempo dari PostgreSQL (durable recovery & retry)
        if (this.repository.findPendingWhatsAppDeliveries) {
            const dueRecords = await this.repository.findPendingWhatsAppDeliveries({
                limit,
                maxAttempts: this.maxAttempts,
                now: this.nowFn(),
            });

            const dbJobs: WhatsAppQueueJob[] = [];
            for (const record of dueRecords) {
                if (this.queuedIds.has(record.notificationId)) {
                    continue;
                }

                const normalizedPhone = record.recipientPhone
                    ? NotificationPhoneNumber.create(record.recipientPhone)
                    : null;

                if (!normalizedPhone) {
                    await this.repository.update(record.notificationId, {
                        waStatus: "SKIPPED",
                        waMessageId: null,
                        waError: "Nomor WhatsApp tidak valid atau belum terdaftar.",
                        waNextRetryAt: null,
                    });
                    processedCount += 1;
                    skippedCount += 1;
                    continue;
                }

                const waBody = `*${record.title}*\n\nAssalamu'alaikum ${record.recipientName},\n${record.message}`;
                dbJobs.push({
                    notificationId: record.notificationId,
                    to: normalizedPhone.value,
                    body: waBody,
                    attempt: record.waAttempts,
                });
            }

            if (dbJobs.length > 0) {
                for (const job of dbJobs) {
                    this.queuedIds.add(job.notificationId);
                    this.pendingJobs.push(job);
                }
                const dbDrainResult = await this.processMemoryQueue();
                processedCount += dbDrainResult.processedCount;
                sentCount += dbDrainResult.sentCount;
                retriedCount += dbDrainResult.retriedCount;
                failedCount += dbDrainResult.failedCount;
                skippedCount += dbDrainResult.skippedCount;
            }
        }

        return {
            processedCount,
            sentCount,
            retriedCount,
            failedCount,
            skippedCount,
            remainingQueuedCount: this.pendingJobs.length,
        };
    }

    getStats(): WhatsAppQueueStats {
        return {
            queuedCount: this.pendingJobs.length,
            isProcessing: this.processing,
            maxAttempts: this.maxAttempts,
            delayMs: this.delayMs,
            retryBaseDelayMs: this.retryBaseDelayMs,
        };
    }

    clearRetryTimers(): void {
        for (const timer of this.retryTimers.values()) {
            clearTimeout(timer);
        }
        this.retryTimers.clear();
    }

    private async executeSingleJob(
        job: WhatsAppQueueJob,
    ): Promise<"SENT" | "RETRIED" | "FAILED" | "SKIPPED"> {
        const nextAttempt = (job.attempt ?? 0) + 1;

        try {
            const sendResult = await this.gateway.sendTextMessage({
                to: job.to,
                body: job.body,
            });

            if (sendResult.ok) {
                await this.repository.update(job.notificationId, {
                    waStatus: "SENT",
                    waMessageId: sendResult.messageId,
                    waError: null,
                    waAttempts: nextAttempt,
                    waNextRetryAt: null,
                });
                return "SENT";
            }

            return await this.handleDeliveryFailure(job, nextAttempt, sendResult.error);
        } catch (error: unknown) {
            const reason =
                error instanceof Error
                    ? error.message
                    : "Kesalahan tak terduga saat mengirim pesan WhatsApp.";
            return await this.handleDeliveryFailure(job, nextAttempt, reason);
        }
    }

    private async handleDeliveryFailure(
        job: WhatsAppQueueJob,
        attempt: number,
        errorMessage: string,
    ): Promise<"RETRIED" | "FAILED"> {
        if (attempt < this.maxAttempts) {
            const backoffMs = this.retryBaseDelayMs * 2 ** (attempt - 1);
            const nextRetryAt = new Date(this.nowFn().getTime() + backoffMs);

            await this.repository.update(job.notificationId, {
                waStatus: "PENDING",
                waMessageId: null,
                waError: errorMessage,
                waAttempts: attempt,
                waNextRetryAt: nextRetryAt,
            });

            console.warn(
                `[WhatsAppNotificationQueue] Pengiriman WAHA gagal (percobaan ${attempt}/${this.maxAttempts}) untuk notifikasi ${job.notificationId}. Dijadwalkan ulang dalam ${backoffMs}ms: ${errorMessage}`,
            );

            if (this.enableInProcessRetryTimers) {
                const existingTimer = this.retryTimers.get(job.notificationId);
                if (existingTimer) {
                    clearTimeout(existingTimer);
                }

                const retryTimer = setTimeout(() => {
                    this.retryTimers.delete(job.notificationId);
                    this.enqueue([
                        {
                            notificationId: job.notificationId,
                            to: job.to,
                            body: job.body,
                            attempt,
                        },
                    ]);
                }, backoffMs);

                if (
                    typeof retryTimer === "object" &&
                    "unref" in retryTimer &&
                    typeof retryTimer.unref === "function"
                ) {
                    retryTimer.unref();
                }

                this.retryTimers.set(job.notificationId, retryTimer);
            }

            return "RETRIED";
        }

        await this.repository.update(job.notificationId, {
            waStatus: "FAILED",
            waMessageId: null,
            waError: errorMessage,
            waAttempts: attempt,
            waNextRetryAt: null,
        });

        console.error(
            `[WhatsAppNotificationQueue] Pengiriman WAHA gagal permanen setelah ${attempt} percobaan untuk notifikasi ${job.notificationId}: ${errorMessage}`,
        );

        return "FAILED";
    }
}
