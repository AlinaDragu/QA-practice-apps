const { When, Then } = require("@cucumber/cucumber");
const assert = require("node:assert");

const BASE_URL = "http://localhost:3000";

// "Ana Pop is logged in" and the Before reset live in transfer.steps.js:
// Cucumber loads every file in step_definitions, so they work here too.

// TODO 1: When she opens her beneficiaries list
When("she opens her beneficiaries list", async function () {
  this.raspuns = await fetch(BASE_URL + "/api/beneficiari", {
    headers: { Authorization: "Bearer " + this.token}
  })
});
// TODO 2: Then she sees these beneficiaries:   (the step gets a dataTable)
Then("she sees these beneficiaries:", async function (dataTable) {
    const date = await this.raspuns.json()
    const asteptat = dataTable.hashes();
    const actual = date.beneficiari.map((b) => ({ nume: b.nume, iban: b.iban, alias: b.alias }));
    assert.deepStrictEqual(actual, asteptat)
});
