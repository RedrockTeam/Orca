import {
  Badge,
  Button,
  Collapsible,
  Input,
  LayerCard,
  Radio,
} from "@cloudflare/kumo";
import {
  BrainIcon,
  CaretRightIcon,
  PlugsConnectedIcon,
} from "@phosphor-icons/react";
import { useState, type FormEvent } from "react";
import { testLLMConnection, updateLLMSettings } from "../../api/settings";
import type { StatusResponse } from "../../api/status";
import { PasswordField } from "../auth/PasswordField";

type ModelSettings = StatusResponse["llm"];
type Props = { llm: ModelSettings; onSaved: (value: ModelSettings) => void };

export function LLMSection({ llm, onSaved }: Props) {
  const [editing, setEditing] = useState(false);
  const [testing, setTesting] = useState(false);
  const [result, setResult] = useState<{ ok: boolean; message: string }>();
  async function test() {
    setTesting(true);
    setResult(undefined);
    try {
      const response = await testLLMConnection();
      setResult(
        response.ok
          ? { ok: true, message: "连接正常，模型已响应测试请求。" }
          : {
              ok: false,
              message: "连接失败，请检查模型名称、密钥和接口地址。",
            },
      );
    } catch {
      setResult({ ok: false, message: "无法完成测试，请检查网络连接后重试。" });
    } finally {
      setTesting(false);
    }
  }
  return (
    <section className="max-w-2xl space-y-6">
      <header className="flex gap-3 items-start">
        <span className="grid shrink-0 place-items-center size-10 rounded-lg border border-kumo-line bg-kumo-canvas">
          <BrainIcon size={23} />
        </span>
        <div>
          <h2 className="text-lg font-semibold">模型接入</h2>
          <p className="text-kumo-subtle mt-0.5">
            智能对话、告警排查和定时巡检共用此模型。
          </p>
        </div>
      </header>
      {editing || !llm.configured ? (
        <ModelForm
          llm={llm}
          onSaved={(value) => {
            onSaved(value);
            setEditing(false);
            setResult(undefined);
          }}
          onCancel={() => setEditing(false)}
        />
      ) : (
        <LayerCard className="overflow-hidden">
          <div className="p-5 space-y-4">
            <div className="flex gap-3 items-center justify-between">
              <h3 className="font-semibold break-all">{llm.model}</h3>
              <Badge variant="secondary">已保存</Badge>
            </div>
            <dl className="grid grid-cols-[auto_1fr] gap-x-6 gap-y-3">
              <dt className="text-kumo-subtle">服务提供商</dt>
              <dd>
                {llm.provider === "anthropic" ? "Anthropic" : "OpenAI 兼容"}
              </dd>
              <dt className="text-kumo-subtle">接口地址</dt>
              <dd className="break-all">{llm.endpoint || "服务商默认地址"}</dd>
              <dt className="text-kumo-subtle">最大迭代轮数</dt>
              <dd>{llm.max_iterations || 20}</dd>
            </dl>
            <p
              role="status"
              className={
                result
                  ? result.ok
                    ? "text-kumo-success"
                    : "text-kumo-danger"
                  : "text-kumo-subtle"
              }
            >
              {result?.message ?? "测试连接会向已保存的模型发送一条简短请求。"}
            </p>
          </div>
          <div className="flex flex-wrap justify-end border-t border-kumo-line p-4 gap-2">
            <Button
              variant="secondary"
              disabled={testing}
              onClick={() => setEditing(true)}
            >
              修改配置
            </Button>
            <Button
              variant="primary"
              disabled={testing}
              onClick={() => void test()}
            >
              <PlugsConnectedIcon />
              {testing ? "测试中…" : "测试连接"}
            </Button>
          </div>
        </LayerCard>
      )}
    </section>
  );
}

