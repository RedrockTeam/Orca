import { Button, LayerDialog } from "@cloudflare/kumo";
import {
  HouseIcon,
  ChatsIcon,
  PulseIcon,
  DetectiveIcon,
  BooksIcon,
  CalendarCheckIcon,
  PlugsIcon,
  LightningIcon,
  BellIcon,
  GearIcon,
  SunIcon,
  MoonIcon,
  SignOutIcon,
  SidebarIcon,
  ListIcon,
  CaretRightIcon,
  UserCircleIcon,
} from "@phosphor-icons/react";
import { useEffect, useState } from "react";
import { Link } from "react-router";
import { getStatus, type StatusResponse } from "../../api/status";
import { applyTheme, getInitialTheme } from "../../lib/theme";
import { logout } from "../../features/auth/session";
import { MODULE_PATHS, type Module } from "../navigation";

const items = {
  home: ["概览", HouseIcon],
  chat: ["智能对话", ChatsIcon],
  events: ["事件", PulseIcon],
  investigations: ["调查", DetectiveIcon],
  patrol: ["定时巡检", CalendarCheckIcon],
  knowledge: ["知识库", BooksIcon],
  triggers: ["触发器", LightningIcon],
  mcp: ["MCP 工具", PlugsIcon],
  notifications: ["通知", BellIcon],
  settings: ["设置", GearIcon],
} as const;
const groups: { title: string; links: Module[] }[] = [
  { title: "工作台", links: ["home", "chat"] },
  { title: "运维", links: ["events", "investigations", "patrol", "knowledge"] },
  { title: "管理", links: ["triggers", "mcp", "notifications", "settings"] },
];

function Menu({
  active,
  compact = false,
  onSelect,
}: {
  active: Module;
  compact?: boolean;
  onSelect?: () => void;
}) {
  return (
    <nav aria-label="主导航" className="flex-1 overflow-auto px-3">
      {groups.map(({ title, links }) => (
        <div
          key={title}
          className="py-3 space-y-1 border-b last:border-0 border-kumo-line"
        >
          {!compact && (
            <div className="px-3 mb-2 text-kumo-subtle">{title}</div>
          )}
          {links.map((key) => {
            const [label, Icon] = items[key];
            const selected = key === active;
            return (
              <Link
                key={key}
                to={MODULE_PATHS[key]}
                onClick={onSelect}
                title={label}
                aria-label={label}
                aria-current={selected ? "page" : undefined}
                className={`flex h-9 items-center gap-3 rounded-lg ${compact ? "justify-center" : "px-3"} ${selected ? "bg-kumo-info-tint text-kumo-link font-medium" : "hover:bg-kumo-tint"}`}
              >
                <Icon size={18} weight={selected ? "fill" : "regular"} />
                {!compact && label}
              </Link>
            );
          })}
        </div>
      ))}
    </nav>
  );
}
export function Navigation({
  active,
  username,
  children,
}: {
  active: Module;
  username?: string;
  children: React.ReactNode;
}) {
  const [theme, setTheme] = useState(getInitialTheme);
  const [compact, setCompact] = useState(() => window.innerWidth < 1100);
  const [open, setOpen] = useState(false);
  const [status, setStatus] = useState<StatusResponse>();
  useEffect(() => {
    const load = () =>
      getStatus()
        .then(setStatus)
        .catch(() => setStatus(undefined));
    void load();
    const timer = setInterval(load, 30000);
    return () => clearInterval(timer);
  }, []);
  const toggle = () => {
    const next = theme === "light" ? "dark" : "light";
    applyTheme(next);
    setTheme(next);
  };
  const ThemeIcon = theme === "light" ? MoonIcon : SunIcon;
  return (
    <div className="flex w-full h-full flex-col">
      <header className="flex h-14 shrink-0 items-center gap-3 px-3 md:px-5 border-b border-kumo-line bg-kumo-base">
        <Button
          shape="square"
          variant="ghost"
          aria-label="打开导航"
          className="md:hidden"
          onClick={() => setOpen(true)}
        >
          <ListIcon size={20} />
        </Button>
        <Link
          className="inline-flex items-center gap-2 text-xl font-semibold"
          to="/"
        >
          <img src="/favicon.svg" width="32" height="32" alt="" />
          Orca
        </Link>
        <CaretRightIcon className="text-kumo-subtle" size={14} />
        <span>{items[active][0]}</span>
        <div className="ml-auto flex items-center gap-1">
          <Button
            variant="ghost"
            shape="square"
            aria-label="切换主题"
            title="切换主题"
            onClick={toggle}
          >
            <ThemeIcon size={18} />
          </Button>
          <span className="hidden sm:flex gap-2 items-center border-l border-kumo-line pl-4 ml-2">
            <UserCircleIcon size={20} />
            <span className="truncate max-w-44">{username}</span>
          </span>
          <Button
            variant="ghost"
            shape="square"
            title="退出登录"
            aria-label="退出登录"
            onClick={logout}
          >
            <SignOutIcon size={18} />
          </Button>
        </div>
      </header>
      <LayerDialog.Root open={open} onOpenChange={setOpen}>
        <LayerDialog.Content closeLabel="关闭">
          <LayerDialog.Title>导航</LayerDialog.Title>
          <LayerDialog.Body>
            <Menu active={active} onSelect={() => setOpen(false)} />
          </LayerDialog.Body>
        </LayerDialog.Content>
      </LayerDialog.Root>
      <div className="flex flex-1 min-h-0">
        <aside
          className={`hidden md:flex flex-col shrink-0 border-r border-kumo-line bg-kumo-canvas ${compact ? "w-16" : "w-52"}`}
        >
          <Menu active={active} compact={compact} />
          {status && !compact && (
            <Link
              to="/settings"
              className="mx-3 mb-3 grid gap-2 rounded-lg hover:bg-kumo-tint px-3 py-2 text-kumo-subtle"
            >
              {[
                ["Kubernetes", status.kubernetes.connected],
                ["LLM", status.llm.configured],
              ].map(([label, ok]) => (
                <span key={String(label)} className="flex items-center gap-2">
                  <span
                    className={`size-2 rounded-full ${ok ? "bg-kumo-success" : "bg-kumo-warning"}`}
                  />
                  {label}
                </span>
              ))}
            </Link>
          )}
          <div className="border-t border-kumo-line p-3">
            <Button
              className="w-full"
              variant="ghost"
              aria-label="折叠或展开导航"
              onClick={() => setCompact(!compact)}
            >
              <SidebarIcon size={18} />
              {!compact && "收起导航"}
            </Button>
          </div>
        </aside>
        {children}
      </div>
    </div>
  );
}
