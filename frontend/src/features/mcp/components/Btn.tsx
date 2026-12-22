import { Button } from "@cloudflare/kumo";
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
