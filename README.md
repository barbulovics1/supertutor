# SuperTutor

Spletna aplikacija za načrtovanje in dogovarjanje tutorskih ur na Fakulteti za elektrotehniko, računalništvo in informatiko (FERI).

## Nameščena aplikacija

Aplikacija je dostopna na povezavi:

**[SuperTutor – spletna aplikacija](https://supertutor-latest.onrender.com)**

## CI/CD cevovod

[![SuperTutor CI/CD](https://github.com/nejakasman/supertutor/actions/workflows/ci-cd.yml/badge.svg)](https://github.com/nejakasman/supertutor/actions/workflows/ci-cd.yml)

Projekt uporablja GitHub Actions za avtomatizacijo preverjanja, gradnje, testiranja in namestitve aplikacije.

Cevovod je sestavljen iz štirih faz:

1. **Lint (Preverjanje kode):** z orodjem ESLint se preverja kakovost in pravilnost izvorne kode.
2. **Build (Gradnja aplikacije):** izvede se preverjanje gradnje aplikacije, pripravi se gradbeni artefakt in zgradi Docker slika.
3. **Test (Testiranje in pokritost kode):** izvedejo se avtomatizirani testi ter ustvari poročilo o pokritosti kode, ki se shrani kot artefakt.
4. **Deploy (Namestitev aplikacije):** Docker slika se objavi v GitHub Container Registry (GHCR), nato se prek Deploy Hook sproži namestitev na platformi Render.

## Agentno programiranje

Za agentno programiranje uporabljam orodje **OpenCode**, ki omogoča delo z AI-agentom neposredno v terminalu. Za implementacijo uporabljam model **DeepSeek V4.1 Flash Free**.

### Zagon

1. Namestim OpenCode.
2. V korenski mapi projekta zaženem:

   ```bash
   opencode
   ```

3. Izberem konfigurirani model in agentu podam navodila za delo na projektu.

### Konfiguracija agenta

V projektu so uporabljene naslednje datoteke in nastavitve:

- `AGENTS.md` – vsebuje splošna navodila za agenta, opis projekta, arhitekturo, ukaze za preverjanje kode in varnostne omejitve.
- `.opencode/skills/supertutor-backend/SKILL.md` – vsebuje navodila in kontekst za delo na backendu aplikacije.
- `.opencode/skills/supertutor-testing/SKILL.md` – vsebuje navodila za pisanje in izvajanje avtomatiziranih testov.
- `opencode.jsonc` – vsebuje konfiguracijo OpenCode, dovoljenja in povezavo z MCP-strežnikom GitHub.
- `.opencode/plugins/eslint-hook/index.js` – vsebuje vtičnik, ki po spremembah datotek samodejno zažene ESLint.

### MCP

Uporabljen je GitHub MCP-strežnik, ki agentu omogoča dostop do informacij o repozitoriju GitHub. Povezava je vzpostavljena prek OAuth, zato dostopni podatki niso zapisani neposredno v konfiguracijski datoteki.

### Preverjanje kode

Agent lahko izvaja preverjanje kode in teste z ukazi:

```bash
cd backend
npm run lint
npm test
npm run test:coverage
npm run build
```

ESLint se dodatno samodejno zažene po spremembah datotek prek konfiguriranega OpenCode vtičnika.

## Tehnologije

- Frontend: HTML, CSS, JavaScript, EJS predloge
- Backend: Node.js, Express
- Podatkovna baza: SQLite
- Avtentikacija: seje, bcrypt

## Dokumentacija

Vsa projektna dokumentacija se nahaja v mapi [`docs/`](./docs):

- [Zasnova rešitve](docs/01-zasnova-resitve.md)
- [Funkcionalnosti in obseg](docs/02-funkcionalnosti-in-obseg.md)
- [Podatkovni model](docs/03-podatkovni-model.md)
- [Arhitektura in tehnološki sklad](docs/04-arhitektura-in-tehnoloski-sklad.md)
- [Uporabniške zgodbe](docs/05-uporabniske-zgodbe.md)
- [Wireframes](docs/06-wireframes.md)
- [Arhitekturne odločitve (ADR)](docs/adr)

## Lokalni zagon

1. Namesti [Node.js](https://nodejs.org/) (verzija 18 ali novejša).
2. Kloniraj repozitorij:

   ```bash
   git clone https://github.com/barbulovics1/supertutor.git
   cd supertutor/backend
   ```
3. Namesti odvisnosti:

   ```bash
   npm install
   ```
4. Zaženi strežnik:

   ```bash
   node app.js
   ```
5. Baza (`database.sqlite`) se samodejno ustvari ob prvem zagonu, skupaj z osnovnimi predmeti.
6. Aplikacija je dostopna na [http://localhost:3000](http://localhost:3000).

### Testni računi

Za lažje testiranje je na voljo testni tutor:
- E-pošta: `tutor1@student.um.si`
- Geslo: `geslo123`

Študentski račun si ustvariš prek registracije na `/registracija` (zahtevan e-poštni naslov `@student.um.si`).