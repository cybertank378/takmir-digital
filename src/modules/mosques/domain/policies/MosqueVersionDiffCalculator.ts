export interface VersionDiffEntry {
  readonly field: string;
  readonly oldValue: unknown;
  readonly newValue: unknown;
}

export function computeVersionDiff(
  oldData: Readonly<Record<string, unknown>>,
  newData: Readonly<Record<string, unknown>>,
): readonly VersionDiffEntry[] {
  const keys = new Set([...Object.keys(oldData), ...Object.keys(newData)]);
  const diffs: VersionDiffEntry[] = [];

  for (const key of keys) {
    if (key === "version") continue;
    const oldVal = oldData[key] ?? null;
    const newVal = newData[key] ?? null;
    if (JSON.stringify(oldVal) !== JSON.stringify(newVal)) {
      diffs.push({
        field: key,
        oldValue: oldVal,
        newValue: newVal,
      });
    }
  }

  return diffs;
}
