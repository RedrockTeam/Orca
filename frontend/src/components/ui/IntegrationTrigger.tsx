import { Collapsible } from "@cloudflare/kumo";
import { CaretDownIcon, type Icon } from "@phosphor-icons/react";
import type { ReactNode } from "react";

export function IntegrationTrigger({
  icon: Icon,
  title,
  description,
  status,
}: {
  icon: Icon;
  title: string;
  description: string;
  status: ReactNode;
}) {
  return (
    <Collapsible.Trigger className="group grid w-full grid-cols-[auto_minmax(0,1fr)_auto_auto] items-center gap-x-3 gap-y-1 rounded-lg px-4 py-4 text-left hover:bg-kumo-tint sm:gap-x-4 sm:px-5">
      <span className="grid size-9 place-items-center rounded-lg bg-kumo-tint text-kumo-default sm:row-span-2">
        <Icon aria-hidden size={21} />
      </span>
      <span className="min-w-0 break-words font-medium text-kumo-default">
        {title}
      </span>
      <span className="sm:row-span-2">{status}</span>
      <CaretDownIcon
        aria-hidden
        size={16}
        className="text-kumo-subtle group-aria-expanded:rotate-180 sm:row-span-2"
      />
      <span className="col-span-full min-w-0 break-words text-kumo-subtle sm:col-start-2 sm:col-end-3">
        {description}
      </span>
    </Collapsible.Trigger>
  );
}
