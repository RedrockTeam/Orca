import { useState } from "react";
import { Outlet, useMatches, useNavigate, useSearchParams } from "react-router";
import { type AuthStatus } from "../api/auth";
import { type InvestigationView } from "../api/investigations";
import { AuthGuard } from "../features/auth/AuthGuard";
import { type AppContext } from "./context";
import { Navigation } from "./layout/Navigation";

import { SecondaryPanel } from "./layout/SecondaryPanel";
import { type Module } from "./navigation";

const MODULES_WITH_PANEL: Module[] = [
  "chat",
  "events",
  "investigations",
  "knowledge",
  "patrol",
];

function AppLayout() {
  const navigate = useNavigate();
  const matches = useMatches();
  const match = matches[matches.length - 1];
  const module = (match.handle as { module: Module }).module;
  const { conversationId, eventId, investigationId, slug, patrolId } =
    match.params;
  const [searchParams] = useSearchParams();
  const view = searchParams.get("view");
  const investigationView: InvestigationView =
    module === "investigations" &&
    !investigationId &&
    (view === "active" ||
      view === "resolved" ||
      view === "archived" ||
      view === "all")
      ? view
      : "active";
  const [refreshToken, setRefreshToken] = useState(0);
  const [currentUser, setCurrentUser] = useState<AuthStatus["user"]>(undefined);
  const bumpRefresh = () => setRefreshToken((value) => value + 1);
  const handleSelectConversation = (id: string | null) => {
    void navigate(id ? `/c/${id}` : "/c?new=1");
  };
  const handleSelectKnowledgeSlug = (slug: string) => {
    void navigate(`/knowledge/${encodeURIComponent(slug)}`);
  };
  const hasSecondaryPanel =
    MODULES_WITH_PANEL.includes(module) &&
    (module !== "events" || !!eventId) &&
    (module !== "investigations" || !!investigationId);
  const activeConversationId = conversationId ?? null;
  const activeEventId = eventId ?? null;
  const activeInvestigationId = investigationId ?? null;
  const activeKnowledgeSlug = slug ?? null;
  const hasDetail = Boolean(
    conversationId ||
    eventId ||
    investigationId ||
    slug ||
    patrolId ||
    ((module === "patrol" || module === "chat") &&
      searchParams.get("new") === "1"),
  );

  return (
    <AuthGuard onUser={setCurrentUser}>
      <Navigation active={module} username={currentUser?.username}>
        {/* 二级面板：桌面常驻，移动端全屏（无详情时显示） */}
        {hasSecondaryPanel && (
          <div
            className={`${hasDetail ? "hidden md:flex" : "flex flex-1 min-w-0"} md:flex md:flex-none`}
          >
            <SecondaryPanel
              module={module}
              refreshToken={refreshToken}
              activeConversationId={activeConversationId}
              onSelectConversation={handleSelectConversation}
              activeEventId={activeEventId}
              activeInvestigationId={activeInvestigationId}
              investigationView={investigationView}
              activeKnowledgeSlug={activeKnowledgeSlug}
              onSelectKnowledgeSlug={handleSelectKnowledgeSlug}
            />
          </div>
        )}

        {/* 主内容：移动端全宽 */}
        <main
          className={`flex-1 flex flex-col min-w-0 h-full ${hasSecondaryPanel && !hasDetail ? "hidden md:flex" : "flex"}`}
        >
          <Outlet
            context={{ refreshToken, bumpRefresh } satisfies AppContext}
          />
        </main>
      </Navigation>
    </AuthGuard>
  );
}
export default AppLayout;
