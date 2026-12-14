"use client";

import { useCallback, useState } from "react";
import type {
    PaginatedPublicationResponseDTO,
    PublicationResponseDTO,
} from "@/modules/publication/domain/dto/PublicationResponseDTO";
import { PUBLICATION_RULES } from "@/modules/publication/domain/entities/PublicationEntity";
import type { PublicationFilter } from "@/modules/publication/domain/types/PublicationFilter";

interface ApiErrorPayload {
    readonly code?: string;
    readonly message?: string;
}

interface ApiEnvelope<T> {
    readonly ok?: boolean;
    readonly success?: boolean;
    readonly data?: T;
    readonly code?: string;
    readonly message?: string;
    readonly error?: ApiErrorPayload;
}

interface MosqueListItemRaw {
    readonly id: string;
    readonly ltmnuCode: string;
    readonly name: string;
    readonly publicationStatus?: string;
    readonly district?: { readonly name?: string };
}

type MosqueListPayload =
    | readonly MosqueListItemRaw[]
    | { readonly items?: readonly MosqueListItemRaw[] };

export interface EligibleMosqueDTO {
    readonly id: string;
    readonly ltmnuCode: string;
    readonly name: string;
    readonly districtName?: string;
}

export interface SubmitPublicationInput {
    readonly mosqueId: string;
    readonly chronology: string;
    readonly files: readonly File[];
}

export interface ReviewPublicationInput {
    readonly decision: "DISETUJUI" | "DITOLAK";
    readonly reviewNotes?: string;
}

export interface PublicationPaginationMeta {
    readonly total: number;
    readonly page: number;
    readonly limit: number;
    readonly totalPages: number;
}

const INITIAL_PAGINATION: PublicationPaginationMeta = {
    total: 0,
    page: 1,
    limit: 10,
    totalPages: 1,
};

function extractApiErrorMessage<T>(
    payload: ApiEnvelope<T> | null,
    fallbackMessage: string,
): string {
    if (!payload) {
        return fallbackMessage;
    }
    if (typeof payload.message === "string" && payload.message.trim().length > 0) {
        return payload.message;
    }
    if (
        payload.error &&
        typeof payload.error.message === "string" &&
        payload.error.message.trim().length > 0
    ) {
        return payload.error.message;
    }
    return fallbackMessage;
}

function isEnvelopeSuccessful<T>(
    responseOk: boolean,
    payload: ApiEnvelope<T> | null,
): payload is ApiEnvelope<T> & { readonly data: T } {
    if (!responseOk || !payload || payload.data === undefined) {
        return false;
    }
    if (typeof payload.ok === "boolean") {
        return payload.ok;
    }
    if (typeof payload.success === "boolean") {
        return payload.success;
    }
    return true;
}

export function validateBatchEvidenceFiles(
    files: readonly File[],
): string | null {
    if (
        files.length < PUBLICATION_RULES.MIN_EVIDENCES ||
        files.length > PUBLICATION_RULES.MAX_EVIDENCES
    ) {
        return `Bukti foto wajib berjumlah minimal ${PUBLICATION_RULES.MIN_EVIDENCES} dan maksimal ${PUBLICATION_RULES.MAX_EVIDENCES} gambar.`;
    }

    const allowedTypes: readonly string[] = PUBLICATION_RULES.ALLOWED_MIME_TYPES;

    for (const file of files) {
        if (!allowedTypes.includes(file.type)) {
            return `Format file "${file.name}" tidak didukung. Gunakan JPG, PNG, atau WEBP.`;
        }
        if (
            file.size <= 0 ||
            file.size > PUBLICATION_RULES.MAX_FILE_SIZE_BYTES
        ) {
            return `Ukuran file "${file.name}" harus antara 1 byte hingga 5 MB.`;
        }
    }

    return null;
}

export function getPublicationEvidenceUrl(evidenceId: string): string {
    return `/api/publications/evidences/${encodeURIComponent(evidenceId)}`;
}

