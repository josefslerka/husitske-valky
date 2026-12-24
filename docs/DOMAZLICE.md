# Domažlice 1431 · Cesta k obleženým

**Úkol pro hráče**

Pěchotou nebo střelci zajistěte vozy, uvolněte průchod a pošlete další
oddíl do města. Spojení musí platit na konci dvou vlastních tahů za sebou.
Poprvé ho lze započítat nejpozději v osmém tahu. Devátým tahem mise končí.

## Proč právě vozy

[Husitská zpráva o bitvě](https://www.rbmonline.cz/portal/regest/687032dec0)
rozlišuje ustupující vozy a další, které část vojska hájila, aby husity
zdržela. [Norimberská rada v dopise z 20. srpna 1431](https://www.rbmonline.cz/portal/regest/0f8677a8e0)
uvádí, že v Čechách zůstaly její vozy a řada pěších. Zpráva se týká
norimberského kontingentu. [Aleš Binar](https://lib.unob.cz/INFO_ARCHIV/INFO/info.unob.cz/Stranky/2016/08/20160810.html)
popisuje zmatek při soustřeďování vojsk a slabě obsazenou vozovou obranu.
Vyprávění o rozhodující úloze zpěvu patří k pozdější tradici.

Hra zachovává účinky chorálu, paniku od čtvrtého tahu a hromadný útěk
v sedmém. Přesná poloha vozů, složení stráže a požadavek dvou kontrol
jsou herní rekonstrukce. I když celé nepřátelské vojsko zmizí, hráč musí
ještě dovést pomoc do města.

## Jak se spojení počítá

Souřadnice mají pořadí `[sloupec, řádek]` od nuly. Čísla odpovídají značkám na mapě.

| Značka | Pole | Podmínka |
| --- | --- | --- |
| 1 · Vozy | `[14,6]` nebo `[14,7]` | Jedno pole obsazuje pěchota nebo střelci. |
| 2 · Průchod | `[15,6]` | Žádný nepřítel, ani prchající. Pole může zůstat prázdné. V mlze je stav bez výhledu neověřený. |
| 3 · Město | `[16,6]` nebo `[16,7]` | Jedno pole obsazuje další vlastní oddíl kterékoli třídy. |
| ◇ · Zanechaný trén | `[18,6]` nebo `[18,7]` | Volitelně při vítězství jeden vlastní oddíl na jednom z těchto polí. |

- Vlastní oddíl musí být živý, přítomný a nesmí prchat. Oddíly i pole lze
  mezi kontrolami vystřídat. Pokud něco chybí při kontrole po vyhodnocení
  morálky, série se vynuluje. První spojení v devátém tahu nestačí.
- Nenávratná ztráta poslední možné stráže nebo pokles pod dva vlastní
  oddíly znamená porážku. Dočasně prchající oddíl se ještě může vrátit.
- Bod pověsti za rychlost lze získat do sedmého tahu včetně. Platí
  dosavadní pravidlo kampaně `Math.ceil(maxTurns * 0.7)`. Dříve dosažené
  výsledky i pravidla pro odemčení dalšího aktu zůstávají zachované.
- Pozice revize 1 i pozice bez údaje o revizi zachovávají původní cíl
  a 12 tahů. Nová partie včetně opakování má revizi 2. Ukládá se počet
  úspěšných kontrol a číslo posledního kontrolovaného tahu. Kronika zachovává
  původní závěry v obou jazycích.

## Ověření z 23. 12. 2026

Spuštění z kořene repozitáře vyžaduje Node.js.

```bash
node scripts/test-domazlice.js
node scripts/audit-objectives.js
node scripts/check.js
```

První příkaz spouští 22 testů včetně šesti celých partií proti AI.
Druhý kontroluje cíle a konce všech 18 misí v CS/EN na připravených
stavech. Třetí spouští celou regresní sadu včetně testů Domažlic.

**Srovnání s návrhem.** Jedenáct postupů po 30 pokusech při pověsti 50.
Ve všech 330 případech se výsledek, počet tahů, ztráty, vyřazení nepřátelé
a počty rozkazů i útoků shodovaly s pokusem před implementací. Samotné
čekání dříve vyhrálo 30 z 30 her, po změně žádnou. Čelní postup, při kterém
všichni jezdci padli a pěší zůstali u vozů, prohrál 30krát. Přesměrování
části pěších do města po ztrátě jízdy zachránilo všech 30 pokusů.

**Dalších 432 partií.** Každý postup se přehrál s pověstí 0, 50 a 100,
s mlhou i bez ní a s dvanácti počátečními hodnotami generátoru náhodných
čísel na každou kombinaci. Po prvním spojení se vždy obnovila automaticky
uložená pozice. Ve všech 216 takových hrách se zachoval stav 1/2.

| Postup | Výhry | Konec partie |
| --- | ---: | --- |
| Čekání | 0/72 | 9. tah |
| Pouze chorál | 0/72 | 9. tah |
| Pouze jízda od 4. tahu | 0/72 | 9. tah |
| Pěchota a střelci | 72/72 | 24× v 8., 48× v 9. tahu |
| Pěší stráž a dva jezdci ze zálohy | 72/72 | 8. tah |
| Stráž, jízda do města a další jezdci pro zásoby | 72/72 | 60× v 8., 12× v 9. tahu, vždy s bonusem |

V prohlížečích Chromium a WebKit prošlo pět rozložení od 320 do 1280 px,
včetně cílových polí pod mlhou, obnovy stavu 1/2 a konce v 9. tahu
v připravené pozici. V Chromiu se také odehrály dvě celé partie a načetla
pozice vyrobená původním kódem. Opakování po jejím dohrání spustilo revizi 2.

Simulace ověřují dosažitelnost konkrétních postupů. Zbývá zjistit, jak rychle
se hráč zorientuje bez rady, a vyzkoušet ovládání na fyzickém telefonu.
