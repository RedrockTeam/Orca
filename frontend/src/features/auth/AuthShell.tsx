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
    <main className="relative isolate flex w-full overflow-y-auto bg-kumo-canvas px-5 py-12">
      <svg
        className="fixed bottom-0 inset-x-0 w-full -z-10 pointer-events-none text-kumo-brand"
        viewBox="0 0 1440 400"
        fill="none"
        aria-hidden="true"
      >
        {Array.from({ length: 22 }, (_, i) => (
          <path
            key={i}
            d={`M-20 ${170 + i * 10} Q 240 ${70 + i * 16} 645 ${350 + i * 7} T 1460 ${80 + i * 14}`}
            stroke="currentColor"
            strokeOpacity={0.32 - i * 0.009}
          />
        ))}
      </svg>
      <div className="m-auto w-full max-w-[412px]">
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
