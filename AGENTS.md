# AGENTS.md

Navodila za delo agentov v repozitoriju SuperTutor.

## 1. Namen projekta

SuperTutor je spletna aplikacija za načrtovanje in dogovarjanje tutorskih ur na Fakulteti za elektrotehniko, računalništvo in informatiko (FERI).

Glavne vloge:

- **študent** – registracija s fakultetnim e-poštnim naslovom, pregled prostih terminov, oddaja zahteve in odpoved termina;
- **tutor** – označevanje dostopnosti, potrjevanje ali zavračanje zahtev, priprava na srečanje in pisanje zapiskov;
- **koordinator** – predvidena vloga za upravljanje sistema; v trenutni implementaciji je večinoma še neuresničena.

Projekt je MVP. Izven obsega so plačila, mobilna aplikacija in integracija s fakultetnim informacijskim sistemom.

## 2. Arhitektura

- **Backend:** Node.js z Express 5, skupni sistem modulov (CommonJS).
- **Frontend:** strežniško generirane strani z EJS. Ni ločenega REST API-ja, Reacta ali frontend builda.
- **Baza:** SQLite prek `better-sqlite3`; klici so sinhroni.
- **Avtentikacija:** seje prek `express-session`; gesla so zgoščena z `bcryptjs`.
- **Vstopna točka:** `backend/app.js`, ki ob zagonu naloži `backend/models/migracija.js`.
- **Migracije:** idempotentne tabele `CREATE TABLE IF NOT EXISTS`; ni verzioniranih migracij.
- **Vzorec:** `routes/` sprejmejo zahtevo, `models/` vsebujejo SQL in poslovno logiko, `views/` so EJS predloge.
- **Strežnik:** privzeto teče na `http://localhost:3000`; port je zapisan v `backend/app.js`.
- **Testna baza:** pot se nastavi z okoljsko spremenljivko `SUPERTUTOR_DB_PATH`.

## 3. Struktura repozitorija

```text
supertutor/
├── AGENTS.md
├── README.md
├── .github/workflows/ci-cd.yml
├── backend/
│   ├── app.js                  # vstopna točka Express strežnika
│   ├── Dockerfile / eslint.config.js / package.json
│   ├── database.sqlite         # lokalna baza, ne commitati
│   ├── models/                 # database.js, migracija.js, seed.js, uporabnik.js, predmet.js, termin.js, zapisek.js, obvestilo.js
│   ├── routes/                 # auth.js, student.js, termini.js
│   ├── views/                  # EJS predloge
│   └── test/                   # termin.test.js, views.test.js
├── docs/                       # dokumenti 01–07, adr/, wireframes/
└── frontend/                   # prazen; samo .gitkeep
```

Mapa `frontend/` ne vsebuje aplikacije. Vsa frontend koda je v `backend/views/`.

## 4. Ukazi

Ukazi se izvajajo v mapi `backend/`.

```bash
cd backend
npm install                 # namestitev odvisnosti
node app.js                 # zagon na http://localhost:3000
npm run lint                # ESLint
npm test                    # node --test
npm run test:coverage       # c8 + node --test
npm run build               # sintaktično preverjanje z node --check
```

Docker:

```bash
docker build -t supertutor ./backend
docker run -p 3000:3000 supertutor
```

`models/seed.js` ni samodejno klican iz `app.js`. Če so potrebni testni podatki, se zažene ročno z `node models/seed.js`.

## 5. Dokumentacija

Pred spremembami preberi ustrezno dokumentacijo:

- **Uporabniške zgodbe in acceptance criteria:** `docs/05-uporabniske-zgodbe.md` – preberi pred vsako spremembo uporabniškega toka ali funkcionalnosti.
- **Funkcionalnosti in obseg:** `docs/02-funkcionalnosti-in-obseg.md` – preveri, ali je funkcionalnost v MVP ali izven obsega.
- **Podatkovni model:** `docs/03-podatkovni-model.md` – preberi pred spremembami entitet ali poizvedb.
- **Arhitektura in tehnološki sklad:** `docs/04-arhitektura-in-tehnoloski-sklad.md` – preberi pred večjimi tehničnimi odločitvami.
- **Arhitekturne odločitve:** `docs/adr/` – preberi relevantne ADR-je pred spremembo arhitekture, avtentikacije, baze ali namestitve.
- **Pregled projekta:** `docs/07-pregled-projekta.md` – preveri dejanski status implementacije.
- **Wireframes:** `docs/06-wireframes.md` – preberi pred spremembami videza ali poteka zaslonov.

