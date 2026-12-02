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












});