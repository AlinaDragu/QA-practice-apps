const { test, expect } = require("@playwright/test");
const path = require("path");
const { pathToFileURL } = require("url");

// Legătura cu pagina testată: ../../login/index.html, relativ la acest fișier
const PAYMENT_URL = pathToFileURL(path.resolve(__dirname, "../../payment/index.html")).href;

test("TC1 - pagina de plata la deschidere", async ({ page }) => {
    // preconditii: pagina de plata e deschisa
    await page.goto(PAYMENT_URL);

    // pasi 
    // niciunul

    // rezultat asteptat
    await expect(page.locator("#balanceBadge")).toHaveText("Sold: 2.500,00 RON");
    await expect(page.locator("#ibanField")).toHaveValue("");
    await expect(page.locator("#currencyField")).toHaveValue("RON");
    await expect(page.locator("#payBtn")).toBeEnabled();
    await expect(page.locator("#logList li")).toHaveCount(1);
    await expect(page.locator("#logList li")).toHaveText("Nicio plată încă.");
    await expect(page.locator("#message")).not.toBeVisible();
});


test("TC2 - plata valida in RON", async ({ page }) => {
    // precontitii: pagina de plata e deschisa
    await page.goto(PAYMENT_URL);

    // pasi
    await page.locator("#ibanField").fill("RO49AAAA1B31007593840000");
    await page.locator("#amountField").fill("100");
    await page.locator("#pinField").fill("1234");
    await page.locator("#payBtn").click();

    // rezultat asteptat
    await expect(page.locator("#message")).toBeVisible();
    await expect(page.locator("#message")).toContainText("Plată confirmată către RO49AAAA1B31007593840000.");
    await expect(page.locator("#message")).toHaveClass(/success/);
    await expect(page.locator("#logList li")).toHaveCount(1);
    await expect(page.getByText("Nicio plată încă.")).not.toBeVisible();

});

// bug 4
test.fail("TC3 - dublu click pe 'Confirma plata' ", async ({ page }) => {
    // preconditii:  pagina de plata e deschisa 
    await page.goto(PAYMENT_URL);

    // pasi
    await page.locator("#ibanField").fill("RO49AAAA1B31007593840000");
    await page.locator("#amountField").fill("100");
    await page.locator("#pinField").fill("1234");
    await page.locator("#payBtn").click();
    await expect.soft(page.locator("#payBtn")).toBeDisabled();
    await page.locator("#payBtn").click();

    // rezultat asteptat
    await expect.soft(page.locator("#logList li")).toHaveCount(1);
    await expect(page.locator("#message")).toContainText("Plată confirmată către RO49AAAA1B31007593840000.");

});