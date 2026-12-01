const { defineConfig } = require("@playwright/test");

// Teste de API: fără browser. Playwright trimite cereri HTTP direct la server.
module.exports = defineConfig({
  testDir: "tests",
  reporter: [["list"], ["html", { open: "never" }]],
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
