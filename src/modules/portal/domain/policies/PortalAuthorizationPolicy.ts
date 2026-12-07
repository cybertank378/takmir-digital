export function canExposeInPublicPortal(candidate: {
  readonly verificationStatus?: string;
  readonly publicationStatus?: string;
}): boolean {
  return (
    candidate.verificationStatus === "TERVERIFIKASI" && candidate.publicationStatus === "DISETUJUI"
  );
}
