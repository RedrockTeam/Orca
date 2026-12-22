import { Button } from "@cloudflare/kumo";
export function StatusDot({ ok }: { ok: boolean }) {
  return (
    <span
      className={`w-2 h-2 rounded-full shrink-0 ${ok ? "bg-[var(--color-ok)]" : "bg-[var(--color-warn)]"}`}
    />
  );
}

export function Field({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <label className="block">
      <span className="text-[11px] font-medium text-[var(--color-text-dim)] mb-1 block">
        {label}
      </span>
      {children}
    </label>
  );
}

export function Btn({
  onClick,
  disabled,
  danger,
  children,
}: {
  onClick: () => void;
  disabled?: boolean;
  danger?: boolean;
  children: React.ReactNode;
}) {
  return (
    <Button
      onClick={onClick}
      disabled={disabled}
      variant={danger ? "destructive" : "secondary"}
    >
      {children}
    </Button>
  );
}
