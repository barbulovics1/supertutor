---
name: supertutor-backend
description: Navodila za razvoj in spreminjanje backend funkcionalnosti v projektu SuperTutor z Node.js, Express, EJS in SQLite.
---

# SuperTutor Backend Development

## Pred začetkom
- Preberi AGENTS.md.
- Preveri relevantno uporabniško zgodbo v docs/05-uporabniske-zgodbe.md.
- Preveri povezane arhitekturne odločitve v docs/adr/.
- Preglej obstoječe modele in route datoteke, preden dodajaš nove.

## Arhitektura
- Projekt uporablja Node.js, Express, EJS in SQLite.
- Uporablja se CommonJS (require/module.exports).
- Poslovna logika naj bo čim bolj ločena od HTTP rout.
- Uporabljaj obstoječe modele in vzorce projekta.
- Ne uvajaj novih ogrodij ali arhitekturnih sprememb brez odobritve.

## Podatkovna baza
- Za dostop do SQLite uporabljaj better-sqlite3.
- Upoštevaj obstoječe poimenovanje tabel in stolpcev.
- Ne spreminjaj migracij brez izrecne odobritve uporabnika.
- Ne spreminjaj lokalne baze ali testnih podatkov po nepotrebnem.

## Implementacija
- Uporabljaj obstoječe seje in preverjanje uporabniških vlog.
- Vhodne podatke validiraj na backendu.
- Upoštevaj varnost in pravice uporabnikov.
- Ohraniti moraš združljivost z obstoječimi funkcionalnostmi.
- Funkcionalnosti zunaj MVP-ja so dovoljene, če jih uporabnik izrecno zahteva.

## Po implementaciji
- Preveri spremembe.
- Zaženi npm run lint in npm test v mapi backend.
- Povej, katere datoteke si spremenil in katere teste si izvedel.
