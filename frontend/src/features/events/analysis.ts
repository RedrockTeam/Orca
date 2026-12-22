import type { OrcaEvent } from "../../api/events";

// The dispatcher sets processed_at for both outcomes and records errors
// with this prefix in agent_summary (backend/internal/dispatch/router.go).
export function analysisFailed(event: OrcaEvent) {
  return !!event.agent_summary?.startsWith("Agent loop failed: ");
}
export function needsModel(event: OrcaEvent) {
  return event.agent_summary === "Agent loop failed: llm is not configured";
}
export function eventSummary(event: OrcaEvent) {
  return needsModel(event)
    ? "告警已接收。请配置语言模型以启用自动排查。"
    : event.agent_summary;
}
