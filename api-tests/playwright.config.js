const { defineConfig } = require("@playwright/test");

// Teste de API: fără browser. Playwright trimite cereri HTTP direct la server.
module.exports = defineConfig({
  testDir: "tests",
  reporter: [["list"], ["html", { open: "never" }]],
  // Un singur worker: toate testele folosesc același server și aceleași date.
  // POST /api/reset (în beforeEach) șterge datele și tokenurile, iar în paralel
  // ar strica testele din alt fișier care rulează în același timp.
  workers: 1,
  use: {
    // Adresa serverului, scrisă o singură dată. În teste scrii doar "/api/...".
    baseURL: "http://localhost:3000",
  },
  // Pornește singur Meridian Bank API înainte de teste și îl oprește după.
  // Dacă serverul rulează deja (de exemplu pentru Postman), îl folosește pe acela.
  webServer: {
    command: "node ../api/server.js",
    url: "http://localhost:3000/api/health",
    reuseExistingServer: !process.env.CI,
  },
});
