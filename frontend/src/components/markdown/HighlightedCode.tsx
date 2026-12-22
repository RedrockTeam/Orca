import { CodeHighlighted } from "@cloudflare/kumo/code";
export function HighlightedCode({
  code,
  lang,
}: {
  code: string;
  lang: string;
}) {
  return <CodeHighlighted code={code} lang={lang} showCopyButton />;
}
