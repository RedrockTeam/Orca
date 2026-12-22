import { markdownComponents } from "../../../components/markdown/markdownComponents";
import { CodeHighlighted } from "@cloudflare/kumo/code";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";

/** 渲染结构化 solution entry（JSON: {description, actions}），fallback 到纯 markdown */
export function SolutionContent({ content }: { content: string }) {
  const parsed = parseSolution(content);
  if (!parsed)
    return (
      <ReactMarkdown
        components={markdownComponents}
        remarkPlugins={[remarkGfm]}
      >
        {content}
      </ReactMarkdown>
    );

  return (
    <>
      {parsed.description && (
        <ReactMarkdown
          components={markdownComponents}
          remarkPlugins={[remarkGfm]}
        >
          {parsed.description}
        </ReactMarkdown>
      )}
      {parsed.actions && parsed.actions.length > 0 && (
        <div className="mt-3">
          <div className="text-base font-semibold text-[var(--color-text-muted)] mb-1.5">
            审批后将执行以下操作：
          </div>
          <div className="space-y-1.5">
            {parsed.actions.map((action, i) => {
              let argsDisplay = action.args;
              try {
                argsDisplay = JSON.stringify(JSON.parse(action.args), null, 2);
              } catch {
                /* 保留原始参数 */
              }
              return (
                <div
                  key={i}
                  className="rounded bg-[var(--color-bg)] border border-[var(--color-border)] px-3 py-2"
                >
                  <code className="text-base font-mono font-semibold text-[var(--color-accent)]">
                    {action.tool}
                  </code>
                  <CodeHighlighted
                    code={argsDisplay}
                    lang="json"
                    showCopyButton
                  />
                </div>
              );
            })}
          </div>
        </div>
      )}
      {parsed.commands && parsed.commands.length > 0 && (
        <div className="mt-3">
          <div className="text-base font-semibold text-[var(--color-text-muted)] mb-1.5">
            审批后将执行以下命令：
          </div>
          <div className="space-y-1">
            {parsed.commands.map((cmd, i) => (
              <CodeHighlighted key={i} code={cmd} lang="bash" showCopyButton />
            ))}
          </div>
        </div>
      )}
    </>
  );
}
function parseSolution(content: string) {
  try {
    return JSON.parse(content) as {
      description?: string;
      actions?: { tool: string; args: string }[];
      commands?: string[]; // 兼容旧格式
    };
  } catch {
    return null;
  }
}
