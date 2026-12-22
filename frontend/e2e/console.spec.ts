import { execFileSync } from "node:child_process";
import { randomUUID } from "node:crypto";
import { test, expect } from "@playwright/test";

test.use({ channel: process.env.ORCA_BROWSER || "chrome" });
test("初始化、登录和管理触发器", async ({ page }, testInfo) => {
  test.setTimeout(90000);
  const project = "orca-e2e-" + randomUUID();
  const env = { ...process.env, TEST_PASSWORD: randomUUID() };
  const compose = (...args: string[]) =>
    execFileSync(
      process.env.ORCA_COMPOSE || "docker",
      [
        ...(process.env.ORCA_COMPOSE ? [] : ["compose"]),
        "-p",
        project,
        "-f",
        "e2e/compose.yaml",
        ...args,
      ],
      { env, encoding: "utf8", stdio: ["ignore", "pipe", "pipe"] },
    ).trim();
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  const button = (name: string) =>
    page.getByRole("button", { name, exact: true });
  const field = (name: string) => page.locator('input[name="' + name + '"]');
  const password = randomUUID();
  try {
    compose("up", "-d", "--wait");
    const base = "http://" + compose("port", "app", "8080");
    await expect
      .poll(async () =>
        page.request
          .get(base + "/healthz")
          .then((r) => r.ok())
          .catch(() => false),
      )
      .toBe(true);
    await page.goto(base);
    await field("username").fill("orca-test");
    await field("password").fill(password);
    await field("confirm").fill(password);
    await button("创建管理员").click();
    await button("退出登录").click();
    await field("username").fill("orca-test");
    await field("password").fill("invalid");
    await button("登录").click();
    await expect(page.getByRole("alert")).toBeVisible();
    await field("password").fill(password);
    await expect(field("password")).toHaveAttribute("type", "password");
    await button("显示密码").click();
    await expect(field("password")).toHaveAttribute("type", "text");
    await button("隐藏密码").click();
    await field("password").focus();
    await expect(page.getByText("Copy", { exact: true })).toHaveCount(0);
    await expect(page.getByRole("alert")).toHaveCount(0);
    expect(
      await field("password").evaluate((el) => {
        const style = getComputedStyle(el);
        return (
          style.outlineStyle === "none" ||
          style.outlineColor === "rgba(0, 0, 0, 0)"
        );
      }),
    ).toBe(true);
    await expect(button("登录")).toHaveCSS("justify-content", "center");
    await page.screenshot({ path: testInfo.outputPath("login.png") });
    await button("登录").click();
    const shot = async (name: string) =>
      page.screenshot({
        path: testInfo.outputPath(name + ".png"),
        animations: "disabled",
      });
    await expect(page.getByText("最近事件")).toBeVisible();
    await expect(page.getByText("0 个已启用")).toBeVisible();
    await shot("home");
    await page.getByRole("link", { name: "连接集群", exact: true }).click();
    await expect(page.locator("main")).toContainText("Kubernetes 连接");
    await page.keyboard.press("Control+k");
    await page.getByPlaceholder("搜索页面…").fill("事件");
    await page.keyboard.press("Enter");
    await expect(page).toHaveURL(/\/events$/);
    await expect(page.getByRole("tab", { name: "全部" })).toBeVisible();
    await page.getByRole("link", { name: "触发器", exact: true }).click();
    const rows = page.locator("main article");
    await expect(rows).toHaveCount(4);
    for (const width of [1280, 390]) {
      await page.setViewportSize({ width, height: 820 });
      await shot("triggers-" + width);
      if (width === 1280) {
        await button("切换主题").click();
        await shot("night");
        await button("切换主题").click();
      }
      for (const row of await rows.all()) {
        await expect(row.getByRole("button", { name: "启用" })).toBeVisible();
        const badge = await row
          .getByText("未启用", { exact: true })
          .boundingBox();
        expect(badge!.height).toBeLessThanOrEqual(28);
        expect(
          await row.evaluate((el) => el.scrollWidth - el.clientWidth),
        ).toBe(0);
      }
    }
    const grafana = rows.filter({ hasText: "Grafana" });
    const tokenResponse = page.waitForResponse((r) =>
      r.url().endsWith("/plugins/grafana/token"),
    );
    await grafana.getByRole("button", { name: "启用" }).click();
    await expect(button("显示令牌")).toBeVisible();
    await expect(button("复制地址")).toBeVisible();
    await shot("enabled");
    await button("检查接收记录").click();
    await expect(page.getByText("尚未收到事件")).toBeVisible();
    const { secret_token } = await (await tokenResponse).json();
    const receipt = await page.request.post(base + "/api/webhooks/grafana", {
      headers: { "X-Orca-Token": secret_token },
      data: {
        status: "firing",
        alerts: [
          { labels: { alertname: "OrcaReceiptTest", severity: "critical" } },
        ],
      },
    });
    expect(receipt.ok()).toBe(true);
    await button("检查接收记录").click();
    await expect(
      page.getByRole("link", { name: /OrcaReceiptTest/ }),
    ).toBeVisible();
    await page.keyboard.press("Escape");
    await grafana.getByRole("link").click();
    await expect(page).toHaveURL(/events.*source=grafana/);
    await expect(page.locator("main")).toContainText("OrcaReceiptTest");
    await expect(
      page.getByRole("link", { name: /OrcaReceiptTest/ }),
    ).toBeVisible();
    await expect(async () => {
      await page.reload();
      await expect(
        page
          .getByRole("link", { name: /OrcaReceiptTest/ })
          .getByText("排查失败", { exact: true }),
      ).toBeVisible({
        timeout: 1000,
      });
    }).toPass({ timeout: 8000 });
    await shot("event-mobile");
    await page.getByRole("link", { name: /OrcaReceiptTest/ }).click();
    await expect(
      page.getByRole("link", { name: "配置语言模型" }),
    ).toBeVisible();
    await page.goBack();
    await expect(page).toHaveURL(/events.*source=grafana/);
    await page.goBack();
    await page.reload();
    await expect(grafana).toContainText("已启用");
    await grafana.getByRole("button", { name: "配置" }).click();
    await button("重新生成令牌").click();
    await button("取消").click();
    await button("停用").click();
    await button("确认停用").click();
    await expect(grafana).toContainText("未启用");
    await page.reload();
    await expect(grafana).toContainText("未启用");
    await button("打开导航").click();
    await page.getByRole("link", { name: "调查", exact: true }).click();
    await button("新建调查").click();
    await page.getByLabel("标题", { exact: true }).fill("测试调查");
    await button("创建调查").click();
    await expect(page).toHaveURL(/\/i\/[^/]+$/);
    await page.reload();
    await expect(
      page.locator("main").getByText("测试调查", { exact: true }).first(),
    ).toBeVisible();
    await page.setViewportSize({ width: 1280, height: 820 });
    await page.goto(base + "/events?view=critical");
    await expect(page.getByRole("tab", { name: "严重" })).toHaveAttribute(
      "aria-selected",
      "true",
    );
    await page.reload();
    await expect(page.getByRole("tab", { name: "严重" })).toHaveAttribute(
      "aria-selected",
      "true",
    );
    for (const [route, text] of [
      ["/c?new=1", "想排查什么问题？"],
      ["/knowledge", "扫描集群"],
      ["/patrol?new=1", "新建巡检"],
      ["/mcp", "添加连接"],
      ["/notifications", "飞书应用机器人"],
      ["/settings", "LLM 配置"],
    ]) {
      await page.goto(base + route);
      await expect(page.locator("main")).toContainText(text);
      if (route === "/notifications") {
        await expect(button("配置")).toBeEnabled();
        await button("配置").click();
        await page.route(
          "**/api/settings/notification",
          (route) =>
            route.fulfill({ status: 500, json: { error: "测试保存失败" } }),
          { times: 1 },
        );
        await button("保存").click();
        await expect(page.getByRole("alert")).toHaveText("测试保存失败");
        await button("取消").click();
      }
      if (route === "/c?new=1") {
        const task = page.getByRole("button", { name: /集群健康检查/ });
        const title = await task.getByText("集群健康检查").boundingBox();
        const tag = await task.getByText("巡检", { exact: true }).boundingBox();
        expect(title!.y).toBeGreaterThan(tag!.y + tag!.height);
      }
      await shot(route.split("?")[0].slice(1));
    }
    await page.getByRole("tab", { name: "LLM 配置" }).click();
    await expect(field("model")).toBeVisible();
    await expect(page.locator("main")).not.toContainText("api_key is empty");
    await expect(button("保存配置")).toBeDisabled();
    for (const width of [1280, 540, 390]) {
      await page.setViewportSize({ width, height: 820 });
      await shot("model-" + width);
      expect(
        await page
          .locator("main form")
          .evaluate((el) => el.scrollWidth - el.clientWidth),
      ).toBe(0);
    }
    await field("apiKey").fill(randomUUID());
    await page.getByRole("radio", { name: "Anthropic" }).click();
    await expect(field("apiKey")).toHaveValue("");
    await field("model").fill("orca-test-model");
    await field("apiKey").fill(randomUUID());
    await field("endpoint").fill("http://127.0.0.1:1");
    await button("高级设置").click();
    await field("iterations").fill("201");
    await expect(button("保存配置")).toBeDisabled();
    await expect(page.getByRole("alert")).toContainText("1 至 200");
    await field("iterations").fill("12");
    await button("保存配置").click();
    await expect(button("测试连接")).toBeVisible();
    await page.reload();
    await expect(page.locator("main")).toContainText("orca-test-model");
    await shot("model-saved");
    await button("测试连接").click();
    await expect(page.getByRole("status")).toContainText("连接失败");
    await button("修改配置").click();
    await expect(field("apiKey")).toHaveValue("");
    await expect(field("model")).toHaveValue("orca-test-model");
    await button("高级设置").click();
    await expect(field("iterations")).toHaveValue("12");
    await button("取消").click();
    await button("退出登录").click();
    await expect(button("登录")).toBeVisible();
    expect(errors).toEqual([]);
  } finally {
    compose("down", "--volumes", "--timeout", "3");
  }
});
