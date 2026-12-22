import { LayerCard } from "@cloudflare/kumo";
import type { ReactNode } from "react";

export function AuthShell({
  title,
  description,
  children,
}: {
  title: string;
  description: string;
  children: ReactNode;
}) {
  return (
    <main className="relative isolate flex w-full overflow-y-auto bg-kumo-canvas px-5 py-10">
      <svg
        aria-hidden="true"
        className="pointer-events-none fixed inset-x-0 bottom-0 -z-10 w-full text-kumo-brand"
        viewBox="0 0 1440 530"
        fill="none"
      >
        {Array.from({ length: 34 }, (_, i) => (
          <path
            key={i}
            stroke="currentColor"
            opacity={0.34 - i * 0.008}
            d={`M-10 ${60 + i * 15} C330 ${70 + i * 7} 370 ${690 - i * 6} 850 ${375 + i * 8} S1250 ${20 + i * 16} 1460 ${140 + i * 13}`}
          />
        ))}
      </svg>
      <div className="m-auto w-full max-w-[416px]">
        <div className="flex items-center justify-center gap-2 mb-7 text-3xl font-semibold">
          <img src="/favicon.svg" width="40" height="40" alt="" />
          Orca
        </div>
        <LayerCard className="px-6 py-7 sm:px-8">
          <h1 className="text-xl font-semibold">{title}</h1>
          <p className="mt-1 mb-6 text-kumo-subtle">{description}</p>
          {children}
        </LayerCard>
      </div>
    </main>
  );
}
