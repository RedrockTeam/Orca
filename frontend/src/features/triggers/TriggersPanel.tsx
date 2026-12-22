import {
  Badge,
  Button,
  Collapsible,
  InlineCopyText,
  LayerCard,
  Loader,
} from "@cloudflare/kumo";
import { ConfirmDialog } from "../../components/ui/ConfirmDialog";
import { useEffect, useState } from "react";
import {
  disablePlugin,
  enablePlugin,
  getPluginToken,
  listPlugins,
  regeneratePluginToken,
  type PluginInfo,
} from "../../api/plugins";

export function TriggersPanel() {
  const [plugins, setPlugins] = useState<PluginInfo[] | null>(null);
  const [err, setErr] = useState<string | null>(null);

  const reload = () => {
    listPlugins()
      .then(setPlugins)
      .catch((e) => setErr(e.message));
  };

  useEffect(() => {
    reload();
  }, []);

  return (
    <div className="flex-1 overflow-y-auto bg-kumo-canvas">
      <div className="max-w-4xl mx-auto px-4 md:px-8 py-7">
        <div className="mb-6">
          <h1 className="text-2xl font-semibold text-[var(--color-text)]">
            触发器
          </h1>
          <p className="text-base text-[var(--color-text-muted)] mt-1">
            管理告警源 Webhook 插件。启用后会生成 Webhook URL 和 Secret Token，
            配置到告警源（如 UptimeKuma）的通知设置中。
          </p>
        </div>

        {err && (
          <div className="text-base text-[var(--color-danger)] font-mono mb-4">
            {err}
          </div>
        )}

        {plugins === null && !err && (
          <div className="text-base text-[var(--color-text-dim)] italic">
            <Loader size="sm" aria-label="加载中" />
          </div>
        )}

        {plugins && plugins.length === 0 && (
          <div className="text-base text-[var(--color-text-dim)]">
            没有可用的触发器插件。
          </div>
        )}

        {plugins && plugins.length > 0 && (
          <div className="space-y-3">
            {plugins.map((p) => (
              <PluginRow key={p.name} plugin={p} onChanged={reload} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function PluginRow({
  plugin,
  onChanged,
}: {
  plugin: PluginInfo;
  onChanged: () => void;
}) {
  const [regenerate, setRegenerate] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const [token, setToken] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const handleToggle = async () => {
    setBusy(true);
    try {
      if (plugin.enabled) await disablePlugin(plugin.name);
      else await enablePlugin(plugin.name);
      onChanged();
    } catch {
      /* */
    } finally {
      setBusy(false);
    }
  };

  const handleExpand = async () => {
    if (!expanded && token === null) {
      const info = await getPluginToken(plugin.name).catch(() => null);
      if (info) setToken(info.secret_token);
    }
    setExpanded(!expanded);
  };

  const handleRegenerate = async () => {
    setRegenerate(false);
    setBusy(true);
    try {
      const info = await regeneratePluginToken(plugin.name);
      setToken(info.secret_token);
    } catch {
      /* */
    } finally {
      setBusy(false);
    }
  };

  return (
    <LayerCard>
      <ConfirmDialog
        open={regenerate}
        title="重新生成令牌？"
        subject={plugin.name}
        description="旧令牌将失效，请同步更新告警源配置。"
        confirmLabel="重新生成"
        danger
        onCancel={() => setRegenerate(false)}
        onConfirm={handleRegenerate}
      />
      <Collapsible.Root open={expanded} onOpenChange={handleExpand}>
        <Collapsible.DefaultTrigger>
          {" "}
          <div className="flex items-center gap-3">
            <span
              className={`w-2 h-2 rounded-full ${plugin.enabled ? "bg-[var(--color-ok)]" : "bg-[var(--color-text-dim)]"}`}
            />
            <div className="flex-1">
              <div className="text-base text-[var(--color-text)] font-medium">
                {plugin.name}
              </div>
              <div className="text-base text-[var(--color-text-dim)]">
                {plugin.description}
              </div>
            </div>
            <Badge variant={plugin.enabled ? "success" : "secondary"}>
              {plugin.enabled ? "已启用" : "已停用"}
            </Badge>
          </div>
        </Collapsible.DefaultTrigger>
        <Collapsible.Panel>
          <div className="border-t border-[var(--color-border)] px-4 py-3 bg-[var(--color-surface)]/50 space-y-3 text-base">
            {plugin.webhook_url && (
              <div>
                <span className="font-mono text-[var(--color-text-dim)]">
                  Webhook URL
                </span>
                <div className="break-all">
                  <InlineCopyText
                    labels={{ copyAction: "复制", copied: "已复制" }}
                  >
                    {plugin.webhook_url}
                  </InlineCopyText>
                </div>
              </div>
            )}
            {token && (
              <div>
                <span className="font-mono text-[var(--color-text-dim)]">
                  Secret Token
                </span>
                <div className="break-all">
                  <InlineCopyText
                    labels={{ copyAction: "复制", copied: "已复制" }}
                  >
                    {token}
                  </InlineCopyText>
                </div>
              </div>
            )}
            <div className="flex items-center gap-2 pt-1">
              <Button
                variant="secondary"
                onClick={handleToggle}
                disabled={busy}
              >
                {plugin.enabled ? "停用" : "启用"}
              </Button>
              {plugin.enabled && (
                <Button
                  variant="secondary"
                  onClick={() => setRegenerate(true)}
                  disabled={busy}
                >
                  重新生成 Token
                </Button>
              )}
            </div>
          </div>
        </Collapsible.Panel>
      </Collapsible.Root>
    </LayerCard>
  );
}
