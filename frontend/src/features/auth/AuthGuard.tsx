import { Button, Loader } from "@cloudflare/kumo";
import { useCallback, useEffect, useState } from "react";
import { getAuthStatus, type AuthStatus } from "../../api/auth";
import { LoginPage } from "./LoginPage";
import { SetupPage } from "./SetupPage";

interface Props {
  children: React.ReactNode;
  onUser: (user: AuthStatus["user"]) => void;
}

export function AuthGuard({ children, onUser }: Props) {
  const [status, setStatus] = useState<AuthStatus | null>(null);
  const [loading, setLoading] = useState(true);

  const load = useCallback(() => {
    getAuthStatus()
      .then((s) => {
        setStatus(s);
        if (s.user) onUser(s.user);
      })
      .catch(() => setStatus(null))
      .finally(() => setLoading(false));
  }, [onUser]);
  const check = () => {
    setLoading(true);
    load();
  };
  useEffect(load, [load]);

  if (loading) {
    return (
      <div className="fixed inset-0 flex items-center justify-center bg-[var(--color-bg)]">
        <div className="text-base text-[var(--color-text-dim)]">
          <Loader size="sm" aria-label="加载中" />
        </div>
      </div>
    );
  }

  if (!status)
    return (
      <div className="m-auto grid gap-4 text-center">
        <p role="alert">无法连接 Orca 服务</p>
        <Button onClick={check}>重试</Button>
      </div>
    );
  // 未初始化 → 设置管理员
  if (status && !status.initialized) {
    return <SetupPage onDone={check} />;
  }

  // 已初始化但未登录
  if (status && status.initialized && !status.user) {
    return (
      <LoginPage
        onDone={check}
        oauthEnabled={!!status.oauth_enabled}
        oauthProviderName={status.oauth_provider_name || "SSO"}
      />
    );
  }

  // 已登录
  return <>{children}</>;
}
