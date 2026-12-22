import { Link, useSearchParams } from "react-router";
import { ActivityTable } from "../../components/ui/ActivityTable";
import { Badge, Button, Tabs } from "@cloudflare/kumo";
import { useEffect, useState } from "react";
import { listEvents, type OrcaEvent } from "../../api/events";

import { SeverityBadge } from "../investigations/investigationUI";

type EventView = "all" | "unprocessed" | "critical";

interface Props {
  refreshToken: number;
}

const VIEWS: { key: EventView; label: string }[] = [
  { key: "all", label: "全部" },
  { key: "unprocessed", label: "未处理" },
  { key: "critical", label: "严重" },
];

export function EventsListPanel({ refreshToken }: Props) {
  const [params, setParams] = useSearchParams();
  const source = params.get("source") || undefined;
  const raw = params.get("view");
  const view = raw === "critical" || raw === "unprocessed" ? raw : "all";
  const [items, setItems] = useState<OrcaEvent[] | null>(null);
  const [err, setErr] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    const opts =
      view === "unprocessed"
        ? { processed: false, limit: 100 }
        : view === "critical"
          ? { severity: "critical", limit: 100 }
          : { limit: 100 };
    listEvents({ ...opts, source })
      .then((data) => {
        if (cancelled) return;
        setItems(data);
        setErr(null);
      })
      .catch((e) => {
        if (cancelled) return;
        setErr(e.message || "加载失败");
      });
    return () => {
      cancelled = true;
    };
  }, [view, source, refreshToken]);

  return (
    <div className="flex-1 overflow-auto bg-kumo-canvas">
      <div className="max-w-7xl mx-auto px-4 py-6 md:px-8 md:py-8 space-y-5">
        <header className="flex items-center justify-between">
          <h1 className="text-2xl font-semibold">事件</h1>
        </header>
        <div className="overflow-x-auto">
          <Tabs
            variant="underline"
            tabs={VIEWS.map((v) => ({ value: v.key, label: v.label }))}
            selectedValue={view}
            onValueChange={(value) =>
              setParams({ ...Object.fromEntries(params), view: value })
            }
          />
        </div>
        {source && (
          <Button
            variant="secondary"
            onClick={() => setParams({ view })}
            aria-label="清除来源筛选"
          >
            来源 · {source} ×
          </Button>
        )}
        <ActivityTable
          error={err}
          rows={
            items?.map((item) => ({
              title: item.title,
              source: item.source,
              services: item.related_services,
              severity: <SeverityBadge severity={item.severity} />,
              href: "/events/" + item.id,
              time: item.created_at,
              description: item.agent_summary,
              status: (
                <Badge variant={item.processed_at ? "success" : "warning"}>
                  {item.processed_at ? "已处理" : "待处理"}
                </Badge>
              ),
            })) ?? null
          }
          timeLabel="创建时间"
          empty={
            <p>
              暂无符合条件的事件。
              <Link to="/triggers" className="text-kumo-link">
                配置告警触发器
              </Link>
            </p>
          }
        />
      </div>
    </div>
  );
}
