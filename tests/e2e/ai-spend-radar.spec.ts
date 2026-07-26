import { expect, test } from "@playwright/test";

const corePages = ["/", "/calculator", "/audit"] as const;

for (const path of corePages) {
  test(`${path} opens successfully`, async ({ page }) => {
    const response = await page.goto(path);

    expect(response?.ok()).toBeTruthy();
    await expect(page.locator("h1")).toBeVisible();
  });
}

test.describe("390x844 mobile viewport", () => {
  test.use({ viewport: { width: 390, height: 844 } });

  for (const path of corePages) {
    test(`${path} has no horizontal overflow`, async ({ page }) => {
      await page.goto(path);

      const dimensions = await page.evaluate(() => ({
        viewportWidth: window.innerWidth,
        documentWidth: document.documentElement.scrollWidth,
      }));

      expect(dimensions.documentWidth).toBeLessThanOrEqual(
        dimensions.viewportWidth,
      );
    });
  }
});

test("calculator loads and saves the example stack locally", async ({
  page,
}) => {
  await page.goto("/calculator");
  await page.getByRole("button", { name: "Load Example Stack" }).click();

  await expect(page.getByText("8 subscriptions · USD")).toBeVisible();
  await expect(page.getByText("$187.00", { exact: true })).toBeVisible();
  await expect(page.getByText("$2,244.00", { exact: true })).toBeVisible();

  const savedCount = await page.evaluate(() => {
    const saved = window.localStorage.getItem(
      "ai-spend-radar-subscriptions-v1",
    );
    return saved ? JSON.parse(saved).length : 0;
  });
  expect(savedCount).toBe(8);
});

test("audit form enforces required fields", async ({ page }) => {
  await page.goto("/audit");
  await page.getByRole("button", { name: "Submit research request" }).click();

  const validation = await page
    .locator('input[name="name"]')
    .evaluate((element: HTMLInputElement) => ({
      isValid: element.validity.valid,
      message: element.validationMessage,
    }));

  expect(validation.isValid).toBeFalsy();
  expect(validation.message.length).toBeGreaterThan(0);
  await expect(page.locator("form")).toBeVisible();
});

test("audit form submits only to the simulated endpoint", async ({ page }) => {
  let interceptedPosts = 0;

  await page.route("**/*", async (route) => {
    if (route.request().method() === "POST") {
      interceptedPosts += 1;
      await route.fulfill({
        status: 201,
        contentType: "application/json",
        body: "{}",
      });
      return;
    }

    await route.continue();
  });

  await page.goto("/audit");
  await page.locator('input[name="name"]').fill("CI Test");
  await page.locator('input[name="email"]').fill("ci-test@example.com");
  await page.locator('select[name="role"]').selectOption("Solo founder");
  await page.locator('input[name="subscriptionCount"]').fill("3");
  await page.locator('input[name="monthlySpend"]').fill("75");
  await page
    .locator('textarea[name="useCase"]')
    .fill("Validate calculator automation safely.");
  await page
    .locator('select[name="problem"]')
    .selectOption("Duplicate capabilities");
  await page
    .locator('select[name="result"]')
    .selectOption("Total monthly cost");
  await page.getByRole("button", { name: "Submit research request" }).click();

  await expect(
    page.getByRole("heading", { name: /Audit request received/ }),
  ).toBeVisible();
  expect(interceptedPosts).toBe(1);
});
