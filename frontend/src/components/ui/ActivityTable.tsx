import { TrayIcon } from "@phosphor-icons/react";
import { LayerCard, Loader, Table } from "@cloudflare/kumo";
import { Link } from "react-router";
import type { ReactNode } from "react";
import { formatRelativeTime } from "../../lib/timeFormat";

interface ActivityRow {
  href: string;
  title: string;
  description?: string;
  services?: string[];
  source?: string;
  severity: ReactNode;
  status: ReactNode;
  time: string;
}
export function ActivityTable({
  rows,
  error,
  empty,
  timeLabel,
}: {
  rows: ActivityRow[] | null;
  error: string | null;
  empty: ReactNode;
  timeLabel: string;
}) {
  return (
    <LayerCard className="overflow-x-auto">
      {error ? (
        <p className="p-6 text-kumo-danger" role="alert">
          {error}
        </p>
      ) : !rows ? (
        <p className="p-6" role="status">
          <Loader size="sm" aria-label="加载中" />
        </p>
      ) : !rows.length ? (
        <div className="px-6 py-14 text-center text-kumo-subtle">
          <TrayIcon className="mx-auto mb-3" weight="duotone" size={34} />
          {empty}
        </div>
      ) : (
        <>
          <ul className="divide-y divide-kumo-line lg:hidden">
            {rows.map((row) => (
              <li key={row.href}>
                <Link
                  to={row.href}
                  className="grid gap-2 p-4 hover:bg-kumo-tint"
                >
                  <span className="flex flex-wrap items-center gap-2">
                    {row.severity}
                    {row.status}
                  </span>
                  <span className="font-medium text-kumo-link break-all">
                    {row.title}
                  </span>
                  {row.description && (
                    <span className="text-kumo-subtle line-clamp-2">
                      {row.description}
                    </span>
                  )}
                  <span className="flex flex-wrap justify-between gap-2 text-kumo-subtle">
                    <span className="truncate">
                      {[row.source, ...(row.services ?? [])]
                        .filter(Boolean)
                        .join(" · ")}
                    </span>
                    <time dateTime={row.time}>
                      {timeLabel} · {formatRelativeTime(row.time)}
                    </time>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
          <div className="hidden lg:block">
            <Table className="min-w-[660px]">
              <Table.Header>
                <Table.Row>
                  {["标题", "严重程度", "状态", "来源", timeLabel].map(
                    (label) => (
                      <Table.Head key={label}>{label}</Table.Head>
                    ),
                  )}
                </Table.Row>
              </Table.Header>
              <Table.Body>
                {rows.map((row) => (
                  <Table.Row key={row.href}>
                    <Table.Cell className="w-1/2 max-w-80">
                      <Link
                        className="block truncate font-medium text-kumo-link hover:underline"
                        to={row.href}
                      >
                        {row.title}
                      </Link>
                      {row.services?.length ? (
                        <div className="truncate text-kumo-subtle">
                          {row.services.join("、")}
                        </div>
                      ) : null}
                      {row.description && (
                        <p className="whitespace-normal line-clamp-2 text-kumo-subtle">
                          {row.description}
                        </p>
                      )}
                    </Table.Cell>
                    <Table.Cell>{row.severity}</Table.Cell>
                    <Table.Cell>{row.status}</Table.Cell>
                    <Table.Cell>{row.source || "—"}</Table.Cell>
                    <Table.Cell>
                      <time dateTime={row.time}>
                        {formatRelativeTime(row.time)}
                      </time>
                    </Table.Cell>
                  </Table.Row>
                ))}
              </Table.Body>
            </Table>
          </div>
        </>
      )}
    </LayerCard>
  );
}
