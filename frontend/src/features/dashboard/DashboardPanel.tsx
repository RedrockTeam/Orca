import { Badge, Button, LayerCard } from "@cloudflare/kumo";
import {
  CpuIcon,
  MemoryIcon,
  CubeIcon,
  HardDrivesIcon,
  PlusIcon,
  GearIcon,
  BookOpenIcon,
} from "@phosphor-icons/react";
import { useEffect, useState } from "react";
import { useNavigate } from "react-router";
import { getClusterOverview, type ClusterOverview } from "../../api/cluster";
import { listEvents, type OrcaEvent } from "../../api/events";
import {
  listInvestigations,
  type Investigation,
} from "../../api/investigations";
import { getStatus, type StatusResponse } from "../../api/status";
import { formatRelativeTime } from "../../lib/timeFormat";
import { SeverityDot, StatusBadge } from "../investigations/investigationUI";
import {
  Card,
  MetricRow,
  Resource,
  SectionTitle,
  TopList,
  WorkloadRow,
} from "./components/DashboardWidgets";
import { formatBytes } from "./format";

export function DashboardPanel() {
  const navigate = useNavigate();
  const [status, setStatus] = useState<StatusResponse | null>(null);
  const [overview, setOverview] = useState<ClusterOverview | null>(null);
  const [events, setEvents] = useState<OrcaEvent[] | null>(null);
  const [investigations, setInvestigations] = useState<Investigation[] | null>(
    null,
  );

  const [failed, setFailed] = useState(false);
  useEffect(() => {
    const load = () => {
      getStatus()
        .then((data) => {
          setStatus(data);
          setFailed(false);
        })
        .catch(() => setFailed(true));
      getClusterOverview()
        .then(setOverview)
        .catch(() => setOverview(null));
      listEvents({ limit: 5 })
        .then(setEvents)
        .catch(() => {});
      listInvestigations({ view: "active" })
        .then((list) => setInvestigations(list.slice(0, 5)))
        .catch(() => {});
    };
    load();
    const t = setInterval(load, 30000);
    return () => clearInterval(t);
  }, []);

  const kubeOk = !!status?.kubernetes.connected;
  const llmOk = !!status?.llm.configured;

  const cluster = kubeOk ? overview : null;
  return (
    <div className="flex-1 overflow-auto bg-kumo-canvas tabular-nums">
      <div className="max-w-7xl mx-auto px-4 py-6 lg:px-8 lg:py-8 space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <h1 className="text-2xl font-semibold">集群概览</h1>
          <div className="flex flex-wrap gap-2">
            <Button variant="secondary" onClick={() => navigate("/knowledge")}>
              <BookOpenIcon />
              知识库
            </Button>
            <Button variant="secondary" onClick={() => navigate("/settings")}>
              <GearIcon />
              配置
            </Button>
            <Button variant="primary" onClick={() => navigate("/c?new=1")}>
              <PlusIcon />
              新对话
            </Button>
          </div>
        </div>
        {failed && (
          <p role="alert" className="text-kumo-danger">
            无法获取系统状态，正在等待自动重试。
          </p>
        )}
        <LayerCard className="grid gap-4 px-5 py-4 sm:grid-cols-3">
          <div className="grid gap-2">
            <span>Kubernetes</span>
            <div>
              <Badge variant={kubeOk ? "success" : "secondary"}>
                {kubeOk
                  ? status?.kubernetes.mode +
                    " · " +
                    status?.kubernetes.server_version
                  : status
                    ? "未连接"
                    : "—"}
              </Badge>
            </div>
          </div>
          <div className="min-w-0 grid gap-2">
            <span>语言模型</span>
            <span className="truncate text-kumo-subtle">
              {llmOk
                ? status?.llm.provider + " / " + status?.llm.model
                : status
                  ? "未配置"
                  : "—"}
            </span>
          </div>
          <div className="grid gap-2">
            <span>可用工具</span>
            <span className="text-kumo-subtle">
              {status ? (status.tools?.length ?? 0) : "—"} 个就绪
            </span>
          </div>
        </LayerCard>
        {cluster ? (
          <div className="grid grid-cols-2 xl:grid-cols-4 gap-4">
            <Resource
              label="CPU"
              icon={<CpuIcon size={18} />}
              used={cluster.cpu.usage}
              total={cluster.cpu.allocatable}
              unit="核"
            />
            <Resource
              label="内存"
              icon={<MemoryIcon size={18} />}
              used={
                cluster.memory.usage === null
                  ? null
                  : cluster.memory.usage / 1024 ** 3
              }
              total={cluster.memory.allocatable / 1024 ** 3}
              unit="GiB"
            />
            <Resource
              label="Pod"
              icon={<CubeIcon size={18} />}
              used={cluster.pods.usage}
              total={cluster.pods.allocatable}
              unit=""
            />
            <Resource
              label="节点就绪率"
              icon={<HardDrivesIcon size={18} />}
              used={cluster.nodes.ready}
              total={cluster.nodes.total}
              unit=""
            />
          </div>
        ) : (
          <LayerCard className="flex flex-col items-center px-5 py-10 text-center gap-3">
            <HardDrivesIcon size={36} className="text-kumo-brand" />
            <h2 className="text-lg font-semibold">
              {!status || kubeOk
                ? "暂未获取到资源数据"
                : "连接 Kubernetes 集群"}
            </h2>
            {status && !kubeOk && (
              <>
                <p className="text-kumo-subtle">
                  配置集群连接后，可查看资源使用率、节点状态和异常 Pod。
                </p>
                <Button
                  variant="secondary"
                  onClick={() => navigate("/settings")}
                >
                  前往设置
                </Button>
              </>
            )}
          </LayerCard>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Card
            title="最近事件"
            count={events?.length}
            action={
              (events?.length ?? 0) > 0
                ? { label: "查看全部", onClick: () => navigate("/events") }
                : undefined
            }
          >
            {events === null ? (
              <p className="text-kumo-subtle">暂无可用数据</p>
            ) : events.length === 0 ? (
              <div className="text-[13px] text-[var(--color-text-dim)] py-3">
                暂无事件
              </div>
            ) : (
              <div className="-mx-4">
                {events.map((ev, i) => (
                  <button
                    key={ev.id}
                    type="button"
                    onClick={() => navigate(`/events/${ev.id}`)}
                    className={`w-full text-left flex items-center gap-3 px-4 py-2.5
                      hover:bg-[var(--color-surface-2)] transition-colors text-[13px]
                      ${i > 0 ? "border-t border-[var(--color-border)]" : ""}`}
                  >
                    <SeverityDot severity={ev.severity} />
                    <span className="flex-1 truncate text-[var(--color-text)]">
                      {ev.title}
                    </span>
                    {!ev.processed_at && (
                      <span className="text-[11px] font-medium text-[var(--color-warn)]">
                        待处理
                      </span>
                    )}
                    <span className="text-[12px] text-[var(--color-text-dim)] shrink-0">
                      {formatRelativeTime(ev.created_at)}
                    </span>
                  </button>
                ))}
              </div>
            )}
          </Card>

          <Card
            title="活跃调查"
            count={investigations?.length}
            action={
              (investigations?.length ?? 0) > 0
                ? { label: "查看全部", onClick: () => navigate("/i") }
                : undefined
            }
          >
            {investigations === null ? (
              <p className="text-kumo-subtle">暂无可用数据</p>
            ) : investigations.length === 0 ? (
              <div className="text-[13px] text-[var(--color-text-dim)] py-3">
                暂无进行中的调查
              </div>
            ) : (
              <div className="-mx-4">
                {investigations.map((inv, i) => (
                  <button
                    key={inv.id}
                    type="button"
                    onClick={() => navigate(`/i/${inv.id}`)}
                    className={`w-full text-left flex items-center gap-3 px-4 py-2.5
                      hover:bg-[var(--color-surface-2)] transition-colors text-[13px]
                      ${i > 0 ? "border-t border-[var(--color-border)]" : ""}`}
                  >
                    <SeverityDot severity={inv.severity} />
                    <span className="flex-1 truncate text-[var(--color-text)]">
                      {inv.title}
                    </span>
                    <StatusBadge status={inv.status} />
                  </button>
                ))}
              </div>
            )}
          </Card>
        </div>
        {/* Row 2: 节点状态 */}
        {overview && kubeOk && (overview.node_details?.length ?? 0) > 0 && (
          <div>
            <SectionTitle>节点状态</SectionTitle>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {overview.node_details.map((node) => (
                <div
                  key={node.name}
                  className="rounded-lg border border-[var(--color-border)] bg-[var(--color-bg)] px-4 py-3"
                >
                  <div className="flex items-center gap-2 mb-3">
                    <span
                      className={`w-2 h-2 rounded-full shrink-0 ${node.ready ? "bg-[var(--color-ok)]" : "bg-[var(--color-danger)]"}`}
                    />
                    <span className="text-[13px] font-medium text-[var(--color-text)] truncate">
                      {node.name}
                    </span>
                    {node.conditions?.length > 0 &&
                      node.conditions.map((c) => (
                        <span
                          key={c}
                          className="text-[10px] px-1.5 py-0.5 rounded bg-[var(--color-danger)]/10 text-[var(--color-danger)]"
                        >
                          {c}
                        </span>
                      ))}
                  </div>
                  <div className="space-y-2">
                    <MetricRow
                      label="CPU"
                      used={node.cpu_usage}
                      total={node.cpu_allocatable}
                      unit="cores"
                    />
                    <MetricRow
                      label="内存"
                      used={
                        node.mem_usage != null
                          ? node.mem_usage / 1024 ** 3
                          : null
                      }
                      total={node.mem_allocatable / 1024 ** 3}
                      unit="GiB"
                    />
                    <div className="flex items-center justify-between text-[12px] text-[var(--color-text-dim)]">
                      <span>Pod</span>
                      <span className="font-mono">
                        {node.pod_count} / {node.pod_capacity}
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Row 3: 工作负载 + 异常 Pod */}
        {overview && kubeOk && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Card title="工作负载">
              <div className="space-y-3">
                <WorkloadRow
                  label="Deployment"
                  counts={overview.workloads.deployments}
                />
                <WorkloadRow
                  label="StatefulSet"
                  counts={overview.workloads.statefulsets}
                />
                <WorkloadRow
                  label="DaemonSet"
                  counts={overview.workloads.daemonsets}
                />
              </div>
            </Card>

            <Card title="异常 Pod">
              {(overview.problem_pods?.length ?? 0) === 0 ? (
                <div className="flex items-center gap-2 py-2">
                  <span className="w-2 h-2 rounded-full bg-[var(--color-ok)]" />
                  <span className="text-[13px] text-[var(--color-ok)]">
                    一切正常
                  </span>
                </div>
              ) : (
                <div className="space-y-2">
                  {(overview.problem_pods ?? []).slice(0, 8).map((pp) => (
                    <div
                      key={`${pp.namespace}/${pp.name}`}
                      className="flex items-start gap-2 text-[12px]"
                    >
                      <span className="w-1.5 h-1.5 rounded-full mt-1.5 shrink-0 bg-[var(--color-danger)]" />
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-1.5">
                          <span className="text-[var(--color-text)] font-medium truncate">
                            {pp.name}
                          </span>
                          <span className="text-[var(--color-text-dim)] shrink-0">
                            {pp.namespace}
                          </span>
                        </div>
                        <div className="flex items-center gap-2 text-[var(--color-text-dim)]">
                          <span className="px-1.5 py-0.5 rounded bg-[var(--color-danger)]/10 text-[var(--color-danger)] text-[10px]">
                            {pp.reason}
                          </span>
                          {pp.restarts > 0 && (
                            <span>重启 {pp.restarts} 次</span>
                          )}
                          <span>{pp.age}</span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </Card>
          </div>
        )}

        {/* Row 4: 命名空间资源 */}
        {overview && kubeOk && (overview.namespaces?.length ?? 0) > 0 && (
          <Card title="命名空间资源">
            <div className="space-y-2.5 min-w-[540px]">
              {overview.namespaces.slice(0, 10).map((ns, idx) => {
                const maxCpu = overview.namespaces[0].cpu_requests || 1;
                const pct = Math.min((ns.cpu_requests / maxCpu) * 100, 100);
                // 排名越靠前颜色越深
                const barColor =
                  idx < 2
                    ? "var(--color-accent)"
                    : idx < 5
                      ? "var(--color-accent-soft, var(--color-accent))"
                      : "var(--color-surface-3, var(--color-border))";
                return (
                  <div
                    key={ns.name}
                    className="flex items-center gap-3 text-[12px]"
                  >
                    <span className="w-28 shrink-0 truncate text-[var(--color-text)] font-medium">
                      {ns.name}
                    </span>
                    <div className="flex-1 h-2 rounded-full bg-[var(--color-surface-2)] overflow-hidden">
                      <div
                        className="h-full rounded-full transition-all"
                        style={{
                          width: `${Math.max(pct, 2)}%`,
                          backgroundColor: barColor,
                          opacity: 0.8,
                        }}
                      />
                    </div>
                    <span className="w-20 text-right text-[var(--color-text-dim)] font-mono shrink-0">
                      {ns.cpu_requests.toFixed(2)} cores
                    </span>
                    <span className="w-20 text-right text-[var(--color-text-dim)] font-mono shrink-0">
                      {formatBytes(ns.mem_requests)}
                    </span>
                    <span className="w-14 text-right shrink-0">
                      <span className="inline-flex items-center gap-1 text-[11px] text-[var(--color-text-dim)]">
                        <span className="font-mono">{ns.pod_count}</span> pod
                      </span>
                    </span>
                  </div>
                );
              })}
            </div>
          </Card>
        )}

        {/* Row 5: Top 10 */}
        {overview &&
          kubeOk &&
          overview.metrics_available &&
          ((overview.top_pods_cpu?.length ?? 0) > 0 ||
            (overview.top_pods_memory?.length ?? 0) > 0) && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Card title="CPU 消耗 Top 10">
                <TopList
                  items={overview.top_pods_cpu}
                  formatValue={(p) => `${p.cpu.toFixed(3)} cores`}
                  getValue={(p) => p.cpu}
                />
              </Card>
              <Card title="内存消耗 Top 10">
                <TopList
                  items={overview.top_pods_memory}
                  formatValue={(p) => formatBytes(p.memory)}
                  getValue={(p) => p.memory}
                />
              </Card>
            </div>
          )}
      </div>
    </div>
  );
}
