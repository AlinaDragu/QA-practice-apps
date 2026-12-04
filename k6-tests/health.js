// Primul test k6: o singură cerere GET /api/health.
// Rulează din folderul k6-tests:  k6 run health.js
// Serverul trebuie pornit înainte, în alt terminal:  node api/server.js

// k6 nu e Node: nu există require și npm. Modulele vin din k6 însuși.
import http from "k6/http";

// Funcția default = ce face un utilizator virtual (VU) la fiecare iterație.
// Fără opțiuni, k6 pornește 1 VU care o rulează o singură dată.
export default function () {
  http.get("http://localhost:3000/api/health");
}
