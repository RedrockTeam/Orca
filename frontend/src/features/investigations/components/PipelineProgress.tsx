import { Badge } from "@cloudflare/kumo";
const PIPELINE_STEPS: { status: string; label: string }[] = [
  { status: "exploring", label: "诊断" },
  { status: "explored", label: "诊断完成" },
  { status: "generating", label: "生成方案" },
  { status: "evaluating", label: "评审" },
  { status: "awaiting_approval", label: "待确认" },
  { status: "executing", label: "执行" },
  { status: "verifying", label: "验证" },
];

export function PipelineProgress({ status }: { status: string }) {
  const currentIdx = PIPELINE_STEPS.findIndex((s) => s.status === status);
  return (
    <div className="flex items-center gap-1 overflow-x-auto">
      {PIPELINE_STEPS.map((step, i) => {
        const isActive = i === currentIdx;
        const isDone = i < currentIdx;
        return (
          <div key={step.status} className="flex items-center gap-1">
            {i > 0 && (
              <div
                className={`w-4 h-[2px] ${isDone ? "bg-[var(--color-ok)]" : "bg-[var(--color-border)]"}`}
              />
            )}
            <Badge
              variant={isActive ? "info" : isDone ? "success" : "secondary"}
            >
              {isDone ? "✓ " : ""}
              {step.label}
            </Badge>
          </div>
        );
      })}
    </div>
  );
}
