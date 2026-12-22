import { LayerDialog, Input, Textarea } from "@cloudflare/kumo";
import { useState } from "react";
import {
  createInvestigation,
  type Investigation,
  type InvestigationSeverity,
} from "../../api/investigations";

interface Props {
  open: boolean;
  onClose: () => void;
  onCreated: (inv: Investigation) => void;
}

export function InvestigationCreateDialog({ open, onClose, onCreated }: Props) {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [severity, setSeverity] = useState<InvestigationSeverity>("info");
  const [servicesText, setServicesText] = useState("");
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const t = title.trim();
    if (!t || busy) return;
    const related = servicesText
      .split(/[,，;\s]+/)
      .map((s) => s.trim())
      .filter((s) => s.length > 0);
    setBusy(true);
    setErr(null);
    try {
      const inv = await createInvestigation({
        title: t,
        description: description.trim(),
        severity,
        source: "manual",
        related_services: related.length > 0 ? related : undefined,
      });
      onCreated(inv);
    } catch (e: unknown) {
      setErr(e instanceof Error ? e.message : "创建失败");
    } finally {
      setBusy(false);
    }
  };

  return (
    <LayerDialog.Root
      open={open}
      onOpenChange={(next) => {
        if (!next && !busy) {
          setTitle("");
          setDescription("");
          setServicesText("");
          setSeverity("info");
          setErr(null);
          onClose();
        }
      }}
    >
      <LayerDialog.Content closeLabel="关闭">
        <LayerDialog.Title>新建调查</LayerDialog.Title>
        <LayerDialog.Body>
          <form id="new-investigation" onSubmit={submit} className="grid gap-4">
            <Input
              label="标题"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
            />
            <Textarea
              label="问题描述"
              rows={4}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
            <label className="grid gap-1">
              严重程度
              <select
                className="rounded-lg border border-kumo-line bg-kumo-base px-2 h-9"
                value={severity}
                onChange={(e) =>
                  setSeverity(e.target.value as InvestigationSeverity)
                }
              >
                <option value="info">信息</option>
                <option value="warning">警告</option>
                <option value="critical">严重</option>
              </select>
            </label>
            <Input
              label="相关服务（逗号或空格分隔）"
              value={servicesText}
              onChange={(e) => setServicesText(e.target.value)}
              placeholder="api-gateway, checkout"
            />
            {err && (
              <p role="alert" className="text-kumo-danger">
                {err}
              </p>
            )}
          </form>
        </LayerDialog.Body>
        <LayerDialog.Actions dismissLabel="取消">
          <LayerDialog.Action
            form="new-investigation"
            type="submit"
            disabled={!title.trim()}
            loading={busy}
          >
            创建调查
          </LayerDialog.Action>
        </LayerDialog.Actions>
      </LayerDialog.Content>
    </LayerDialog.Root>
  );
}
