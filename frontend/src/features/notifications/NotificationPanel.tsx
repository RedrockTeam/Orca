import { PaperPlaneTiltIcon } from "@phosphor-icons/react";
import {
  Badge,
  Button,
  Input,
  LayerCard,
  SensitiveInput,
  Switch,
} from "@cloudflare/kumo";
import { useEffect, useState, type FormEvent } from "react";
import { authFetch } from "../../api/client";

export function NotificationPanel() {
  const [cfg, setCfg] = useState<{
    enabled: boolean;
    app_id: string;
    chat_id: string;
  } | null>(null);
  const [editing, setEditing] = useState(false);
  const [enabled, setEnabled] = useState(false);
  const [appId, setAppId] = useState("");
  const [appSecret, setAppSecret] = useState("");
  const [chatId, setChatId] = useState("");
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const [testResult, setTestResult] = useState<string | null>(null);

  const [loadError, setLoadError] = useState(false);
  const reload = () => {
    authFetch("/api/settings/notification")
      .then((r) => {
        if (!r.ok) throw new Error();
        return r.json();
      })
      .then((data) => {
        setCfg(data);
        setLoadError(false);
      })
      .catch(() => setLoadError(true));
  };

  useEffect(() => {
    reload();
  }, []);

  const startEdit = () => {
    if (cfg) {
      setEnabled(cfg.enabled);
      setAppId(cfg.app_id || "");
      setChatId(cfg.chat_id || "");
    }
    setAppSecret("");
    setErr(null);
    setTestResult(null);
    setEditing(true);
  };

  const handleSave = async (e: FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setErr(null);
    try {
      const result = await authFetch("/api/settings/notification", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          enabled,
          app_id: appId,
          app_secret: appSecret || undefined,
          chat_id: chatId,
        }),
      });
      if (!result.ok)
        throw new Error(
          (await result.json().catch(() => null))?.error || "保存失败，请重试",
        );
      setEditing(false);
      reload();
    } catch (e) {
      setErr(e instanceof Error ? e.message : "保存失败");
    } finally {
      setBusy(false);
    }
  };

  const handleTest = async () => {
    setBusy(true);
    setTestResult(null);
    try {
      const res = await authFetch("/api/settings/notification/test", {
        method: "POST",
      });
      if (res.ok) setTestResult("已发送");
      else {
        const d = await res.json();
        setTestResult((d as { error?: string }).error || "发送失败");
      }
    } catch {
      setTestResult("发送失败");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="flex-1 overflow-y-auto bg-kumo-canvas">
      <div className="max-w-7xl mx-auto px-4 md:px-8 py-8">
        <h1 className="text-2xl font-semibold">通知</h1>
        <p className="mt-2 mb-6 text-kumo-subtle">
          在事件或调查创建、调查解决时，向团队推送消息。
        </p>
        {loadError && (
          <p role="alert" className="mb-3 text-kumo-danger">
            读取配置失败{" "}
            <Button variant="secondary" onClick={reload}>
              重试
            </Button>
          </p>
        )}
        <section>
          <LayerCard className="p-5">
            <div className="flex flex-wrap items-center gap-3">
              <span className="grid size-11 place-items-center text-kumo-default bg-kumo-canvas border border-kumo-line rounded-lg">
                <PaperPlaneTiltIcon size={22} />
              </span>
              <div>
                <h2 className="font-semibold text-lg">飞书应用机器人</h2>
                {cfg?.app_id && (
                  <p className="text-kumo-subtle break-all">{cfg.app_id}</p>
                )}
              </div>
              {cfg && (
                <Badge variant={cfg.enabled ? "success" : "secondary"}>
                  {cfg.enabled ? "已启用" : "未启用"}
                </Badge>
              )}
              {!editing && (
                <div className="ml-auto flex items-center gap-2">
                  {cfg?.enabled && (
                    <Button
                      type="button"
                      onClick={handleTest}
                      disabled={busy}
                      variant="ghost"
                    >
                      测试发送
                    </Button>
                  )}
                  <Button
                    type="button"
                    onClick={startEdit}
                    disabled={!cfg || busy || loadError}
                    variant="primary"
                  >
                    {cfg?.app_id ? "修改" : "配置"}
                  </Button>
                </div>
              )}
            </div>
            {testResult && (
              <div
                role="status"
                className={
                  testResult === "已发送"
                    ? "mt-3 text-kumo-success"
                    : "mt-3 text-kumo-danger"
                }
              >
                {testResult}
              </div>
            )}

            {editing && (
              <form
                onSubmit={handleSave}
                className="mt-4 space-y-4 border-t border-[var(--color-border)] pt-3"
              >
                {err && (
                  <div role="alert" className="text-kumo-danger">
                    {err}
                  </div>
                )}
                <Switch
                  label="启用飞书通知"
                  checked={enabled}
                  onCheckedChange={setEnabled}
                />
                <div className="grid sm:grid-cols-2 gap-3">
                  <label className="block">
                    <span className="text-base text-[var(--color-text-dim)] mb-1 block">
                      App ID
                    </span>
                    <Input
                      value={appId}
                      onChange={(e) => setAppId(e.target.value)}
                      className="w-full"
                    />
                  </label>
                  <label className="block">
                    <span className="text-base text-[var(--color-text-dim)] mb-1 block">
                      App Secret
                    </span>
                    <SensitiveInput
                      value={appSecret}
                      onChange={(e) => setAppSecret(e.target.value)}

                      placeholder="留空保持不变"
                      className="w-full"
                    />
                  </label>
                </div>
                <label className="block">
                  <span className="text-base text-[var(--color-text-dim)] mb-1 block">
                    群 Chat ID
                  </span>
                  <Input
                    value={chatId}
                    onChange={(e) => setChatId(e.target.value)}
                    placeholder="oc_xxx"
                    className="w-full"
                  />
                </label>
                <p className="text-base text-[var(--color-text-dim)]">
                  在飞书开放平台创建应用，添加「机器人」能力，获取 App ID 和
                  Secret。 将机器人添加到目标群后，通过 API 获取群的 Chat ID。
                </p>
                <div className="flex gap-2">
                  <Button type="submit" disabled={busy} variant="primary">
                    保存
                  </Button>
                  <Button
                    type="button"
                    disabled={busy}
                    onClick={() => setEditing(false)}
                    variant="secondary"
                  >
                    取消
                  </Button>
                </div>
              </form>
            )}
          </LayerCard>
        </section>
      </div>
    </div>
  );
}
