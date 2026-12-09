import http from "k6/http";
import { check, sleep } from "k6";

const BASE = "http://localhost:3000";

// Smoke test: putina incarcare, scurt. Nu cauta limita (aia e stress.js),
// doar confirma ca API-ul raspunde corect si repede dupa fiecare schimbare.
// Ruleaza in CI, la fiecare push: daca pica un prag, k6 iese cu cod 99 -> run rosu.
export const options = {
    vus: 2,
    duration: "10s",
    thresholds: {
        http_req_duration: ["p(95)<1000"],  // cerinta din api/README.md
        http_req_failed: ["rate<0.01"],
        checks: ["rate>0.99"]
    }
};

export function setup() {
    const r = http.post(
        `${BASE}/api/login`,
        JSON.stringify({ email: "client@meridian.ro", parola: "Parola123" }),
        { headers: { "Content-Type": "application/json" } }
    );
    return { token: r.json().token };
}

export default function (data) {
    const health = http.get(`${BASE}/api/health`);
    check(health, { "health 200": (r) => r.status === 200 });

    const conturi = http.get(`${BASE}/api/conturi`, {
        headers: { Authorization: `Bearer ${data.token}` }
    });
    check(conturi, { "conturi 200": (r) => r.status === 200 });

    sleep(1);
}
