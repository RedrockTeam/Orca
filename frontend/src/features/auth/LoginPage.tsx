import { PasswordField } from "./PasswordField";
import { Button, Input } from "@cloudflare/kumo";
import { useEffect, useState, type FormEvent } from "react";
import { login } from "../../api/auth";
import { setToken } from "../../api/client";
import { AuthShell } from "./AuthShell";
export function LoginPage({
  onDone,
  oauthEnabled,
  oauthProviderName,
}: {
  onDone: () => void;
  oauthEnabled: boolean;
  oauthProviderName: string;
}) {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [err, setErr] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  // SSO postMessage 监听
  useEffect(() => {
    if (!oauthEnabled) return;
    const handler = (e: MessageEvent) => {
      if (e.data?.type === "orca-sso-done" && e.data.token) {
        setToken(e.data.token);
        onDone();
      }
    };
    window.addEventListener("message", handler);
    return () => window.removeEventListener("message", handler);
  }, [oauthEnabled, onDone]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setErr(null);
    try {
      const res = await login(username, password);
      setToken(res.token);
      onDone();
    } catch (e) {
      setErr(e instanceof Error ? e.message : "登录失败");
    } finally {
      setBusy(false);
    }
  };

  const handleSSO = () => {
    window.open(
      "/api/auth/oauth/authorize",
      "orca-sso",
      "width=600,height=700",
    );
  };

  return (
    <AuthShell
      title="登录控制台"
      description="使用 Orca 账户访问 Kubernetes 运维控制台。"
    >
      {oauthEnabled && (
        <div className="mb-6">
          <Button
            type="button"
            onClick={handleSSO}
            className="w-full justify-center"
            variant="secondary"
          >
            通过 {oauthProviderName} 登录
          </Button>
          <div className="flex items-center gap-3 my-5">
            <div className="flex-1 border-t border-[var(--color-border)]" />
            <span className="text-base text-[var(--color-text-dim)]">
              或用密码登录
            </span>
            <div className="flex-1 border-t border-[var(--color-border)]" />
          </div>
        </div>
      )}
      <form
        onSubmit={handleSubmit}
        onChange={() => {
          if (err) setErr(null);
        }}
        className="space-y-4"
      >
        {err && (
          <div role="alert" className="text-base text-[var(--color-danger)]">
            {err}
          </div>
        )}
        <div>
          <Input
            label="用户名"
            name="username"
            autoComplete="username"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            className="w-full"
            required
            autoFocus={!oauthEnabled}
          />
        </div>
        <PasswordField
          label="密码"
          name="password"
          autoComplete="current-password"
          value={password}
          onChange={setPassword}
        />
        <Button
          type="submit"
          disabled={busy || !username || !password}
          className="w-full justify-center"
          variant="primary"
          loading={busy}
        >
          {busy ? "登录中…" : "登录"}
        </Button>
      </form>
    </AuthShell>
  );
}
