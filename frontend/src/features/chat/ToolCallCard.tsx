import { CodeHighlighted } from "@cloudflare/kumo/code";
import { Badge, Loader, LayerCard, Button } from "@cloudflare/kumo";
import { useState } from "react";
import { approveAction, rejectAction } from "../../api/approvals";
import { type ToolCall } from "../../api/chat";

interface Props {
  toolCall: ToolCall;
  output?: string;
  pendingApproval?: {
    id: string;
    tool_name: string;
    description: string;
    risk: string;
  };
}

interface ApprovalData {
  approval_required: boolean;
  action_id: string;
  description: string;
  status: string;
}

function parseApproval(output: string | undefined): ApprovalData | null {
  if (!output) return null;
  try {
    const data = JSON.parse(output);
    if (data?.approval_required && data?.action_id) return data;
  } catch {
    /* not JSON */
  }
  return null;
}

function prettyJSON(s: string): string {
  try {
    return JSON.stringify(JSON.parse(s), null, 2);
  } catch {
    return s;
  }
}

export function ToolCallCard({ toolCall, output, pendingApproval }: Props) {
  const [open, setOpen] = useState(false);
  const [approvalStatus, setApprovalStatus] = useState<
    "pending" | "approved" | "rejected" | null
  >(null);
  const [busy, setBusy] = useState(false);

  const running = output === undefined;
  const name = toolCall.function.name;
  const approval = pendingApproval || parseApproval(output);
  const isApprovalPending =
    !approvalStatus &&
    approval &&
    (pendingApproval || (approval as ApprovalData).status === "pending");
  const isError = !running && !approval && output!.startsWith("ERROR:");
  const wasRejected =
    approvalStatus === "rejected" || (!running && output === "操作被用户拒绝");

  const approvalId =
    pendingApproval?.id || (approval as ApprovalData | null)?.action_id;

  const handleApprove = async () => {
    if (!approvalId) return;
    setBusy(true);
    try {
      await approveAction(approvalId);
      setApprovalStatus("approved");
    } catch {
      /* */
    }
    setBusy(false);
  };

  const handleReject = async () => {
    if (!approvalId) return;
    setBusy(true);
    try {
      await rejectAction(approvalId);
      setApprovalStatus("rejected");
    } catch {
      /* */
    }
    setBusy(false);
  };

  const stateLabel = running
    ? "运行中"
    : isApprovalPending
      ? "等待确认"
      : wasRejected
        ? "已拒绝"
        : isError
          ? "失败"
          : "完成";
  return (
    <LayerCard className="my-2 overflow-hidden">
      <div className="flex flex-wrap gap-2 items-center px-3 py-2">
        <Button
          variant="ghost"
          className="min-w-0 flex-1 justify-start"
          aria-expanded={open}
          onClick={() => setOpen(!open)}
        >
          <span aria-hidden="true">{open ? "▾" : "▸"}</span>
          <code className="truncate">{name}</code>
        </Button>
        {isApprovalPending && (
          <>
            <Button variant="primary" disabled={busy} onClick={handleApprove}>
              确认
            </Button>
            <Button variant="secondary" disabled={busy} onClick={handleReject}>
              拒绝
            </Button>
          </>
        )}
        {running && <Loader size="sm" />}
        <Badge
          variant={
            running
              ? "info"
              : isApprovalPending
                ? "warning"
                : wasRejected
                  ? "secondary"
                  : isError
                    ? "error"
                    : "success"
          }
        >
          {stateLabel}
        </Badge>
      </div>
      {/* 审批描述 */}
      {isApprovalPending && approval?.description && (
        <div className="px-3 py-1.5 border-t border-[var(--color-border)] text-base text-[var(--color-warn)] bg-[var(--color-warn)]/5">
          等待确认：{approval.description}
        </div>
      )}

      {open && (
        <div className="px-3 pb-2.5 pt-1 border-t border-[var(--color-border)] space-y-2 orca-fade-in">
          <div>
            <div className="text-base font-medium text-[var(--color-text-dim)] mb-1">
              输入
            </div>
            <CodeHighlighted
              lang="json"
              code={prettyJSON(toolCall.function.arguments)}
              showCopyButton
            />
          </div>
          {!running && !approval && (
            <div>
              <p className="mb-1 text-kumo-subtle">输出</p>
              <CodeHighlighted lang="text" code={output ?? ""} showCopyButton />
            </div>
          )}
        </div>
      )}
    </LayerCard>
  );
}
