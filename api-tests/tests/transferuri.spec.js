const { test, expect } = require("@playwright/test");

async function getToken(request) {
  const response = await request.post("/api/login", {
    data: { email: "client@meridian.ro", parola: "Parola123" },
  });

  const body = await response.json();
  return body.token;

}



test.describe("Transferuri", () => {

  test.beforeEach( async ({ request }) => {
    await request.post("/api/reset");
  });

  test("TC1 - transfer intre conturile mele", async ({ request }) => {
    // pasi 
    const token = await getToken(request);
    const response = await request.post("/api/transferuri", {
      headers: { Authorization: `Bearer ${token}` },
      data: { contSursa: 101, ibanDestinatie: "RO28MERI0000000000000102", suma: 100 },
    });

    // rezultat asteptat
    expect(response.status()).toBe(201);
    const body = await response.json();
    expect(body.soldNou).toBe(2400);

    const cont101 = await request.get("/api/conturi/101", {
      headers: { Authorization: `Bearer ${token}` },
    });
    const body101 = await cont101.json();
    expect(body101.sold).toBe(2400);

    const cont102 = await request.get("/api/conturi/102", {
      headers: { Authorization: `Bearer ${token}` },
    });
    const body102 = await cont102.json();
    expect(body102.sold).toBe(10100);
  });


  test("TC2 - transfer catre alta banca", async ({ request }) => {

    // pasi
    const token = await getToken(request);
    const response = await request.post("/api/transferuri", {
        headers: { Authorization: `Bearer ${token}` },
        data: { contSursa: 101, ibanDestinatie: "RO66BACX0000001234567890", suma: 500 }
    });

    // rezultat asteptat

    expect(response.status()).toBe(201);
    const body = await response.json();
    expect(body.soldNou).toBe(2000);

    const cont101 = await request.get("/api/conturi/101", {
      headers: { Authorization: `Bearer ${token}` },
    });
    const body101 = await cont101.json();
    expect(body101.sold).toBe(2000);

  });

  test("TC3 - fonduri insuficiente", async ({ request }) => {

    // pasi
    const token = await getToken(request);
    const response = await request.post("/api/transferuri", {
        headers: { Authorization: `Bearer ${token}`},
        data: { contSursa:101, ibanDestinatie: "RO28MERI0000000000000102", suma: 3000 }
    });

    // rezultat asteptat 
    expect(response.status()).toBe(400);
    const body = await response.json();
    expect(body.eroare).toBe("Fonduri insuficiente.");
    const cont101 = await request.get("/api/conturi/101", {
        headers: { Authorization: `Bearer ${token}` }
    });
    const body101 = await cont101.json();
    expect(body101.sold).toBe(2500);
  });

  // array date cu 6 obiecte
  const date = [
    { suma: -500, status: 400, mesaj: "Suma trebuie să fie un număr mai mare decât 0.", bug: 9 },
    { suma: 0, status: 400, mesaj: "Suma trebuie să fie un număr mai mare decât 0.", bug: 9 },
    { suma: 2499.99, status: 201, mesaj: null , bug: null },
    { suma: 2500, status: 201, mesaj: null , bug: 10 },
    { suma: 2500.01, status: 400, mesaj: "Fonduri insuficiente.", bug: null },
    { suma: "abc", status: 400, mesaj: "Suma trebuie să fie un număr mai mare decât 0.", bug: 11 },

  ];

  for (const rand of date) {
    test(`TC4 - suma ${rand.suma}`, async ({ request }) => {
      test.fail(rand.bug !== null, `bug ${rand.bug}`);
      // pasi
      const token = await getToken(request);
      const response = await request.post("/api/transferuri", {
        headers: { Authorization: `Bearer ${token}` },
        data: { contSursa: 101, ibanDestinatie: "RO66BACX0000001234567890", suma: rand.suma }
      });

      expect(response.status()).toBe(rand.status);

      if (rand.mesaj) {
        const body = await response.json();
        expect(body.eroare).toBe(rand.mesaj);
      }
    });
  }

  test("TC5 - aceeasi Idempotency-Key de doua ori", async ({ request }) => {
    // bug 12
    test.fail();
    const token = await getToken(request);
    const headers = { Authorization: `Bearer ${token}` , "Idempotency-Key": "test-1"};
    const date = { contSursa: 101, ibanDestinatie: "RO66BACX0000001234567890", suma: 100};

    // 1. primul transfer
    const p1 = await request.post("/api/transferuri", { headers: headers, data: date});
    expect(p1.status()).toBe(201);
    const primul = await p1.json();

    // 2. ACEEASI cerere, retrimisa
    const p2 = await request.post("/api/transferuri", { headers: headers, data: date});
    expect.soft(p2.status()).toBe(200);
    const alDoilea = await p2.json();
    expect.soft(alDoilea.id).toBe(primul.id);

    // 3. soldul: banii trebuie luati o singura data
    const cont101 = await request.get("/api/conturi/101", {
        headers: { Authorization: `Bearer ${token}` }
    });
    const body101 = await cont101.json();
    expect(body101.sold).toBe(2400);

  })



});


