import { Button } from "@cloudflare/kumo";
export function TabButton({
  active,
  onClick,
  children,
}: {
  active: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <Button
      variant="ghost"
      type="button"
      onClick={onClick}
      className={`h-auto p-0 whitespace-normal text-left justify-start px-3 py-2 text-base font-medium border-b-2 -mb-px ${
        active
          ? "border-[var(--color-accent)] text-[var(--color-accent)]"
          : "border-transparent text-[var(--color-text-dim)] hover:text-[var(--color-text)]"
      }`}
    >
      {children}
    </Button>
  );
}
