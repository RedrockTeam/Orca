import { Meter, Button, LayerCard, Badge } from "@cloudflare/kumo";
import { type WorkloadCounts } from "../../../api/cluster";
import { lazy, Suspense } from "react";
const RankingChart = lazy(() => import("./RankingChart"));
export function Ranking(props: React.ComponentProps<typeof RankingChart>) {
  return (
    <Suspense fallback={<p role="status">加载图表…</p>}>
      <RankingChart {...props} />
    </Suspense>
  );
}
function utilization(pct: number) {
  return pct > 85
    ? "bg-none bg-kumo-danger"
    : pct > 65
      ? "bg-none bg-kumo-brand"
      : "bg-none bg-blue-500";
}

// ---- 子组件 ----

export function SectionTitle({ children }: { children: React.ReactNode }) {
  return (
    <h2 className="text-lg font-semibold text-[var(--color-text)] mb-2">
      {children}
    </h2>
  );
}

export function Card({
  title,
  count,
  action,
  children,
}: {
  title: string;
  count?: number;
  action?: { label: string; onClick: () => void };
  children: React.ReactNode;
}) {
  return (
    <LayerCard className="min-w-0 overflow-hidden">
      <div className="flex items-center gap-2 border-b border-kumo-line px-4 min-h-13">
        <h2 className="font-semibold text-lg">{title}</h2>
        {count != null && <Badge variant="secondary">{count}</Badge>}
        {action && (
          <Button className="ml-auto" variant="ghost" onClick={action.onClick}>
            {action.label} →
          </Button>
        )}
      </div>
      <div className="px-4 py-4 overflow-x-auto">{children}</div>
    </LayerCard>
  );
}
export function Resource({
  label,
  used,
  total,
  unit,
  icon,
}: {
  label: string;
  used: number | null;
  total: number;
  unit: string;
  icon: React.ReactNode;
}) {
  const pct =
    used !== null && total > 0 ? Math.round((100 * used) / total) : null;
  const digits = unit ? 1 : 0;
  return (
    <LayerCard className="px-5 py-4 min-w-0">
      <div className="flex items-center gap-2 mb-3">
        {icon}
        <h3 className="font-semibold text-xl">
          {pct === null ? "—" : pct + "%"}
        </h3>
      </div>
      {pct === null ? (
        <div>{label}</div>
      ) : (
        <Meter
          className="[&_label]:text-base [&_span]:text-base"
          label={label}
          value={Math.min(pct, 100)}
          showValue={false}
          indicatorClassName={
            label === "节点就绪率"
              ? used === total
                ? "bg-none bg-kumo-success"
                : "bg-none bg-kumo-warning"
              : utilization(pct)
          }
        />
      )}
      <div className="text-kumo-subtle mt-2">
        {used?.toFixed(digits) ?? "—"} / {total.toFixed(digits)} {unit}
      </div>
    </LayerCard>
  );
}
export function MetricRow({
  label,
  used,
  total,
  unit,
}: {
  label: string;
  used: number | null;
  total: number;
  unit: string;
}) {
  const pct =
    used != null && total > 0 ? Math.round((used / total) * 100) : null;
  const value =
    (used?.toFixed(1) ?? "—") + " / " + total.toFixed(1) + " " + unit;
  if (pct === null)
    return (
      <p>
        {label} · {value}
      </p>
    );
  return (
    <Meter
      className="[&_label]:text-base [&_span]:text-base"
      label={label}
      value={Math.min(pct, 100)}
      customValue={value + " · " + pct + "%"}
      indicatorClassName={utilization(pct)}
    />
  );
}
export function WorkloadRow({
  label,
  counts,
}: {
  label: string;
  counts: WorkloadCounts;
}) {
  if (counts.total === 0) return null;
  return (
    <div>
      <Meter
        className="[&_label]:text-base [&_span]:text-base"
        label={label}
        value={counts.ready}
        max={counts.total}
        customValue={counts.ready + " / " + counts.total + " 就绪"}
        indicatorClassName="bg-none bg-kumo-success"
      />
      <div className="flex gap-2">
        {counts.degraded > 0 && (
          <Badge variant="warning">{counts.degraded} 降级</Badge>
        )}
        {counts.unavailable > 0 && (
          <Badge variant="error">{counts.unavailable} 不可用</Badge>
        )}
      </div>
    </div>
  );
}
export function TopList({
  items,
  formatValue,
  getValue,
}: {
  items: { name: string; namespace: string; cpu: number; memory: number }[];
  formatValue: (item: { cpu: number; memory: number }) => string;
  getValue: (item: { cpu: number; memory: number }) => number;
}) {
  return (
    <Ranking
      rows={(items ?? []).map((p) => ({
        name: p.namespace + "/" + p.name,
        value: getValue(p),
        display: formatValue(p),
      }))}
    />
  );
}
