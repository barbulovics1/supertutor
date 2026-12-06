# Naloge: US-16 – Preklic še nepotrjene zahteve

Vse spodnje naloge so bile izvedene v okviru implementacije US-16. Statusi so navedeni za sledenje specifikacijskemu toku.

## Pregled nalog

| ID | Naloga | Status |
|---|---|---|
| T-01 | Priprava specifikacije in načrta | ✅ Opravljeno |
| T-02 | Poizvedba za čakajoče zahteve študenta | ✅ Opravljeno |
| T-03 | Transakcijski preklic z obvestilom in rollbackom | ✅ Opravljeno |
| T-04 | Izvoz novih funkcij iz modela | ✅ Opravljeno |
| T-05 | Poti za prikaz in preklic zahteve | ✅ Opravljeno |
| T-06 | Predloga za moje zahteve | ✅ Opravljeno |
| T-07 | Povezave v obstoječih pogledih in pregledu | ✅ Opravljeno |
| T-08 | Testi modela | ✅ Opravljeno |
| T-09 | Testi pogledov | ✅ Opravljeno |
| T-10 | Posodobitev dokumentacije | ✅ Opravljeno |
| T-11 | Končno preverjanje kakovosti | ✅ Opravljeno |

---

## T-01 – Priprava specifikacije in načrta

**Cilj:** dokumentirati uporabniško zgodbo, poslovna pravila, sprejemne kriterije, tehnični načrt in naloge.

**Datoteke:**

- `docs/specs/001-preklic-nepotrjene-zahteve/spec.md`
- `docs/specs/001-preklic-nepotrjene-zahteve/plan.md`
- `docs/specs/001-preklic-nepotrjene-zahteve/tasks.md`

**Način preverjanja:**

- pregled, da so dokumentirani vsi AC iz US-16;
- pregled, da so opisani model, poti, pogledi, transakcija in varnost;
- preveritev, da se dokumenti sklicujejo na dejansko implementacijo.

---

## T-02 – Poizvedba za čakajoče zahteve študenta

**Cilj:** študentu omogočiti prikaz samo lastnih zahtev v statusu `caka_potrditev`, skupaj s podatki o predmetu in tutorju.

**Datoteka:**

- `backend/models/termin.js`

**Implementacija:**

- funkcija `najdiCakajoceZahteveStudenta(studentId)`;
- `JOIN` na `predmet` in `uporabnik` (tutor);
- filtra `student_id = ?` in `status = 'caka_potrditev'`;
- razvrščanje po `datum, zacetek`.

**Način preverjanja:**

```bash
cd backend
npm test -- --test-name-pattern="čakajoče zahteve izbranega"
```

Pričakovano: test »vrne samo čakajoče zahteve izbranega študenta« uspe.

---

## T-03 – Transakcijski preklic z obvestilom in rollbackom

**Cilj:** preklicati zahtevo in obvestiti tutorja kot eno atomsko operacijo.

**Datoteka:**

- `backend/models/termin.js`

**Implementacija:**

- `prekliciZahtevoTransakcija` prek `db.transaction`;
- branje termina z pogoji `id`, `student_id`, `caka_potrditev`;
- `UPDATE` na `prost` in čiščenje podatkov o zahtevi;
- `obvestilo.ustvari(t.tutor_id, besedilo)` znotraj transakcije;
- `prekliciZahtevo` z `try/catch` in splošno napako.

**Način preverjanja:**

```bash
cd backend
npm test -- --test-name-pattern="prekli"
```

Pričakovano: uspešni so testi za uspešen preklic, potrjeno zahtevo, tujega študenta, dvojni preklic, neobstoječo zahtevo in rollback ob napaki obvestila.

Dodatno ročno:

1. ustvariti zahtevo v statusu `caka_potrditev`;
2. preklicati jo;
3. preveriti, da je termin `prost` in da je v `obvestilo` en zapis za tutorja.

---

## T-04 – Izvoz novih funkcij iz modela

**Cilj:** omogočiti uporabo funkcij v usmerjevalniku.

**Datoteka:**

- `backend/models/termin.js`

**Implementacija:**

- v `module.exports` dodana `najdiCakajoceZahteveStudenta` in `prekliciZahtevo`.

**Način preverjanja:**

```bash
cd backend
node -e "const t=require('./models/termin'); console.log(typeof t.najdiCakajoceZahteveStudenta, typeof t.prekliciZahtevo)"
```

Pričakovano: `function function`.

---

## T-05 – Poti za prikaz in preklic zahteve

**Cilj:** dodati HTTP poti za seznam in preklic.

**Datoteka:**

- `backend/routes/student.js`

**Implementacija:**

- `GET /student/zahteve`;
- `POST /student/zahteve/:id/preklici`;
- zaščita z `zahtevajStudenta`;
- uspeh preusmeri na `/student/zahteve`;
- neuspeh ponovno izriše predlogo z napako.

**Način preverjanja:**

- `npm run lint` v `backend`;
- ročni preizkus v brskalniku:
  - prijava kot študent,
  - obisk `/student/zahteve`,
  - oddaja obrazca za preklic,
  - preveritev preusmeritve in sporočila ob napaki.

---

## T-06 – Predloga za moje zahteve

**Cilj:** prikazati seznam čakajočih zahtev in obrazec za preklic.

**Datoteka:**

- `backend/views/moje-zahteve.ejs`

**Implementacija:**

