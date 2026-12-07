export interface TakmirQueryFilter {
  readonly mosqueId: string;
}

export function buildTakmirQuery(mosqueId: string): TakmirQueryFilter {
  return {
    mosqueId: mosqueId.trim(),
  };
}
