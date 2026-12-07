"use client";

import {
  ArrowLeft,
  Bell,
  BookOpen,
  ChevronDown,
  ChevronRight,
  FileText,
  HelpCircle,
  Info,
  ListChecks,
  PhoneCall,
  Search,
} from "lucide-react";
import { useMemo, useState } from "react";
import {
  HELP_ARTICLES,
  HELP_DOWNLOADS,
  HELP_FAQS,
  type HelpArticle,
} from "@/sections/help/data/helpCatalog";

type HelpDetailView =
  | { readonly kind: "home" }
  | { readonly kind: "category"; readonly key: HelpCategoryKey }
  | { readonly kind: "article"; readonly article: HelpArticle };

type HelpCategoryKey = "usage" | "filling" | "faq" | "contact" | "docs" | "updates";

const HELP_CATEGORY_CARDS: readonly {
  readonly key: HelpCategoryKey;
  readonly title: string;
  readonly description: string;
  readonly icon: typeof BookOpen;
}[] = [
  {
    key: "usage",
    title: "Panduan Penggunaan",
    description: "Petunjuk penggunaan setiap menu dan fitur TakmirDigital.",
    icon: BookOpen,
  },
  {
    key: "filling",
    title: "Panduan Pengisian Data",
    description: "Penjelasan kolom, format data, dan contoh pengisian formulir.",
    icon: ListChecks,
  },
  {
    key: "faq",
    title: "FAQ",
    description: "Jawaban atas pertanyaan yang sering diajukan pengguna.",
    icon: HelpCircle,
  },
  {
    key: "contact",
    title: "Hubungi Bantuan",
    description: "Informasi kontak layanan bantuan pengelola TakmirDigital.",
    icon: PhoneCall,
  },
  {
    key: "docs",
    title: "Dokumen & Unduhan",
    description: "Template, formulir, SOP, dan dokumen pendukung administrasi masjid.",
    icon: FileText,
  },
  {
    key: "updates",
    title: "Informasi & Pembaruan",
    description: "Informasi perubahan fitur dan pemberitahuan sistem.",
    icon: Bell,
  },
];

const POPULAR_GUIDES: readonly {
  readonly articleId: string;
  readonly title: string;
  readonly subtitle: string;
}[] = [
  {
    articleId: "art-2",
    title: "Cara mengisi Profil Masjid",
    subtitle: "Identitas, afiliasi, lokasi, dan dokumentasi",
  },
  {
    articleId: "art-3",
    title: "Cara menambahkan Data Pengurus",
    subtitle: "Data pribadi, jabatan, dan dokumen pengurus",
  },
  {
    articleId: "art-4",
    title: "Cara mengisi Data Fasilitas",
    subtitle: "Mencatat jenis dan jumlah fasilitas masjid",
  },
  {
    articleId: "art-6",
    title: "Cara mengajukan verifikasi masjid",
    subtitle: "Persiapan dan pengajuan data untuk diperiksa",
  },
];

