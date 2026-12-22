import { Button } from "@cloudflare/kumo";
import { useNavigate } from "react-router";

interface Props {
  entryCount: number;
  drawerOpen: boolean;
  onToggleDrawer: () => void;
}
export function InvestigationHeader({
  entryCount,
  drawerOpen,
  onToggleDrawer,
}: Props) {
  const navigate = useNavigate();
  return (
    <header className="flex items-center justify-between px-4 md:px-6 h-12 border-b border-[var(--color-border)] bg-[var(--color-bg)]">
      <div className="flex items-center">
        <Button
          variant="ghost"
          type="button"
          onClick={() => navigate("/i")}
          className="h-auto p-0 whitespace-normal text-left justify-start md:hidden mr-2 text-[var(--color-accent)]"
        >
          <svg
            viewBox="0 0 24 24"
            className="w-5 h-5"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
          >
            <path d="M15 18l-6-6 6-6" />
          </svg>
        </Button>
        <span className="text-base font-medium text-[var(--color-text)]">
          调查详情
        </span>
      </div>
      <div className="flex items-center gap-3">
        <span className="text-[var(--color-text-dim)] tabular-nums">
          {entryCount} 条记录
        </span>
        <Button
          variant="ghost"
          type="button"
          onClick={onToggleDrawer}
          className={`h-auto p-0 whitespace-normal text-left justify-start flex items-center gap-1.5 px-2 h-7 rounded border
              text-base font-medium
              ${
                drawerOpen
                  ? "border-[var(--color-accent)] text-[var(--color-accent)] bg-[var(--color-accent-soft)]"
                  : "border-[var(--color-border-strong)] text-[var(--color-text-muted)] hover:text-[var(--color-text)] hover:bg-[var(--color-surface-2)]"
              }`}
          aria-label={drawerOpen ? "关闭抽屉" : "打开抽屉"}
        >
          <span>✦</span>
          <span>{drawerOpen ? "关闭" : "提问"}</span>
        </Button>
      </div>
    </header>
  );
}
