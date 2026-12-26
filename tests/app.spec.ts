import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

test("landing page is accessible, interactive, and launches into app", async ({
  page,
}) => {
  for (const width of [390, 1440]) {
    await page.setViewportSize({ width, height: 950 });
    await page.goto("/");
    await expect(
      page.getByRole("heading", {
        name: /Excellence, built one set at a time/i,
      }),
    ).toBeVisible();
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    ).toBe(true);
    const audit = await new AxeBuilder({ page })
      .withTags(["wcag2a", "wcag2aa", "wcag21aa"])
      .analyze();
    expect(
      audit.violations.map((v) => ({
        id: v.id,
        nodes: v.nodes.map((n) => n.target),
      })),
    ).toEqual([]);
    await page.screenshot({
      path: `docs/arete-landing-${width}.png`,
      fullPage: true,
    });
  }
  await page.getByRole("tab", { name: "Nutrition" }).click();
  await page.getByRole("tab", { name: "Progress" }).click();
  await page.getByRole("button", { name: "Open Arete" }).first().click();
  await expect(
    page.getByRole("heading", { name: "What should we call you?" }),
  ).toBeVisible();
  const onboardAudit = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa", "wcag21aa"])
    .analyze();
  expect(onboardAudit.violations).toEqual([]);
  await page.getByLabel("Your name").fill("Seb");
  await page.getByRole("button", { name: "Continue" }).click();
  await page.getByRole("radio", { name: /Build strength/i }).click();
  await page.getByRole("button", { name: "Continue" }).click();
  await page.getByLabel(/Current body weight/i).fill("72.5");
  await page.getByRole("button", { name: "Review your space" }).click();
  await expect(
    page.getByRole("heading", { name: /You’re ready, Seb/i }),
  ).toBeVisible();
  await page.screenshot({
    path: "docs/arete-onboarding.png",
    fullPage: true,
  });
  await page.getByRole("button", { name: "Enter Arete" }).click();
  await expect(
    page.getByRole("heading", { name: "Your daily practice, Seb." }),
  ).toBeVisible();
  // Refreshing inside the app must NEVER bounce back to the landing page
  await page
    .getByRole("navigation", { name: "Main navigation", exact: true })
    .getByRole("button", { name: "Progress" })
    .click();
  await page.reload();
  await expect(
    page.getByRole("heading", { name: "Small steps. Real progress." }),
  ).toBeVisible();
});

test("workout draft survives reload, completed sets update history", async ({
  page,
}) => {
  await page.goto("/?view=app");
  await page.getByRole("button", { name: "Start upper body" }).click();
  const dialog = page.getByRole("dialog");
  await dialog.getByLabel("Bench press set 1 weight").fill("45");
  await dialog.getByLabel("Bench press set 1 reps").fill("8");
  await dialog
    .getByRole("button", { name: "Log Bench press set 1", exact: true })
    .click();
  await expect(dialog.getByText("Rest · 1:30")).toBeVisible();
  await dialog.getByRole("button", { name: "Pause rest timer" }).click();
  await expect(
    dialog.getByRole("button", { name: "Resume rest timer" }),
  ).toBeVisible();
  await page.reload();
  await page.getByRole("button", { name: "Resume workout" }).click();
  await expect(page.getByLabel("Bench press set 1 weight")).toHaveValue("45");
  await expect(
    page.getByRole("button", { name: "Unlog Bench press set 1", exact: true }),
  ).toHaveAttribute("aria-pressed", "true");
  await page.getByRole("button", { name: "Finish workout" }).click();
  await expect(
    page.getByRole("dialog").getByText("360 kg lifted"),
  ).toBeVisible();
  await page.getByRole("button", { name: "Done", exact: true }).click();
  await page
    .getByRole("navigation", { name: "Main navigation", exact: true })
    .getByRole("button", { name: "Progress" })
    .click();
  await expect(page.getByText("45 kg × 8")).toBeVisible();
  await page.reload();
  await expect(
    page.getByRole("heading", { name: "Small steps. Real progress." }),
  ).toBeVisible();
  await page
    .getByRole("navigation", { name: "Main navigation", exact: true })
    .getByRole("button", { name: "Today", exact: true })
    .click();
  await page.getByRole("button", { name: "Start upper body" }).click();
  await expect(page.getByLabel("Bench press set 1 weight")).toHaveValue("45");
});

