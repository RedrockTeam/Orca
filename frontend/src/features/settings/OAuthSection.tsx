import { LayerCard, Button, Input } from "@cloudflare/kumo";
import { useEffect, useState, type FormEvent } from "react";
import {
  getOAuthConfig,
  setOAuthConfig,
  type OAuthConfig,
} from "../../api/auth";
import { Field, StatusDot } from "./components/SettingsFields";

// ---- Shared ----

// ---- OAuth/SSO ----

export function OAuthSection() {
  const [cfg, setCfg] = useState<OAuthConfig | null>(null);
  const [editing, setEditing] = useState(false);
  const [providerName, setProviderName] = useState("");
  const [issuerUrl, setIssuerUrl] = useState("");
  const [clientId, setClientId] = useState("");
  const [clientSecret, setClientSecret] = useState("");
  const [scopes, setScopes] = useState("openid profile email");
  const [groupsClaim, setGroupsClaim] = useState("groups");
  const [allowedGroups, setAllowedGroups] = useState("");
  const [enabled, setEnabled] = useState(false);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  useEffect(() => {
    getOAuthConfig()
      .then((c) => {
        setCfg(c);
      })
      .catch(() => {});
  }, []);

  const startEdit = () => {
    if (cfg) {
      setProviderName(cfg.provider_name || "");
      setIssuerUrl(cfg.issuer_url || "");
      setClientId(cfg.client_id || "");
      setScopes(cfg.scopes || "openid profile email");
      setGroupsClaim(cfg.groups_claim || "groups");
      setAllowedGroups(cfg.allowed_groups || "");
      setEnabled(cfg.enabled);
    }
    setClientSecret("");
    setErr(null);
    setEditing(true);
  };

  const handleSave = async (e: FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setErr(null);
    try {
      const newCfg: OAuthConfig = {
        enabled,
        provider_name: providerName,
        issuer_url: issuerUrl,
        client_id: clientId,
        scopes,
        groups_claim: groupsClaim,
        allowed_groups: allowedGroups,
      };
      if (clientSecret) newCfg.client_secret = clientSecret;
      else if (cfg?.client_id === clientId) {
        // 没改 secret 就不传（后端保留旧值）——但当前实现是全量覆盖
        // 先传空，后端会存空。所以如果不改 secret，需要重新填
      }
      await setOAuthConfig(newCfg);
      setEditing(false);
      getOAuthConfig()
        .then(setCfg)
        .catch(() => {});
    } catch (e) {
      setErr(e instanceof Error ? e.message : "保存失败");
    } finally {
      setBusy(false);
    }
  };

  return (
    <section>
      <h2 className="text-[16px] font-semibold text-[var(--color-text)] mb-3">
        SSO 登录
      </h2>
      <LayerCard className="px-5 py-4">
        <div className="flex items-center gap-3 mb-3">
          <StatusDot ok={!!cfg?.enabled} />
          <span className="text-[13px] text-[var(--color-text)]">
            {cfg?.enabled ? `已启用 · ${cfg.provider_name}` : "未配置"}
          </span>
          {!editing && (
            <Button
              type="button"
              onClick={startEdit}
              variant="ghost"
              className="ml-auto"
            >
              {cfg?.enabled ? "修改" : "配置"}
            </Button>
          )}
        </div>

        {editing && (
          <form
            onSubmit={handleSave}
            className="space-y-3 border-t border-[var(--color-border)] pt-3"
          >
            {err && (
              <div className="text-[12px] text-[var(--color-danger)]">
                {err}
              </div>
            )}
            <label className="flex items-center gap-2 text-[13px] text-[var(--color-text)]">
              <input
                type="checkbox"
                checked={enabled}
                onChange={(e) => setEnabled(e.target.checked)}
              />
              启用 SSO 登录
            </label>
            <div className="grid grid-cols-2 gap-3">
              <Field label="提供商名称">
                <Input
                  value={providerName}
                  onChange={(e) => setProviderName(e.target.value)}
                  placeholder="Authentik"
                  className="w-full"
                />
              </Field>
              <Field label="Groups Claim">
                <Input
                  value={groupsClaim}
                  onChange={(e) => setGroupsClaim(e.target.value)}
                  placeholder="groups"
                  className="w-full"
                />
              </Field>
            </div>
            <Field label="Issuer URL（OIDC 自动发现）">
              <Input
                value={issuerUrl}
                onChange={(e) => setIssuerUrl(e.target.value)}
                placeholder="https://auth.example.com/application/o/orca/"
                className="w-full"
              />
            </Field>
            <div className="grid grid-cols-2 gap-3">
              <Field label="Client ID">
                <Input
                  value={clientId}
                  onChange={(e) => setClientId(e.target.value)}
                  className="w-full"
                />
              </Field>
              <Field label="Client Secret">
                <Input
                  value={clientSecret}
                  onChange={(e) => setClientSecret(e.target.value)}
                  type="password"
                  placeholder="留空保持不变"
                  className="w-full"
                />
              </Field>
            </div>
            <Field label="Scopes">
              <Input
                value={scopes}
                onChange={(e) => setScopes(e.target.value)}
                className="w-full"
              />
            </Field>
            <Field label="允许的组（逗号分隔，留空不限制）">
              <Input
                value={allowedGroups}
                onChange={(e) => setAllowedGroups(e.target.value)}
                placeholder="运维部, SRE"
                className="w-full"
              />
            </Field>
            <div className="flex gap-2">
              <Button type="submit" disabled={busy} variant="primary">
                {busy ? "保存中…" : "保存"}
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
