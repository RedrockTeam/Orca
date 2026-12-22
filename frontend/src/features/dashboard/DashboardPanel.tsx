import { EventStatus } from "../events/EventStatus";
import { analysisFailed } from "../events/analysis";
import { Button, Table, Badge, LayerCard } from "@cloudflare/kumo";

import {
  CpuIcon,
  MemoryIcon,
  CubeIcon,
  HardDrivesIcon,
  PlusIcon,
  ArrowRightIcon,
  LightningIcon,
  BrainIcon,
  PulseIcon,
  DetectiveIcon,
} from "@phosphor-icons/react";
import { useEffect, useState } from "react";
import { listPlugins } from "../../api/plugins";
import { Link, useNavigate } from "react-router";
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
  Ranking,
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

  const [sources, setSources] = useState<number>();
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    const load = () => {
      void listPlugins()
        .then((data) => setSources(data.filter((p) => p.enabled).length))
        .catch(() => setSources(undefined));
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
          <div>
            <h1 className="text-2xl font-semibold">运维概览</h1>
            <p className="mt-1 text-kumo-subtle">
              每 30 秒自动刷新
              {status && <> · {status.tools?.length ?? 0} 个工具就绪</>}
            </p>
          </div>
          <div>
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
        <div className="grid gap-4 lg:grid-cols-3">
          {[
            {
              title: "Kubernetes",
              Icon: CubeIcon,
              to: "/settings?tab=kube",
              ready: kubeOk,
              value: kubeOk ? status?.kubernetes.server_version : "未连接",
              action: kubeOk ? "管理连接" : "连接集群",
              color: "#326de6",
            },
            {
              title: "语言模型",
              Icon: BrainIcon,
              to: "/settings?tab=llm",
              ready: llmOk,
              value: llmOk ? status?.llm.model : "未配置",
              action: llmOk ? "管理模型" : "配置模型",
              color: "#8056d9",
            },
            {
              title: "告警源",
              Icon: LightningIcon,
              to: "/triggers",
              ready: !!sources,
              value: sources === undefined ? "—" : sources + " 个已启用",
              action: sources ? "管理触发器" : "接入告警",
              color: "#d9790a",
            },
          ].map(({ title, Icon, to, ready, value, action, color }) => (
            <LayerCard key={title} className="p-5 min-w-0">
              <div className="flex items-center gap-3">
                <span
                  className="grid size-10 place-items-center rounded-xl"
                  style={{ color, backgroundColor: color + "18" }}
                >
                  <Icon weight="duotone" size={24} />
                </span>
                <h2 className="font-semibold text-lg">{title}</h2>
              </div>
              <div className="mt-5 flex items-center justify-between gap-2">
                <span className="truncate text-kumo-subtle">
                  {ready ? (
                    <Badge variant="success">{value}</Badge>
                  ) : status ? (
                    value
                  ) : (
                    "—"
                  )}
                </span>
                <Link
                  className="shrink-0 inline-flex items-center gap-1 text-kumo-link hover:underline"
                  to={to}
                >
                  {action}
                  <ArrowRightIcon />
                </Link>
              </div>
            </LayerCard>
          ))}
        </div>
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
          kubeOk && (
            <p role="status" className="text-kumo-subtle">
              暂未获取到集群资源数据
            </p>
          )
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
              <div className="flex flex-col items-center gap-3 py-10 text-kumo-subtle">
                <PulseIcon size={32} weight="duotone" />
                <p>暂无事件</p>
                <Link to="/triggers" className="text-kumo-link hover:underline">
                  管理告警源
                </Link>
              </div>
            ) : (
              <div className="-mx-4">
                {events.map((ev, i) => (
                  <Button
                    variant="ghost"
                    key={ev.id}
                    type="button"
                    onClick={() => navigate(`/events/${ev.id}`)}
                    className={`h-auto p-0 whitespace-normal text-left justify-start w-full text-left flex items-center gap-3 px-4 py-2.5
                      hover:bg-[var(--color-surface-2)] text-base
                      ${i > 0 ? "border-t border-[var(--color-border)]" : ""}`}
                  >
                    <SeverityDot severity={ev.severity} />
                    <span className="flex-1 truncate text-[var(--color-text)]">
                      {ev.title}
                    </span>
                    {(!ev.processed_at || analysisFailed(ev)) && (
                      <EventStatus event={ev} />
                    )}
                    <span className="text-base text-[var(--color-text-dim)] shrink-0">
                      {formatRelativeTime(ev.created_at)}
                    </span>
                  </Button>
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
              <div className="flex flex-col items-center gap-3 py-10 text-kumo-subtle">
                <DetectiveIcon size={32} weight="duotone" />
                <p>暂无进行中的调查</p>
                <Link to="/i" className="text-kumo-link hover:underline">
                  查看调查记录
                </Link>
              </div>
            ) : (
              <div className="-mx-4">
                {investigations.map((inv, i) => (
                  <Button
                    variant="ghost"
                    key={inv.id}
                    type="button"
                    onClick={() => navigate(`/i/${inv.id}`)}
                    className={`h-auto p-0 whitespace-normal text-left justify-start w-full text-left flex items-center gap-3 px-4 py-2.5
                      hover:bg-[var(--color-surface-2)] text-base
                      ${i > 0 ? "border-t border-[var(--color-border)]" : ""}`}
                  >
                    <SeverityDot severity={inv.severity} />
                    <span className="flex-1 truncate text-[var(--color-text)]">
                      {inv.title}
                    </span>
                    <StatusBadge status={inv.status} />
                  </Button>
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
                    <span className="text-base font-medium text-[var(--color-text)] truncate">
                      {node.name}
                    </span>
                    {node.conditions?.length > 0 &&
                      node.conditions.map((c) => (
                        <span
                          key={c}
                          className="text-base px-1.5 py-0.5 rounded bg-[var(--color-danger)]/10 text-[var(--color-danger)]"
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
                    <div className="flex items-center justify-between text-base text-[var(--color-text-dim)]">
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
                  <span className="text-base text-[var(--color-ok)]">
                    一切正常
                  </span>
                </div>
              ) : (
                <div className="space-y-2">
                  {(overview.problem_pods ?? []).slice(0, 8).map((pp) => (
                    <div
                      key={`${pp.namespace}/${pp.name}`}
                      className="flex items-start gap-2 text-base"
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
                          <span className="px-1.5 py-0.5 rounded bg-[var(--color-danger)]/10 text-[var(--color-danger)] text-base">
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
            <Ranking
              rows={overview.namespaces.slice(0, 10).map((ns) => ({
                name: ns.name,
                value: ns.cpu_requests,
                display: ns.cpu_requests.toFixed(2) + " 核",
              }))}
            />
            <Table>
              <Table.Header>
                <Table.Row>
                  {["命名空间", "CPU 请求", "内存请求", "Pod"].map((h) => (
                    <Table.Head key={h}>{h}</Table.Head>
                  ))}
                </Table.Row>
              </Table.Header>
              <Table.Body>
                {overview.namespaces.slice(0, 10).map((ns) => (
                  <Table.Row key={ns.name}>
                    <Table.Cell>{ns.name}</Table.Cell>
                    <Table.Cell>{ns.cpu_requests.toFixed(2)} 核</Table.Cell>
                    <Table.Cell>{formatBytes(ns.mem_requests)}</Table.Cell>
                    <Table.Cell>{ns.pod_count}</Table.Cell>
                  </Table.Row>
                ))}
              </Table.Body>
            </Table>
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
