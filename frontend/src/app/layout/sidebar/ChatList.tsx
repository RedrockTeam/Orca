import { Button } from "@cloudflare/kumo";
import { ConfirmDialog } from "../../../components/ui/ConfirmDialog";
import { useEffect, useState } from "react";
import {
  deleteConversation,
  listConversations,
  type Conversation,
} from "../../../api/conversations";
import { ActiveBar, EmptyHint, PanelHeader } from "./ListPrimitives";
import { formatShort } from "./formatShort";
import { type SidebarListProps } from "./types";

// ======================== Chat 会话列表 ========================

export function ChatList({
  refreshToken,
  activeConversationId,
  onSelectConversation,
}: SidebarListProps) {
  const [convs, setConvs] = useState<Conversation[]>([]);
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const [pendingDelete, setPendingDelete] = useState<Conversation | null>(null);

  useEffect(() => {
    listConversations().then(setConvs).catch(console.error);
  }, [refreshToken]);

  const confirmDelete = async () => {
    if (!pendingDelete) return;
    const id = pendingDelete.id;
    setPendingDelete(null);
    try {
      await deleteConversation(id);
      setConvs((prev) => prev.filter((c) => c.id !== id));
      if (activeConversationId === id) onSelectConversation(null);
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <>
      <ConfirmDialog
        open={!!pendingDelete}
        danger
        title="删除此对话？"
        subject={pendingDelete?.title || "未命名"}
        description="会永久移除对话记录与全部消息，无法恢复。"
        confirmLabel="删除"
        onConfirm={confirmDelete}
        onCancel={() => setPendingDelete(null)}
      />
      <PanelHeader
        title="对话"
        action={{
          label: "+ 新对话",
          onClick: () => onSelectConversation(null),
        }}
      />
      <div className="flex-1 overflow-y-auto px-2 py-1">
        {convs.length === 0 && <EmptyHint>还没有对话</EmptyHint>}
        {convs.map((c) => {
          const active = c.id === activeConversationId;
          return (
            <div
              key={c.id}
              onMouseEnter={() => setHoveredId(c.id)}
              onMouseLeave={() => setHoveredId(null)}
              onClick={() => onSelectConversation(c.id)}
              className={`group relative flex items-center gap-2 pl-3 pr-2 min-w-0 py-[7px] rounded-md cursor-pointer
                text-base
                ${
                  active
                    ? "bg-[var(--color-surface-2)] text-[var(--color-text)]"
                    : "text-[var(--color-text-muted)] hover:bg-[var(--color-surface-2)] hover:text-[var(--color-text)]"
                }`}
            >
              {active && <ActiveBar />}
              <span className="flex-1 truncate">
                {c.title || (
                  <span className="italic text-[var(--color-text-dim)]">
                    未命名
                  </span>
                )}
              </span>
              {hoveredId === c.id ? (
                <Button
                  variant="ghost"
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setPendingDelete(c);
                  }}
                  className="h-auto p-0 whitespace-normal text-left justify-start shrink-0 w-5 h-5 grid place-items-center rounded
                    text-[var(--color-text-dim)] hover:text-[var(--color-danger)] hover:bg-[var(--color-surface-3)] "
                >
                  <svg
                    viewBox="0 0 24 24"
                    className="w-3.5 h-3.5"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                  >
                    <path
                      d="M3 6h18M8 6V4a2 2 0 012-2h4a2 2 0 012 2v2m3 0v14a2 2 0 01-2 2H7a2 2 0 01-2-2V6"
                      strokeLinecap="round"
                    />
                  </svg>
                </Button>
              ) : (
                <span className="shrink-0 text-base text-[var(--color-text-dim)] font-mono tabular-nums">
                  {formatShort(c.updated_at)}
                </span>
              )}
            </div>
          );
        })}
      </div>
    </>
  );
}
