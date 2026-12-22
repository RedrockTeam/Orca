import { TrashIcon } from "@phosphor-icons/react";
import { Link } from "react-router";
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
              className={`group relative flex items-center gap-2 pl-3 pr-2 min-w-0 py-[7px] rounded-md cursor-pointer
                text-base
                ${
                  active
                    ? "bg-[var(--color-surface-2)] text-[var(--color-text)]"
                    : "text-[var(--color-text-muted)] hover:bg-[var(--color-surface-2)] hover:text-[var(--color-text)]"
                }`}
            >
              {active && <ActiveBar />}
              <Link
                className="min-w-0 flex-1 truncate"
                to={"/c/" + c.id}
                title={c.title || "未命名"}
              >
                {c.title || "未命名"}
              </Link>
              <span className="text-kumo-subtle tabular-nums group-hover:hidden group-focus-within:hidden [@media(hover:none)]:hidden">
                {formatShort(c.updated_at)}
              </span>
              <Button
                variant="ghost"
                shape="square"
                className="absolute right-1 opacity-0 group-hover:opacity-100 group-focus-within:opacity-100 [@media(hover:none)]:static [@media(hover:none)]:opacity-100"
                aria-label={"删除对话 " + (c.title || "未命名")}
                onClick={() => setPendingDelete(c)}
              >
                <TrashIcon size={16} />
              </Button>
            </div>
          );
        })}
      </div>
    </>
  );
}
