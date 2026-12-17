const { Given, When, Then, Before } = require("@cucumber/cucumber");
const assert = require("node:assert");

const BASE_URL = "http://localhost:3000";

// The steps say "account 102", but the API wants the IBAN, so we look it up here.
const IBAN = {
  101: "RO55MERI0000000000000101",
  102: "RO28MERI0000000000000102",
};

Given("Ana Pop is logged in", async function () {
  const raspuns = await fetch(BASE_URL + "/api/login", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email: "client@meridian.ro", parola: "Parola123" }),
  });
  const date = await raspuns.json();
  this.token = date.token;
});

// Written once, used for both Given and Then lines: Cucumber ignores the keyword.
Given("account {int} has a balance of {float} RON", async function (cont, sold) {
  const raspuns = await fetch(BASE_URL + "/api/conturi/" + cont, {
    headers: { Authorization: "Bearer " + this.token },
  });
  const date = await raspuns.json();
  assert.strictEqual(date.sold, sold);
});

// TODO 1: When she transfers {float} RON from account {int} to account {int}
When("she transfers {float} RON from account {int} to account {int}", async function (suma, contSursa, contDestinatie) {
  this.raspuns = await fetch(BASE_URL + "/api/transferuri", {
    method: "POST",
    headers: { "Content-Type": "application/json",
                Authorization: "Bearer " + this.token},
    body: JSON.stringify({ contSursa: contSursa, ibanDestinatie: IBAN[contDestinatie], suma: suma}),
  })
});

// TODO 2: When she transfers {float} RON from account {int} to IBAN {string}
When("she transfers {float} RON from account {int} to IBAN {string}", async function (suma, contSursa, ibanDestinatie) {
  this.raspuns = await fetch(BASE_URL + "/api/transferuri", {
    method: "POST",
    headers: { "Content-Type": "application/json",
                Authorization: "Bearer " + this.token},
    body: JSON.stringify({contSursa: contSursa, ibanDestinatie: ibanDestinatie, suma: suma})
  })
});

// TODO 3: Then the transfer is accepted with status {int}
Then("the transfer is accepted with status {int}", function (status) {
  assert.strictEqual(this.raspuns.status, status)
})


Before(async function(){
  await fetch(BASE_URL + "/api/reset",{
    method: "POST",
  })
})