export function usePublicationApi() {
    const [publications, setPublications] = useState<
        readonly PublicationResponseDTO[]
    >([]);
    const [pagination, setPagination] =
        useState<PublicationPaginationMeta>(INITIAL_PAGINATION);
    const [selectedPublication, setSelectedPublication] =
        useState<PublicationResponseDTO | null>(null);
    const [eligibleMosques, setEligibleMosques] = useState<
        readonly EligibleMosqueDTO[]
    >([]);
    const [isLoading, setIsLoading] = useState(false);
    const [isLoadingMosques, setIsLoadingMosques] = useState(false);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const clearError = useCallback(() => {
        setError(null);
    }, []);

    const resetSelectedPublication = useCallback(() => {
        setSelectedPublication(null);
    }, []);

    const fetchEligibleMosques = useCallback(async (): Promise<
        readonly EligibleMosqueDTO[]
    > => {
        setIsLoadingMosques(true);
        setError(null);
        try {
            const response = await fetch(
                "/api/mosques?verificationStatus=TERVERIFIKASI&limit=100",
                {
                    method: "GET",
                    credentials: "same-origin",
                },
            );

            let payload: ApiEnvelope<MosqueListPayload> | null = null;
            try {
                payload = (await response.json()) as ApiEnvelope<MosqueListPayload>;
            } catch {
                payload = null;
            }

            if (!isEnvelopeSuccessful(response.ok, payload)) {
                setError(
                    extractApiErrorMessage(
                        payload,
                        "Gagal memuat daftar masjid terverifikasi.",
                    ),
                );
                return [];
            }

            const rawList = Array.isArray(payload.data)
                ? payload.data
                : "items" in payload.data && Array.isArray(payload.data.items)
                    ? payload.data.items
                    : [];

            const mapped: EligibleMosqueDTO[] = rawList
                .filter((m) => m.publicationStatus !== "DISETUJUI")
                .map((m) => ({
                    id: m.id,
                    ltmnuCode: m.ltmnuCode,
                    name: m.name,
                    districtName: m.district?.name,
                }));

            setEligibleMosques(mapped);
            return mapped;
        } catch (err) {
            setError(
                err instanceof Error
                    ? err.message
                    : "Terjadi kesalahan jaringan saat memuat daftar masjid.",
            );
            return [];
        } finally {
            setIsLoadingMosques(false);
        }
    }, []);

    const fetchPublications = useCallback(
        async (
            filter: PublicationFilter = {},
        ): Promise<PaginatedPublicationResponseDTO | null> => {
            setIsLoading(true);
            setError(null);
            try {
                const params = new URLSearchParams();
                if (filter.search) params.set("search", filter.search);
                if (filter.status) params.set("status", filter.status);
                if (filter.mosqueId) params.set("mosqueId", filter.mosqueId);
                if (filter.overdueOnly) params.set("overdueOnly", "true");
                if (filter.page) params.set("page", String(filter.page));
                if (filter.limit) params.set("limit", String(filter.limit));

                const queryString = params.toString();
                const url = queryString
                    ? `/api/publications?${queryString}`
                    : "/api/publications";

                const response = await fetch(url, {
                    method: "GET",
                    credentials: "same-origin",
                });

                let payload: ApiEnvelope<PaginatedPublicationResponseDTO> | null = null;
                try {
                    payload =
                        (await response.json()) as ApiEnvelope<PaginatedPublicationResponseDTO>;
                } catch {
                    payload = null;
                }

                if (!isEnvelopeSuccessful(response.ok, payload)) {
                    setError(
                        extractApiErrorMessage(
                            payload,
                            "Gagal memuat daftar pengajuan publikasi.",
                        ),
                    );
                    return null;
                }

                setPublications(payload.data.items);
                setPagination({
                    total: payload.data.total,
                    page: payload.data.page,
                    limit: payload.data.limit,
                    totalPages: payload.data.totalPages,
                });

                return payload.data;
            } catch (err) {
                setError(
                    err instanceof Error
                        ? err.message
                        : "Terjadi kesalahan jaringan saat memuat daftar pengajuan.",
                );
                return null;
            } finally {
                setIsLoading(false);
            }
        },
        [],
    );

    const fetchPublicationById = useCallback(
        async (id: string): Promise<PublicationResponseDTO | null> => {
            setIsLoading(true);
            setError(null);
            try {
                const response = await fetch(
                    `/api/publications/${encodeURIComponent(id)}`,
                    {
                        method: "GET",
                        credentials: "same-origin",
                    },
                );

                let payload: ApiEnvelope<PublicationResponseDTO> | null = null;
                try {
                    payload =
                        (await response.json()) as ApiEnvelope<PublicationResponseDTO>;
                } catch {
                    payload = null;
                }

                if (!isEnvelopeSuccessful(response.ok, payload)) {
                    setError(
                        extractApiErrorMessage(
                            payload,
                            "Gagal memuat detail pengajuan publikasi.",
                        ),
                    );
                    return null;
                }

                setSelectedPublication(payload.data);
                return payload.data;
            } catch (err) {
                setError(
                    err instanceof Error
                        ? err.message
                        : "Terjadi kesalahan jaringan saat memuat detail pengajuan.",
                );
                return null;
            } finally {
                setIsLoading(false);
            }
        },
        [],
    );

    const submitPublication = useCallback(
        async (
            input: SubmitPublicationInput,
        ): Promise<PublicationResponseDTO | null> => {
            const clientValidationError = validateBatchEvidenceFiles(input.files);
            if (clientValidationError) {
                setError(clientValidationError);
                return null;
            }

            const trimmedChronology = input.chronology.trim();
            if (
                trimmedChronology.length < PUBLICATION_RULES.MIN_CHRONOLOGY_LENGTH ||
                trimmedChronology.length > PUBLICATION_RULES.MAX_CHRONOLOGY_LENGTH
            ) {
                setError(
                    `Deskripsi kronologi wajib antara ${PUBLICATION_RULES.MIN_CHRONOLOGY_LENGTH} hingga ${PUBLICATION_RULES.MAX_CHRONOLOGY_LENGTH} karakter.`,
                );
                return null;
            }

            setIsSubmitting(true);
            setError(null);
            try {
                const formData = new FormData();
                formData.append("mosqueId", input.mosqueId);
                formData.append("chronology", trimmedChronology);
                for (const file of input.files) {
                    formData.append("files", file);
                }

                const response = await fetch("/api/publications", {
                    method: "POST",
                    body: formData,
                    credentials: "same-origin",
                });

                let payload: ApiEnvelope<PublicationResponseDTO> | null = null;
                try {
                    payload =
                        (await response.json()) as ApiEnvelope<PublicationResponseDTO>;
                } catch {
                    payload = null;
                }

                if (!isEnvelopeSuccessful(response.ok, payload)) {
                    setError(
                        extractApiErrorMessage(
                            payload,
                            "Gagal mengirim pengajuan publikasi.",
                        ),
                    );
                    return null;
                }

                setPublications((prev) => [payload.data, ...prev]);
                setPagination((prev) => ({
                    ...prev,
                    total: prev.total + 1,
                }));

                return payload.data;
            } catch (err) {
                setError(
                    err instanceof Error
                        ? err.message
                        : "Terjadi kesalahan jaringan saat mengunggah bukti publikasi.",
                );
                return null;
            } finally {
                setIsSubmitting(false);
            }
        },
        [],
    );

    const reviewPublication = useCallback(
        async (
            id: string,
            input: ReviewPublicationInput,
        ): Promise<PublicationResponseDTO | null> => {
            if (
                input.decision === "DITOLAK" &&
                (!input.reviewNotes || input.reviewNotes.trim().length < 10)
            ) {
                setError("Alasan penolakan wajib diisi minimal 10 karakter.");
                return null;
            }

            setIsSubmitting(true);
            setError(null);
            try {
                const response = await fetch(
                    `/api/publications/${encodeURIComponent(id)}/review`,
                    {
                        method: "PATCH",
                        headers: { "Content-Type": "application/json" },
                        credentials: "same-origin",
                        body: JSON.stringify({
                            decision: input.decision,
                            reviewNotes: input.reviewNotes?.trim() || undefined,
                        }),
                    },
                );

                let payload: ApiEnvelope<PublicationResponseDTO> | null = null;
                try {
                    payload =
                        (await response.json()) as ApiEnvelope<PublicationResponseDTO>;
                } catch {
                    payload = null;
                }

                if (!isEnvelopeSuccessful(response.ok, payload)) {
                    setError(
                        extractApiErrorMessage(
                            payload,
                            "Gagal memproses persetujuan publikasi.",
                        ),
                    );
                    return null;
                }

                setPublications((prev) =>
                    prev.map((item) =>
                        item.id === payload.data.id ? payload.data : item,
                    ),
                );
                setSelectedPublication((prev) =>
                    prev && prev.id === payload.data.id ? payload.data : prev,
                );

                return payload.data;
            } catch (err) {
                setError(
                    err instanceof Error
                        ? err.message
                        : "Terjadi kesalahan jaringan saat memproses persetujuan.",
                );
                return null;
            } finally {
                setIsSubmitting(false);
            }
        },
        [],
    );

    return {
        publications,
        pagination,
        selectedPublication,
        eligibleMosques,
        isLoading,
        isLoadingMosques,
        isSubmitting,
        error,
        clearError,
        resetSelectedPublication,
        fetchEligibleMosques,
        fetchPublications,
        fetchPublicationById,
        submitPublication,
        reviewPublication,
    };
}