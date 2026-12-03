const { test , expect } = require("@playwright/test");

async function getToken(request) {
  const response = await request.post("/api/login", {
    data: { email: "client@meridian.ro", parola: "Parola123" },
  });

  const body = await response.json();
  return body.token;

}

test.describe("Beneficiari", () => {

    test.beforeEach( async ({ request }) => {
    await request.post("/api/reset");
  });

  test("TC1 - flux complet: adaug, modific, sterg", async ({ request }) => {
    // bug 14, 16, 17
    test.fail();
    const token = await getToken(request);
    const headers = { Authorization: `Bearer ${token}` };

    // 1. ADAUG
    const r1 = await request.post("/api/beneficiari", {
        headers: headers,
        data: { nume: "George Popa", iban:"RO66BACX0000001234567890", alias: "Frate"}
    })
    expect.soft(r1.status()).toBe(201);
    const creat = await r1.json();
    expect.soft(creat).toMatchObject({
        id: expect.any(Number), nume: "George Popa", iban: "RO66BACX0000001234567890", alias: "Frate"
    })
    const id = creat.id;

    // 2.Modific doar alias ul 
    const r2 = await request.patch(`/api/beneficiari/${id}`, {
      headers: headers ,
      data: { alias: "Fratele" }
  });
    
    expect.soft(r2.status()).toBe(200);
    const body = await r2.json();
    expect.soft(body).toMatchObject({
      id: expect.any(Number), nume: "George Popa", iban: "RO66BACX0000001234567890", alias: "Fratele"
      })
    
    // 3. Citesc lista si caut beneficiarul meu
    const r3 = await request.get("/api/beneficiari", { headers: headers});
    const lista = await r3.json();
    const gasit = lista.beneficiari.find((b) => b.id === id);
    expect.soft(gasit).toMatchObject({
      nume: "George Popa", iban: "RO66BACX0000001234567890", alias: "Fratele"
    })

    // 4. STERG
    const r4 =  await request.delete(`/api/beneficiari/${id}` , { headers: headers});
    const sters = await r4.json();
    expect.soft(r4.status()).toBe(200);
    expect.soft(sters.mesaj).toBe("Beneficiar șters.");

    // 5. CITESC din nou
    const r5 = await request.get("/api/beneficiari", { headers: headers});
    const lista2 = await r5.json();
    const citit = lista2.beneficiari.find((b) => b.id === id);
    expect.soft(citit).toBeUndefined();

    // 6. STERG din nou 
    const r6 = await request.delete(`/api/beneficiari/${id}` , { headers: headers});
    expect.soft(r6.status()).toBe(404);
  });

});