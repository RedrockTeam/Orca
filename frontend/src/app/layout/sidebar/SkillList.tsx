import { Button } from "@cloudflare/kumo";

import { TrashIcon } from "@phosphor-icons/react";
import { ConfirmDialog } from "../../../components/ui/ConfirmDialog";
import { useEffect, useState } from "react";
import { listSkills, uninstallSkill, type Skill } from "../../../api/skills";
import { EmptyHint, PanelHeader } from "./ListPrimitives";
import { type SidebarListProps } from "./types";

// ======================== Skill 技能列表 ========================

function SkillItem({
  skill,
  active,
  onSelect,
  onRefresh,
}: {
  skill: Skill;
  active: boolean;
  onSelect: () => void;
  onRefresh?: () => void;
}) {
  const [removing, setRemoving] = useState(false);
  return (
    <div
      className={`flex items-center rounded-lg px-2 hover:bg-kumo-tint ${active ? "bg-kumo-info-tint" : ""}`}
    >
      <Button
        variant="ghost"
        className="h-auto p-0 whitespace-normal text-left justify-start text-left min-w-0 flex-1 px-1 py-2"
        onClick={onSelect}
      >
        <span className="block font-medium truncate">{skill.name}</span>
        <span className="block text-kumo-subtle truncate">
          {skill.description}
        </span>
      </Button>
      {skill.type === "installed" && (
        <Button
          shape="square"
          variant="ghost"
          aria-label={"卸载 " + skill.name}
          onClick={() => setRemoving(true)}
        >
          <TrashIcon size={16} />
        </Button>
      )}
      <ConfirmDialog
        open={removing}
        title="卸载技能？"
        subject={skill.name}
        danger
        confirmLabel="卸载"
        onCancel={() => setRemoving(false)}
        onConfirm={async () => {
          setRemoving(false);
          await uninstallSkill(skill.name);
          onRefresh?.();
        }}
      />
    </div>
  );
}
export function SkillList({
  refreshToken,
  activeKnowledgeSlug,
  onSelectKnowledgeSlug,
}: SidebarListProps) {
  const [skills, setSkills] = useState<Skill[]>([]);

  useEffect(() => {
    listSkills().then(setSkills).catch(console.error);
  }, [refreshToken]);

  const serviceSkills = skills.filter((s) => !s.type || s.type === "service");
  const installedSkills = skills.filter((s) => s.type === "installed");
  const customSkills = skills.filter((s) => s.type === "custom");

  return (
    <>
      <PanelHeader title="技能库" />
      <div className="flex-1 overflow-y-auto px-2 py-1">
        {skills.length === 0 && <EmptyHint>尚未生成</EmptyHint>}

        {serviceSkills.length > 0 && (
          <>
            <div className="text-base font-medium text-[var(--color-text-dim)] px-3 pt-2 pb-1">
              服务技能 ({serviceSkills.length})
            </div>
            {serviceSkills.map((s) => (
              <SkillItem
                key={s.name}
                skill={s}
                active={activeKnowledgeSlug === s.name}
                onSelect={() => onSelectKnowledgeSlug(s.name)}
                onRefresh={() =>
                  listSkills()
                    .then(setSkills)
                    .catch(() => {})
                }
              />
            ))}
          </>
        )}

        {installedSkills.length > 0 && (
          <>
            <div className="text-base font-medium text-[var(--color-text-dim)] px-3 pt-3 pb-1">
              已安装 ({installedSkills.length})
            </div>
            {installedSkills.map((s) => (
              <SkillItem
                key={s.name}
                skill={s}
                active={activeKnowledgeSlug === s.name}
                onSelect={() => onSelectKnowledgeSlug(s.name)}
                onRefresh={() =>
                  listSkills()
                    .then(setSkills)
                    .catch(() => {})
                }
              />
            ))}
          </>
        )}

        {customSkills.length > 0 && (
          <>
            <div className="text-base font-medium text-[var(--color-text-dim)] px-3 pt-3 pb-1">
              自定义 ({customSkills.length})
            </div>
            {customSkills.map((s) => (
              <SkillItem
                key={s.name}
                skill={s}
                active={activeKnowledgeSlug === s.name}
                onSelect={() => onSelectKnowledgeSlug(s.name)}
                onRefresh={() =>
                  listSkills()
                    .then(setSkills)
                    .catch(() => {})
                }
              />
            ))}
          </>
        )}
      </div>
      {/* Marketplace 入口 */}
      <Button
        variant="ghost"
        type="button"
        onClick={() => onSelectKnowledgeSlug("__marketplace__")}
        className={`h-auto p-0 whitespace-normal text-left justify-start mx-2 mb-2 flex items-center gap-2 px-3 py-2.5 rounded-lg border
          ${
            activeKnowledgeSlug === "__marketplace__"
              ? "border-[var(--color-accent)] bg-[var(--color-accent-soft)] text-[var(--color-accent)]"
              : "border-[var(--color-border)] text-[var(--color-text-muted)] hover:border-[var(--color-accent)] hover:text-[var(--color-accent)]"
          }`}
      >
        <span className="text-[16px]">＋</span>
        <div className="text-left">
          <div className="text-base font-semibold">安装技能</div>
          <div className="text-base opacity-70">从 GitHub 仓库安装</div>
        </div>
      </Button>
    </>
  );
}
