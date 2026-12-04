import http from "k6/http";
import { check, sleep} from "k6";

const BASE = "http://localhost:3000";

export const options = {
    vus: 10,
    duration: "10s",
    thresholds: {
        http_req_duration: ["p(95)<1000"],
        "http_req_duration{cont:101}": ["p(95)<1000"],
        "http_req_duration{cont:102}": ["p(95)<1000"]
    }
};

// Ruleaza o singura data, inainte de Vu-uri: login -> token
export function setup (){
    const r = http.post(
        `${BASE}/api/login`,
        JSON.stringify({ email: "client@meridian.ro", parola: "Parola123" }),
        { headers: { "Content-type": "application/json" }}
    );
    return { token: r.json().token};
};

export default function (data) {
    const h = { Authorization: `Bearer ${data.token}`};
    
    const r1 = http.get(`${BASE}/api/conturi/101/tranzactii`, {
        headers: h,
        tags: { cont: "101" }
    });
    
    const r2 = http.get(`${BASE}/api/conturi/102/tranzactii`, {
        headers: h,
        tags: { cont: "102" }
    });

    check(r1, { "101 status 200": (r) => r.status === 200});
    check(r2, { "102 status 200": (r) => r.status === 200});

    sleep(1);
}


