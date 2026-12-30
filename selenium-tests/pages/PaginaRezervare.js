const { By, Select } = require("selenium-webdriver");

class PaginaRezervare {
    constructor(driver) {
        this.driver = driver;
    }

    async anuleaza(id) {
        // click pe "Anuleaza" la rezervarea cu acest id
        await this.driver.findElement(By.css(`button[data-id='${id}']`)).click();
    }

    async totalRambursat() {
        // returneaza textul de la "Total rambursat"
        return await this.driver.findElement(By.id("refundTotal")).getText();
    }

    async completeazaContact(nume, email, telefon) {
        await this.driver.findElement(By.id("name")).sendKeys(nume);
        await this.driver.findElement(By.id("email")).sendKeys(email);
        await this.driver.findElement(By.id("phone")).sendKeys(telefon);
    }

    async apasaRezerva() {
        await this.driver.findElement(By.id("bookBtn")).click();
    }

    async numarRezervari() {
        const rezervari = await this.driver.findElements(By.css("#bookingList li"));
        return rezervari.length ;
    }

    async pretCamera() {
        const pret = await this.driver.findElement(By.id("sRoom")).getText();
        return pret ;
    }

    async alegeDate(checkIn, checkOut) {
        await this.driver.findElement(By.id("checkIn")).sendKeys(checkIn);
        await this.driver.findElement(By.id("checkOut")).sendKeys(checkOut);
    }

    async bifeazaMicDejun() {
        await this.driver.findElement(By.id("breakfast")).click();
    }

    async pretMicDejun() {
        const micDejun = await this.driver.findElement(By.id("sBreakfast")).getText();
        return micDejun ; 
    }

    async mesajEroare(idMesaj) {
        const mesajAlert = await this.driver.findElement(By.id(idMesaj)).getText();
        return mesajAlert ;
    }

    async alegeCamera(camera) {
        const cameraTip = new Select(await this.driver.findElement(By.id("roomType")));
        await cameraTip.selectByValue(camera);
    }

    async alegePersoane(adulti, copii) {
        const adult = new Select(await this.driver.findElement(By.id("adults")));
        await adult.selectByVisibleText(adulti);

        const copil = new Select(await this.driver.findElement(By.id("children")));
        await copil.selectByVisibleText(copii);
    }
}

module.exports = PaginaRezervare;