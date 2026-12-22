import { Button, LayerCard } from "@cloudflare/kumo";

import {
  ArrowUpRightIcon,
  HeartbeatIcon,
  CubeIcon,
  BugIcon,
  HardDrivesIcon,
} from "@phosphor-icons/react";
const SUGGESTIONS = [
  {
    tag: "巡检",
    title: "集群健康检查",
    sub: "扫一遍 Pod 与最近事件，挑出异常",
    prompt: "帮我做一次快速的集群健康检查，挑出任何异常情况。",
  },
  {
    tag: "概览",
    title: "kube-system 命名空间",
    sub: "列出所有 Pod 及其状态",
    prompt: "列出 kube-system 命名空间里的所有 Pod 及其状态。",
  },
  {
    tag: "排障",
    title: "Pod 反复重启",
    sub: "分析 CrashLoopBackOff 的原因",
    prompt:
      "跨所有命名空间查一下有没有 CrashLoopBackOff 的 Pod，挑最严重的那个深入排查。",
  },
  {
    tag: "节点",
    title: "节点压力与容量",
    sub: "检查节点状态、污点和剩余资源",
    prompt: "检查节点状态——有没有 pressure 条件、污点、或者容量问题？",
  },
];

export function EmptyState({ onPick }: { onPick: (prompt: string) => void }) {
  const icons = [HeartbeatIcon, CubeIcon, BugIcon, HardDrivesIcon];
  return (
    <div className="py-8 max-w-3xl mx-auto">
      <img width="44" height="44" alt="" src="/favicon.svg" />
      <h1 className="text-2xl font-semibold mt-4">想排查什么问题？</h1>
      <p className="mt-2 mb-6 text-kumo-subtle">
        输入 Kubernetes 问题，或选择一项任务开始对话。
      </p>
      <div className="grid gap-3 lg:grid-cols-2">
        {SUGGESTIONS.map((s, i) => {
          const Icon = icons[i];
          return (
            <LayerCard key={s.title} className="overflow-hidden">
              <Button
                variant="ghost"
                className="w-full h-full p-5 whitespace-normal text-left justify-start hover:bg-kumo-tint"
                onClick={() => onPick(s.prompt)}
              >
                <span className="grid w-full min-w-0 gap-1">
                  <span className="flex items-center gap-2 text-kumo-link">
                    <Icon size={18} />
                    {s.tag}
                    <ArrowUpRightIcon className="ml-auto" />
                  </span>
                  <span className="mt-2 font-semibold">{s.title}</span>
                  <span className="text-kumo-subtle font-normal">{s.sub}</span>
                </span>
              </Button>
            </LayerCard>
          );
        })}
      </div>
    </div>
  );
}
