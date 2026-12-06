# Tehnični načrt: US-16 – Preklic še nepotrjene zahteve

## 1. Povzetek

Funkcionalnost je implementirana v obstoječi arhitekturi:

- Node.js + Express 5,
- strežniško generirane EJS strani,
- SQLite prek `better-sqlite3` (sinhroni klici),
- sejna avtentikacija,
- CommonJS moduli.

Ni bilo sprememb migracij, podatkovnega modela, Dockerja, CI cevovoda ali načina avtentikacije.

## 2. Podatkovni model

Uporabljeni so obstoječi stolpci tabele `termin`:

| Stolpec | Uporaba pri preklicu |
|---|---|
| `id` | identifikacija termina |
| `tutor_id` | prejemnik obvestila |
| `student_id` | preverjanje lastništva; ob preklicu se nastavi na `NULL` |
| `predmet_id` | ob preklicu se nastavi na `NULL` |
| `datum`, `zacetek`, `konec` | prikaz in besedilo obvestila |
| `status` | pogoj `caka_potrditev`; ob preklicu se nastavi na `prost` |
| `teme`, `nacin_izvedbe`, `lokacija_kontakt` | ob preklicu se nastavijo na `NULL` |

Tabela `obvestilo` se uporablja za obvestilo tutorju. Nova tabela ali migracija nista potrebni.

## 3. Spremembe modela – `backend/models/termin.js`

### 3.1 `najdiCakajoceZahteveStudenta(studentId)`

Namen: vrne samo zahteve prijavljenega študenta, ki še čakajo na potrditev.

Poizvedba:

- izbere `termin.*`;
- doda `predmet.naziv AS predmet_naziv`;
- doda `uporabnik.ime AS tutor_ime` in `uporabnik.priimek AS tutor_priimek`;
- filtrira `termin.student_id = ?` in `termin.status = 'caka_potrditev'`;
- rezultate razvrsti po `datum, zacetek`.

S tem seznam ne more prikazati zahtev drugega študenta ali že potrjenih zahtev.

### 3.2 `prekliciZahtevoTransakcija`

Namen: izvede preklic in obvestilo kot eno atomsko operacijo.

Koraki:

1. V transakciji se prebere termin z vsemi pogoji:
   - `termin.id = ?`,
   - `termin.student_id = ?`,
   - `termin.status = 'caka_potrditev'`.
2. Če termin ne obstaja ali pogoji niso izpolnjeni, se vrne `{ uspeh: false }` brez sprememb.
3. Izvede se `UPDATE termin`, ki:
   - nastavi `status = 'prost'`,
   - počisti `student_id`, `predmet_id`, `teme`, `nacin_izvedbe`, `lokacija_kontakt`,
   - ponovno preveri `id`, `student_id` in `status` v pogoju `WHERE`.
4. Če `changes === 0`, se vrne `{ uspeh: false }`.
5. Ustvari se obvestilo tutorju prek `obvestilo.ustvari(t.tutor_id, besedilo)`.
6. Vrne se `{ uspeh: true }`.

Besedilo obvestila vsebuje ime in priimek študenta ter datum in uro termina.

### 3.3 `prekliciZahtevo(terminId, studentId)`

Javna funkcija ovije transakcijo v `try/catch`:

- ob uspehu vrne rezultat transakcije;
- ob izjemi vrne `{ uspeh: false, napaka: 'Zahteve ni bilo mogoče preklicati.' }`.

Funkciji sta izvoženi v `module.exports`.

## 4. Obravnavanje SQLite transakcije in rollbacka

`better-sqlite3` ponuja sinhrono funkcijo `db.transaction(fn)`. Transakcija se izvede kot ena enota:

- vsi `SELECT`, `UPDATE` in `INSERT` znotraj transakcije so del iste transakcije;
- če katerikoli klic vrže izjemo, se transakcija samodejno razveljavi (rollback);
- če se funkcija zaključi brez izjeme, se spremembe potrdijo (commit).

Ker je `obvestilo.ustvari(...)` znotraj transakcije, napaka pri vstavljanju obvestila razveljavi tudi predhodni `UPDATE` termina. Tako ne nastane nedosledno stanje, kjer bi bil termin sproščen, obvestilo pa ne bi bilo ustvarjeno.

Zunanji `try/catch` v `prekliciZahtevo` poskrbi, da napaka ne pride do Express usmerjevalnika kot neobravnavana izjema. Uporabnik prejme neuspeh, baza pa ostane v stanju pred poskusom preklica.

Pomembno: transakcija ne nadomešča pogojev v `WHERE`. Tudi znotraj transakcije se preverjata lastništvo in status, zato je zaščita pred nedovoljenim preklicem dvojna.

## 5. Spremembe poti – `backend/routes/student.js`

### 5.1 `GET /student/zahteve`

- Zaščita: `zahtevajStudenta`.
- Prebere `termin.najdiCakajoceZahteveStudenta(req.session.uporabnik.id)`.
- Izriše predlogo `moje-zahteve` s podatki `{ zahteve, napaka: null }`.

### 5.2 `POST /student/zahteve/:id/preklici`

- Zaščita: `zahtevajStudenta`.
- Iz seje vzame `studentId`; ID termina iz URL-ja se posreduje modelu skupaj s `studentId`.
- Pokliče `termin.prekliciZahtevo(req.params.id, studentId)`.
- Ob neuspehu ponovno prebere čakajoče zahteve in izriše `moje-zahteve` z napako:
  »Zahteve ni mogoče preklicati, ker ne obstaja ali ne čaka več na potrditev.«
