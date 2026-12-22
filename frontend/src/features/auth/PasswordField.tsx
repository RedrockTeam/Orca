import { Button, Input } from "@cloudflare/kumo";
import { EyeIcon, EyeSlashIcon } from "@phosphor-icons/react";
import { useState } from "react";

interface Props {
  name: "password" | "confirm" | "apiKey";
  label: string;
  autoComplete: "current-password" | "new-password";
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
}

export function PasswordField({ label, value, onChange, ...props }: Props) {
  const [visible, setVisible] = useState(false);
  const Icon = visible ? EyeSlashIcon : EyeIcon;
  return (
    <div className="relative">
      <Input
        {...props}
        label={label}
        required
        value={value}
        type={visible ? "text" : "password"}
        onChange={(event) => onChange(event.target.value)}
        className="w-full pr-11"
      />
      <Button
        variant="ghost"
        type="button"
        shape="square"
        className="absolute! bottom-0 right-0 text-kumo-subtle"
        aria-label={(visible ? "隐藏" : "显示") + label}
        onClick={() => setVisible(!visible)}
      >
        <Icon size={17} />
      </Button>
    </div>
  );
}
