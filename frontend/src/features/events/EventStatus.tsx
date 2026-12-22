import { Badge } from "@cloudflare/kumo";
import type { OrcaEvent } from "../../api/events";

import { analysisFailed } from "./analysis";
export function EventStatus({ event }: { event: OrcaEvent }) {
  if (analysisFailed(event)) return <Badge variant="error">排查失败</Badge>;
  return event.processed_at ? (
    <Badge variant="success">已处理</Badge>
  ) : (
    <Badge variant="warning">待处理</Badge>
  );
}
