import { LayerDialog, Textarea } from "@cloudflare/kumo";
interface Props {
  open: boolean;
  setAskResolve: (value: boolean) => void;
  rootCause: string;
  setRootCause: (value: string) => void;
  solution: string;
  setSolution: (value: string) => void;
  confirmResolve: () => void;
  busy: boolean;
}
export function ResolveDialog({
  open,
  setAskResolve,
  rootCause,
  setRootCause,
  solution,
  setSolution,
  confirmResolve,
  busy,
}: Props) {
  return (
    <LayerDialog.Root open={open} onOpenChange={setAskResolve}>
      <LayerDialog.Content closeLabel="关闭">
        <LayerDialog.Title>调查结单</LayerDialog.Title>
        <LayerDialog.Body>
          <div className="grid gap-4">
            <Textarea
              label="根因分析"
              rows={3}
              value={rootCause}
              onChange={(e) => setRootCause(e.target.value)}
            />
            <Textarea
              label="解决方案"
              rows={3}
              value={solution}
              onChange={(e) => setSolution(e.target.value)}
            />
          </div>
        </LayerDialog.Body>
        <LayerDialog.Actions dismissLabel="取消">
          <LayerDialog.Action loading={busy} onClick={confirmResolve}>
            确认结单
          </LayerDialog.Action>
        </LayerDialog.Actions>
      </LayerDialog.Content>
    </LayerDialog.Root>
  );
}
