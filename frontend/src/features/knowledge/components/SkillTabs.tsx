import { Tabs } from "@cloudflare/kumo";
type Tab = "content" | "refs" | "scripts";
export function SkillTabs({
  value,
  onChange,
  refs,
  scripts,
  onExpand,
}: {
  value: Tab;
  onChange: (value: Tab) => void;
  refs: string[];
  scripts: string[];
  onExpand: (name: string | null) => void;
}) {
  return (
    <div className="mb-5 overflow-auto">
      <Tabs
        variant="underline"
        selectedValue={value}
        onValueChange={(next) => {
          if (next !== "content" && next !== "refs" && next !== "scripts")
            return;
          onChange(next);
          const files =
            next === "refs" ? refs : next === "scripts" ? scripts : [];
          onExpand(files.length === 1 ? files[0] : null);
        }}
        tabs={[
          { value: "content", label: "概述" },
          ...(refs.length
            ? [{ value: "refs", label: "参考资料 (" + refs.length + ")" }]
            : []),
          ...(scripts.length
            ? [{ value: "scripts", label: "脚本 (" + scripts.length + ")" }]
            : []),
        ]}
      />
    </div>
  );
}
