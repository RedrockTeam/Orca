import { Badge } from "@cloudflare/kumo";
import {
  type InvestigationSeverity,
  type InvestigationStatus,
} from "../../api/investigations";

export function SeverityDot({ severity }: { severity: InvestigationSeverity }) {
  const color =
    severity === "critical"
      ? "var(--color-danger)"
      : severity === "warning"
        ? "var(--color-warn)"
        : "var(--color-text-dim)";
  return (
    <span
      className="inline-block w-2 h-2 rounded-full shrink-0"
      style={{ backgroundColor: color }}
      aria-label={severity}
    />
  );
}

export function SeverityBadge({
  severity,
}: {
  severity: InvestigationSeverity;
}) {
  const label: Record<InvestigationSeverity, string> = {
    critical: "严重",
    warning: "警告",
    info: "信息",
  };
  return (
    <Badge
      variant={
        severity === "critical"
          ? "error"
          : severity === "warning"
            ? "warning"
            : "info"
      }
    >
      {label[severity]}
    </Badge>
  );
}
export function StatusBadge({ status }: { status: InvestigationStatus }) {
  const label: Record<InvestigationStatus, string> = {
    open: "待处理",
    investigating: "排查中",
    resolved: "已解决",
    stale: "已过期",
    exploring: "诊断中",
    explored: "诊断完成",
    generating: "方案生成中",
    evaluating: "方案评审中",
    awaiting_approval: "待确认",
    executing: "执行中",
    verifying: "验证中",
  };
  return (
    <Badge
      variant={
        status === "resolved"
          ? "success"
          : status === "stale"
            ? "secondary"
            : status === "awaiting_approval"
              ? "warning"
              : "info"
      }
    >
      {label[status] || status}
    </Badge>
  );
}
