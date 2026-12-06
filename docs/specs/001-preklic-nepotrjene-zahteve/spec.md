# Specifikacija: US-16 – Preklic še nepotrjene zahteve

## Metadata

| Podatek | Vrednost |
|---|---|
| ID specifikacije | 001-preklic-nepotrjene-zahteve |
| Uporabniška zgodba | US-16 |
| Funkcionalnost | 12 – Preklic nepotrjene zahteve |
| Uporabniška vloga | Študent |
| Status | Implementirano |
| Datum | 2026-12-06 |
| Povezana dokumentacija | `docs/05-uporabniske-zgodbe.md`, `docs/02-funkcionalnosti-in-obseg.md`, `docs/07-pregled-projekta.md` |

## 1. Namen in uporabniška zgodba

Kot študent želim preklicati zahtevo, ki je tutor še ni potrdil, da je ne čakam zaman in se termin sprosti za druge študente.

Funkcionalnost študentu omogoča pregled lastnih zahtev v stanju `caka_potrditev` in preklic posamezne zahteve. Ob uspešnem preklicu se termin vrne v stanje `prost`, vsi podatki o zahtevi se počistijo, tutor pa prejme obvestilo v aplikaciji.

## 2. Obseg

### V obsegu

- prikaz seznama študentovih zahtev, ki še čakajo na potrditev tutorja;
- prikaz podatkov o terminu, tutorju, predmetu, temah, načinu izvedbe in lokaciji oziroma kontaktu;
- preklic lastne zahteve v stanju `caka_potrditev`;
- sprostitev termina in čiščenje podatkov o zahtevi;
- obvestilo tutorju ob preklicu;
- atomska izvedba preklica in obvestila (transakcija z rollbackom);
- prikaz napake, če preklic ni mogoč.

### Izven obsega

- preklic že potrjenega termina – to ureja US-06;
- odpoved termina s strani tutorja – to ureja US-10;
- posegi koordinatorja v termine – to ureja US-15;
- obveščanje po e-pošti;
- urejanje ali ponovna oddaja preklicane zahteve;
- samodejno podaljševanje ali ponavljajoči se termini.

## 3. Poslovna pravila

| ID | Pravilo |
|---|---|
| BR-1 | Študent vidi samo svoje zahteve, ki so v statusu `caka_potrditev`. |
| BR-2 | Preklic je dovoljen samo za zahtevo, ki pripada prijavljenemu študentu. |
| BR-3 | Preklic je dovoljen samo, dokler je zahteva v statusu `caka_potrditev`. Po potrditvi ali preklicu preklic ni več mogoč. |
| BR-4 | Ob uspešnem preklicu se status termina nastavi na `prost`, polja `student_id`, `predmet_id`, `teme`, `nacin_izvedbe` in `lokacija_kontakt` pa se nastavijo na `NULL`. |
| BR-5 | Ob uspešnem preklicu tutor prejme obvestilo v tabeli `obvestilo`. |
| BR-6 | Preklic in ustvarjanje obvestila sta ena atomska operacija. Če obvestila ni mogoče shraniti, se preklic v celoti razveljavi. |
| BR-7 | Ponovni preklic iste zahteve ne spremeni podatkov in ne ustvari dodatnega obvestila. |
| BR-8 | Zahteve drugega študenta ni mogoče preklicati, tudi če študent pozna njen ID. |
| BR-9 | Preklic neobstoječe zahteve se obravnava kot neuspešen preklic brez sprememb v bazi. |
| BR-10 | Preklic je mogoče sprožiti le prek obrazca z metodo `POST`; odpiranje strani samo bere podatke. |

## 4. Sprejemni kriteriji

### AC-1 – Prikaz lastnih čakajočih zahtev

**Given** je prijavljen študent in ima vsaj eno zahtevo v statusu `caka_potrditev`
**When** odpre stran `/student/zahteve`
**Then** vidi seznam svojih čakajočih zahtev s terminom, tutorjem, predmetom, temami, načinom izvedbe in lokacijo oziroma kontaktom.

### AC-2 – Uspešen preklic

**Given** je prijavljen študent in ima zahtevo v statusu `caka_potrditev`
**When** potrdi obrazec za preklic te zahteve
**Then** se status termina spremeni v `prost`, podatki o zahtevi se počistijo, zahteva pa izgine s seznama čakajočih zahtev.

