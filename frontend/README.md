# Orca Frontend

Orca uses Cloudflare Kumo with React 19, TypeScript, React Router 8 (Data Mode), Vite 8 and Tailwind CSS v4.

## Development

Run these commands in `frontend/` with Node.js 22+ and pnpm 12.23.0. Start the Go backend in a separate terminal for API access.

```sh
pnpm install --frozen-lockfile
pnpm run dev
```

The Vite development server proxies `/api` and `/healthz` to `localhost:9000`.
The Docker build copies `frontend/dist/` into the Go server's embed directory.

## Navigation

| Path                                               | View                                                                                                        |
| -------------------------------------------------- | ----------------------------------------------------------------------------------------------------------- |
| `/`                                                | Cluster overview, resource usage, workload health and recent activity                                       |
| `/c`, `/c?new=1`, `/c/:conversationId`             | Conversations, new chat and existing chat. Use `?new=1` to open the composer directly on mobile.            |
| `/events`, `/events/:eventId`                      | Event table and detail. The table accepts `all`, `unprocessed` or `critical` in the `view` query parameter. |
| `/i`, `/i/:investigationId`                        | Investigation table and detail. The `view` parameter accepts `active`, `resolved`, `archived` or `all`.     |
| `/knowledge`, `/knowledge/:slug`                   | Skill library. Use `/knowledge/__marketplace__` to install skills.                                          |
| `/patrol`, `/patrol/:patrolId`                     | Patrol tasks and run history. Open `/patrol?new=1` to create a task.                                        |
| `/triggers`, `/mcp`, `/notifications`, `/settings` | Alert sources, MCP connections, notifications and system configuration                                      |

## Kumo UI

Check the installed component registry before building a control.

```sh
pnpm exec kumo ls
pnpm exec kumo doc Chart
pnpm exec kumo doc LayerDialog
```

- `src/index.css` scans Kumo's distribution and imports its Tailwind styles before Tailwind itself.
- `src/app/layout/Navigation.tsx` owns the sidebar and theme toggle. `src/lib/theme.ts` saves the preference under `orca.theme` and sets both `data-mode` and `data-theme` on the document root.
- Use `Meter` for bounded resource values. `src/features/dashboard/components/RankingChart.tsx` registers the ECharts modules used by Kumo `Chart`. The dashboard loads that component lazily for namespace and Pod rankings.
- Use `LayerDialog` for dialogs. Place one `LayerDialog.Title` and one `LayerDialog.Body` directly inside `LayerDialog.Content`. Reuse `src/components/ui/ConfirmDialog.tsx` for destructive actions.
- `src/main.tsx` mounts `ShikiProvider`. The shared Markdown renderer uses `CodeHighlighted` for code blocks, Kumo `Table` for tables and lazy-loaded Mermaid for diagram fences.

## Verification

```sh
pnpm run lint
pnpm run format:check
pnpm run build
```

The build runs TypeScript checks before Vite writes `dist/`. Run `pnpm run format` to apply Prettier fixes.

For a browser smoke test, check desktop and mobile navigation, theme switching and the new chat composer. Reload a filtered URL such as `/events?view=critical` and confirm that the selected tab persists. Open the investigation dialog and test its severity selector and Escape handling. Check the dashboard with both missing and populated cluster data.

Mock responses can verify rendering. Use a test backend and cluster to verify authentication, live metrics, SSE streaming and approval workflows end to end.

## Source structure

```text
src/
├── app/                   # Router, shared layout, navigation and outlet context
│   └── layout/sidebar/    # Lists for individual navigation modules
├── api/                   # Endpoint functions and types, grouped by domain
│   └── client.ts          # Token storage and authenticated Fetch
├── features/
│   ├── auth/              # Auth guard, login and initial setup
│   ├── chat/              # Conversation UI, streaming session and quote hooks
│   ├── dashboard/         # Dashboard and its display widgets
│   ├── events/            # Event views
│   ├── investigations/    # Investigation details, timeline and approval UI
│   ├── knowledge/         # Skill browsing, marketplace and scan logs
│   ├── patrol/            # Patrol views, forms and run details
│   ├── settings/          # Site, LLM, Kubernetes and OAuth sections
│   ├── mcp/               # MCP connection management
│   ├── notifications/     # Notification settings
│   └── triggers/          # Trigger configuration
├── components/
│   ├── ui/                # Components shared across features
│   └── markdown/          # Code highlighting, copy controls and Mermaid rendering
├── lib/                   # Theme and time formatting helpers
├── index.css              # Tailwind, design tokens and global styles
└── main.tsx               # Theme initialization and router mounting
```

## Organization rules

- Declare routes in `app/routes.tsx`. `app/AppLayout.tsx` owns the shared layout.
  `app/routePages.tsx` adapts route parameters and outlet context to feature props.
- Keep feature-specific components, hooks and utilities next to their feature.
  Split independent forms, panels and data lifecycles into named modules.
- Put reusable UI in `components/` and framework-independent helpers in `lib/`.
  Shared components should not depend on feature pages.
- Import API functions and their types directly from the relevant `api/` module.
  API modules depend on `api/client.ts`, never on React components. Cross-domain
  contracts use type-only imports where possible.
- Keep state local or share it through props and outlet context. Redux is not used.

API communication uses Fetch and SSE. Streaming transport lives in
`api/chat.ts`. The `features/chat/useChatSession.ts` hook manages conversation state.

`pnpm run format` formats source, configuration and documentation. Generated files,
dependencies and lockfiles are excluded by `.prettierignore`.
