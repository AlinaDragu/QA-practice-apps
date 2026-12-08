import http from "k6/http";
import { check, sleep } from "k6";

const BASE = "http://localhost:3000";

export const options = {
    // In loc de vus + duration: un profil de incarcare in trepte.
    // Fiecare treapta = { duration: cat dureaza, target: la cati VU ajungi la finalul ei }
    stages: [
        { duration: "10s", target: 10 },   // 1. urci la 10 VU
        { duration: "5s",  target: 300 },  // 2. valul: în 5 s sari la 300
        { duration: "10s", target: 300 },  // 3. stai 10 s la 300
        { duration: "5s",  target: 10 },   // 4. în 5 s cobori la 10
        { duration: "10s", target: 10 },   // 5. stai 10 s la 10 (își revine?)
    ],
    thresholds: {
        http_req_duration: ["p(95)<1000"],
        http_req_failed: ["rate<0.01"]
    }
};

// Ruleaza o singura data, inainte de VU-uri: login -> token
export function setup() {
    const r = http.post(
        `${BASE}/api/login`,
        JSON.stringify({ email: "client@meridian.ro", parola: "Parola123" }),
        { headers: { "Content-Type": "application/json" } }
    );
    return { token: r.json().token };
}

export default function (data) {
    const r = http.get(`${BASE}/api/conturi`, {
        headers: { Authorization: `Bearer ${data.token}` }
    });

    check(r, { "status 200": (r) => r.status === 200 });

    sleep(1);
}
