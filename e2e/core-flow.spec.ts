import { expect, test } from "@playwright/test";

test("sign up, search a medicine and view price comparison", async ({ page }) => {
  const uniqueEmail = `medwise.test.${Date.now()}.${Math.floor(Math.random() * 100000)}@example.com`;
  const password = "TestPass123!";

  await page.goto("/");

  await page.getByRole("link", { name: "Get Started" }).first().click();
  await expect(page).toHaveURL(/\/auth/);

  await page.getByRole("tab", { name: "Signup" }).click();
  await page.getByLabel("Full name").fill("Test User");
  await page.getByLabel("Email").fill(uniqueEmail);
  await page.getByLabel("Password").fill(password);
  await page.getByRole("button", { name: "Create account" }).click();

  await expect(page).toHaveURL(/\/dashboard/, { timeout: 15000 });

  await page.goto("/search");
  const searchInput = page.getByPlaceholder(/Dolo 650/i);
  await searchInput.fill("Dolo");

  const firstResult = page.locator("button", { hasText: "Dolo" }).first();
  await firstResult.waitFor({ state: "visible", timeout: 15000 });
  await firstResult.click();

  await expect(page.getByText("Available At")).toBeVisible({ timeout: 15000 });
});
