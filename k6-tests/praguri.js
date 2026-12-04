import http from "k6/http";
import { check, sleep } from "k6";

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
    const r = http.get("http://localhost:3000/api/health");

    check(r, {
        "status 200": (r) => r.status === 200 ,
        "stare ok": (r) => r.json().stare === "ok"
    });
    sleep(1);
}