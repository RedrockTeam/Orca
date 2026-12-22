import { ActivityTable } from "../../components/ui/ActivityTable";
import { Link } from "react-router";
import { Badge } from "@cloudflare/kumo";
import { Button } from "@cloudflare/kumo";
import { useEffect, useState } from "react";
import { useNavigate } from "react-router";
import {
  listInvestigations,
  type Investigation,
  type InvestigationView,
} from "../../api/investigations";

import { InvestigationCreateDialog } from "./InvestigationCreateDialog";
import { SeverityBadge, StatusBadge } from "./investigationUI";

interface Props {
  view: InvestigationView;
  refreshToken: number;
  onChanged: () => void;
}

const VIEWS: { key: InvestigationView; label: string }[] = [
  { key: "active", label: "进行中" },
  { key: "resolved", label: "已解决" },
  { key: "archived", label: "已归档" },
  { key: "all", label: "全部" },
];

export function InvestigationListPanel({
  view,
  refreshToken,
  onChanged,
}: Props) {
  const navigate = useNavigate();
  const [items, setItems] = useState<Investigation[] | null>(null);
  const [err, setErr] = useState<string | null>(null);
  const [showCreate, setShowCreate] = useState(false);
  useEffect(() => {
    let cancelled = false;
    listInvestigations({ view })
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
  }, [view, refreshToken]);

  return (
    <div className="flex-1 overflow-auto bg-kumo-canvas">
      <div className="max-w-7xl mx-auto px-4 py-6 md:px-8 md:py-8 space-y-5">
        <header className="flex items-center justify-between">
          <h1 className="text-2xl font-semibold">调查</h1>
          <Button variant="primary" onClick={() => setShowCreate(true)}>
            新建调查
          </Button>
          <InvestigationCreateDialog
            open={showCreate}
            onClose={() => setShowCreate(false)}
            onCreated={(inv) => {
              setShowCreate(false);
              onChanged();
              navigate("/i/" + inv.id);
            }}
          />
        </header>
        <nav className="flex flex-wrap gap-4 border-b border-kumo-line">
          {VIEWS.map((v) => (
            <Link
              key={v.key}
              aria-current={view === v.key ? "page" : undefined}
              className="px-1 pb-3 text-kumo-subtle hover:text-kumo-default aria-[current=page]:text-kumo-link aria-[current=page]:border-b-2"
              to={"?view=" + v.key}
            >
              {v.label}
            </Link>
          ))}
        </nav>
        <ActivityTable
          error={err}
          rows={
            items?.map((item) => ({
              title: item.title,
              source: item.source,
              services: item.related_services,
              severity: <SeverityBadge severity={item.severity} />,
              href: "/i/" + item.id,
              time: item.updated_at,
              status: item.archived_at ? (
                <Badge variant="secondary">已归档</Badge>
              ) : (
                <StatusBadge status={item.status} />
              ),
            })) ?? null
          }
          timeLabel="更新时间"
          empty="暂无符合条件的调查"
        />
      </div>
    </div>
  );
}
