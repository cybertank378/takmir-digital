"use client";

import {
  ArrowLeft,
  Bell,
  BookOpen,
  ChevronRight,
  FileText,
  HelpCircle,
  Info,
  ListChecks,
  PhoneCall,
} from "lucide-react";
import { useMemo, useState } from "react";
import { HELP_ARTICLES, HELP_FAQS, type HelpArticle } from "@/sections/help/data/helpCatalog";
import { HelpArticleDetailView } from "@/sections/help/molecules/HelpArticleDetailView";
import { type HelpCategoryKey, HelpCategoryView } from "@/sections/help/molecules/HelpCategoryView";
import { Button } from "@/shared-ui/components/Button";
import SearchField from "@/shared-ui/components/SearchField";

type HelpDetailView =
  | { readonly kind: "home" }
  | { readonly kind: "category"; readonly key: HelpCategoryKey }
  | { readonly kind: "article"; readonly article: HelpArticle };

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
          <Button
            type="button"
            variant="text"
            leftIcon={ArrowLeft}
            onClick={() => setView({ kind: "home" })}
          >
            Kembali ke Pusat Bantuan
          </Button>
        </div>

        {view.kind === "article" ? <HelpArticleDetailView article={view.article} /> : null}

        {view.kind === "category" ? (
          <HelpCategoryView
            categoryKey={view.key}
            openFaqId={openFaqId}
            onToggleFaq={setOpenFaqId}
            onSelectArticle={(article) => setView({ kind: "article", article })}
          />
        ) : null}
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-6 text-[#17352d]">
      <section className="grid grid-cols-1 items-center gap-5 rounded-2xl bg-[#064d36] bg-gradient-to-r from-[#064d36] to-[#006b45] p-6 text-white shadow-sm lg:grid-cols-12">
        <div className="space-y-3 lg:col-span-9">
          <h1 className="text-2xl font-bold tracking-tight sm:text-[28px]">
            Pusat Bantuan &amp; Panduan
          </h1>
          <p className="max-w-2xl text-sm leading-relaxed text-[#e0f3e8]">
            Selamat datang di pusat bantuan TakmirDigital. Temukan petunjuk penggunaan aplikasi,
            panduan pengisian data, dan informasi yang Anda perlukan untuk mengelola data masjid.
          </p>

          <div className="max-w-xl rounded-xl bg-white">
            <SearchField
              placeholder="Cari panduan atau pertanyaan..."
              value={search}
              onChange={setSearch}
              className="w-full"
            />
          </div>
        </div>

        <div className="hidden h-32 place-items-center rounded-2xl bg-white/10 text-[#d8f5e4] lg:col-span-3 lg:grid">
          <Info className="h-14 w-14" strokeWidth={1.5} aria-hidden="true" />
        </div>
      </section>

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
                <Button
                  key={card.key}
                  type="button"
                  variant="ghost"
                  color="secondary"
                  onClick={() => setView({ kind: "category", key: card.key })}
                  className="group relative h-auto min-h-[140px] w-full flex-col items-start justify-start gap-0 overflow-hidden whitespace-normal rounded-2xl border border-[#dce7e1] bg-white p-5 pr-10 text-left hover:-translate-y-0.5 hover:border-[#78bd93] hover:bg-white hover:shadow-md"
                >
                  <span className="mb-3 grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-[#e4f8eb] text-[#087447]">
                    <Icon className="h-5 w-5" strokeWidth={1.75} aria-hidden="true" />
                  </span>
                  <span className="w-full break-words text-base font-bold text-[#143c30]">
                    {card.title}
                  </span>
                  <span className="mt-1 w-full break-words text-sm font-normal leading-relaxed text-[#687b72]">
                    {card.description}
                  </span>
                  <ChevronRight
                    className="absolute top-1/2 right-4 h-5 w-5 -translate-y-1/2 text-[#078447] transition-transform group-hover:translate-x-0.5"
                    aria-hidden="true"
                  />
                </Button>
              );
            })}
          </div>
        )}
      </section>

      <section className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        <div className="rounded-2xl border border-[#dce7e1] bg-white p-5 lg:col-span-7">
          <h3 className="mb-2 text-lg font-bold text-[#123c30]">Panduan populer</h3>
          <div className="divide-y divide-[#edf1ee]">
            {filteredPopularGuides.map((guide) => (
              <Button
                key={guide.articleId}
                type="button"
                variant="ghost"
                color="secondary"
                fullWidth
                onClick={() => openArticleById(guide.articleId)}
                className="h-auto justify-between gap-3 rounded-none px-0 py-3.5 text-left whitespace-normal hover:bg-transparent hover:text-[#078447]"
              >
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-semibold text-[#17352d]">{guide.title}</p>
                  <p className="mt-0.5 text-xs font-normal text-[#718078] sm:text-sm">
                    {guide.subtitle}
                  </p>
                </div>
                <ChevronRight className="h-4 w-4 shrink-0 text-[#078447]" aria-hidden="true" />
              </Button>
            ))}
          </div>
        </div>

        <div className="rounded-2xl border border-[#dce7e1] bg-white p-5 lg:col-span-5">
          <h3 className="mb-3 text-lg font-bold text-[#123c30]">Butuh bantuan lebih lanjut?</h3>
          <div className="rounded-xl border border-[#d8eee0] bg-[#eff9f2] p-4">
            <p className="text-sm font-bold text-[#17352d]">Tim Bantuan TakmirDigital</p>
            <p className="mt-1.5 text-sm leading-relaxed text-[#60756a]">
              Jika Anda mengalami kendala saat menggunakan aplikasi, silakan hubungi layanan bantuan
              LTMNU Kota Tangerang melalui kontak resmi yang ditetapkan.
            </p>
          </div>
          <p className="mt-3 text-xs text-[#74847c] sm:text-sm">
            Jam layanan dan informasi kontak mengikuti ketentuan sekretariat.
          </p>
        </div>
      </section>
    </div>
  );
}
