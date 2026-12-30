const path = require("path");
const fs = require("fs");
const { pathToFileURL } = require("url");
const { Builder, By, until, Select , Key} = require("selenium-webdriver");
const chrome = require("selenium-webdriver/chrome");
const PaginaRezervare = require("./pages/PaginaRezervare");

// Legătura cu pagina testată: ../register/index.html, relativ la acest fișier
const BOOKING_URL = pathToFileURL(path.resolve(__dirname, "../booking/index.html")).href;
const BRAVE = "/Applications/Brave Browser.app/Contents/MacOS/Brave Browser";

let driver;
let pagina;

beforeAll(async () => {
  const optiuni = new chrome.Options();
  // Pe Mac folosim Brave; pe GitHub (Ubuntu) Brave nu există, așa că Selenium găsește singur Chrome.
  if (fs.existsSync(BRAVE)) {
    optiuni.setChromeBinaryPath(BRAVE);
    // Brave se închide brusc dacă driverul îi trimite setarea --test-type=webdriver,
    // așa că îi spunem driverului să n-o mai trimită.
    optiuni.excludeSwitches("test-type");
  }
  // Brave rulează ascuns, fără fereastră pe ecran.
  // Ca să-l vezi, pune HEADED=1 în fața comenzii: HEADED=1 npx jest register
  if (!process.env.HEADED) optiuni.addArguments("--headless=new");
  driver = await new Builder().forBrowser("chrome").setChromeOptions(optiuni).build();
  pagina = new PaginaRezervare(driver);
});

afterAll(async () => {
  await driver.quit();
});

beforeEach(async () => {
  await driver.get(BOOKING_URL);
});

// bug 2 – suprataxa de weekend pusă pe sâmbătă + duminică, nu vineri + sâmbătă
test.failing("TC1 - pretul camerei pentru un weekend (vineri + sambata)", async () => {
    // preconditii: pagina e deschisa cu valorile implicite : Standard, 
    // 2 adulți, check-in 18.12.2026 (vineri), check-out 20.12.2026.

    // rezultat asteteptat:
    const pret = await pagina.pretCamera();
    expect(pret).toBe("720,00 RON");
});

// bug 17 - dublu click pe rezerva creeaza mai multe rezervari
test.failing("TC2 - dublu click pe 'Rezerva' creeaza o singura rezervare", async () => {
  // preconditii: pagina e deschisa cu valorile implicite: Standard, 2 adulti, 0 copii, check-in 18.12.2026,
  // check-out 20.12.2026
  // In "Rezervarile mele" sunt 3 rezervari

  // pasi
  await pagina.completeazaContact("AnaMaria", "ana.maria12@yahoo.com", "0734543756");
  await pagina.apasaRezerva();
  await pagina.apasaRezerva();

  // rezultat asteptat
  const mesaj = await driver.findElement(By.id("msg"));
  await driver.wait(until.elementTextContains(mesaj,"confirmată"),5000);
  await driver.sleep(500);
  const rezervari = await pagina.numarRezervari();
  expect(rezervari).toBe(4);

});

// bug 10 – anularea cu exact 2 zile înainte păstrează prima noapte
test.failing("TC3 - anularea la exact 2 zile", async () => {
  // preconditii: pagina e deschisa : "azi" e joi 10.12.2026 si 
  // rezervare RZ-1002 (Standard, 12.12–14.12.2026, total 680,00 RON) are check-in-ul peste exact 2 zile

  // pasi 
  
  await pagina.anuleaza("RZ-1002")

  // rezultat asteptat
  const mesaj = await driver.findElement(By.id("msg"));
  await driver.wait(until.elementTextContains(mesaj, "Rezervarea RZ-1002 a fost anulată."), 5000);
  const rambursat = await pagina.totalRambursat();
  expect(rambursat).toBe("680,00 RON");
});

// bug 11 - anularea de doua ori dubleaza 'totalul rambursat'
test.failing("TC4 - anularea de doua ori nu dubleaza 'Totalul rambursat' ", async () => {
  // preconditii: pagina e deschisa: "azi" e joi, 10.12.2026
  // rezervarea RZ-1004 (Standard, 05.01-08.01.2027, totalul 865,00 RON) e confirmata
  // "totalul rambursat" este 0,00 RON

  // pasi
  await pagina.anuleaza("RZ-1004")
  await pagina.anuleaza("RZ-1004")

  // rezultat asteptat
  const ramburs = await pagina.totalRambursat();
  expect(ramburs).toBe("865,00 RON");


});

// bug 1 - rezervare de 0 nopti e acceptata 
test.failing("TC5 - o rezervare de 0 nopti e respinsa", async () => {
  // preconditii: pagina e deschisa cu valorile implicite: Standard, 2 adulti, check-in 18.12.2026
  // in "rezervarile mele" sunt 3 rezervari

  // pasi
  await pagina.alegeDate("12122026", "12122026");
  await pagina.completeazaContact("AnaMaria", "ana.maria12@yahoo.com", "0734543756");
  await pagina.apasaRezerva();

  // rezultat asteptat
  await driver.sleep(1500);
  const rezervarileMele = await pagina.numarRezervari();
  expect(rezervarileMele).toBe(3);

});