test("food, hydration, profile and backup roundtrip", async ({ page }) => {
  await page.goto("/?view=app");
  await page.getByRole("button", { name: "Log a meal" }).click();
  await page.getByLabel("Meal name").fill("Test breakfast");
  await page.getByLabel("Calories (kcal)", { exact: true }).fill("450");
  await page.getByLabel("Protein (g)", { exact: true }).fill("30");
  await page.getByLabel("Carbs (g)", { exact: true }).fill("60");
  await page.getByLabel("Fat (g)", { exact: true }).fill("10");
  await page.getByRole("button", { name: "Save meal" }).click();
  await page.getByRole("button", { name: "250 ml", exact: true }).click();
  await page.reload();
  await expect(page.getByText("450", { exact: true })).toBeVisible();
  await expect(page.getByText("0.25")).toBeVisible();
  await page.getByRole("button", { name: "Settings", exact: true }).click();
  await page.getByLabel("Your first name").fill("Mika");
  await page.getByRole("button", { name: "Save preferences" }).click();
  await expect(page.getByRole("status")).toContainText("Preferences saved");
  const downloaded = page.waitForEvent("download");
  await page.getByRole("button", { name: "Export backup" }).click();
  const file = await downloaded;
  const path = await file.path();
  await page.getByRole("button", { name: "Reset all data" }).click();
  await page.getByRole("button", { name: "Delete all entries" }).click();
  await page.getByLabel("Restore backup").setInputFiles(path!);
  await page.getByRole("button", { name: "Replace with backup" }).click();
  await expect(page.getByLabel("Your first name")).toHaveValue("Mika");
  await page
    .getByRole("navigation", { name: "Main navigation", exact: true })
    .getByRole("button", { name: "Nutrition" })
    .click();
  await expect(page.getByText("Test breakfast")).toBeVisible();
  await page.getByRole("button", { name: "Delete Test breakfast" }).click();
  await expect(page.getByText("Make your first food entry")).toBeVisible();
});

test("demo never overwrites personal records and invalid backup is rejected", async ({
  page,
}) => {
  await page.goto("/?view=app");
  await page.getByRole("button", { name: "250 ml", exact: true }).click();
  await page.getByRole("button", { name: "Explore a demo" }).click();
  await expect(
    page.getByText("Demo journal · You’re exploring sample data."),
  ).toBeVisible();
  await page.getByRole("button", { name: "250 ml", exact: true }).click();
  await page.getByRole("button", { name: "Back to my journal" }).click();
  await expect(page.getByText("0.25")).toBeVisible();
  await page.getByRole("button", { name: "Settings", exact: true }).click();
  await page.getByLabel("Restore backup").setInputFiles({
    name: "bad.json",
    mimeType: "application/json",
    buffer: Buffer.from('{"version":1}'),
  });
  await expect(page.locator(".settings-message")).toContainText(
    "could not be read",
  );
});

test("production PWA works after a fully offline reload", async ({
  page,
  context,
}) => {
  await page.goto("/?view=app");
  await page.evaluate(() => navigator.serviceWorker.ready);
  await page.reload();
  await expect
    .poll(() => page.evaluate(() => !!navigator.serviceWorker.controller))
    .toBe(true);
  await context.setOffline(true);
  await page.reload();
  await expect(
    page.getByRole("heading", { name: "Your daily practice." }),
  ).toBeVisible();
  await page.getByRole("button", { name: "250 ml", exact: true }).click();
  await page.reload();
  await expect(page.getByText("0.25")).toBeVisible();
  await context.setOffline(false);
  const manifest = await page.request.get("/manifest.webmanifest");
  const content = await manifest.json();
  expect(content.display).toBe("standalone");
  expect(
    content.icons.some((i: { purpose?: string }) => i.purpose === "maskable"),
  ).toBeTruthy();
});

