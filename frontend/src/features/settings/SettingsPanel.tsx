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
      <div className="max-w-4xl mx-auto px-4 md:px-8 py-7 space-y-10">
        <h1 className="text-2xl font-semibold text-[var(--color-text)]">
          设置
        </h1>
        <SiteSection />
        <LLMSection status={status} onSaved={reloadStatus} />
        <KubeSection status={status} onChanged={reloadStatus} />
        <OAuthSection />
      </div>
    </div>
  );
}
