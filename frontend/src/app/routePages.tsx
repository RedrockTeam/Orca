import { useSearchParams } from "react-router";
import { EventsListPanel } from "../features/events/EventsListPanel";
import { InvestigationListPanel } from "../features/investigations/InvestigationListPanel";
import { useNavigate, useOutletContext, useParams } from "react-router";
import { ChatPanel } from "../features/chat/ChatPanel";
import { EventDetailPanel } from "../features/events/EventDetailPanel";
import { InvestigationDetailPanel } from "../features/investigations/InvestigationDetailPanel";
import { PatrolPanel } from "../features/patrol/PatrolPanel";
import { SettingsPanel } from "../features/settings/SettingsPanel";
import { type AppContext } from "./context";

export function ChatRoute() {
  const { conversationId } = useParams();
  const navigate = useNavigate();
  const { bumpRefresh } = useOutletContext<AppContext>();
  return (
    <ChatPanel
      key={conversationId ?? "new"}
      conversationId={conversationId ?? null}
      onConversationCreated={(id) => {
        void navigate(`/c/${id}`, { replace: true });
        bumpRefresh();
      }}
      onConversationUpdated={bumpRefresh}
    />
  );
}

export function EventRoute() {
  const { eventId } = useParams();
  const { refreshToken } = useOutletContext<AppContext>();
  return eventId ? (
    <EventDetailPanel key={eventId} id={eventId} />
  ) : (
    <EventsListPanel refreshToken={refreshToken} />
  );
}

export function InvestigationRoute() {
  const { investigationId } = useParams();
  const { bumpRefresh, refreshToken } = useOutletContext<AppContext>();
  const [params] = useSearchParams();
  const v = params.get("view");
  const view =
    v === "resolved" || v === "archived" || v === "all" ? v : "active";
  return investigationId ? (
    <InvestigationDetailPanel
      key={investigationId}
      id={investigationId}
      onChanged={bumpRefresh}
    />
  ) : (
    <InvestigationListPanel
      key={view}
      view={view}
      refreshToken={refreshToken}
      onChanged={bumpRefresh}
    />
  );
}

export function SettingsRoute() {
  const { refreshToken } = useOutletContext<AppContext>();
  return <SettingsPanel refreshToken={refreshToken} />;
}

export function PatrolRoute() {
  const { patrolId } = useParams();
  return <PatrolPanel key={patrolId ?? "list"} />;
}
