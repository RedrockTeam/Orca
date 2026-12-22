import { Button, LayerCard, Loader } from "@cloudflare/kumo";
import { useEffect, useState } from "react";
import { listMCPConnections, type MCPConnectionInfo } from "../../api/mcp";
import { AddConnectionForm } from "./components/AddConnectionForm";
import { ConnectionRow } from "./components/ConnectionRow";

export function MCPPanel() {
  const [conns, setConns] = useState<MCPConnectionInfo[] | null>(null);
  const [err, setErr] = useState<string | null>(null);
  const [showAdd, setShowAdd] = useState(false);

  const reload = () => {
    listMCPConnections()
      .then((data) => {
        setConns(data);
        setErr(null);
      })
      .catch((e) => setErr(e.message));
  };

  useEffect(() => {
    reload();
  }, []);

  useEffect(() => {
    const handler = (e: MessageEvent) => {
      if (e.data?.type === "orca-mcp-oauth-done") reload();
    };
    window.addEventListener("message", handler);
    return () => window.removeEventListener("message", handler);
  }, []);

  return (
    <div className="flex-1 overflow-y-auto bg-kumo-canvas">
      <div className="max-w-4xl mx-auto px-4 md:px-8 py-7">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-2xl font-semibold text-[var(--color-text)]">
              MCP 工具
            </h1>
            <p className="text-base text-[var(--color-text-muted)] mt-1">
              连接外部 MCP Server，扩展 Agent 能力。
            </p>
          </div>
          <Button
            type="button"
            onClick={() => setShowAdd(!showAdd)}
            variant={showAdd ? "secondary" : "primary"}
          >
            {showAdd ? "取消" : "添加连接"}
          </Button>
        </div>

        {err && (
          <div className="text-base text-[var(--color-danger)] font-mono mb-4">
            {err}
          </div>
        )}
        {showAdd && (
          <AddConnectionForm
            onCreated={() => {
              setShowAdd(false);
              reload();
            }}
          />
        )}

        {conns === null && !err && (
          <div className="text-base text-[var(--color-text-dim)] italic">
            <Loader size="sm" aria-label="加载中" />
          </div>
        )}
        {conns && conns.length === 0 && !showAdd && (
          <LayerCard className="py-12 text-center text-base text-[var(--color-text-dim)]">
            暂无 MCP 连接。添加连接后，可在这里管理工具和授权。
          </LayerCard>
        )}
        {conns && conns.length > 0 && (
          <div className="space-y-2">
            {conns.map((conn) => (
              <ConnectionRow key={conn.id} conn={conn} onChanged={reload} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
