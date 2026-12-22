import { LayerCard, Button, Input } from "@cloudflare/kumo";
import { useEffect, useState, type FormEvent } from "react";
import { authFetch } from "../../api/client";
import { Field } from "./components/SettingsFields";

// ---- Site ----

export function SiteSection() {
  const [baseUrl, setBaseUrl] = useState("");
  const [editing, setEditing] = useState(false);
  const [busy, setBusy] = useState(false);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    authFetch("/api/settings/site")
      .then((r) => r.json())
      .then((d) => setBaseUrl(d.base_url || ""))
      .catch(() => {});
  }, []);

  const handleSave = async (e: FormEvent) => {
    e.preventDefault();
    setBusy(true);
    try {
      await authFetch("/api/settings/site", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ base_url: baseUrl }),
      });
      setEditing(false);
      setSaved(true);
      setTimeout(() => setSaved(false), 2000);
    } catch {
      /* */
    } finally {
      setBusy(false);
    }
  };

  return (
    <section>
      <h2 className="text-[16px] font-semibold text-[var(--color-text)] mb-3">
        站点
      </h2>
      <LayerCard className="px-5 py-4">
        <div className="flex items-center gap-3">
          <span className="text-[13px] text-[var(--color-text)]">
            {baseUrl || "未设置"}
          </span>
          {saved && (
            <span className="text-[12px] text-[var(--color-ok)]">已保存</span>
          )}
          {!editing && (
            <Button
              type="button"
              onClick={() => setEditing(true)}
              variant="ghost"
              className="ml-auto"
            >
              修改
            </Button>
          )}
        </div>
        {editing && (
          <form
            onSubmit={handleSave}
            className="mt-3 border-t border-[var(--color-border)] pt-3 space-y-3"
          >
            <Field label="站点 URL">
              <Input
                value={baseUrl}
                onChange={(e) => setBaseUrl(e.target.value)}
                placeholder="https://orca.example.com"
                className="w-full"
              />
            </Field>
            <p className="text-[11px] text-[var(--color-text-dim)]">
              用于 OAuth 回调、MCP 连接等场景，不要以 / 结尾
            </p>
            <div className="flex gap-2">
              <Button type="submit" disabled={busy} variant="primary">
                保存
              </Button>
              <Button
                type="button"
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
  );
}
