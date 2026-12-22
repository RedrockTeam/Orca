import { Button } from "@cloudflare/kumo";
import { type Investigation } from "../../../api/investigations";
import { SeverityDot, StatusBadge } from "../../investigations/investigationUI";

export function ConvInvChip({
  inv,
  onOpen,
  onRemove,
}: {
  inv: Investigation;
  onOpen: () => void;
  onRemove: () => void;
}) {
  return (
    <span
      className="group inline-flex items-center gap-1.5 pl-2 pr-1 py-0.5 rounded-md
      border border-[var(--color-border-strong)] bg-[var(--color-surface)]
      text-base max-w-[320px]"
    >
      <SeverityDot severity={inv.severity} />
      <Button
        variant="ghost"
        type="button"
        onClick={onOpen}
        className="h-auto p-0 whitespace-normal text-left justify-start truncate text-[var(--color-text)] hover:text-[var(--color-accent)] "
        title={inv.title}
      >
        {inv.title || "未命名调查"}
      </Button>
      <StatusBadge status={inv.status} />
      <Button
        variant="ghost"
        type="button"
        onClick={onRemove}
        className="h-auto p-0 whitespace-normal text-left justify-start ml-1 w-4 h-4 inline-flex items-center justify-center rounded
          text-[var(--color-text-dim)] hover:text-[var(--color-danger)]
          hover:bg-[var(--color-surface-2)] opacity-0 group-hover:opacity-100 transition-opacity"
        aria-label="解除关联"
        title="解除关联"
      >
        ×
      </Button>
    </span>
  );
}
