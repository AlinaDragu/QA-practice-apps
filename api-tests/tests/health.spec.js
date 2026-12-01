const { test, expect } = require("@playwright/test");

test("TC1 - serverul răspunde la /api/health", async ({ request }) => {
  // Pași: trimitem cererea
  const response = await request.get("/api/health");

  // Rezultat așteptat: 200 și body-ul { "stare": "ok" }
  expect(response.status()).toBe(200);
  const body = await response.json();
  expect(body.stare).toBe("ok");
});
