import { Button, Sidebar, useSidebar, Badge } from "@cloudflare/kumo";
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
import { Link, useNavigate } from "react-router";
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

function Menu({ active }: { active: Module }) {
  const navigate = useNavigate();
  const { setOpenMobile } = useSidebar();
  return (
    <Sidebar.Content>
      {groups.map(({ title, links }) => (
        <Sidebar.Group key={title}>
          <Sidebar.GroupLabel>{title}</Sidebar.GroupLabel>
          <Sidebar.Menu>
            {links.map((key) => {
              const [label, Icon] = items[key];
              return (
                <Sidebar.MenuItem key={key}>
                  <Sidebar.MenuButton
                    active={key === active}
                    icon={Icon}
                    href={MODULE_PATHS[key]}
                    tooltip={label}
                    aria-label={label}
                    onClick={(e) => {
                      if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey)
                        return;
                      e.preventDefault();
                      setOpenMobile(false);
                      void navigate(MODULE_PATHS[key]);
                    }}
                  >
                    {label}
                  </Sidebar.MenuButton>
                </Sidebar.MenuItem>
              );
            })}
          </Sidebar.Menu>
        </Sidebar.Group>
      ))}
    </Sidebar.Content>
  );
}
type NavigationProps = {
  active: Module;
  username?: string;
  children: React.ReactNode;
};
export function Navigation(props: NavigationProps) {
  return (
    <Sidebar.Provider
      contained
      defaultOpen={window.innerWidth >= 1100}
      collapsible="icon"
      defaultWidth={216}
      mobileBreakpoint={768}
      className="h-full min-h-0! flex-col"
    >
      <Workspace {...props} />
    </Sidebar.Provider>
  );
}
function Workspace({ active, username, children }: NavigationProps) {
  const { toggleSidebar, open, isMobile } = useSidebar();
  const [theme, setTheme] = useState(getInitialTheme);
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
          onClick={toggleSidebar}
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
      <div className="flex flex-1 min-h-0">
        <Sidebar>
          <Menu active={active} />
          <Sidebar.Footer className="justify-between gap-1">
            {status && (open || isMobile) && (
              <Link
                to="/settings"
                onClick={() => {
                  if (isMobile) toggleSidebar();
                }}
                className="flex items-center gap-2"
              >
                <Badge
                  variant={status.kubernetes.connected ? "success" : "warning"}
                >
                  Kubernetes
                </Badge>
                <Badge variant={status.llm.configured ? "success" : "warning"}>
                  LLM
                </Badge>
              </Link>
            )}
            <Button
              variant="ghost"
              shape="square"
              title={open || isMobile ? "收起导航" : "展开导航"}
              aria-label="折叠或展开导航"
              onClick={toggleSidebar}
            >
              <SidebarIcon size={18} />
            </Button>
          </Sidebar.Footer>
        </Sidebar>
        {children}
      </div>
    </div>
  );
}
