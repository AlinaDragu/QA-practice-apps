import http from "k6/http";
import { check, sleep } from "k6";

export const options = {
    vus: 10,
    duration: "30s"

};

export default function () {
    const r = http.get("http://localhost:3000/api/health");

    check(r, {
        "status 200": (r) => r.status === 200 ,
        "stare ok": (r) => r.json().stare === "ok", 
    });
    sleep(1);
}