---
name: supertutor-testing
description: Navodila za pisanje, izvajanje in preverjanje avtomatiziranih testov v projektu SuperTutor z uporabo node:test.
---

# SuperTutor Testing

## Testno okolje
- Projekt uporablja Node.js vgrajeni testni ogrodji node:test in assert.
- Testi se nahajajo v backend/test/.
- Za izvajanje testov se uporablja npm test.
- Za pokritost kode se uporablja npm run test:coverage.

## Pisanje testov
- Pred pisanjem preglej obstoječe teste in uporabi enak slog.
- Testiraj uspešne primere, napačne vnose in robne primere.
- Testi naj bodo neodvisni in ponovljivi.
- Ne uporabljaj produkcijske ali lokalne baze za testiranje.
- Za izolacijo testov uporabi začasno SQLite bazo in obstoječi vzorec SUPERTUTOR_DB_PATH.
- Preveri tudi, da napačni vnosi ne povzročijo nepričakovanih sprememb podatkov.

## Spreminjanje kode
- Če popraviš napako, dodaj test, ki jo ponazori.
- Če dodaš novo funkcionalnost, dodaj ustrezne teste.
- Ne odstranjuj obstoječih testov samo zato, da bi testi uspešno prestali.

## Preverjanje pred zaključkom
V mapi backend zaženi:
1. npm run lint
2. npm test
3. npm run test:coverage, če je smiselno.

Če test ne uspe:
- Preglej vzrok napake.
- Ne spreminjaj testa samo zato, da bi prikril napako.
- Popravi implementacijo ali pojasni, zakaj test ne uspe.

Na koncu poročaj o rezultatih testov in morebitnih opozorilih.
