import { beforeEach, describe, expect, it, vi } from "vitest";
import {
    AccountStatus,
    NotificationCategory,
    NotificationChannel,
    PublicationStatus,
    UserRole,
    VerificationStatus,
} from "@/libs/enums";
import { AutonomousWorkflowNotifier } from "@/modules/notifications/application/dispatchers/AutonomousWorkflowNotifier";
import type { NotificationService } from "@/modules/notifications/application/services/NotificationService";

function createMockNotificationService(): NotificationService {
    return {
        sendWorkflowStatusBlast: vi.fn(),
    } as unknown as NotificationService;
}

describe("AutonomousWorkflowNotifier", () => {
    beforeEach(() => {
        vi.clearAllMocks();
    });

    it("notifySubmission() otomatis mengirim notifikasi BOTH ke ADMIN_LTMNU dan SUPER_ADMIN saat ada pengajuan", async () => {
        // Arrange
        const service = createMockNotificationService();
        vi.mocked(service.sendWorkflowStatusBlast).mockResolvedValue({
            ok: true,
            value: {
                stateCode: "DIAJUKAN",
                totalRecipients: 2,
                inAppCreatedCount: 2,
                waSentCount: 2,
                waFailedCount: 0,
                waSkippedCount: 0,
                deliveries: [],
            },
        });
        const notifier = new AutonomousWorkflowNotifier(service);

        // Act
        await notifier.notifySubmission({
            actor: {
                userId: "user-takmir-1",
                role: UserRole.PENGURUS_MASJID,
            },
            category: NotificationCategory.VERIFICATION,
            mosqueId: "mosque-1",
            mosqueName: "Masjid Al-Ikhlas",
            verificationStatus: VerificationStatus.DIAJUKAN,
        });

        // Assert
        expect(service.sendWorkflowStatusBlast).toHaveBeenCalledTimes(1);
        expect(service.sendWorkflowStatusBlast).toHaveBeenCalledWith({
            actorId: "user-takmir-1",
            actorRole: UserRole.PENGURUS_MASJID,
            category: NotificationCategory.VERIFICATION,
            channel: NotificationChannel.BOTH,
            mosqueId: "mosque-1",
            mosqueName: "Masjid Al-Ikhlas",
            ltmnuCode: undefined,
            verificationStatus: VerificationStatus.DIAJUKAN,
            publicationStatus: undefined,
            accountStatus: undefined,
            brandingStatus: undefined,
            targetRoles: [UserRole.ADMIN_LTMNU, UserRole.SUPER_ADMIN],
            targetUserIds: undefined,
            notes: undefined,
            isSystemDispatch: true,
        });
    });

    it("notifyApproval() otomatis mengirim notifikasi BOTH ke PENGURUS_MASJID saat pengajuan disetujui", async () => {
        // Arrange
        const service = createMockNotificationService();
        vi.mocked(service.sendWorkflowStatusBlast).mockResolvedValue({
            ok: true,
            value: {
                stateCode: "DISETUJUI",
                totalRecipients: 1,
                inAppCreatedCount: 1,
                waSentCount: 1,
                waFailedCount: 0,
                waSkippedCount: 0,
                deliveries: [],
            },
        });
        const notifier = new AutonomousWorkflowNotifier(service);

        // Act
        await notifier.notifyApproval({
            actor: {
                userId: "user-admin-1",
                role: UserRole.ADMIN_LTMNU,
            },
            category: NotificationCategory.PUBLICATION,
            mosqueId: "mosque-1",
            mosqueName: "Masjid Al-Ikhlas",
            publicationStatus: PublicationStatus.DISETUJUI,
        });

        // Assert
        expect(service.sendWorkflowStatusBlast).toHaveBeenCalledWith(
            expect.objectContaining({
                actorId: "user-admin-1",
                actorRole: UserRole.ADMIN_LTMNU,
                category: NotificationCategory.PUBLICATION,
                channel: NotificationChannel.BOTH,
                publicationStatus: PublicationStatus.DISETUJUI,
                targetRoles: [UserRole.PENGURUS_MASJID],
                isSystemDispatch: true,
            }),
        );
    });

    it("notifyRejection() otomatis mengirim notifikasi BOTH beserta alasan penolakan ke PENGURUS_MASJID", async () => {
        // Arrange
        const service = createMockNotificationService();
        vi.mocked(service.sendWorkflowStatusBlast).mockResolvedValue({
            ok: true,
            value: {
                stateCode: "DITOLAK",
                totalRecipients: 1,
                inAppCreatedCount: 1,
                waSentCount: 1,
                waFailedCount: 0,
                waSkippedCount: 0,
                deliveries: [],
            },
        });
        const notifier = new AutonomousWorkflowNotifier(service);

        // Act
        await notifier.notifyRejection({
            actor: {
                userId: "user-admin-1",
                role: UserRole.ADMIN_LTMNU,
            },
            category: NotificationCategory.VERIFICATION,
            mosqueId: "mosque-1",
            mosqueName: "Masjid Al-Ikhlas",
            verificationStatus: VerificationStatus.DITOLAK,
            notes: "Dokumen SK Takmir belum dilampirkan.",
        });

        // Assert
        expect(service.sendWorkflowStatusBlast).toHaveBeenCalledWith(
            expect.objectContaining({
                verificationStatus: VerificationStatus.DITOLAK,
                targetRoles: [UserRole.PENGURUS_MASJID],
                notes: "Dokumen SK Takmir belum dilampirkan.",
                isSystemDispatch: true,
            }),
        );
    });

    it("mengirimkan targetUserIds spesifik tanpa targetRoles default ketika targetUserIds disertakan", async () => {
        // Arrange
        const service = createMockNotificationService();
        vi.mocked(service.sendWorkflowStatusBlast).mockResolvedValue({
            ok: true,
            value: {
                stateCode: "AKTIF",
                totalRecipients: 1,
                inAppCreatedCount: 1,
                waSentCount: 1,
                waFailedCount: 0,
                waSkippedCount: 0,
                deliveries: [],
            },
        });
        const notifier = new AutonomousWorkflowNotifier(service);

        // Act
        await notifier.notifyApproval({
            actor: { userId: "user-admin-1", role: UserRole.ADMIN_LTMNU },
            category: NotificationCategory.ACCOUNT,
            accountStatus: AccountStatus.AKTIF,
            targetUserIds: ["reg-user-99"],
        });

        // Assert
        expect(service.sendWorkflowStatusBlast).toHaveBeenCalledWith(
            expect.objectContaining({
                targetUserIds: ["reg-user-99"],
                targetRoles: undefined,
                isSystemDispatch: true,
            }),
        );
    });

    it("mengizinkan override targetRoles khusus SUPER_ADMIN pada notifySubmission()", async () => {
        // Arrange
        const service = createMockNotificationService();
        vi.mocked(service.sendWorkflowStatusBlast).mockResolvedValue({
            ok: true,
            value: {
                stateCode: "DIREKOMENDASIKAN",
                totalRecipients: 1,
                inAppCreatedCount: 1,
                waSentCount: 1,
                waFailedCount: 0,
                waSkippedCount: 0,
                deliveries: [],
            },
        });
        const notifier = new AutonomousWorkflowNotifier(service);

        // Act
        await notifier.notifySubmission({
            actor: { userId: "user-admin-1", role: UserRole.ADMIN_LTMNU },
            category: NotificationCategory.VERIFICATION,
            mosqueId: "mosque-1",
            verificationStatus: VerificationStatus.DIREKOMENDASIKAN,
            targetRoles: [UserRole.SUPER_ADMIN],
        });

        // Assert
        expect(service.sendWorkflowStatusBlast).toHaveBeenCalledWith(
            expect.objectContaining({
                targetRoles: [UserRole.SUPER_ADMIN],
                isSystemDispatch: true,
            }),
        );
    });

    it("tidak melempar exception jika sendWorkflowStatusBlast mengembalikan error agar transaksi utama tetap aman", async () => {
        // Arrange
        const consoleSpy = vi.spyOn(console, "error").mockImplementation(() => { });
        const service = createMockNotificationService();
        vi.mocked(service.sendWorkflowStatusBlast).mockResolvedValue({
            ok: false,
            error: {
                code: "GATEWAY_ERROR",
                message: "Timeout koneksi Meta API.",
            },
        });
        const notifier = new AutonomousWorkflowNotifier(service);

        // Act & Assert
        await expect(
            notifier.notifyApproval({
                actor: { userId: "admin-1", role: UserRole.ADMIN_LTMNU },
                category: NotificationCategory.VERIFICATION,
                mosqueId: "mosque-1",
                verificationStatus: VerificationStatus.TERVERIFIKASI,
            }),
        ).resolves.toBeUndefined();

        expect(consoleSpy).toHaveBeenCalledTimes(1);
        consoleSpy.mockRestore();
    });
});