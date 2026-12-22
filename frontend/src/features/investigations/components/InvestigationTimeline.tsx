import { Select, Textarea, Button } from "@cloudflare/kumo";

import {
  type InvestigationEntry,
  type InvestigationEntryType,
} from "../../../api/investigations";
import { TimelineEntry } from "../components/TimelineEntry";

interface Props {
  entries: InvestigationEntry[];
  archived: boolean;
  showAddEntry: boolean;
  setShowAddEntry: (value: boolean) => void;
  entryType: InvestigationEntryType;
  setEntryType: (value: InvestigationEntryType) => void;
  entryContent: string;
  setEntryContent: (value: string) => void;
  submitEntry: () => void;
  busy: boolean;
}
export function InvestigationTimeline({
  entries,
  archived,
  showAddEntry,
  setShowAddEntry,
  entryType,
  setEntryType,
  entryContent,
  setEntryContent,
  submitEntry,
  busy,
}: Props) {
  return (
    <section className="mb-6">
      <div className="flex items-center justify-between mb-3">
        <span className="text-[17px] font-semibold text-[var(--color-text)]">
          时间线
        </span>
        {!archived && (
          <Button onClick={() => setShowAddEntry(true)} variant="ghost">
            + 添加
          </Button>
        )}
      </div>
      {entries.length === 0 ? (
        <div className="text-base text-[var(--color-text-dim)] italic">
          还没有条目。
        </div>
      ) : (
        <div className="space-y-4 border-l border-[var(--color-border)] pl-5 ml-1">
          {entries.map((e) => (
            <TimelineEntry key={e.id} entry={e} />
          ))}
        </div>
      )}

      {showAddEntry && !archived && (
        <div className="mt-4 rounded border border-[var(--color-border-strong)] bg-[var(--color-surface)] p-3">
          <div className="flex items-center gap-2 mb-2">
            <Select
              aria-label="记录类型"
              items={{ note: "备注", discovery: "发现", action: "操作" }}
              value={entryType}
              onValueChange={(value) =>
                setEntryType((value ?? entryType) as InvestigationEntryType)
              }
            />
            <span className="text-base text-[var(--color-text-dim)]">
              手动添加
            </span>
          </div>
          <Textarea
            value={entryContent}
            onChange={(e) => setEntryContent(e.target.value)}
            placeholder="内容（markdown）"
            rows={4}
            aria-label="记录内容"
            className="w-full"
          />
          <div className="mt-2 flex gap-2 justify-end">
            <Button
              onClick={() => {
                setShowAddEntry(false);
                setEntryContent("");
              }}
              variant="secondary"
            >
              取消
            </Button>
            <Button
              onClick={submitEntry}
              disabled={busy || !entryContent.trim()}
              variant="primary"
            >
              添加
            </Button>
          </div>
        </div>
      )}
    </section>
  );
}
