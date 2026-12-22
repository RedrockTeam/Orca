import { Chart } from "@cloudflare/kumo/components/chart";
import * as echarts from "echarts/core";
import { BarChart } from "echarts/charts";
import { GridComponent, TooltipComponent } from "echarts/components";
import { CanvasRenderer } from "echarts/renderers";
import { useSyncExternalStore } from "react";

echarts.use([BarChart, GridComponent, TooltipComponent, CanvasRenderer]);

function subscribe(update: () => void) {
  const observer = new MutationObserver(update);
  observer.observe(document.documentElement, {
    attributeFilter: ["data-mode"],
  });
  return () => observer.disconnect();
}
export default function RankingChart({
  rows,
}: {
  rows: { name: string; value: number; display: string }[];
}) {
  const dark = useSyncExternalStore(
    subscribe,
    () => document.documentElement.dataset.mode === "dark",
  );
  if (!rows.length) return <p className="text-kumo-subtle">暂无数据</p>;
  const color = dark ? "#ddd" : "#454545";
  return (
    <div className="relative">
      <div aria-hidden="true" className="min-w-[390px]">
        <Chart
          echarts={echarts}
          isDarkMode={dark}
          height={rows.length * 38 + 16}
          options={{
            animation: false,
            backgroundColor: "transparent",
            grid: { left: 154, right: 100, top: 8, bottom: 8 },
            tooltip: { trigger: "axis", renderMode: "richText", confine: true },
            xAxis: { type: "value", show: false },
            yAxis: {
              type: "category",
              inverse: true,
              data: rows.map((r) => r.name),
              axisTick: { show: false },
              axisLine: { show: false },
              axisLabel: {
                interval: 0,
                fontSize: 14,
                width: 142,
                overflow: "truncate",
                color,
              },
            },
            series: [
              {
                type: "bar",
                barWidth: 14,
                itemStyle: {
                  color: dark ? "#669bfa" : "#3478e5",
                  borderRadius: [0, 3, 3, 0],
                },
                data: rows.map((r) => r.value),
                label: {
                  show: true,
                  position: "right",
                  fontSize: 14,
                  color,
                  formatter: (params) => rows[params.dataIndex].display,
                },
              },
            ],
          }}
        />
      </div>
      <ul className="sr-only">
        {rows.map((r) => (
          <li key={r.name}>
            {r.name} {r.display}
          </li>
        ))}
      </ul>
    </div>
  );
}
