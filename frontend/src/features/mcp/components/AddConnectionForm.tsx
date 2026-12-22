import { Input, Button } from "@cloudflare/kumo";
import { useState, type FormEvent } from "react";
import { createMCPConnection, type MCPTransport } from "../../../api/mcp";
import { INPUT_CLS } from "../styles";

export function AddConnectionForm({ onCreated }: { onCreated: () => void }) {
  const [name, setName] = useState("");
  const [url, setUrl] = useState("");
  const [showAdv, setShowAdv] = useState(false);
  const [transport, setTransport] = useState<MCPTransport>("sse");
  const [command, setCommand] = useState("");
  const [args, setArgs] = useState("");
  const [authType, setAuthType] = useState("oauth");
  const [headers, setHeaders] = useState("");
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const isStdio = transport === "stdio";

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setErr(null);
    try {
      // 解析 headers（每行一个 Key: Value）
      let parsedHeaders: Record<string, string> | undefined;
      if (headers.trim()) {
        parsedHeaders = {};
        for (const line of headers.split("\n")) {
          const idx = line.indexOf(":");
          if (idx > 0)
            parsedHeaders[line.slice(0, idx).trim()] = line
              .slice(idx + 1)
              .trim();
        }
      }
      await createMCPConnection({
        name,
        transport,
        command: isStdio ? command : undefined,
        args: isStdio && args ? args.split(/\s+/) : undefined,
        url: !isStdio ? url : undefined,
        auth_type: !isStdio ? (authType as "none" | "oauth") : undefined,
        headers: parsedHeaders,
      });
      onCreated();
    } catch (e) {
      setErr(e instanceof Error ? e.message : "创建失败");
    } finally {
      setBusy(false);
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="mb-6 rounded-md border border-[var(--color-accent)]/40 bg-[var(--color-surface)]/50 p-4 space-y-3"
    >
      {err && (
        <div className="text-[12px] text-[var(--color-danger)] font-mono">
          {err}
        </div>
      )}
      <label className="block">
        <span className="text-[11px] font-medium text-[var(--color-text-dim)] mb-1 block">
          名称 <span className="text-[var(--color-danger)]">*</span>
        </span>
        <Input
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="cloudflare"
          className="w-full"
          required
        />
      </label>
      {!isStdio && (
        <label className="block">
          <span className="text-[11px] font-medium text-[var(--color-text-dim)] mb-1 block">
            URL <span className="text-[var(--color-danger)]">*</span>
          </span>
          <Input
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            placeholder="https://mcp.example.com/sse"
            className="w-full"
            required
          />
        </label>
      )}
      {isStdio && (
        <div className="grid grid-cols-2 gap-3">
          <label className="block">
            <span className="text-[11px] font-medium text-[var(--color-text-dim)] mb-1 block">
              命令 <span className="text-[var(--color-danger)]">*</span>
            </span>
            <Input
              value={command}
              onChange={(e) => setCommand(e.target.value)}
              placeholder="npx"
              className="w-full"
              required
            />
          </label>
          <label className="block">
            <span className="text-[11px] font-medium text-[var(--color-text-dim)] mb-1 block">
              参数
            </span>
            <Input
              value={args}
              onChange={(e) => setArgs(e.target.value)}
              placeholder="-y @mcp/server"
              className="w-full"
            />
          </label>
        </div>
      )}
      <button
        type="button"
        onClick={() => setShowAdv(!showAdv)}
        className="text-[12px] text-[var(--color-text-muted)] hover:text-[var(--color-text)]"
      >
        {showAdv ? "▾" : "▸"} 高级设置
      </button>
      {showAdv && (
        <div className="space-y-3 pl-3 border-l-2 border-[var(--color-border)]">
          <label className="block">
            <span className="text-[11px] font-medium text-[var(--color-text-dim)] mb-1 block">
              传输方式
            </span>
            <select
              value={transport}
              onChange={(e) => setTransport(e.target.value as MCPTransport)}
              className={INPUT_CLS}
            >
              <option value="sse">SSE（远程）</option>
              <option value="stdio">stdio（本地）</option>
            </select>
          </label>
          {!isStdio && (
            <label className="block">
              <span className="text-[11px] font-medium text-[var(--color-text-dim)] mb-1 block">
                认证
              </span>
              <select
                value={authType}
                onChange={(e) => setAuthType(e.target.value)}
                className={INPUT_CLS}
              >
                <option value="oauth">OAuth 2.1</option>
                <option value="none">自定义请求头</option>
              </select>
            </label>
          )}
          {authType !== "oauth" && (
            <label className="block">
              <span className="text-[11px] font-medium text-[var(--color-text-dim)] mb-1 block">
                自定义请求头（每行一个，格式 Key: Value）
              </span>
              <textarea
                value={headers}
                onChange={(e) => setHeaders(e.target.value)}
                rows={3}
                placeholder={"X-Api-Key: your-key\nX-Custom: value"}
                className={INPUT_CLS + " resize-y"}
              />
            </label>
          )}
        </div>
      )}
      <div className="flex gap-2">
        <Button
          type="submit"
          disabled={busy || !name || (isStdio ? !command : !url)}
          variant="primary"
        >
          {busy ? "添加中…" : "添加"}
        </Button>
        <Button type="button" onClick={onCreated} variant="secondary">
          取消
        </Button>
      </div>
    </form>
  );
}
