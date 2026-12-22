import { LayerDialog } from "@cloudflare/kumo";
interface Props {
  open: boolean;
  /** 左上角的 mono tag，配合场景比如 "rm" / "stop" / "reset"（对应 shell 语义） */
  tag?: string;
  title: string;
  description?: string;
  /** 作用对象——用类似命令行中的 `> subject` 形式强调 */
  subject?: string;
  confirmLabel: string;
  cancelLabel?: string;
  /** 危险操作：按钮用 --color-danger */
  danger?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}

export function ConfirmDialog({
  open,

  title,
  description,
  subject,
  confirmLabel,
  cancelLabel = "取消",
  danger = false,
  onConfirm,
  onCancel,
}: Props) {
  return (
    <LayerDialog.Root
      open={open}
      onOpenChange={(next) => {
        if (!next) onCancel();
      }}
    >
      <LayerDialog.Content closeLabel="关闭">
        <LayerDialog.Title>{title}</LayerDialog.Title>
        {description && (
          <LayerDialog.Description>{description}</LayerDialog.Description>
        )}
        {subject && (
          <LayerDialog.Body>
            <div className="break-all rounded-lg bg-kumo-tint px-3 py-2">
              {subject}
            </div>
          </LayerDialog.Body>
        )}
        <LayerDialog.Actions dismissLabel={cancelLabel}>
          <LayerDialog.Action
            variant={danger ? "destructive" : "primary"}
            onClick={onConfirm}
          >
            {confirmLabel}
          </LayerDialog.Action>
        </LayerDialog.Actions>
      </LayerDialog.Content>
    </LayerDialog.Root>
  );
}
