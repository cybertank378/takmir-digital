"use client";

import { VerificationStatus } from "@/libs/enums";
import type { ApprovalDecision } from "@/sections/approvals/utils/approvalsHelpers";
import { Modal } from "@/shared-ui/components/Modal";

interface ApprovalDecisionModalProps {
    readonly pendingDecision: ApprovalDecision | null;
    readonly mosqueName: string;
    readonly isSubmitting: boolean;
    readonly onClose: () => void;
    readonly onConfirm: () => void;
}

export function ApprovalDecisionModal({
    pendingDecision,
    mosqueName,
    isSubmitting,
    onClose,
    onConfirm,
}: ApprovalDecisionModalProps) {
    const title =
        pendingDecision === VerificationStatus.TERVERIFIKASI
            ? "Konfirmasi Pengesahan Verifikasi"
            : pendingDecision === VerificationStatus.PERLU_REVISI
                ? "Konfirmasi Permintaan Revisi"
                : "Konfirmasi Penolakan Verifikasi";

    const description =
        pendingDecision === VerificationStatus.TERVERIFIKASI
            ? `Anda akan mengesahkan ${mosqueName} sebagai masjid TERVERIFIKASI sehingga siap diajukan untuk publikasi.`
            : pendingDecision === VerificationStatus.PERLU_REVISI
                ? `Anda akan mengembalikan ${mosqueName} kepada pengurus untuk revisi.`
                : `Anda akan menolak pengajuan verifikasi ${mosqueName}.`;

    return (
        <Modal
            open={pendingDecision !== null}
            title={title}
            onClose={() => {
                if (!isSubmitting) {
                    onClose();
                }
            }}
            onSubmit={onConfirm}
            submitText="Ya, Simpan Keputusan"
            submitColor={pendingDecision === VerificationStatus.TERVERIFIKASI ? "primary" : "error"}
            submitLoading={isSubmitting}
            cancelText="Batal"
        >
            <p className="text-sm text-[#172b24]">{description}</p>
        </Modal>
    );
}