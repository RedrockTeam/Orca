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
    await page.getByRole("link", { name: "触发器", exact: true }).click();
    const rows = page.locator("main button[aria-expanded]");
    await expect(rows).toHaveCount(4);
    for (const width of [1280, 390]) {
      await page.setViewportSize({ width, height: 820 });
      await page.screenshot({
        path: testInfo.outputPath("triggers-" + width + ".png"),
        animations: "disabled",
      });
      const positions = await rows.evaluateAll((nodes) =>
        nodes.map((n) => {
          const r = n.getBoundingClientRect();
          return [
            r.left,
            r.right,
            n.querySelector("svg:last-child")!.getBoundingClientRect().right,
            n.scrollWidth - n.clientWidth,
            getComputedStyle(n).textAlign,
          ];
        }),
      );
      for (const pos of positions) {
        expect(pos).toEqual(positions[0]);
        expect(pos[3]).toBe(0);
        expect(pos[4]).toBe("left");
        expect(Number(pos[1]) - Number(pos[2])).toBeGreaterThanOrEqual(12);
      }
    }
    const grafana = rows.filter({ hasText: "Grafana" });
    await grafana.click();
    await button("启用").click();
    await expect(button("显示令牌")).toBeVisible();
    await expect(button("复制地址")).toBeVisible();
    expect(
      await page
        .locator("main")
        .evaluate((el) => el.scrollWidth - el.clientWidth),
    ).toBe(0);
    await expect(grafana).toContainText("已启用");
    await page.screenshot({
      path: testInfo.outputPath("enabled.png"),
      animations: "disabled",
    });
    await page.reload();
    await expect(grafana).toContainText("已启用");
    await grafana.click();
    await button("重新生成令牌").click();
    await button("取消").click();
    await button("停用").click();
    await expect(grafana).toContainText("已停用");
    await page.reload();
    await expect(grafana).toContainText("已停用");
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
    }
    await button("退出登录").click();
    await expect(button("登录")).toBeVisible();
    expect(errors).toEqual([]);
  } finally {
    compose("down", "--volumes", "--timeout", "3");
  }
});
