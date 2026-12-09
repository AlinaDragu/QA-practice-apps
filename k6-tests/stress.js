import http from "k6/http";
import { check } from "k6";

const BASE = "http://localhost:3000";

// Fara vus si duration aici: le dai din terminal la fiecare rulare, de ex.
//   k6 run --vus 500 --duration 20s stress.js
// Asa rulezi acelasi script la 50, 100, 500, 1000, 2000 VU fara sa-l modifici.
export const options = {
    thresholds: {
        http_req_duration: ["p(95)<1000"],  // cerinta din api/README.md
        http_req_failed: ["rate<0.01"]
    }
};

// TODO 1: setup() -> login cu client@meridian.ro / Parola123 -> return { token: ... }
// (il ai deja in conturi.js)
export function setup (){
    const r = http.post(
        `${BASE}/api/login`,
        JSON.stringify({ email: "client@meridian.ro", parola: "Parola123" }),
        { headers: { "Content-type": "application/json" }}
    );
    return { token: r.json().token};
}

// TODO 2: default function (data) -> GET /api/conturi cu tokenul din data
//         + check "status 200"
// FARA sleep: la stress, fiecare VU trimite cererea urmatoare imediat ce o primeste pe cea de dinainte
   export default function (data) {
        const r = http.get(`${BASE}/api/conturi`,
            { headers: {
                "Content-Type": "application/json",
                Authorization: `Bearer ${data.token}`
            } });
        check(r, { "status 200": (r) => r.status === 200 });
    };

