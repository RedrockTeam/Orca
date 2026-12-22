import { IntegrationTrigger } from "../../components/ui/IntegrationTrigger";
import {
  BellRingingIcon,
  ChartLineIcon,
  PulseIcon,
  WebhooksLogoIcon,
} from "@phosphor-icons/react";
import {
  Badge,
  ClipboardText,
  Button,
  Collapsible,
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

const sources: Record<string, [string, typeof PulseIcon]> = {
  "uptime-kuma": ["Uptime Kuma", PulseIcon],
  alertmanager: ["Alertmanager", BellRingingIcon],
  grafana: ["Grafana", ChartLineIcon],
  generic: ["通用 Webhook", WebhooksLogoIcon],
};
export function TriggersPanel() {
  const [plugins, setPlugins] = useState<PluginInfo[] | null>(null);
  const [err, setErr] = useState<string | null>(null);

  const reload = () =>
    listPlugins()
      .then((data) => {
        setPlugins(data.sort((a, b) => a.name.localeCompare(b.name)));
        setErr(null);
      })
      .catch((e) => setErr(e.message));

  useEffect(() => {
    void reload();
  }, []);

  return (
    <div className="flex-1 overflow-y-auto bg-kumo-canvas">
      <div className="max-w-4xl mx-auto px-4 md:px-8 py-7">
        <div className="mb-6">
          <h1 className="text-2xl font-semibold text-[var(--color-text)]">
            触发器
          </h1>
          <p className="text-base text-[var(--color-text-muted)] mt-1">
            启用告警源后，将 Webhook 地址和令牌填入对应平台的通知设置。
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
  onChanged: () => Promise<void>;
}) {
  const [regenerate, setRegenerate] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const [title, Icon] = sources[plugin.name] ?? [plugin.name, WebhooksLogoIcon];
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [revision, setRevision] = useState(0);
  const run = async (action: () => Promise<unknown>) => {
    setBusy(true);
    setError("");
    try {
      await action();
      await onChanged();
      setRevision((r) => r + 1);
    } catch (e) {
      setError(e instanceof Error ? e.message : "操作失败，请重试");
    } finally {
      setBusy(false);
    }
  };
  const handleToggle = () =>
    run(() =>
      plugin.enabled ? disablePlugin(plugin.name) : enablePlugin(plugin.name),
    );
  const handleRegenerate = () => {
    setRegenerate(false);
    void run(() => regeneratePluginToken(plugin.name));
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
      <Collapsible.Root open={expanded} onOpenChange={setExpanded}>
        <IntegrationTrigger
          title={title}
          icon={Icon}
          description={plugin.description}
          status={
            <Badge variant={plugin.enabled ? "success" : "secondary"}>
              {plugin.enabled ? "已启用" : "已停用"}
            </Badge>
          }
        />
        <Collapsible.Panel>
          <div className="grid gap-4 border-t border-kumo-line px-4 py-4 sm:px-5">
            {error && (
              <p role="alert" className="text-kumo-danger">
                {error}
              </p>
            )}
            {plugin.enabled && plugin.webhook_url && (
              <div className="min-w-0">
                <p className="mb-1 font-medium">Webhook 地址</p>
                <ClipboardText
                  text={
                    new URL(plugin.webhook_url, window.location.origin).href
                  }
                  labels={{ copyAction: "复制地址" }}
                />
              </div>
            )}
            {expanded && plugin.enabled && (
              <TokenField key={revision} name={plugin.name} />
            )}
            <div className="flex items-center gap-2 pt-1">
              <Button
                variant={plugin.enabled ? "secondary" : "primary"}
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
                  重新生成令牌
                </Button>
              )}
            </div>
          </div>
        </Collapsible.Panel>
      </Collapsible.Root>
    </LayerCard>
  );
}

function TokenField({ name }: { name: string }) {
  const [token, setToken] = useState<string>();
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    let ignore = false;
    getPluginToken(name)
      .then((info) => {
        if (ignore) return;
        if (info?.secret_token) setToken(info.secret_token);
        else setFailed(true);
      })
      .catch(() => {
        if (!ignore) setFailed(true);
      });
    return () => {
      ignore = true;
    };
  }, [name]);
  if (failed)
    return (
      <p role="alert" className="text-kumo-danger">
        令牌加载失败，请收起后重试。
      </p>
    );
  return (
    <div className="min-w-0">
      <p className="mb-1 font-medium">令牌</p>
      {token ? (
        <ClipboardText
          text={token}
          masked
          labels={{
            copyAction: "复制令牌",
            revealAction: "显示令牌",
            hideAction: "隐藏令牌",
          }}
        />
      ) : (
        <Loader size="sm" />
      )}
    </div>
  );
}
