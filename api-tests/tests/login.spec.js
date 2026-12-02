const { test, expect } = require("@playwright/test");

test("TC1 - login valid", async ({ request }) => {
  // Pasi
  const response = await request.post("/api/login", {
    data: { email: "client@meridian.ro", parola: "Parola123" },
  });

  // Rezultat asteptat
    expect(response.status()).toBe(200);
    const body = await response.json();
    expect(body.tip).toBe("Bearer");
    expect(body.token).toBeTruthy();
    expect(body.expiraIn).toBe(900);
    expect(body.utilizator.nume).toBe("Ana Pop");
});


test("TC2 - parola gresita", async ({ request }) => {
  // Pasi
  const response = await request.post("/api/login", {
    data: { email: "client@meridian.ro", parola: "Parola999" },
  });

  // Rezultat asteptat
    expect(response.status()).toBe(401);
    const body = await response.json();
    expect(body.eroare).toBe("Email sau parolă greșită.");
});


test("TC3 - parola lipsa", async ({ request }) => {
  // Pasi
  const response = await request.post("/api/login", {
    data: { email: "client@meridian.ro" },
  });

  // Rezultat asteptat
    expect(response.status()).toBe(400);
    const body = await response.json();
    expect(body.eroare).toBe("Emailul și parola sunt obligatorii.");
});

// bug 1
test.fail("TC4 - email inexistent", async ({ request }) => {
  // Pasi
  const response = await request.post("/api/login", {
    data: { email: "nimeni@meridian.ro", parola:"Parola123" },
  });

  // Rezultat asteptat
    expect(response.status()).toBe(401);
    const body = await response.json();
    expect(body.eroare).toBe("Email sau parolă greșită.");
});

// bug 2
test.fail("TC5 - raspunsul nu contine parola", async ({ request}) => {
  // pasi
  const response = await request.post("/api/login", {
    data: { email: "client@meridian.ro", parola:"Parola123" },
  });

  // rezultat asteptat
  expect(response.status()).toBe(200);
  const body = await response.json();
  expect(body.utilizator).not.toHaveProperty("parola");

});