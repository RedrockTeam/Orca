import { Button, Sidebar, useSidebar, CommandPalette } from "@cloudflare/kumo";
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
  MagnifyingGlassIcon,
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
      defaultWidth={232}
      minWidth={208}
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
  const [searching, setSearching] = useState(false);
  useEffect(() => {
    const shortcut = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setSearching((v) => !v);
      }
    };
    window.addEventListener("keydown", shortcut);
    return () => window.removeEventListener("keydown", shortcut);
  }, []);
  const wide = open || isMobile;
  return (
    <div className="flex w-full h-full min-w-0">
      <Sidebar>
        <Sidebar.Header className="h-14">
          <Link
            className="flex items-center gap-2.5 px-1 text-xl font-semibold text-kumo-default"
            to="/"
            aria-label="Orca"
            onClick={() => {
              if (isMobile) toggleSidebar();
            }}
          >
            <img src="/favicon.svg" width="32" height="32" alt="" />
            {wide && "Orca"}
          </Link>
        </Sidebar.Header>
        <Menu active={active} />
        <Sidebar.Footer className="h-14 gap-3">
          <span className="grid size-8 shrink-0 place-items-center rounded-full bg-kumo-tint text-kumo-default font-semibold">
            {username?.slice(0, 1).toUpperCase()}
          </span>
          {wide && (
            <span className="truncate font-medium text-kumo-default">
              {username}
            </span>
          )}
        </Sidebar.Footer>
      </Sidebar>
      <div className="flex flex-col flex-1 min-w-0">
        <header className="flex h-14 shrink-0 items-center gap-3 px-3 md:px-5 border-b border-kumo-line bg-kumo-base">
          <Button
            variant="ghost"
            shape="square"
            aria-label={isMobile ? "打开导航" : "折叠或展开导航"}
            onClick={toggleSidebar}
          >
            {isMobile ? <ListIcon size={20} /> : <SidebarIcon size={18} />}
          </Button>
          <div className="hidden sm:flex items-center gap-3 text-kumo-subtle">
            {groups.find((g) => g.links.includes(active))?.title}
            <CaretRightIcon size={12} />
          </div>
          <span className="font-medium">{items[active][0]}</span>
          <div className="ml-auto flex items-center gap-1">
            <Button
              variant="ghost"
              aria-label="搜索页面"
              onClick={() => setSearching(true)}
              className="md:w-52 md:mr-4 text-kumo-subtle md:border md:border-kumo-line"
            >
              <MagnifyingGlassIcon size={17} />
              <span className="hidden md:block">搜索页面</span>
              <kbd className="ml-auto hidden md:block text-sm">
                {navigator.platform.includes("Mac") ? "⌘ K" : "Ctrl K"}
              </kbd>
            </Button>
            {status && (
              <Link
                to="/settings?tab=kube"
                className="hidden lg:flex gap-2 items-center mr-3 border-l pl-4 border-kumo-line text-kumo-subtle hover:text-kumo-link"
              >
                <span
                  className={
                    status.kubernetes.connected
                      ? "size-2 rounded-full bg-emerald-500"
                      : "size-2 rounded-full bg-amber-500"
                  }
                />
                {status.kubernetes.connected ? "集群已连接" : "集群未连接"}
              </Link>
            )}
            <Button
              variant="ghost"
              shape="square"
              aria-label="切换主题"
              title="切换主题"
              onClick={toggle}
            >
              <ThemeIcon size={18} />
            </Button>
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
        <div className="flex min-h-0 flex-1">{children}</div>
      </div>
      <PageSearch open={searching} setOpen={setSearching} />
    </div>
  );
}
const pages = groups.flatMap((group) =>
  group.links.map((id) => ({ id, label: items[id][0], icon: items[id][1] })),
);
function PageSearch({
  open,
  setOpen,
}: {
  open: boolean;
  setOpen: (open: boolean) => void;
}) {
  const navigate = useNavigate();
  const [query, setQuery] = useState("");
  const matches = pages.filter((p) =>
    (p.label + p.id).toLowerCase().includes(query.trim().toLowerCase()),
  );
  function close() {
    setOpen(false);
    setQuery("");
  }
  function go(id: Module) {
    close();
    void navigate(MODULE_PATHS[id]);
  }
  return (
    <CommandPalette.Root
      open={open}
      onOpenChange={(v) => (v ? setOpen(true) : close())}
      items={matches}
      value={query}
      onValueChange={setQuery}
      itemToStringValue={(item) => item.label}
      onSelect={(item) => go(item.id)}
    >
      <CommandPalette.Input placeholder="搜索页面…" />
      <CommandPalette.List>
        <CommandPalette.Results>
          {(item: (typeof pages)[number]) => (
            <CommandPalette.Item
              key={item.id}
              value={item}
              onClick={() => go(item.id)}
            >
              <span className="flex items-center gap-3">
                <item.icon size={18} />
                {item.label}
              </span>
            </CommandPalette.Item>
          )}
        </CommandPalette.Results>
        <CommandPalette.Empty>没有匹配的页面</CommandPalette.Empty>
      </CommandPalette.List>
    </CommandPalette.Root>
  );
}
