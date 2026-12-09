# Raport de performanță — stress test, Meridian Bank API

**Data:** 2026-12-09
**Autor:** Alina Dragu

## 1. Mediu

- Calculator: Mac mini, 10 nuclee, 16 GB RAM
- Serverul și k6 rulează pe: acelasi calculator(localhost)
- Versiuni (Node, k6): Node v24.18.0, k6 v2.4.0
- Date de test: datele initiale ale API-ului ,utilizatorul client@meridian.ro

## 2. Ce am testat

- Endpoint: GET /api/conturi
- Tip de test: stress test (creștem încărcarea în trepte, peste nivelul normal, ca să găsim limita API-ului)
- Profil (VU, durată, sleep): 5 rulari separate de cate 20 s , cu 50 / 100 / 500 / 1000 / 2000 VU ; fara sleep; toti VU pornesc deodata(fara stages)
- Praguri (de unde vin): p(95) < 1000 ms (cerința din api/README.md); erori < 1% (limita aleasă de noi)

## 3. Rezultate

| VU | req/s | med | p(95) | max | http_req_failed | praguri |
|---|---|---|---|---|---|---|
| 50 | 59408.376328/s |...| 1.46ms |...| 0.00% |  ✓ |
| 100 | 59186.286233/s |...|  2.88ms |...| 0.00% |  ✓ |
| 500 | 51844.280327/s |...|  13.41ms |...|  0.00% | ✓ | 
| 1000 | 50153.398562/s |...| 26.04ms |...| 0.01%| ✓ |
| 2000 | 36812.456324/s  |...| 37.32ms |...| 0.20% | ✓ |

## 4. Observații

- req/s nu mai creste de la 50 VU(~ 59408/s) ; peste, scade pana la 36812/s la 2000 VU
- p(95) creste de la 1.46ms (50VU) la 37.32ms(2000VU), din cauza cozii de asteptare care se formeaza
- de la 1000 VU apar primele erori de conexiune (dial: i/o timeout), 0.01% la 1000 si 0.20% la 2000 VU, sub pragul de 1%
- k6 si serverul ruleaza pe acelasi calculator, deci scaderea req/s la 2000 VU poate veni în parte de la k6, nu de la server

## 5. Verdict
PASS pana la 2000 VU: pragurile (p95 < 1 s, erori < 1%) au fost respectate la toate treptele

Capacitatea e de aproximativ 59.000 req/s , atinsa de la 50 VU; peste, timpul de raspuns creste si apar
primele erori de conexiune , dar fara sa depaseasca pragurile.

Cifrele sunt orientative, fiindca k6 si serverul folosesc aceleasi procesoare.