function ModelForm({
  llm,
  onSaved,
  onCancel,
}: Props & { onCancel: () => void }) {
  const [provider, setProvider] = useState(llm.provider || "openai");
  const [model, setModel] = useState(llm.model || "");
  const [endpoint, setEndpoint] = useState(llm.endpoint || "");
  const [key, setKey] = useState("");
  const [iterations, setIterations] = useState(
    String(llm.max_iterations || 20),
  );
  const [advanced, setAdvanced] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const validIterations =
    Number.isInteger(Number(iterations)) &&
    Number(iterations) >= 1 &&
    Number(iterations) <= 200;
  async function submit(e: FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      const value = await updateLLMSettings({
        provider,
        model: model.trim(),
        api_key: key.trim(),
        endpoint: endpoint.trim() || undefined,
        max_iterations: Number(iterations),
      });
      onSaved(value);
    } catch (e) {
      setError(
        e instanceof Error && e.message.includes("failed to persist")
          ? "配置已生效，但未能持久保存。请检查数据库后重试。"
          : "保存失败，请检查模型配置和服务状态后重试。",
      );
    } finally {
      setBusy(false);
    }
  }
  return (
    <form onSubmit={submit}>
      <fieldset disabled={busy} className="grid gap-5 min-w-0">
        <Radio.Group
          appearance="card"
          legend="服务提供商"
          value={provider}
          onValueChange={(value) => {
            setProvider(value);
            setModel("");
            setEndpoint("");
            setKey("");
            setError("");
          }}
        >
          <div className="grid grid-cols-2 gap-3">
            <Radio.Item value="openai" label="OpenAI 兼容" />
            <Radio.Item value="anthropic" label="Anthropic" />
          </div>
        </Radio.Group>
        <Input
          label="模型名称"
          name="model"
          required
          className="w-full"
          value={model}
          onChange={(e) => setModel(e.target.value)}
          placeholder={
            provider === "anthropic" ? "输入 Claude 模型 ID" : "例如 gpt-4o"
          }
        />
        <div className="space-y-1.5">
          <PasswordField
            name="apiKey"
            label="API 密钥"
            value={key}
            onChange={setKey}
            autoComplete="new-password"
            placeholder={
              llm.configured ? "请重新输入密钥" : "输入服务商提供的 API Key"
            }
          />
          {llm.configured && (
            <p className="text-kumo-subtle">修改配置时需要重新填写密钥。</p>
          )}
        </div>
        <div className="space-y-1.5">
          <Input
            name="endpoint"
            label="接口地址（可选）"
            type="url"
            pattern="https?://.+"
            value={endpoint}
            onChange={(e) => setEndpoint(e.target.value)}
            className="w-full"
            placeholder={
              provider === "anthropic"
                ? "https://api.anthropic.com"
                : "https://api.openai.com/v1"
            }
          />
          <p className="text-kumo-subtle">
            使用代理或自建服务时填写，留空使用默认地址。
          </p>
        </div>
        <Collapsible.Root open={advanced} onOpenChange={setAdvanced}>
          <Collapsible.Trigger className="flex items-center gap-1.5 py-1 font-medium">
            <CaretRightIcon size={14} className={advanced ? "rotate-90" : ""} />
            高级设置
          </Collapsible.Trigger>
          <Collapsible.Panel>
            <div className="pt-3 space-y-2">
              <Input
                name="iterations"
                label="最大迭代轮数"
                value={iterations}
                type="number"
                required
                min={1}
                max={200}
                onChange={(e) => setIterations(e.target.value)}
                className="w-32"
              />
              <p className="text-kumo-subtle">
                限制单次排查的执行轮数，可设置为 1 至 200。
              </p>
            </div>
          </Collapsible.Panel>
        </Collapsible.Root>
        {!validIterations && (
          <p role="alert" className="text-kumo-danger">
            请在高级设置中输入 1 至 200 之间的整数。
          </p>
        )}
      </fieldset>
      {error && (
        <p className="mt-4 text-kumo-danger" role="alert">
          {error}
        </p>
      )}
      <footer className="mt-5 flex items-center justify-end gap-2 border-t border-kumo-line pt-4">
        {llm.configured && (
          <Button
            type="button"
            variant="secondary"
            disabled={busy}
            onClick={onCancel}
          >
            取消
          </Button>
        )}
        <Button
          variant="primary"
          type="submit"
          disabled={busy || !model.trim() || !key.trim() || !validIterations}
        >
          {busy ? "保存中…" : "保存配置"}
        </Button>
      </footer>
    </form>
  );
}
