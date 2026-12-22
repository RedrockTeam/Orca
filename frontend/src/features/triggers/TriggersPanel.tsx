import {
  Badge,
  Button,
  ClipboardText,
  LayerCard,
  LayerDialog,
  Loader,
  Tabs,
} from "@cloudflare/kumo";
import {
  ArrowRightIcon,
  BookOpenIcon,
  FireIcon,
  GearIcon,
  PulseIcon,
  SpiralIcon,
  WebhooksLogoIcon,
} from "@phosphor-icons/react";
import { useEffect, useState } from "react";
import { Link } from "react-router";
import { ConfirmDialog } from "../../components/ui/ConfirmDialog";
import { listEvents, type OrcaEvent } from "../../api/events";
import {
  disablePlugin,
  enablePlugin,
  getPluginToken,
  listPlugins,
  regeneratePluginToken,
  type PluginInfo,
} from "../../api/plugins";

const sources: Record<
  string,
  {
    title: string;
    icon: typeof PulseIcon;
    description: string;
    setup: string;
  }
> = {
  grafana: {
    title: "Grafana",
    icon: SpiralIcon,
    description: "接收 Grafana Alerting 告警，关联服务和命名空间。",
    setup:
      "在 Alerting → Contact points 中新建 Webhook 联系点，并关联通知策略。",
  },
  alertmanager: {
    title: "Alertmanager",
    icon: FireIcon,
    description: "接收 Prometheus 告警，提取告警级别和服务标签。",
    setup: "在 alertmanager.yml 中添加 Webhook 接收器，配置路由后重新加载。",
  },
  "uptime-kuma": {
    title: "Uptime Kuma",
    icon: PulseIcon,
    description: "监测站点可用性，在服务离线时触发排查。",
    setup: "在设置 → 通知中添加 Webhook，并在需要监控的站点启用该通知。",
  },
  generic: {
    title: "通用 Webhook",
    icon: WebhooksLogoIcon,
    description: "通过 JSON 接入自建监控或其他告警平台。",
    setup: "从告警平台向下面的地址发送 POST 请求，正文为 JSON 对象。",
  },
};
function sourceInfo(p: PluginInfo) {
  return (
    sources[p.name] ?? {
      title: p.name,
      icon: WebhooksLogoIcon,
      description: p.description,
      setup: "在告警平台添加 Webhook。",
    }
  );
}
export function TriggersPanel() {
  const [plugins, setPlugins] = useState<PluginInfo[]>();
  const [filter, setFilter] = useState("all");
  const [guide, setGuide] = useState(false);
  const [selected, select] = useState<string>();
  const [busy, setBusy] = useState<string>();
  const [error, setError] = useState("");
  const reload = () =>
    listPlugins().then((data) => {
      setPlugins(data.sort((a, b) => a.name.localeCompare(b.name)));
      setError("");
    });
  useEffect(() => {
    void reload().catch((e) => setError(e.message));
  }, []);
  const enabled = plugins?.filter((p) => p.enabled).length ?? 0;
  const current = plugins?.find((p) => p.name === selected && p.enabled);
  const visible = plugins?.filter(
    (p) => filter === "all" || p.enabled === (filter === "enabled"),
  );
  async function toggle(p: PluginInfo) {
    setBusy(p.name);
    try {
      await (p.enabled ? disablePlugin : enablePlugin)(p.name);
      await reload();
      select(p.enabled ? undefined : p.name);
      setFilter("all");
    } catch (e) {
      setError(e instanceof Error ? e.message : "更新失败");
    } finally {
      setBusy(undefined);
    }
  }
  return (
    <div className="flex-1 min-w-0 overflow-auto bg-kumo-canvas">
      <div className="max-w-7xl mx-auto px-4 py-6 md:px-8 md:py-8">
        <header className="flex items-center justify-between gap-2">
          <h1 className="text-2xl font-semibold">触发器</h1>
          <Button variant="secondary" onClick={() => setGuide(true)}>
            <BookOpenIcon />
            接入指南
          </Button>
        </header>
        <p className="mt-1.5 mb-7 text-kumo-subtle">
          通过 Webhook 接收监控平台的告警，自动创建事件并启动排查。
        </p>
        <Tabs
          variant="underline"
          selectedValue={filter}
          onValueChange={setFilter}
          tabs={[
            { value: "all", label: "全部来源 " + (plugins?.length ?? "") },
            { value: "enabled", label: "已启用 " + enabled },
            {
              value: "disabled",
              label: "未启用 " + ((plugins?.length ?? 0) - enabled),
            },
          ]}
        />
        {error && (
          <div role="alert" className="mt-4 text-kumo-danger">
            {error}{" "}
            <Button
              onClick={() => void reload().catch((e) => setError(e.message))}
            >
              刷新列表
            </Button>
          </div>
        )}
        {!plugins && !error && <Loader />}
        {visible && visible.length > 0 && (
          <LayerCard className="mt-5 overflow-hidden divide-y divide-kumo-line">
            <div className="hidden lg:grid grid-cols-[1fr_112px_186px] items-center gap-4 bg-kumo-canvas py-3 px-5 font-medium">
              <span>告警源</span>
              <span>状态</span>
              <span className="text-right">操作</span>
            </div>
            {visible.map((p) => {
              const { title, icon: Icon, description } = sourceInfo(p);
              return (
                <article
                  key={p.name}
                  className="grid grid-cols-[1fr_auto] items-start gap-4 lg:grid-cols-[1fr_112px_186px] lg:items-center p-4 lg:p-5"
                >
                  <div className="flex gap-3.5 min-w-0">
                    <span className="shrink-0 grid size-10 place-items-center rounded-lg border border-kumo-line bg-kumo-canvas">
                      <Icon size={23} />
                    </span>
                    <div>
                      <h2 className="font-semibold">{title}</h2>
                      <p className="mt-0.5 text-kumo-subtle">{description}</p>
                    </div>
                  </div>
                  <Badge variant={p.enabled ? "success" : "secondary"}>
                    {p.enabled ? "已启用" : "未启用"}
                  </Badge>
                  <div className="col-span-2 lg:col-span-1 flex items-center justify-between lg:justify-end gap-5">
                    <Link
                      className="inline-flex items-center gap-1 text-kumo-link hover:underline"
                      to={"/events?source=" + encodeURIComponent(p.name)}
                    >
                      查看事件
                      <ArrowRightIcon size={14} />
                    </Link>
                    {p.enabled ? (
                      <Button
                        variant="secondary"
                        className="w-20 justify-center"
                        onClick={() => select(p.name)}
                      >
                        <GearIcon />
                        配置
                      </Button>
                    ) : (
                      <Button
                        variant="secondary"
                        className="w-20 justify-center"
                        disabled={!!busy}
                        onClick={() => void toggle(p)}
                      >
                        启用
                      </Button>
                    )}
                  </div>
                </article>
              );
            })}
          </LayerCard>
        )}
        {visible?.length === 0 && (
          <div className="py-16 text-center text-kumo-subtle">
            <p className="mb-4">没有符合条件的告警源</p>
            {filter !== "all" && (
              <Button onClick={() => setFilter("all")}>查看全部来源</Button>
            )}
          </div>
        )}
        <LayerDialog.Root open={guide} onOpenChange={setGuide}>
          <LayerDialog.Content closeLabel="关闭">
            <LayerDialog.Title>接入指南</LayerDialog.Title>
            <LayerDialog.Body>
              <ol className="list-decimal pl-5 space-y-4">
                <li>选择告警来源并启用，获取专属 Webhook 地址和令牌。</li>
                <li>
                  在告警平台添加 Webhook，使用平台可访问的 Orca 地址。将令牌放入
                  X-Orca-Token 请求头。
                </li>
                <li>
                  发送一条新的告警，再到配置中检查接收记录。恢复通知或重复告警可能不会创建新事件。
                </li>
              </ol>
            </LayerDialog.Body>
          </LayerDialog.Content>
        </LayerDialog.Root>
        <LayerDialog.Root
          open={!!current}
          onOpenChange={(open) => {
            if (!open) select(undefined);
          }}
        >
          <LayerDialog.Content closeLabel="关闭">
            <LayerDialog.Title>
              {current && sourceInfo(current).title} 接入配置
            </LayerDialog.Title>
            <LayerDialog.Body>
              {current && (
                <Configuration
                  key={current.name}
                  plugin={current}
                  busy={!!busy}
                  disable={() => void toggle(current)}
                  error={error}
                />
              )}
            </LayerDialog.Body>
          </LayerDialog.Content>
        </LayerDialog.Root>
      </div>
    </div>
  );
}

