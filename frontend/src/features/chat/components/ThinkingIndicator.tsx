import { Loader } from "@cloudflare/kumo";
export function ThinkingIndicator() {
  return (
    <div
      role="status"
      className="flex items-center gap-2 text-kumo-subtle py-4"
    >
      <Loader size="sm" />
      Orca 正在思考…
    </div>
  );
}
