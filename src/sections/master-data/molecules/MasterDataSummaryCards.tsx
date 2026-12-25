"use client";

import { CheckCircle2, Database, Layers, XCircle } from "lucide-react";
import type { MasterDataEntity } from "@/modules/master-data/domain/types/MasterDataTypes";
import { MasterDataStatCard } from "@/sections/master-data/atoms/MasterDataStatCard";

interface MasterDataSummaryCardsProps {
  readonly activeEntity: MasterDataEntity;
  readonly total: number;
  readonly activeOnPage: number;
  readonly inactiveOnPage: number;
  readonly districtsCount: number;
  readonly categoriesCount: number;
  readonly referenceTypesCount: number;
}

function resolveFacetSummary(props: MasterDataSummaryCardsProps): {
  readonly label: string;
  readonly value: number;
} {
  if (props.activeEntity === "regions") {
    return { label: "Jumlah Kecamatan", value: props.districtsCount };
  }
  if (props.activeEntity === "facility-masters") {
    return { label: "Kategori Fasilitas", value: props.categoriesCount };
  }
  if (props.activeEntity === "activity-indicators") {
    return { label: "Bidang Penilaian", value: 7 };
  }
  return { label: "Tipe Referensi", value: props.referenceTypesCount };
}

export function MasterDataSummaryCards(props: MasterDataSummaryCardsProps) {
  const facetSummary = resolveFacetSummary(props);

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
      <MasterDataStatCard
        label="Total Data"
        value={props.total}
        icon={<Database className="h-5 w-5" strokeWidth={1.75} />}
        iconContainerClassName="bg-[#eaf5ef] text-[#16734f]"
      />
      <MasterDataStatCard
        label="Aktif (Halaman Ini)"
        value={props.activeOnPage}
        icon={<CheckCircle2 className="h-5 w-5" strokeWidth={1.75} />}
        iconContainerClassName="bg-emerald-50 text-emerald-700"
      />
      <MasterDataStatCard
        label="Nonaktif (Halaman Ini)"
        value={props.inactiveOnPage}
        icon={<XCircle className="h-5 w-5" strokeWidth={1.75} />}
        iconContainerClassName="bg-slate-100 text-slate-600"
      />
      <MasterDataStatCard
        label={facetSummary.label}
        value={facetSummary.value}
        icon={<Layers className="h-5 w-5" strokeWidth={1.75} />}
        iconContainerClassName="bg-teal-50 text-teal-700"
      />
    </div>
  );
}