- prikaz termina, tutorja, predmeta, tem, načina izvedbe in lokacije oziroma kontakta;
- obrazec `POST /student/zahteve/:id/preklici`;
- prazno stanje in prikaz napake;
- povezave na sorodne študentske strani.

**Način preverjanja:**

```bash
cd backend
npm test -- --test-name-pattern="moje-zahteve|zahteve študenta|povezava do mojih zahtev"
```

Pričakovano: testi izrisa predloge, praznega stanja in povezav uspejo.

---

## T-07 – Povezave v obstoječih pogledih in pregledu

**Cilj:** omogočiti odkritje strani `/student/zahteve`.

**Datoteke:**

- `backend/app.js`
- `backend/views/moji-termini.ejs`
- `backend/views/seznam-tutorjev.ejs`

**Implementacija:**

- povezava »Moje zahteve« v študentskem pregledu;
- povezavi na seznamu potrjenih terminov in seznamu tutorjev.

**Način preverjanja:**

```bash
cd backend
npm test -- --test-name-pattern="povezava do mojih zahtev"
```

Pričakovano: test preveri `href="/student/zahteve"` na obeh predlogah.

---

## T-08 – Testi modela

**Cilj:** pokriti uspešne in neuspešne scenarije preklica.

**Datoteka:**

- `backend/test/termin.test.js`

**Dodani testi:**

1. preklic še nepotrjene zahteve in obvestilo tutorju;
2. ne prekliče že potrjene zahteve;
3. ne prekliče zahteve drugega študenta;
4. ne prekliče dvakrat iste zahteve;
5. ne prekliče neobstoječe zahteve;
6. ob napaki obvestila preklic v celoti razveljavi;
7. vrne samo čakajoče zahteve izbranega študenta.

**Način preverjanja:**

```bash
cd backend
npm test
```

Pričakovano: vsi testi uspejo, vključno s sedmimi novimi testi za US-16.

---

## T-09 – Testi pogledov

**Cilj:** preveriti izris nove predloge in povezav.

**Datoteka:**

- `backend/test/views.test.js`

**Dodani testi:**

1. predloga `moje-zahteve.ejs` je v seznamu glavnih predlog;
2. pravilno prikaže čakajoče zahteve s povezavo za preklic;
3. prikaže prazno stanje in napako;
4. povezava do mojih zahtev je vidna na sorodnih straneh.

**Način preverjanja:**

```bash
cd backend
npm test
```

Pričakovano: vsi testi pogledov uspejo.

---

## T-10 – Posodobitev dokumentacije

**Cilj:** uskladiti projektno dokumentacijo z implementacijo.

**Datoteke:**

- `docs/05-uporabniske-zgodbe.md`
- `docs/02-funkcionalnosti-in-obseg.md`
- `docs/07-pregled-projekta.md`
- `docs/specs/001-preklic-nepotrjene-zahteve/spec.md`
- `docs/specs/001-preklic-nepotrjene-zahteve/plan.md`
- `docs/specs/001-preklic-nepotrjene-zahteve/tasks.md`

**Implementacija:**

- dodana US-16 z AC;
- dopolnjena vloga študenta in funkcionalnost 12;
- US-16 označena kot izpolnjena;
- dodani specifikacijski dokumenti.

**Način preverjanja:**

- pregled dokumentov;
- preveritev, da se številke in imena ujemajo z implementacijo;
- preveritev, da so v specifikaciji navedeni vsi AC in varnostne zahteve.

---

## T-11 – Končno preverjanje kakovosti

**Cilj:** potrditi, da spremembe ne pokvarijo obstoječe funkcionalnosti.

**Datoteke:** vse spremenjene datoteke implementacije in dokumentacije.

**Način preverjanja:**

```bash
cd backend
npm run lint
npm test
npm run test:coverage
npm run build
```

Pričakovano:

- ESLint brez napak in opozoril;
- vsi testi uspešni;
- pokritost `termin.js` vključuje novo funkcionalnost;
- sintaktično preverjanje uspe.

**Rezultat ob zaključku implementacije:**

- `npm run lint` – uspešno;
- `npm test` – 36/36 testov uspešnih;
- `npm run test:coverage` – 36/36, `termin.js` 98,16 % stavkov;
- `npm run build` – uspešno.

---

## Sledenje sprejemnim kriterijem

| AC | Naloge | Dokaz |
|---|---|---|
| AC-1 | T-02, T-05, T-06 | Test »vrne samo čakajoče zahteve izbranega študenta« in test izrisa predloge |
| AC-2 | T-03, T-05 | Test »prekliče še nepotrjena zahteva in obvesti tutorja« |
| AC-3 | T-03 | Preverjanje zapisa v `obvestilo` v modelnem testu |
| AC-4 | T-03 | Testi za potrjeno, tujo in neobstoječo zahtevo |
| AC-5 | T-03 | Test »ne prekliče dvakrat iste zahteve« |
| AC-6 | T-03 | Test »ob napaki obvestila preklic zahteve v celoti razveljavi« |
| AC-7 | T-05 | Middleware `zahtevajStudenta` in ročni preizkus |

## Opombe

- Specifikacijski dokumenti so bili zapisani po implementaciji na podlagi predhodno pregledanega načrta.
- Programska koda, testi in projektna dokumentacija so bili spremenjeni v okviru implementacije US-16.
- Naloge ne vključujejo commita ali pusha.