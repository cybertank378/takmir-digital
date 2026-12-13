"use client";

import { ChevronDown, ChevronRight } from "lucide-react";
import {
  HELP_ARTICLES,
  HELP_DOWNLOADS,
  HELP_FAQS,
  type HelpArticle,
} from "@/sections/help/data/helpCatalog";
import { Button } from "@/shared-ui/components/Button";

export type HelpCategoryKey = "usage" | "filling" | "faq" | "contact" | "docs" | "updates";

interface HelpCategoryViewProps {
  readonly categoryKey: HelpCategoryKey;
  readonly openFaqId: string | null;
  readonly onToggleFaq: (id: string | null) => void;
  readonly onSelectArticle: (article: HelpArticle) => void;
}

export function HelpCategoryView({
  categoryKey,
  openFaqId,
  onToggleFaq,
  onSelectArticle,
}: HelpCategoryViewProps) {
  if (categoryKey === "usage") {
    return (
      <div className="space-y-4">
        <div>
          <h1 className="text-2xl font-bold text-[#073f35]">Panduan Penggunaan</h1>
          <p className="mt-1 text-sm text-[#687b72]">
            Pilih panduan sesuai menu yang ingin Anda gunakan.
          </p>
        </div>
        <div className="divide-y divide-[#edf1ee] rounded-2xl border border-[#dce7e1] bg-white px-5 shadow-xs">
          {HELP_ARTICLES.map((art) => (
            <Button
              key={art.id}
              type="button"
              variant="ghost"
              color="secondary"
              fullWidth
              onClick={() => onSelectArticle(art)}
              className="h-auto justify-between gap-3 rounded-none px-0 py-4 text-left whitespace-normal hover:bg-transparent hover:text-[#078447]"
            >
              <div>
                <p className="text-sm font-semibold text-[#17352d]">{art.title}</p>
                <p className="mt-0.5 text-xs font-normal text-[#718078]">{art.summary}</p>
              </div>
              <ChevronRight className="h-4 w-4 shrink-0 text-[#078447]" aria-hidden="true" />
            </Button>
          ))}
        </div>
      </div>
    );
  }

  if (categoryKey === "filling") {
    return (
      <div className="space-y-4">
        <div>
          <h1 className="text-2xl font-bold text-[#073f35]">Panduan Pengisian Data</h1>
          <p className="mt-1 text-sm text-[#687b72]">
            Ketentuan umum agar data masjid tercatat secara konsisten dan siap diverifikasi.
          </p>
        </div>
        <div className="rounded-2xl border border-[#dce7e1] bg-white p-5 shadow-xs">
          <h2 className="mb-3 text-base font-bold text-[#174c43]">Prinsip Pengisian</h2>
          <div className="space-y-2 text-sm text-[#425b50]">
            {[
              "Gunakan nama resmi masjid/musholla dan ejaan yang benar.",
              "Isi data sesuai dokumen legalitas (AIW/Wakaf, SIMAS, SK Pengurus).",
              "Lengkapi seluruh kolom bertanda wajib (*) sebelum mengajukan verifikasi.",
              "Gunakan angka 0 jika jumlah fasilitas tertentu tidak tersedia.",
              "Unggah Foto Utama dan Logo Masjid berformat JPG, PNG, atau WebP (maks. 5 MB).",
            ].map((item) => (
              <div key={item} className="flex items-start gap-2.5">
                <span
                  aria-hidden="true"
                  className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#087447]"
                />
                <p className="min-w-0 flex-1">{item}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (categoryKey === "faq") {
    return (
      <div className="space-y-4">
        <div>
          <h1 className="text-2xl font-bold text-[#073f35]">
            Pertanyaan yang Sering Diajukan (FAQ)
          </h1>
          <p className="mt-1 text-sm text-[#687b72]">
            Pilih pertanyaan untuk melihat jawabannya.
          </p>
        </div>
        <div className="space-y-3">
          {HELP_FAQS.map((faq) => {
            const isOpen = openFaqId === faq.id;
            return (
              <div
                key={faq.id}
                className="overflow-hidden rounded-xl border border-[#dce7e1] bg-white"
              >
                <Button
                  type="button"
                  variant="ghost"
                  color="secondary"
                  fullWidth
                  onClick={() => onToggleFaq(isOpen ? null : faq.id)}
                  className="h-auto justify-between gap-3 rounded-none px-4 py-3.5 text-left whitespace-normal text-sm font-bold text-[#17352d] hover:bg-[#f8fbf9]"
                >
                  <span>{faq.question}</span>
                  <ChevronDown
                    className={`h-4 w-4 shrink-0 text-[#078447] transition-transform ${
                      isOpen ? "rotate-180" : ""
                    }`}
                    aria-hidden="true"
                  />
                </Button>
                {isOpen ? (
                  <p className="border-t border-[#edf1ee] px-4 py-3 text-sm leading-relaxed text-[#536a60]">
                    {faq.answer}
                  </p>
                ) : null}
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  if (categoryKey === "contact") {
    return (
      <div className="space-y-4">
        <div>
          <h1 className="text-2xl font-bold text-[#073f35]">Hubungi Bantuan</h1>
          <p className="mt-1 text-sm text-[#687b72]">
            Saluran bantuan untuk kendala akun, pengisian profil, atau verifikasi masjid.
          </p>
        </div>
        <div className="rounded-2xl border border-[#d8eee0] bg-[#eff9f2] p-5 text-sm text-[#425b50]">
          <h2 className="text-base font-bold text-[#123c30]">Sekretariat LTMNU Kota Tangerang</h2>
          <p className="mt-2">
            Untuk bantuan aktivasi akun, perubahan data pasca-verifikasi, atau konsultasi pengisian
            aplikasi TakmirDigital, silakan hubungi tim Admin LTMNU Kota Tangerang.
          </p>
          <div className="mt-3 space-y-1 text-xs font-medium text-[#17352d]">
            <p>Layanan: Senin – Jumat, 09.00 – 16.00 WIB</p>
            <p>Portal: TakmirDigital LTMNU Kota Tangerang</p>
          </div>
        </div>
      </div>
    );
  }

  if (categoryKey === "docs") {
    return (
      <div className="space-y-4">
        <div>
          <h1 className="text-2xl font-bold text-[#073f35]">Dokumen &amp; Unduhan</h1>
          <p className="mt-1 text-sm text-[#687b72]">
            Daftar dokumen pendukung administrasi masjid dan takmir LTMNU.
          </p>
        </div>
        <div className="space-y-3">
          {HELP_DOWNLOADS.map((doc) => (
            <div
              key={doc.title}
              className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#dce7e1] bg-white p-4"
            >
              <div className="flex items-center gap-3">
                <span className="grid h-10 w-10 shrink-0 place-items-center rounded-lg bg-[#e4f8eb] text-xs font-bold text-[#087447]">
                  {doc.format}
                </span>
                <div>
                  <p className="text-sm font-bold text-[#17352d]">{doc.title}</p>
                  <p className="text-xs text-[#718078]">{doc.description}</p>
                </div>
              </div>
              <span className="rounded-lg border border-[#dce7e1] bg-[#f8fbf9] px-3 py-1.5 text-xs font-semibold text-[#64748b]">
                Tersedia via Admin LTMNU
              </span>
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-2xl font-bold text-[#073f35]">Informasi &amp; Pembaruan</h1>
        <p className="mt-1 text-sm text-[#687b72]">
          Informasi pembaruan fitur dan pemberitahuan sistem TakmirDigital.
        </p>
      </div>
      <div className="rounded-2xl border border-[#dce7e1] bg-white p-5 shadow-xs">
        <h2 className="text-base font-bold text-[#174c43]">
          TakmirDigital Masa Khidmat 2026–2031
        </h2>
        <p className="mt-2 text-sm leading-relaxed text-[#425b50]">
          Seluruh modul pendataan (Profil Masjid 5 Tahap, Data Pengurus &amp; Amanah NU, Inventaris
          56 Fasilitas, Asesmen 7 Bidang Kegiatan, serta penerbitan Kartu QR Code LTMNU) telah aktif
          dan terintegrasi langsung dengan alur verifikasi Admin LTMNU dan Super Admin.
        </p>
      </div>
    </div>
  );
}
