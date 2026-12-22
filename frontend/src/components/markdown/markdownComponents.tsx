import { Table, Loader } from "@cloudflare/kumo";
import { type Components } from "react-markdown";
import { Suspense } from "react";
import { HighlightedCode } from "./HighlightedCode";
import { MermaidBlock } from "./LazyMermaid"; // 提取代码块纯文本
function extractText(node: React.ReactNode): string {
  if (typeof node === "string") return node;
  if (Array.isArray(node)) return node.map(extractText).join("");
  if (node && typeof node === "object" && "props" in node) {
    return extractText(
      (node as React.ReactElement<{ children?: React.ReactNode }>).props
        .children,
    );
  }
  return "";
}

// 自定义 Markdown 组件：代码块加语言标签 + 复制按钮 + 语法高亮
export const markdownComponents: Components = {
  pre({ children }) {
    const text = extractText(children).replace(/\n$/, "");
    // 检查子元素是否是有语言的 code 块（HighlightedCode 会自带 pre）
    let lang: string | null = null;
    if (children && typeof children === "object" && "props" in children) {
      const child = children as React.ReactElement<{ className?: string }>;
      const match = /language-(\w+)/.exec(child.props.className || "");
      if (match) lang = match[1];
    }
    if (lang === "mermaid") {
      return (
        <Suspense fallback={<Loader />}>
          <MermaidBlock code={text} />
        </Suspense>
      );
    }
    return <HighlightedCode lang={lang ?? "text"} code={text} />;
  },
  thead: ({ children }) => <Table.Header>{children}</Table.Header>,
  tbody: ({ children }) => <Table.Body>{children}</Table.Body>,
  tr: ({ children }) => <Table.Row>{children}</Table.Row>,
  th: ({ children, style }) => (
    <Table.Head style={style}>{children}</Table.Head>
  ),
  td: ({ children, style }) => (
    <Table.Cell style={style}>{children}</Table.Cell>
  ),
  table({ children }) {
    return (
      <div className="overflow-x-auto -mx-2 px-2">
        <Table>{children}</Table>
      </div>
    );
  },
};
