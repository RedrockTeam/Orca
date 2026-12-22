export function pctColor(pct: number) {
  if (pct > 85) return "var(--color-danger)";
  if (pct > 65) return "var(--color-kumo-brand)";
  return "var(--color-accent)";
}

export function formatBytes(bytes: number): string {
  if (bytes === 0) return "0 B";
  const units = ["B", "KiB", "MiB", "GiB", "TiB"];
  const i = Math.floor(Math.log(bytes) / Math.log(1024));
  const val = bytes / Math.pow(1024, i);
  return `${val.toFixed(val < 10 ? 2 : 1)} ${units[i]}`;
}