for (const width of [320, 390, 768, 1440])
  test(`responsive navigation and accessibility at ${width}px`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height: 950 });
    await page.goto("/?view=app");
    const errors: string[] = [];
    page.on("pageerror", (e) => errors.push(e.message));
    for (const name of [
      "Today",
      "Training",
      "Nutrition",
      "Progress",
      "Coach",
    ] as const) {
      const nav = page.getByRole("navigation", {
        name: width <= 650 ? "Mobile navigation" : "Main navigation",
        exact: true,
      });
      await nav.getByRole("button", { name, exact: true }).click();
      expect(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth,
        ),
      ).toBe(true);
      const audit = await new AxeBuilder({ page })
        .withTags(["wcag2a", "wcag2aa", "wcag21aa"])
        .analyze();
      expect(
        audit.violations.map((v) => ({
          id: v.id,
          nodes: v.nodes.map((n) => n.target),
        })),
      ).toEqual([]);
      if (width === 1440 && name === "Training") {
        await page.screenshot({
          path: "docs/arete-training-1440.png",
          fullPage: true,
        });
      }
    }
    if (width === 390 || width === 1440) {
      await page
        .getByRole("navigation", {
          name: width <= 650 ? "Mobile navigation" : "Main navigation",
          exact: true,
        })
        .getByRole("button", { name: "Today", exact: true })
        .click();
      await page.screenshot({
        path: `docs/arete-${width}.png`,
        fullPage: true,
      });
    }
    expect(errors).toEqual([]);
  });

test("weight entries, keyboard dialog focus and accessible workout", async ({
  page,
}) => {
  await page.goto("/?view=app");
  await page
    .getByRole("navigation", { name: "Main navigation", exact: true })
    .getByRole("button", { name: "Progress" })
    .click();
  await page.getByRole("button", { name: "Add entry" }).click();
  await page.getByRole("spinbutton", { name: "Weight (kg)" }).fill("72.3");
  await page.getByRole("button", { name: "Save measurement" }).click();
  await expect(page.getByText("72.3 kg", { exact: true })).toBeVisible();
  await page
    .getByRole("navigation", { name: "Main navigation", exact: true })
    .getByRole("button", { name: "Today", exact: true })
    .click();
  await page.getByRole("button", { name: "Start upper body" }).click();
  await expect(page.getByRole("dialog")).toBeVisible();
  const audit = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa", "wcag21aa"])
    .analyze();
  expect(audit.violations).toEqual([]);
  await page.keyboard.press("Escape");
  await expect(page.getByRole("dialog")).not.toBeVisible();
  await expect(
    page.getByRole("button", { name: "Resume workout" }),
  ).toBeFocused();
});

test("unreadable storage is preserved until an explicit reset", async ({
  page,
}) => {
  await page.goto("/");
  await page.evaluate(() => localStorage.setItem("arete.v1", "{broken backup"));
  await page.reload();
  await expect(page.getByRole("alert")).toContainText("could not be read");
  await page
    .getByRole("button", { name: "Open Settings", exact: true })
    .click();
  await expect(
    page.getByRole("button", { name: "Save preferences" }),
  ).toBeDisabled();
  expect(await page.evaluate(() => localStorage.getItem("arete.v1"))).toBe(
    "{broken backup",
  );
  await page.getByRole("button", { name: "Reset all data" }).click();
  await page.getByRole("button", { name: "Delete all entries" }).click();
  await expect(
    page.getByRole("button", { name: "Save preferences" }),
  ).toBeEnabled();
  expect(
    await page.evaluate(
      () => JSON.parse(localStorage.getItem("arete.v1")!).version,
    ),
  ).toBe(1);
});
