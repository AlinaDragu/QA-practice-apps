import http from "k6/http";
import { check, group, sleep } from "k6";

const BASE = "http://localhost:3000";

export const options = {
    vus: 5,
    duration: "30s",
    thresholds: {
        http_req_duration: ["p(95)<1000"],
        http_req_failed: ["rate<0.01"],
        checks: ["rate>0.99"]
    }
};

// O singura data, inainte de VU-uri: datele revin la starea initiala
// (contul 101 are din nou 2500 lei, oricate transferuri ai facut la rularea trecuta)
export function setup() {
    http.post(`${BASE}/api/reset`);
}

// O iteratie = un client care intra in aplicatie si face 4 pasi, cu pauze intre ei
export default function () {
    let token; // declarat aici, ca sa se vada si in afara grupului "1. login"

    group("1. login", function () {
        const r = http.post(
            `${BASE}/api/login`,
            JSON.stringify({ email: "client@meridian.ro", parola: "Parola123" }),
            { headers: { "Content-Type": "application/json" } }
        );
        check(r, { "login 200": (r) => r.status === 200 });
        token = r.json().token;
    });
    sleep(1);

    const auth = { Authorization: `Bearer ${token}` };

    // TODO 1: group "2. conturi" -> GET /api/conturi cu headerul auth + check "conturi 200"
    group("2. conturi", function() {
        const r = http.get(`${BASE}/api/conturi`, 
            { headers: auth });
        check(r, { "conturi 200": (r) => r.status === 200 });   
    });

    sleep(1);

    // TODO 2: group "3. istoric" -> GET /api/conturi/101/tranzactii cu headerul auth + check "istoric 200"
    group("3. istoric", function () {
        const r = http.get(`${BASE}/api/conturi/101/tranzactii`,
            { headers: auth});
        check(r, { "istoric 200": (r) => r.status === 200 });
    });

    sleep(1);

    const transfer = {
        contSursa: 101,
        ibanDestinatie: "RO31BTRL0123456789012345", // beneficiarul "Mama"
        suma: 1,
        descriere: "test k6"
    };

    // TODO 3: group "4. transfer" -> POST /api/transferuri cu body-ul de mai sus + check "transfer 201"
    // Headere: si Content-Type, si Authorization (ca la login + ca la conturi, in acelasi obiect)
    group("4. transfer", function () {
        const r = http.post(`${BASE}/api/transferuri`,
            JSON.stringify(transfer),
            { headers: {
                "Content-Type": "application/json",
                Authorization: `Bearer ${token}`
            } });
        check(r, { "transfer 201": (r) => r.status === 201 });
        if (r.status !== 201) console.log(r.status, r.body);
    });


    sleep(1);
}
