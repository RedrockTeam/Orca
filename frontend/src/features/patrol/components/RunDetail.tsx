import { Button, Loader } from "@cloudflare/kumo";
import { markdownComponents } from "../../../components/markdown/markdownComponents";
import { useEffect, useMemo, useState } from "react";
import ReactMarkdown from "react-markdown";
import { useNavigate } from "react-router";
import remarkGfm from "remark-gfm";
import { type ChatMessage } from "../../../api/chat";
import {
  forkConversation,
  getConversationMessages,
} from "../../../api/conversations";
import { ToolCallCard } from "../../chat/ToolCallCard";
import { InvestigationRefCard } from "../../investigations/InvestigationRefCard";

// ---- 运行详情（平铺式，和事件详情一致） ----

export function RunDetail({ conversationId }: { conversationId: string }) {
  const navigate = useNavigate();
  const [expanded, setExpanded] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[] | null>(null);

  useEffect(() => {
    if (!expanded) return;
    getConversationMessages(conversationId)
      .then(setMessages)
      .catch(() => setMessages([]));
  }, [expanded, conversationId]);

  const toolOutputs = useMemo(() => {
    const map: Record<string, string> = {};
    if (!messages) return map;
    for (const m of messages) {
      if (m.role === "tool" && m.tool_call_id) map[m.tool_call_id] = m.content;
    }
    return map;
  }, [messages]);

  const assistantMessages = useMemo(() => {
    if (!messages) return [];
    return messages.filter((m) => m.role === "assistant");
  }, [messages]);

  if (!expanded) {
    return (
      <Button
        type="button"
        onClick={() => setExpanded(true)}
        variant="secondary"
        className="mt-2"
      >
        查看详细过程
      </Button>
    );
  }

  return (
    <div className="mt-3 border-t border-[var(--color-border)] pt-3">
      <div className="flex items-center justify-between mb-3">
        <Button
          type="button"
          onClick={() => setExpanded(false)}
          variant="secondary"
        >
          收起
        </Button>
        <Button
          type="button"
          onClick={async () => {
            try {
              const conv = await forkConversation(conversationId);
              navigate(`/c/${conv.id}`);
            } catch {
              /* */
            }
          }}
          variant="secondary"
        >
          继续对话 →
        </Button>
      </div>

      {messages === null && (
        <div className="text-base text-[var(--color-text-dim)]">
          <Loader size="sm" aria-label="加载中" />
        </div>
      )}

      {assistantMessages.length > 0 && (
        <div className="space-y-3">
          {assistantMessages.map((m) => (
            <div key={m.id}>
              {m.content && (
                <div className="orca-prose text-base mb-1.5">
                  <ReactMarkdown
                    components={markdownComponents}
                    remarkPlugins={[remarkGfm]}
                  >
                    {m.content}
                  </ReactMarkdown>
                </div>
              )}
              {m.tool_calls && m.tool_calls.length > 0 && (
                <div className="space-y-1">
                  {m.tool_calls.map((tc) =>
                    tc.function.name === "create_investigation" ? (
                      <InvestigationRefCard
                        key={tc.id}
                        toolCall={tc}
                        output={toolOutputs[tc.id]}
                      />
                    ) : (
                      <ToolCallCard
                        key={tc.id}
                        toolCall={tc}
                        output={toolOutputs[tc.id]}
                      />
                    ),
                  )}
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
