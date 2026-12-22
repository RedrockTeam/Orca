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
        <div className="px-6 py-14 text-center text-kumo-subtle">{empty}</div>
      ) : (
        <Table className="min-w-[660px]">
          <Table.Header>
            <Table.Row>
              {["标题", "严重程度", "状态", "来源", timeLabel].map((label) => (
                <Table.Head key={label}>{label}</Table.Head>
              ))}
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
      )}
    </LayerCard>
  );
}