//bug 13 - micul dejun nu apare in rezumat
test.failing("TC6 - micul dejun bifat apare imediat in rezumat", async () => {
  // preconditii: pagina e deschisa cu valorile implicite: Standard, 2adulti, 0 copii, check-in 18.12.2026,
  // check-out 20.12.2026
  // "Mic dejun inclus" nebifat, iar in rezumat randul "Mic dejun" arata 0,00 RON


  // pasi
  await pagina.bifeazaMicDejun();

  // rezultat asteptat
  const micDejun = await pagina.pretMicDejun();
  expect(micDejun).toBe("160,00 RON");

});

// bug 12 - emailul 'ana@' nu e respins
test.failing("TC7 - emailul 'ana@' e respins", async () => {
  // preconditii: pagina e deschisa cu valorile implicite: Standard, 2 adulti, check-in 18.12.2026,
  // check-out 20.12.2026
  // sub campul "Email" nu apare niciun mesaj

  // pasi
  await pagina.completeazaContact("AnaMaria", "ana@", "0734543756");
  await pagina.apasaRezerva();

  // rezultat asteptat
  const mesajAlert = await pagina.mesajEroare("errEmail");
  expect(mesajAlert).toBe("Introdu o adresă de email validă.");
});


test.each([
  // [caz, nume, email, telefon , idMesaj, mesajAsteptat]
  ["email fara @", "AnaMaria", "ana", "0734543756", "errEmail", "Introdu o adresă de email validă."],
  ["email gol", "AnaMaria", "", "0734543756", "errEmail", "Introdu o adresă de email validă."],
  ["telefon cu 11 cifre", "AnaMaria", "ana.maria12@yahoo.com", "07345437561", "errPhone", "Telefonul trebuie să fie de forma 07xxxxxxxx."],
  ["nume cu 1 caracter", "A", "ana.maria12@yahoo.com", "0734543756", "errName", "Numele trebuie să aibă între 2 și 50 de caractere."],
  ["nume cu 51 de caractere", "AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA", "ana.maria12@yahoo.com", "0734543756", "errName", "Numele trebuie să aibă între 2 și 50 de caractere."]

])("TC8 - %s e respins", async (caz, nume, email, telefon, idMesaj, mesajAsteptat) => {
  // preconditii: pagina e deschisa cu valorile implicite
  // sub campurile de contact nu apare niciun mesaj

  // pasi
  await pagina.completeazaContact(nume, email, telefon);
  await pagina.apasaRezerva();

  // rezultat asteptat
  const mesajA = await pagina.mesajEroare(idMesaj);
  expect(mesajA).toBe(mesajAsteptat);
});


// bug 19 -  telefon cu 9 cifre acceptat
test.failing.each([
  ["telefon cu 9 cifre", "AnaMaria", "ana.maria12@yahoo.com", "073454375", "errPhone", "Telefonul trebuie să fie de forma 07xxxxxxxx."]

])("TC9 - %s e respins", async (caz, nume, email, telefon,idMesaj,mesajAsteptat) => {
  // preconditii: pagina e deschisa cu valorile implicite
  // sub campurile de contact nu apare niciun mesaj

  // pasi
  await pagina.completeazaContact(nume, email, telefon);
  await pagina.apasaRezerva();

  // rezultat asteptat
  const mesajA = await pagina.mesajEroare(idMesaj);
  expect(mesajA).toBe(mesajAsteptat);
});


test("TC10 - Deluxe cu 5 persoane e respinsa", async () => {
  // preconditii: pagina deschisă, cu datele implicite (18.12–20.12.2026)

  // pasi
  await pagina.alegeCamera("deluxe");
  await pagina.alegePersoane("2", "3");
  await pagina.completeazaContact("AnaMaria", "ana.maria12@yahoo.com", "0734543756");
  await pagina.apasaRezerva();

  // rezultat asteptat
  const mesajAlert = await pagina.mesajEroare("errGuests");
  expect(mesajAlert).toBe("Camera Deluxe: maxim 4 persoane.");
});

// bug 8 - camera Standard accepta 3 adulti
test.failing("TC11 - Standard cu 3 adulti e respinsa", async () => {
  // preconditii: pagina e deschisa cu valorile implicite

  // pasi
  await pagina.alegePersoane("3", "0");
  await pagina.completeazaContact("AnaMaria", "ana.maria12@yahoo.com", "0734543756");
  await pagina.apasaRezerva();

  // rezultat asteptat
  const mesajAlert = await pagina.mesajEroare("errGuests");
  expect(mesajAlert).toBe("Camera Standard: maxim 2 adulți și 3 persoane în total.");
});