export function HelpCenterView() {
  const [search, setSearch] = useState("");
  const [view, setView] = useState<HelpDetailView>({ kind: "home" });
  const [openFaqId, setOpenFaqId] = useState<string | null>(HELP_FAQS[0]?.id ?? null);

  const normalizedQuery = search.trim().toLowerCase();

  const filteredCategoryCards = useMemo(() => {
    if (!normalizedQuery) return HELP_CATEGORY_CARDS;
    return HELP_CATEGORY_CARDS.filter(
      (card) =>
        card.title.toLowerCase().includes(normalizedQuery) ||
        card.description.toLowerCase().includes(normalizedQuery),
    );
  }, [normalizedQuery]);

  const filteredPopularGuides = useMemo(() => {
    if (!normalizedQuery) return POPULAR_GUIDES;
    return POPULAR_GUIDES.filter(
      (guide) =>
        guide.title.toLowerCase().includes(normalizedQuery) ||
        guide.subtitle.toLowerCase().includes(normalizedQuery),
    );
  }, [normalizedQuery]);

  const openArticleById = (articleId: string) => {
    const found = HELP_ARTICLES.find((item) => item.id === articleId);
    if (found) {
      setView({ kind: "article", article: found });
    }
  };

  if (view.kind !== "home") {
    return (
      <div className="flex flex-col gap-5 text-[#17352d]">
        <div>
          <button
            type="button"
            onClick={() => setView({ kind: "home" })}
            className="inline-flex min-h-10 items-center gap-2 rounded-lg text-sm font-bold text-[#087447] hover:underline"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            <span>Kembali ke Pusat Bantuan</span>
          </button>
        </div>

        {view.kind === "article" ? (
          <div className="space-y-4 rounded-2xl border border-[#dce7e1] bg-white p-6 shadow-xs">
            <span className="inline-block rounded-full bg-[#e4f8eb] px-3 py-1 text-xs font-bold text-[#087447]">
              {view.article.category}
            </span>
            <h1 className="text-2xl font-bold text-[#073f35]">{view.article.title}</h1>
            <p className="text-sm text-[#687b72]">{view.article.summary}</p>
            <div className="rounded-xl border border-[#dce7e1] bg-[#f8fbf9] p-5">
              <h2 className="mb-3 text-sm font-bold text-[#174c43]">Langkah-langkah</h2>
              <ol className="list-decimal space-y-2 pl-5 text-sm leading-relaxed text-[#425b50]">
                {view.article.steps.map((step) => (
                  <li key={step}>{step}</li>
                ))}
              </ol>
            </div>
          </div>
        ) : null}

        {view.kind === "category" && view.key === "usage" ? (
          <div className="space-y-4">
            <div>
              <h1 className="text-2xl font-bold text-[#073f35]">Panduan Penggunaan</h1>
              <p className="mt-1 text-sm text-[#687b72]">
                Pilih panduan sesuai menu yang ingin Anda gunakan.
              </p>
            </div>
            <div className="divide-y divide-[#edf1ee] rounded-2xl border border-[#dce7e1] bg-white px-5 shadow-xs">
              {HELP_ARTICLES.map((art) => (
                <button
                  key={art.id}
                  type="button"
                  onClick={() => setView({ kind: "article", article: art })}
                  className="flex w-full items-center justify-between gap-3 py-4 text-left hover:text-[#078447]"
                >
                  <div>
                    <p className="text-sm font-semibold text-[#17352d]">{art.title}</p>
                    <p className="mt-0.5 text-xs text-[#718078]">{art.summary}</p>
                  </div>
                  <ChevronRight className="h-4 w-4 shrink-0 text-[#078447]" aria-hidden="true" />
                </button>
              ))}
            </div>
          </div>
        ) : null}

        {view.kind === "category" && view.key === "filling" ? (
          <div className="space-y-4">
            <div>
              <h1 className="text-2xl font-bold text-[#073f35]">Panduan Pengisian Data</h1>
              <p className="mt-1 text-sm text-[#687b72]">
                Ketentuan umum agar data masjid tercatat secara konsisten dan siap diverifikasi.
              </p>
            </div>
            <div className="rounded-2xl border border-[#dce7e1] bg-white p-5 shadow-xs">
              <h2 className="mb-3 text-base font-bold text-[#174c43]">Prinsip Pengisian</h2>
              <ul className="list-disc space-y-2 pl-5 text-sm text-[#425b50]">
                <li>Gunakan nama resmi masjid/musholla dan ejaan yang benar.</li>
                <li>Isi data sesuai dokumen legalitas (AIW/Wakaf, SIMAS, SK Pengurus).</li>
                <li>Lengkapi seluruh kolom bertanda wajib (*) sebelum mengajukan verifikasi.</li>
                <li>Gunakan angka 0 jika jumlah fasilitas tertentu tidak tersedia.</li>
                <li>
                  Unggah Foto Utama dan Logo Masjid berformat JPG, PNG, atau WebP (maks. 5 MB).
                </li>
              </ul>
            </div>
          </div>
        ) : null}

        {view.kind === "category" && view.key === "faq" ? (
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
                    <button
                      type="button"
                      onClick={() => setOpenFaqId(isOpen ? null : faq.id)}
                      className="flex w-full items-center justify-between gap-3 px-4 py-3.5 text-left text-sm font-bold text-[#17352d]"
                    >
                      <span>{faq.question}</span>
                      <ChevronDown
                        className={`h-4 w-4 shrink-0 text-[#078447] transition-transform ${
                          isOpen ? "rotate-180" : ""
                        }`}
                        aria-hidden="true"
                      />
                    </button>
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
        ) : null}

        {view.kind === "category" && view.key === "contact" ? (
          <div className="space-y-4">
            <div>
              <h1 className="text-2xl font-bold text-[#073f35]">Hubungi Bantuan</h1>
              <p className="mt-1 text-sm text-[#687b72]">
                Saluran bantuan untuk kendala akun, pengisian profil, atau verifikasi masjid.
              </p>
            </div>
            <div className="rounded-2xl border border-[#d8eee0] bg-[#eff9f2] p-5 text-sm text-[#425b50]">
              <h2 className="text-base font-bold text-[#123c30]">
                Sekretariat LTMNU Kota Tangerang
              </h2>
              <p className="mt-2">
                Untuk bantuan aktivasi akun, perubahan data pasca-verifikasi, atau konsultasi
                pengisian aplikasi TakmirDigital, silakan hubungi tim Admin LTMNU Kota Tangerang.
              </p>
              <ul className="mt-3 space-y-1 text-xs font-medium text-[#17352d]">
                <li>Layanan: Senin – Jumat, 09.00 – 16.00 WIB</li>
                <li>Portal: TakmirDigital LTMNU Kota Tangerang</li>
              </ul>
            </div>
          </div>
        ) : null}

        {view.kind === "category" && view.key === "docs" ? (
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
        ) : null}

        {view.kind === "category" && view.key === "updates" ? (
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
                Seluruh modul pendataan (Profil Masjid 5 Tahap, Data Pengurus &amp; Amanah NU,
                Inventaris 56 Fasilitas, Asesmen 7 Bidang Kegiatan, serta penerbitan Kartu QR Code
                LTMNU) telah aktif dan terintegrasi langsung dengan alur verifikasi Admin LTMNU dan
                Super Admin.
              </p>
            </div>
          </div>
        ) : null}
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-6 text-[#17352d]">
      {/* Deep Green Hero Banner */}
      <section className="grid grid-cols-1 items-center gap-5 rounded-2xl bg-[#064d36] bg-gradient-to-r from-[#064d36] to-[#006b45] p-6 text-white shadow-sm lg:grid-cols-12">
        <div className="space-y-3 lg:col-span-9">
          <h1 className="text-2xl font-bold tracking-tight sm:text-[28px]">
            Pusat Bantuan &amp; Panduan
          </h1>
          <p className="max-w-2xl text-sm leading-relaxed text-[#e0f3e8]">
            Selamat datang di pusat bantuan TakmirDigital. Temukan petunjuk penggunaan aplikasi,
            panduan pengisian data, dan informasi yang Anda perlukan untuk mengelola data masjid.
          </p>

          <div className="flex max-w-xl items-center gap-2.5 rounded-xl border border-[#d5e4dc] bg-white px-3.5 py-2.5 text-[#17352d]">
            <Search className="h-4 w-4 shrink-0 text-[#078447]" aria-hidden="true" />
            <input
              type="search"
              aria-label="Cari panduan atau pertanyaan"
              placeholder="Cari panduan atau pertanyaan..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full bg-transparent text-sm text-[#17352d] placeholder:text-[#64748b] focus:outline-none"
            />
          </div>
        </div>

        <div className="hidden h-32 place-items-center rounded-2xl bg-white/10 text-[#d8f5e4] lg:col-span-3 lg:grid">
          <Info className="h-14 w-14" strokeWidth={1.5} aria-hidden="true" />
        </div>
      </section>

      {/* 6 Category Cards */}
      <section>
        <h2 className="mb-3.5 text-lg font-bold text-[#123c30]">Apa yang ingin Anda pelajari?</h2>

        {filteredCategoryCards.length === 0 ? (
          <div className="rounded-xl border border-dashed border-[#dce7e1] bg-white p-5 text-sm text-[#718078]">
            Panduan yang dicari belum ditemukan. Coba kata kunci lain.
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {filteredCategoryCards.map((card) => {
              const Icon = card.icon;
              return (
                <button
                  key={card.key}
                  type="button"
                  onClick={() => setView({ kind: "category", key: card.key })}
                  className="group relative flex min-h-[140px] flex-col items-start rounded-2xl border border-[#dce7e1] bg-white p-5 pr-10 text-left transition-all hover:-translate-y-0.5 hover:border-[#78bd93] hover:shadow-md"
                >
                  <span className="mb-3 grid h-10 w-10 place-items-center rounded-xl bg-[#e4f8eb] text-[#087447]">
                    <Icon className="h-5 w-5" strokeWidth={1.75} aria-hidden="true" />
                  </span>
                  <span className="text-sm font-bold text-[#143c30]">{card.title}</span>
                  <span className="mt-1 text-xs leading-relaxed text-[#687b72]">
                    {card.description}
                  </span>
                  <ChevronRight
                    className="absolute top-1/2 right-4 h-5 w-5 -translate-y-1/2 text-[#078447] transition-transform group-hover:translate-x-0.5"
                    aria-hidden="true"
                  />
                </button>
              );
            })}
          </div>
        )}
      </section>

      {/* Lower 2-Column Section: Panduan populer + Butuh bantuan lebih lanjut? */}
      <section className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        <div className="rounded-2xl border border-[#dce7e1] bg-white p-5 lg:col-span-7">
          <h3 className="mb-2 text-base font-bold text-[#123c30]">Panduan populer</h3>
          <div className="divide-y divide-[#edf1ee]">
            {filteredPopularGuides.map((guide) => (
              <button
                key={guide.articleId}
                type="button"
                onClick={() => openArticleById(guide.articleId)}
                className="flex w-full items-center justify-between gap-3 py-3 text-left transition-colors hover:text-[#078447]"
              >
                <div>
                  <p className="text-xs font-semibold text-[#17352d]">{guide.title}</p>
                  <p className="mt-0.5 text-[11px] text-[#718078]">{guide.subtitle}</p>
                </div>
                <ChevronRight className="h-4 w-4 shrink-0 text-[#078447]" aria-hidden="true" />
              </button>
            ))}
          </div>
        </div>

        <div className="rounded-2xl border border-[#dce7e1] bg-white p-5 lg:col-span-5">
          <h3 className="mb-3 text-base font-bold text-[#123c30]">Butuh bantuan lebih lanjut?</h3>
          <div className="rounded-xl border border-[#d8eee0] bg-[#eff9f2] p-4">
            <p className="text-xs font-bold text-[#17352d]">Tim Bantuan TakmirDigital</p>
            <p className="mt-1.5 text-xs leading-relaxed text-[#60756a]">
              Jika Anda mengalami kendala saat menggunakan aplikasi, silakan hubungi layanan bantuan
              LTMNU Kota Tangerang melalui kontak resmi yang ditetapkan.
            </p>
          </div>
          <p className="mt-3 text-[11px] text-[#74847c]">
            Jam layanan dan informasi kontak mengikuti ketentuan sekretariat.
          </p>
        </div>
      </section>
    </div>
  );
}