### AC-3 – Obvestilo tutorju

**Given** je preklic uspešen
**When** se preklic shrani
**Then** se v tabeli `obvestilo` ustvari obvestilo za tutorja tega termina z besedilom, ki vsebuje ime in priimek študenta ter datum in uro termina.

### AC-4 – Neuspešen preklic

**Given** je prijavljen študent
**When** poskusi preklicati zahtevo, ki je že potrjena, je pri drugem študentu, ne obstaja ali ni več v statusu `caka_potrditev`
**Then** se noben podatek v bazi ne spremeni, ne ustvari se obvestilo, uporabnik pa vidi splošno napako, da zahteve ni mogoče preklicati.

### AC-5 – Dvojni preklic

**Given** je zahteva že bila uspešno preklicana
**When** študent poskusi preklicati isto zahtevo še enkrat
**Then** drugi preklic ne uspe, status ostane `prost`, število obvestil pa ostane enako.

### AC-6 – Rollback ob napaki obvestila

**Given** je zahteva v statusu `caka_potrditev`
**When** med preklicem pride do napake pri ustvarjanju obvestila
**Then** se sprememba termina razveljavi, status ostane `caka_potrditev`, vsi podatki o zahtevi ostanejo nespremenjeni in v tabeli `obvestilo` ne ostane delni zapis.

### AC-7 – Nadzor dostopa

**Given** uporabnik ni prijavljen ali ni v vlogi študenta
**When** poskusi dostopati do `/student/zahteve` ali sprožiti preklic
**Then** je preusmerjen na prijavno stran.

## 5. Varnostne zahteve

| ID | Zahteva | Uresničitev |
|---|---|---|
| SR-1 | Dostop do seznama in preklica je dovoljen samo prijavljenemu študentu. | Middleware `zahtevajStudenta` preveri `req.session.uporabnik` in vlogo `student`. |
| SR-2 | Lastništvo zahteve se preverja na strežniku, ne na odjemalcu. | Poizvedba in `UPDATE` vsebujeta `student_id = ?`; ID iz obrazca se ne uporablja brez preverjanja lastništva. |
| SR-3 | Preklic je mogoč samo v pravilnem stanju. | Pogoj `status = 'caka_potrditev'` je del poizvedbe in `UPDATE` stavka. |
| SR-4 | Preprečena je SQL-injekcija. | Uporabljene so parametrizirane poizvedbe `better-sqlite3` (`?`). |
| SR-5 | Preprečeno je XSS-izrisovanje uporabniških podatkov. | Predloga uporablja ubežni izpis `<%= ... %>` za vse dinamične vrednosti. |
| SR-6 | Preklic in obvestilo sta atomska. | Uporabljena je transakcija `db.transaction`; napaka povzroči samodejni rollback. |
| SR-7 | Napake ne razkrivajo notranjih podrobnosti. | Uporabniku se prikaže splošno slovensko sporočilo, podrobnosti napake se ne izpišejo. |
| SR-8 | Spreminjanje stanja poteka prek `POST`. | Obrazec za preklic uporablja `method="POST"`, pot pa je `/student/zahteve/:id/preklici`. |
| SR-9 | Občutljivi ali notranji podatki se ne beležijo v odgovor ali URL. | V URL je samo ID termina; gesla in drugi občutljivi podatki niso del te funkcionalnosti. |
| SR-10 | Zaščita pred CSRF je predvidena za kasnejšo nadgradnjo. | Projekt v času implementacije nima CSRF žetonov; obrazec uporablja sejno avtentikacijo in metodo `POST`. Za produkcijsko utrjevanje je priporočena uvedba CSRF zaščite za vse obrazce. |

## 6. Odvisnosti in omejitve

- Funkcionalnost se opira na obstoječe tabele `termin`, `uporabnik`, `predmet` in `obvestilo`.
- Sprememba podatkovnega modela ali migracije ni potrebna.
- Aplikacija ostaja pri arhitekturi Express + EJS + SQLite + seje.
- Uporabniški vmesnik je strežniško generiran; ločen REST API ni uveden.
- Obvestilo je samo v aplikaciji, ne po e-pošti.
