const { test, expect } = require("@playwright/test");
const path = require("path");
const { pathToFileURL } = require("url");

// Legătura cu pagina testată: ../../login/index.html, relativ la acest fișier
const LOGIN_URL = pathToFileURL(path.resolve(__dirname, "../../login/index.html")).href;


async function login(page, email, parola){
  await page.locator("#emailField").fill(email);
  await page.locator("#passwordField").fill(parola);
  await page.locator("#loginBtn").click();
};




test.describe("Login", () => {

  test.beforeEach( async ({ page }) => {
    await page.goto(LOGIN_URL);
  });


  test("TC1 - autentificare valida", async ({ page }) => {
  // Precondiții: pagina de login e deschisă
  
  // Pași
  await login(page, "client@meridian.ro", "Parola123")

  // Rezultat așteptat
  await expect(page.locator("#message")).toHaveText("Autentificare reușită. Te redirecționăm...");
});


// bug 1
test.fail("TC2 - autentificare fara email introdus", async ({ page }) => {
  // Precondiții: pagina de login e deschisă (în beforeEach)
  
  // Pasi
  await login(page, "", "Parola123")

  // Rezultat asteptat
  const mesaj = page.locator("#message");
  await expect(mesaj).toHaveText("Adresa de email este obligatorie.");
  await expect(mesaj).toHaveClass(/error/);
});


// bug 2
test.fail("TC3 - autentificare cu parola gresita", async ({ page }) => {
  // Precondiții: pagina de login e deschisă (în beforeEach)


  // Pasi
  await login(page, "client@meridian.ro", "Parola999")


  // Rezultat asteptat
  const mesajp = page.locator("#message");
  await expect(mesajp).toHaveText("Parola introdusă este greșită.");
  await expect(mesajp).toHaveClass(/error/);
});


test("TC4 - Pagina de login afișează elementele principale", async ({ page }) => {
  // preconditii: pagina de login e deschisa (in beforeEach)
  


  //  pasi: niciunul , doar deschidem pagina
  
  // rezultat asteptat
  const titlu = page.getByRole("heading", { name: "Bine ai revenit" });
  await expect(titlu).toBeVisible();

  const buton = page.getByRole("button", { name: "Autentificare"});
  await expect(buton).toBeVisible();

  const link = page.getByRole("link", { name: "Ai uitat parola?" });
  await expect(link).toBeVisible();

  const contDemo = page.getByText("Cont demo: client@meridian.ro / Parola123");
  await expect(contDemo).toBeVisible();

});


// bug 9
test.fail("TC5 - Autentificare validă cu locatori după etichetă", async ({ page }) => {
  // preconditii: pagina de login e deschisa (in beforeEach)

   // Pasi
  await page.getByLabel("Adresă de email").fill("client@meridian.ro", { timeout: 5000 });
  await page.getByLabel("Parolă").fill("Parola123");
  await page.getByRole("button", { name: "Autentificare" }).click();

  // Rezultat asteptat
  const mesajj = page.locator("#message");
  await expect(mesajj).toHaveText("Autentificare reușită. Te redirecționăm...");

});

test("TC6 - Autentificare cu email inexistent", async ({ page }) => {
  // preconditii: pagina de login e deschisa (in beforeEach)

  // Pasi
  await login(page, "alt@meridian.ro", "Parola123")

  // Rezultat asteptat
  await expect(page.locator('#message')).toContainText('Cont inexistent.');

});

// TC7 - același test, cu date diferite
const date = [
  { email: "nimeni@meridian.ro",    parola: "Parola123", mesaj: "Cont inexistent.",        bug: null },
  { email: "client@meridian.ro",    parola: "",          mesaj: "Parola este obligatorie.", bug: 1 },
  { email: "client@meridian.ro'--", parola: "abc123",    mesaj: "Cont inexistent.",        bug: 4 },
];

for (const rand of date) {
  test(`TC7 - login invalid cu ${rand.email} / ${rand.parola}`, async ({ page }) => {

    test.fail(rand.bug !== null, `bug ${rand.bug}`);
    //pasi 
    await login(page, rand.email, rand.parola);


    // rezultat asteptat
    await expect(page.locator('#message')).toHaveText(rand.mesaj);
    await expect(page.locator('#message')).toHaveClass(/error/);

  })
};




});


