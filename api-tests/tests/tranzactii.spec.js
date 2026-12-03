const { test, expect } = require("@playwright/test");

async function getToken(request) {
  const response = await request.post("/api/login", {
    data: { email: "client@meridian.ro", parola: "Parola123" },
  });

  const body = await response.json();
  return body.token;

}

test.beforeEach(async ({ request }) => {
  await request.post("/api/reset");
});

test("TC1 - forma raspunsului", async ({ request }) => {
    // pasi
    const token = await getToken(request);
    const response = await request.get("/api/conturi/101/tranzactii", {
    headers: { Authorization: `Bearer ${token}` },
  });

  // rezultat asteptat
  expect(response.status()).toBe(200);
  const body = await response.json();

  expect(body).toMatchObject({
    contId: 101,
    numar: 6,
    tranzactii: expect.any(Array)
  })

  expect(body.tranzactii[0]).toMatchObject({
    id: expect.any(String),
    data: expect.any(String),
    descriere: expect.any(String),
    suma: expect.any(Number),
    tip: expect.any(String)
  });
});


test("TC2 - timp de raspuns cont curent", async ({ request }) => {
    // pasi 
    const token = await getToken(request);
    const start = Date.now();
    const response = await request.get("/api/conturi/101/tranzactii", {
    headers: { Authorization: `Bearer ${token}` },
  });
    const durata = Date.now() - start;

    // rezultat asteptat
    expect(response.status()).toBe(200);
    expect(durata).toBeLessThan(1000);
});


// bug 8
test.fail("TC3 - timp de raspuns cont economii", async ({ request }) => {
    // pasi
    const token = await getToken(request);
    const start = Date.now();
    const response = await request.get("/api/conturi/102/tranzactii", {
        headers: { Authorization: `Bearer ${token}` }
    })
    const durata = Date.now() -  start;

    // rezultat asteptat
    expect(response.status()).toBe(200);
    expect(durata).toBeLessThan(1000);
});