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
    <main className="flex w-full overflow-y-auto bg-kumo-canvas">
      <aside className="sticky top-0 hidden lg:flex w-[46%] flex-col overflow-hidden bg-[#101a30] text-white">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_45%_42%,#214880,transparent_64%)]" />
        <div className="relative flex items-center gap-3 px-12 pt-12 text-3xl font-semibold">
          <img src="/favicon.svg" width="44" height="44" alt="" /> Orca
        </div>
        <svg
          aria-hidden="true"
          viewBox="0 0 560 410"
          fill="none"
          className="relative min-h-0 flex-1 w-full max-w-2xl mx-auto"
        >
          <defs>
            <pattern
              id="mesh"
              width="60"
              height="32"
              patternUnits="userSpaceOnUse"
            >
              <path
                d="M0 16 30 0 60 16 30 32Z"
                stroke="#93c5fd"
                opacity=".15"
              />
            </pattern>
            <linearGradient id="plane" x2="1" y2="1">
              <stop stopColor="#528fff" />
              <stop offset="1" stopColor="#152e68" />
            </linearGradient>
          </defs>
          <path d="M-50 210 280 34 610 210 280 386Z" fill="url(#mesh)" />
          <g stroke="#76b6ff" strokeWidth="1.5">
            <path d="M100 210 280 306 460 210 280 114Z" strokeDasharray="5 5" />
            <path d="M100 210 190 258 370 162 460 210 370 258 190 162Z" />
            {[100, 460].map((x) => (
              <circle key={x} cx={x} cy="210" r="6" fill="#bae6fd" />
            ))}
            {[114, 306].map((y) => (
              <circle
                key={y}
                cx="280"
                cy={y}
                r="5"
                fill="#ff922b"
                stroke="#ffd19a"
              />
            ))}
            {[0, 1, 2].map((i) => (
              <g key={i} transform={"translate(280 " + (237 - i * 46) + ")"}>
                <path d="M-98 0V14L0 66 98 14V0" fill="#153671" />
                <path d="M-98 0 0-52 98 0 0 52Z" fill="url(#plane)" />
                <path d="M0 52V66" />
                <circle cx="76" cy="18" r="2.5" fill="#fdba74" stroke="none" />
              </g>
            ))}
          </g>
          <image
            href="/favicon.svg"
            x="-34"
            y="-34"
            width="68"
            height="68"
            transform="translate(280 145) scale(1 .8)"
          />
        </svg>
        <div className="relative px-12 pb-14">
          <h2 className="text-3xl font-semibold">Kubernetes 运维工作台</h2>
          <p className="mt-4 text-lg text-blue-100">
            集中接收告警，排查集群异常，跟踪每一次调查。
          </p>
        </div>
      </aside>
      <div className="flex flex-1 min-w-0 px-5 py-10">
        <div className="m-auto w-full max-w-[416px]">
          <div className="flex lg:hidden items-center justify-center gap-2 mb-7 text-3xl font-semibold">
            <img src="/favicon.svg" width="40" height="40" alt="" />
            Orca
          </div>
          <LayerCard className="px-6 py-7 sm:px-8">
            <h1 className="text-xl font-semibold">{title}</h1>
            <p className="mt-1 mb-6 text-kumo-subtle">{description}</p>
            {children}
          </LayerCard>
        </div>
      </div>
    </main>
  );
}
