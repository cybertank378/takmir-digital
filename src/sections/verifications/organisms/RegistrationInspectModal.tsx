"use client";

import { CheckCircle2, Mail, MapPin, Phone, XCircle } from "lucide-react";
import type { PendingRegistrationDTO } from "@/modules/mosques/domain/interfaces/MosqueVerificationRepositoryPort";
import { getRegistrationStatusBadge } from "@/sections/verifications/utils/registrationVerificationHelpers";
import { Badge } from "@/shared-ui/components/Badge";
import { Button } from "@/shared-ui/components/Button";
import { Modal } from "@/shared-ui/components/Modal";
import TextAreaField from "@/shared-ui/components/TextAreaField";
import { MasjidIcon } from "@/shared-ui/components/Icons";

interface RegistrationInspectModalProps {
    readonly selected: PendingRegistrationDTO | null;
    readonly notes: string;
    readonly errorMessage: string | null;
    readonly isSubmitting: boolean;
    readonly pendingDecision: "AKTIF" | "DITOLAK" | null;
    readonly onClose: () => void;
    readonly onNotesChange: (value: string) => void;
    readonly onRequestDecision: (decision: "AKTIF" | "DITOLAK") => void;
    readonly onCancelConfirm: () => void;
    readonly onConfirmDecision: () => void;
}

export function RegistrationInspectModal({
    selected,
    notes,
    errorMessage,
    isSubmitting,
    pendingDecision,
    onClose,
    onNotesChange,
    onRequestDecision,
    onCancelConfirm,
    onConfirmDecision,
}: RegistrationInspectModalProps) {
    return (
        <Modal
            open={Boolean(selected)}
            title={selected ? `Tinjau Pendaftaran: ${selected.name}` : "Tinjau Pendaftaran"}
            onClose={onClose}
        >
            {selected ? (
                <div className="space-y-4">
                    {errorMessage ? (
                        <div
                            role="alert"
                            className="rounded-xl border border-[#fecaca] bg-[#fef2f2] px-3.5 py-2.5 text-xs text-[#b91c1c]"
                        >
                            {errorMessage}
                        </div>
                    ) : null}

                    <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#e2e8f0] bg-slate-50/70 p-3.5">
                        <div>
                            <p className="text-sm font-bold text-[#172b24]">{selected.name}</p>
                            <p className="text-xs text-[#64748b]">Username: @{selected.username}</p>
                        </div>
                        <Badge variant={getRegistrationStatusBadge(selected.status).variant}>
                            {getRegistrationStatusBadge(selected.status).label}
                        </Badge>
                    </div>

                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                        <div className="rounded-xl border border-[#e2e8f0] p-3">
                            <p className="flex items-center gap-1.5 text-xs text-[#64748b]">
                                <Mail className="h-3.5 w-3.5" strokeWidth={1.75} />
                                <span>Email</span>
                            </p>
                            <p className="mt-1 break-all text-xs font-semibold text-[#172b24]">
                                {selected.email}
                            </p>
                        </div>
                        <div className="rounded-xl border border-[#e2e8f0] p-3">
                            <p className="flex items-center gap-1.5 text-xs text-[#64748b]">
                                <Phone className="h-3.5 w-3.5" strokeWidth={1.75} />
                                <span>Nomor Telepon</span>
                            </p>
                            <p className="tabular-nums mt-1 text-xs font-semibold text-[#172b24]">
                                {selected.phone || "-"}
                            </p>
                        </div>
                    </div>

                    {selected.mosque ? (
                        <div className="space-y-2 rounded-xl border border-[#e2e8f0] p-3.5">
                            <p className="flex items-center gap-1.5 text-xs font-bold text-[#172b24]">
                                <MasjidIcon className="h-4 w-4 text-[#16734f]" strokeWidth={1.75} />
                                <span>Data Masjid / Musholla Terdaftar</span>
                            </p>
                            <div className="grid grid-cols-1 gap-2 text-xs sm:grid-cols-2">
                                <div>
                                    <span className="text-[#64748b]">Nama:</span>
                                    <p className="font-semibold text-[#172b24]">
                                        {selected.mosque.name} ({selected.mosque.type})
                                    </p>
                                </div>
                                <div>
                                    <span className="text-[#64748b]">Kode LTMNU:</span>
                                    <p className="font-semibold text-[#16734f]">{selected.mosque.ltmnuCode}</p>
                                </div>
                                <div className="sm:col-span-2">
                                    <span className="text-[#64748b]">Kecamatan / Kelurahan:</span>
                                    <p className="font-medium text-[#172b24]">
                                        {selected.mosque.districtName} / {selected.mosque.subDistrictName}
                                    </p>
                                </div>
                                <div className="sm:col-span-2">
                                    <span className="flex items-center gap-1 text-[#64748b]">
                                        <MapPin className="h-3 w-3" strokeWidth={1.75} />
                                        Alamat Lengkap:
                                    </span>
                                    <p className="font-medium text-[#172b24]">{selected.mosque.fullAddress}</p>
                                </div>
                            </div>
                        </div>
                    ) : null}

                    {selected.status === "MENUNGGU_PERSETUJUAN" ? (
                        <div className="space-y-3 border-t border-[#e2e8f0] pt-3">
                            <TextAreaField
                                label="Catatan Verifikasi Admin"
                                required
                                rows={3}
                                placeholder="Tuliskan alasan persetujuan atau penolakan akun pengurus..."
                                value={notes}
                                onChange={(e) => onNotesChange(e.target.value)}
                            />

                            {pendingDecision ? (
                                <div className="rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs text-amber-900">
                                    <p className="font-semibold">
                                        Konfirmasi:{" "}
                                        {pendingDecision === "AKTIF"
                                            ? "Setujui dan aktifkan akun ini?"
                                            : "Tolak pendaftaran akun ini?"}
                                    </p>
                                    <div className="mt-2.5 flex flex-wrap justify-end gap-2">
                                        <Button type="button" variant="outline" onClick={onCancelConfirm}>
                                            Batal
                                        </Button>
                                        <Button
                                            type="button"
                                            variant={pendingDecision === "AKTIF" ? "primary" : "danger"}
                                            isLoading={isSubmitting}
                                            onClick={onConfirmDecision}
                                        >
                                            {pendingDecision === "AKTIF"
                                                ? "Ya, Aktifkan Akun"
                                                : "Ya, Tolak Pendaftaran"}
                                        </Button>
                                    </div>
                                </div>
                            ) : (
                                <div className="flex flex-wrap justify-end gap-2">
                                    <Button
                                        type="button"
                                        variant="danger"
                                        onClick={() => onRequestDecision("DITOLAK")}
                                        leftIcon={<XCircle className="h-4 w-4" strokeWidth={1.75} />}
                                    >
                                        Tolak Pendaftaran
                                    </Button>
                                    <Button
                                        type="button"
                                        onClick={() => onRequestDecision("AKTIF")}
                                        leftIcon={<CheckCircle2 className="h-4 w-4" strokeWidth={1.75} />}
                                    >
                                        Setujui &amp; Aktifkan
                                    </Button>
                                </div>
                            )}
                        </div>
                    ) : (
                        <div className="rounded-xl border border-[#e2e8f0] bg-slate-50 px-3.5 py-2.5 text-xs text-[#64748b]">
                            Pendaftaran ini sudah diproses dengan status{" "}
                            <strong>{getRegistrationStatusBadge(selected.status).label}</strong>.
                        </div>
                    )}
                </div>
            ) : null}
        </Modal>
    );
}