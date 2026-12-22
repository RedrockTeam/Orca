import { useState, type FormEvent } from "react";
import { setupAdmin } from "../../api/auth";
import { setToken } from "../../api/client";
import { AuthShell } from "./AuthShell";
import { Button, Input } from "@cloudflare/kumo";

export function SetupPage({ onDone }: { onDone: () => void }) {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [baseUrl, setBaseUrl] = useState(() => window.location.origin);
  const [err, setErr] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (password !== confirm) {
      setErr("两次密码不一致");
      return;
    }
    if (password.length < 6) {
      setErr("密码至少 6 位");
      return;
    }
    setBusy(true);
    setErr(null);
    try {
      const res = await setupAdmin(username, password, baseUrl);
      setToken(res.token);
      onDone();
    } catch (e) {
      setErr(e instanceof Error ? e.message : "设置失败");
    } finally {
      setBusy(false);
    }
  };

  return (
    <AuthShell
      title="初始化 Orca"
      description="设置站点地址并创建首个管理员账户。"
    >
      {" "}
      <form onSubmit={handleSubmit} className="space-y-4">
        {err && (
          <div role="alert" className="text-[13px] text-[var(--color-danger)]">
            {err}
          </div>
        )}
        <div>
          <Input
            label="站点 URL"
            name="baseUrl"
            autoComplete="url"
            value={baseUrl}
            onChange={(e) => setBaseUrl(e.target.value)}
            className="w-full"
            placeholder="https://orca.example.com"
            required
          />
          <p className="text-[11px] text-[var(--color-text-dim)] mt-1">
            用于 OAuth 回调等场景，不要以 / 结尾
          </p>
        </div>
        <div>
          <Input
            label="管理员用户名"
            name="username"
            autoComplete="username"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            className="w-full"
            placeholder="admin"
            required
          />
        </div>
        <div>
          <Input
            label="密码"
            name="password"
            autoComplete="new-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            type="password"
            className="w-full"
            placeholder="至少 6 位"
            required
          />
        </div>
        <div>
          <Input
            label="确认密码"
            name="confirm"
            autoComplete="new-password"
            value={confirm}
            onChange={(e) => setConfirm(e.target.value)}
            type="password"
            className="w-full"
            required
          />
        </div>
        <Button
          type="submit"
          disabled={busy || !username || !password}
          className="w-full"
          variant="primary"
          loading={busy}
        >
          {busy ? "创建中…" : "创建管理员"}
        </Button>
      </form>
    </AuthShell>
  );
}
