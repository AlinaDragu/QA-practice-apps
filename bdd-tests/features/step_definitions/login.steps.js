const { Given, When, Then, Before, After, setDefaultTimeout } = require("@cucumber/cucumber");
const { chromium, expect } = require("@playwright/test");
const path = require("path");
const fs = require("fs");
const { pathToFileURL } = require("url");

// The page under test: ../../../login/index.html, relative to this file
const LOGIN_URL = pathToFileURL(path.resolve(__dirname, "../../../login/index.html")).href;

// On the Mac we use the installed Brave; on GitHub the path does not exist,
// so Playwright falls back to its own Chromium.
const BRAVE = "/Applications/Brave Browser.app/Contents/MacOS/Brave Browser";

// Cucumber stops a step after 5 s; Playwright's expect also waits up to 5 s.
// With 15 s, a failing expect shows its own message (Expected / Received)
// instead of Cucumber's "function timed out".
setDefaultTimeout(15 * 1000);

// Runs only before scenarios tagged @ui: the API scenarios don't need a browser.
Before({ tags: "@ui" }, async function () {
  this.browser = await chromium.launch({
    executablePath: fs.existsSync(BRAVE) ? BRAVE : undefined,
    headless: !process.env.HEADED, // HEADED=1 npx cucumber-js ... to watch it
  });
  this.page = await this.browser.newPage();
});

// Runs after every @ui scenario, passed or failed: one fresh browser per scenario.
After({ tags: "@ui" }, async function () {
  await this.browser.close();
});

// TODO 1: Given Ana Pop opens the login page
Given("Ana Pop opens the login page", async function () {
  await this.page.goto(LOGIN_URL)
})


// TODO 2: When she logs in with email {string} and password {string}
When("she logs in with email {string} and password {string}", async function (email, password) {
  await this.page.locator("#emailField").fill(email);
  await this.page.locator("#passwordField").fill(password);
  await this.page.locator("#loginBtn").click();
})

// TODO 3: Then she sees the message {string}
Then("she sees the message {string}", async function (message){
  await expect(this.page.locator("#message")).toHaveText(message)
})

