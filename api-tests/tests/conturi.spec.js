const { test, expect } = require("@playwright/test");

async function getToken(request) {
  const response = await request.post("/api/login", {
    data: { email: "client@meridian.ro", parola: "Parola123" },
  });

  const body = await response.json();
  return body.token;

}

test("TC1 - conturile clientului", async ({ request }) => {

    // pasi 
    const token = await getToken(request);
    const response = await request.get("/api/conturi", {
        headers: { Authorization: `Bearer ${token}`},
    });

    // rezultat asteptat
    expect(response.status()).toBe(200);
    const body = await response.json();
    expect(body.conturi).toHaveLength(2);
    expect(body.conturi[0].sold).toBe(2500);
    expect(body.conturi[1].tip).toBe("economii");

});


test("TC2 - fara token", async ({ request }) => {
    // pasi
    const response = await request.get("/api/conturi");

    // rezultat asteptat
    expect(response.status()).toBe(401);
});


test("TC3 - token invalid", async ({ request }) => {
    // pasi 
    const response = await request.get("/api/conturi", {
        headers: { Authorization: "Bearer abc"},
    });
    
    // rezultat asteptat
    expect(response.status()).toBe(401);
    const body = await response.json();
    expect(body.eroare).toBe("Neautentificat. Trimite un token valid în headerul Authorization.");
});

test("TC4 - un cont anume", async ({ request }) => {

    // pasi
   const token = await getToken(request);
    const response = await request.get("/api/conturi/101", {
        headers: { Authorization: `Bearer ${token}`},
    }); 

    // rezultat asteptat
    expect(response.status()).toBe(200);
    const body = await response.json();
    expect(body.id).toBe(101);
    expect(body.tip).toBe("curent");
    expect(body.sold).toBe(2500);

});

// bug 5
test.fail("TC5 - contul altui client", async ({ request }) => {

    // pasi
    const token = await getToken(request);
    const response = await request.get("/api/conturi/201", {
        headers: { Authorization: `Bearer ${token}`},
    }); 


    // rezultat asteptat
    expect(response.status()).toBe(403);
    const body = await response.json();
    expect(body.eroare).toBe("Nu ai acces la acest cont.");

});


test("TC6 - cont inexistent", async ({ request }) => {

    // pasi 
    const token = await getToken(request);
    const response = await request.get("/api/conturi/999", {
        headers: { Authorization: `Bearer ${token}`},
    }); 

    // rezultat asteptat
    expect(response.status()).toBe(404);
    const body = await response.json();
    expect(body.eroare).toBe("Cont inexistent.");
});