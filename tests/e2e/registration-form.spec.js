import { expect, test } from "@playwright/test";

test("registration validation preserves entered campus details", async ({ page }, testInfo) => {
  await page.goto("/register");
  await page.waitForLoadState("networkidle");
  await page.getByLabel("Full name").fill("Ananya Iyer");
  await page.getByLabel("College email").fill("ananya.iyer@example.edu.in");
  await page.getByLabel("College ID").fill("CC-2026-001");
  await page.getByLabel("Mobile number").fill("+91 98765 43210");
  await page.getByLabel("Department or hostel").fill("Computer Science");
  await page.getByLabel("Password", { exact: true }).fill("short");
  await page.getByLabel("Confirm password").fill("short");
  await page.getByLabel("Full name").fill("Ananya Iyer");
  const invalidFields = await page.locator("form").evaluate((form) =>
    Array.from(form.elements)
      .filter((element) => !element.checkValidity())
      .map((element) => ({
        name: element.name,
        message: element.validationMessage,
      })),
  );
  expect(invalidFields).toEqual([]);
  await page.getByRole("button", { name: "Create account" }).click();

  await expect(page.getByLabel("Password", { exact: true })).toHaveAttribute(
    "aria-invalid",
    "true",
  );
  await expect(page.getByLabel("Full name")).toHaveValue("Ananya Iyer");
  await expect(page.getByLabel("College email")).toHaveValue(
    "ananya.iyer@example.edu.in",
  );
  await expect(page.getByLabel("College ID")).toHaveValue("CC-2026-001");
  await expect(page.getByLabel("Mobile number")).toHaveValue("+91 98765 43210");
  await page.screenshot({
    path: `screenshots/register-validation-${testInfo.project.name}.png`,
    fullPage: true,
  });
});