Za novo pomembno arhitekturno odločitev uporabi predlogo `docs/adr/adr-template.md` in dodaj nov ADR.

## 6. Konvencije

- Domena, funkcije, poti, sporočila in testi so v **slovenščini** (`najdiPoId`, `ustvariDostopnost`, `caka_potrditev`).
- JavaScript uporablja `camelCase`, baza `snake_case`.
- Statusi termina: `prost`, `caka_potrditev`, `potrjen`.
- Način izvedbe: `v_zivo`, `online`.
- Vloge: `student`, `tutor`, `koordinator`.
- Uporabljaj CommonJS (`require`, `module.exports`), ne ES modulov brez dogovora.
- Routerji naj bodo tanki; SQL in poslovna logika sodita v `models/`.
- Obrazci ob napaki ponovno izrišejo predlogo s `{ napaka, podatki }`.
- Nove tabele dodaj v `backend/models/migracija.js`, nove predloge v `backend/views/`, teste v `backend/test/`.
- Ohranjaj obstoječe slovenske nazive in stil kode; ne uvajaj novega sloga brez potrebe.

## 7. Preverjanje pred zaključkom

Pred zaključkom vsake spremembe obvezno zaženi:

```bash
cd backend
npm run lint
npm test
```
OpenCode uporablja plugin `.opencode/plugins/eslint-hook/index.js`, ki po urejanju datotek z orodji edit, write ali patch samodejno zažene `npm run lint` v mapi backend.
Če je bila spremenjena logika pokritosti ali testi, po potrebi zaženi tudi `npm run test:coverage`. Če ukaza zaradi okolja ni mogoče izvesti, to jasno navedi v poročilu.

## 8. Zaščitene datoteke in odločitve

Brez izrecne potrditve uporabnika ne spreminjaj:

- `backend/models/migracija.js`;
- datotek v `.github/workflows/`;
- `backend/Dockerfile` in konfiguracij okolja;
- obstoječih arhitekturnih odločitev iz `docs/adr/`.

Za takšno spremembo najprej pojasni razlog, počakaj na potrditev in po potrebi pripravi nov ADR.

## 9. Varnostna pravila

- Ne beri, ne izpisuj in ne razkrivaj skrivnosti iz `.env` ali drugih konfiguracijskih datotek.
- Ne spreminjaj, ne briši in ne commitaj `backend/database.sqlite`.
- Ne izvajaj `git push --force` ali drugih uničujočih git ukazov.
- Ne izvajaj nevarnih ukazov za brisanje (npr. `rm -rf` nad projektnimi ali sistemskimi mapami).
- Ne dodajaj `node_modules/`, `coverage/`, `.env` ali lokalnih baz v git.
- Ne odpiraj na novo produkcijskih skrivnosti ali nastavitev brez izrecnega dovoljenja.
- OpenCode uporablja opencode.jsonc za varnostna dovoljenja.
- Branje občutljivih datotek (.env, zasebni ključi) je blokirano.
- Spreminjanje občutljivih datotek je blokirano.
- Nevarni ukazi, kot so rm -rf, git push --force in git reset --hard, so blokirani.
- Izvajanje ostalih ukazov zahteva odobritev uporabnika.
- OpenCode uporablja `opencode.jsonc` za varnostna dovoljenja in ESLint hook za samodejno preverjanje kode po urejanju datotek.

## 10. Prepovedane spremembe brez potrditve

Brez izrecne potrditve uporabnika in ustreznega ADR-ja ne uvajaj:

- Reacta ali drugega frontend ogrodja;
- TypeScripta;
- ločenega REST API-ja ali nove arhitekture;
- nove podatkovne baze ali zamenjave SQLite;
- drugačnega načina avtentikacije.

Projekt ostaja pri obstoječi arhitekturi: Express + EJS + SQLite + seje.