- Ob uspehu preusmeri na `/student/zahteve` (PRG – Post/Redirect/Get).

Usmerjevalnik ostaja tanek; vsa poslovna logika in preverjanja so v modelu.

## 6. Spremembe pogledov

### 6.1 Nova predloga `backend/views/moje-zahteve.ejs`

Prikaže:

- naslov »Moje zahteve«;
- povezave na moje termine, iskanje tutorja in odjavo;
- morebitno napako;
- prazno stanje, če ni čakajočih zahtev;
- seznam zahtev s terminom, tutorjem, predmetom, temami, načinom izvedbe in lokacijo oziroma kontaktom;
- obrazec `POST /student/zahteve/:id/preklici` z gumbom »Prekliči zahtevo«.

Vsi dinamični podatki se izpisujejo z `<%= ... %>`, kar jih v EJS privzeto ubeži.

### 6.2 Povezave v obstoječih pogledih

Dodane so povezave »Moje zahteve« v:

- `backend/app.js` – študentski pregled;
- `backend/views/moji-termini.ejs`;
- `backend/views/seznam-tutorjev.ejs`.

Povezave omogočajo odkrivanje nove strani brez ročnega vnosa URL-ja.

## 7. Varnost in preverjanje

| Področje | Ukrep |
|---|---|
| Avtentikacija | Middleware `zahtevajStudenta` preveri sejo in vlogo `student`. |
| Avtorizacija | Model preverja `student_id`; ID iz obrazca sam po sebi ne zadostuje. |
| Stanje | Preklic je dovoljen samo ob `status = 'caka_potrditev'`. |
| SQL | Parametrizirane poizvedbe; brez lepljenja vhodov v SQL. |
| XSS | EJS ubežni izpis dinamičnih vrednosti. |
| Atomskost | `db.transaction` in rollback ob napaki obvestila. |
| Napake | Splošno uporabniško sporočilo brez notranjih podrobnosti. |
| Metoda | Sprememba stanja samo prek `POST`; uspeh preusmeri z PRG. |
| CSRF | V projektu še ni uveden; priporočena nadgradnja za vse obrazce. |

Dodatno preverjanje na ravni poti:

- neobstoječ ali tuj ID se obravnava enako kot neveljavna zahteva;
- ponoven preklic vrne neuspeh in ne ustvari novega obvestila;
- neuspeh ne razkrije, ali termin obstaja pri drugem študentu.

## 8. Načrt testiranja

### 8.1 Model – `backend/test/termin.test.js`

Preveriti je treba:

1. uspešen preklic sprosti termin in počisti podatke;
2. uspešen preklic ustvari natanko eno obvestilo tutorju;
3. preklica potrjene zahteve ni mogoče izvesti;
4. preklica zahteve drugega študenta ni mogoče izvesti;
5. dvojni preklic ne uspe in ne ustvari drugega obvestila;
6. preklic neobstoječe zahteve ne uspe;
7. ob napaki obvestila se celoten preklic razveljavi;
8. seznam vrne samo čakajoče zahteve izbranega študenta.

### 8.2 Pogledi – `backend/test/views.test.js`

Preveriti je treba:

1. predloga `moje-zahteve.ejs` se uspešno izriše;
2. prikaže podatke o tutorju, predmetu in temah;
3. vsebuje pravilno pot za preklic;
4. prikaže prazno stanje in napako;
5. povezava `/student/zahteve` je prisotna na sorodnih straneh.

### 8.3 Ročni preizkus

1. Prijaviti se kot študent.
2. Oddati zahtevo za prost termin.
3. Odpreti `/student/zahteve` in preveriti prikaz.
4. Preklicali zahtevo ter preveriti, da je termin ponovno prost.
5. Prijaviti se kot tutor in preveriti obvestilo.
6. Poskusiti preklicali isto zahtevo še enkrat in preveriti napako.

## 9. Spremembe dokumentacije

- `docs/05-uporabniske-zgodbe.md` – dodana US-16 in sprejemni kriteriji.
- `docs/02-funkcionalnosti-in-obseg.md` – dopolnjena vloga študenta in dodana funkcionalnost 12.
- `docs/07-pregled-projekta.md` – US-16 označena kot izpolnjena.
- `docs/specs/001-preklic-nepotrjene-zahteve/` – ta specifikacija, načrt in naloge.

## 10. Preverjanje in kakovost

Ob zaključku je treba v mapi `backend` izvesti:

```bash
npm run lint
npm test
npm run test:coverage   # po potrebi
npm run build           # neobvezno sintaktično preverjanje
```

Pričakovani rezultat:

- ESLint brez napak in opozoril;
- vsi testi uspešni;
- pokritost modela `termin.js` vključuje novo funkcijo, razen obrambnih vej, ki jih testi ne izvajajo.

## 11. Tveganja in omejitve

| Tveganje | Obravnava |
|---|---|
| Hkratna potrditev in preklic | SQL pogoji in sinhroni dostop do SQLite preprečijo dvojno spremembo v enem procesu. |
| Napaka pri obvestilu | Transakcija razveljavi tudi spremembo termina. |
| CSRF | Trenutno ni implementiran; priporočena nadgradnja za produkcijo. |
| Podvojena oddaja obrazca | Status `caka_potrditev` onemogoči drugi preklic in dodatno obvestilo. |
| Razkritje obstoja tuje zahteve | Enako splošno sporočilo za neobstoječo in tujo zahtevo. |