function Configuration({
  plugin,
  busy,
  disable,
  error,
}: {
  plugin: PluginInfo;
  busy: boolean;
  disable: () => void;
  error: string;
}) {
  const [confirm, setConfirm] = useState<"disable" | "rotate">();
  const [revision, setRevision] = useState(0);
  const [rotating, setRotating] = useState(false);
  const [failure, setFailure] = useState("");
  const [latest, setLatest] = useState<OrcaEvent | null>();
  const [checking, setChecking] = useState(false);
  const [checkError, setCheckError] = useState(false);
  const stopping = confirm === "disable";
  const url =
    plugin.webhook_url && new URL(plugin.webhook_url, window.location.origin);
  async function check() {
    setChecking(true);
    setCheckError(false);
    try {
      setLatest(
        (await listEvents({ source: plugin.name, limit: 1 }))[0] ?? null,
      );
    } catch {
      setCheckError(true);
    } finally {
      setChecking(false);
    }
  }
  async function rotate() {
    setRotating(true);
    setFailure("");
    try {
      await regeneratePluginToken(plugin.name);
      setRevision((r) => r + 1);
    } catch (e) {
      setFailure(e instanceof Error ? e.message : "更新失败");
    } finally {
      setRotating(false);
    }
  }
  return (
    <div className="grid min-w-0 gap-5">
      <div className="grid gap-2 min-w-0">
        <h3 className="font-semibold">1. 添加 Webhook</h3>
        <p className="text-kumo-subtle">{sourceInfo(plugin).setup}</p>
        {url && (
          <ClipboardText text={url.href} labels={{ copyAction: "复制地址" }} />
        )}
        {url && ["localhost", "127.0.0.1", "[::1]"].includes(url.hostname) && (
          <p className="text-sm text-kumo-warning">
            外部平台需将本机地址替换为可访问的域名。
          </p>
        )}
      </div>
      <div className="grid gap-2 min-w-0">
        <h3 className="font-semibold">2. 设置请求头</h3>
        <p className="text-kumo-subtle">
          将下方令牌填入 <code className="text-kumo-default">X-Orca-Token</code>{" "}
          请求头。
        </p>
        <TokenField key={revision} name={plugin.name} />
        {revision > 0 && (
          <p role="status">令牌已更新，请同步修改告警平台配置。</p>
        )}
      </div>
      <div className="space-y-2">
        <h3 className="font-semibold">3. 验证接收</h3>
        <p className="text-kumo-subtle">
          从告警平台发送新告警，核对最近事件的时间和标题。
        </p>
        <Button
          variant="secondary"
          disabled={checking}
          onClick={() => void check()}
        >
          检查接收记录
        </Button>
        <div role="status" className="break-words">
          {checking
            ? "查询中…"
            : checkError
              ? "无法查询事件，请重试"
              : latest === null
                ? "尚未收到事件"
                : latest && (
                    <Link
                      to={"/events/" + latest.id}
                      className="text-kumo-link"
                    >
                      {new Date(latest.created_at).toLocaleString()} ·{" "}
                      {latest.title}
                    </Link>
                  )}
        </div>
      </div>
      {(failure || error) && (
        <p role="alert" className="text-kumo-danger">
          {failure || error}
        </p>
      )}
      <div className="flex justify-between border-t border-kumo-line pt-4">
        <Button
          variant="ghost"
          className="text-kumo-danger"
          disabled={rotating || busy}
          onClick={() => setConfirm("disable")}
        >
          停用
        </Button>
        <Button
          variant="secondary"
          disabled={rotating || busy}
          onClick={() => setConfirm("rotate")}
        >
          重新生成令牌
        </Button>
      </div>
      <ConfirmDialog
        open={!!confirm}
        title={
          stopping
            ? "停用 " + sourceInfo(plugin).title + "？"
            : "重新生成令牌？"
        }
        description={
          stopping
            ? "将停止接收此来源的新告警。已有事件会保留。"
            : "旧令牌将立即失效，请同步更新告警平台。"
        }
        danger
        confirmLabel={stopping ? "确认停用" : "确认重新生成"}
        onCancel={() => setConfirm(undefined)}
        onConfirm={() => {
          setConfirm(undefined);
          if (stopping) disable();
          else void rotate();
        }}
      />
    </div>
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
        令牌加载失败，请关闭配置后重试。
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
