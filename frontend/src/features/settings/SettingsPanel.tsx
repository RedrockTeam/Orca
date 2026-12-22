import { Tabs } from "@cloudflare/kumo";
import { useSearchParams } from "react-router";
import { useEffect, useState } from "react";
import { getStatus, type StatusResponse } from "../../api/status";
import { KubeSection } from "./KubeSection";
import { LLMSection } from "./LLMSection";
import { OAuthSection } from "./OAuthSection";
import { SiteSection } from "./SiteSection";

interface Props {
  refreshToken: number;
}

export function SettingsPanel({ refreshToken }: Props) {
  const [params, setParams] = useSearchParams();
  const tabs = [
    { value: "site", label: "站点" },
    { value: "llm", label: "LLM 配置" },
    { value: "kube", label: "Kubernetes" },
    { value: "oauth", label: "单点登录" },
  ];
  const tab = tabs.find((t) => t.value === params.get("tab"))?.value ?? "site";
  const [status, setStatus] = useState<StatusResponse | null>(null);
  const reloadStatus = () => {
    getStatus()
      .then(setStatus)
      .catch(() => {});
  };
  useEffect(() => {
    reloadStatus();
  }, [refreshToken]);

  return (
    <div className="flex-1 overflow-y-auto bg-kumo-canvas">
      <div className="max-w-7xl mx-auto px-4 md:px-8 py-8 space-y-6">
        <h1 className="text-2xl font-semibold text-[var(--color-text)]">
          设置
        </h1>
        <div className="overflow-x-auto">
          <Tabs
            variant="underline"
            tabs={tabs}
            selectedValue={tab}
            onValueChange={(value) => setParams({ tab: value })}
          />
        </div>
        <div className="max-w-4xl">
          {tab === "site" && <SiteSection />}
          {tab === "llm" && (
            <LLMSection status={status} onSaved={reloadStatus} />
          )}
          {tab === "kube" && (
            <KubeSection status={status} onChanged={reloadStatus} />
          )}
          {tab === "oauth" && <OAuthSection />}
        </div>
      </div>
    </div>
  );
}
