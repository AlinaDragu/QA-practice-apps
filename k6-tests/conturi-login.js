import http from "k6/http";
import { check, sleep} from "k6";

const BASE = "http://localhost:3000";

export const options = {
    vus: 10,
    duration: "10s",
    thresholds: {
        http_req_duration: ["p(95)<1000"],
        http_req_failed: ["rate<0.01"],
        checks: ["rate>0.99"]
    }
};

export default function () {
    const login = http.post(
        `${BASE}/api/login`,
        JSON.stringify({ email: "client@meridian.ro", parola: "Parola123" }),
        { headers: { "Content-type": "application/json" }}
    )
    
    const token = login.json().token;
    const r = http.get(`${BASE}/api/conturi`, {
        headers: { Authorization: `Bearer ${token}`}
    });

    check(r, {
        "status 200": (r) => r.status === 200 ,
        "2 conturi": (r) => r.json().conturi.length === 2
    });
    sleep(1);
}