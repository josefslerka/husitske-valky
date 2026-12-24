# Ústí, Žatec a Lipany

Tento dokument popisuje revizi 2 a její testy. Pro Lipany platí i nadále.
Nově zahájený [Žatec a Ústí](CTYRI_BITVY.md) používají revizi 3.

Hra dál automaticky brání
nevyužité oddíly, dovoluje krycí palbu a počítá výsledky podle stavu
na bojišti. Počet vydaných rozkazů na výsledek nemá přímý vliv.

## Ústí 1426

**Do konce 12. kola vyřaďte 8 z 15 nepřátelských oddílů.** Od osmého
kola protivník na začátku každého svého tahu kontroluje ztráty.
Jakmile přišel alespoň o tři oddíly, zahájí ústup směrem k poli
`[2,5]`. Hráč v té chvíli dostane zprávu. Oddíl s cílem na dosah může
dál zaútočit. Do výsledku se započítá zničený oddíl nebo oddíl,
který uprchl z mapy. Pochod zpět ani prchání na mapě nestačí.

Vyplatí se soustředit palbu na oslabené oddíly, dokud jsou v dosahu.
Bonus za vyřazení 12 nepřátel zůstal zachovaný. V partii č. 1082 se ho
podařilo získat v desátém kole.

## Žatec 1421

**Po nepřátelském tahu ve 12. kole musí platit obě podmínky současně.**

- Z původních 13 oddílů přežije alespoň šest. To odpovídá původním 40 %
  po zaokrouhlení nahoru. Posily se do tohoto počtu nezapočítají.
- Nejméně dvě z pěti polí na západní hradbě drží vlastní pěchota nebo
  střelci. Na poli musí být živý oddíl, který neprchá. Velitel ani dělo
  se jako stráž nepočítají.

Štít s cimbuřím označuje pole ve sloupci 8 na řádcích 3 až 7.
Souřadnice v tomto dokumentu se počítají od nuly. Nepřátelská pěchota
míří na prostřední tři pole. Nezáleží na tom, jak dlouho hráč pole drží.
I po vyřazení celého nepřátelského vojska je čas obranu doplnit.

V horní liště jsou aktuální počty i obě minima. Přes **Cíle** lze hradbu
zaměřit. Ve 12. kole dostane hráč připomínku, že protivník ještě hraje.
Na konci uvidí oba počty ve zdůvodnění výsledku. V Kronice se u nových
partií ukládá i konečný počet obsazených polí. Třetí obránce pomůže
pokrýt případnou ztrátu v posledním tahu.

## Lipany 1434

**Do konce 15. kola vyřaďte 9 ze 17 oddílů koalice.** Koalice drží
pět jízdních oddílů v záloze. Mohou zaútočit na dosah. Na začátku
tahu koalice rozhoduje poloha vašich oddílů.

| Kolo | Chování koalice bez pronásledování |
| --- | --- |
| 1–5 | Jízda drží pozice, zbytek vojska postupuje podle běžných pravidel. |
| 6–7 | Vojsko předstírá ústup. Jízda čeká. |
| 8–11 | Koalice drží pozice a bojuje na dosah. |
| 12–15 | Koalice zaútočí i s jízdní zálohou. |

Od 6. kola stačí při předání tahu jediný živý vlastní oddíl ve sloupci
10 nebo blíže ke koalici (nižší čísla). Prchající a již uprchlé oddíly
léčku nespustí. Při spuštění dostane hráč zprávu a koalice přejde
do útoku. Stažení zpět tento rozkaz nezvrátí.

## Uložené pozice

Pozice s revizí 1 i starší soubory bez čísla revize si zachovávají
původní pravidla a texty v obou jazycích. Žatec v nich stále vyžaduje
jen původní přežití. Také dřívější záznamy v Kronice mají odpovídající
závěr. Opakování mise nebo nový start použije nejnovější revizi. Stav ústupu
a zálohy se ukládá jako součást postoje protivníka. Počet obránců
hradby hra při načtení znovu zjistí z mapy.

## Ověření v herním enginu

V obou revizích dostala každá bitva stejných 1 000 počátečních hodnot
generátoru náhodných čísel. Při čekání hráč jen ukončuje své tahy.
Pro aktivní hru sloužilo dalších 100 hodnot na každý postup.
Pověst byla 50, mlha vypnutá.

| Bitva | Výhry čekáním v revizi 1 | Výhry čekáním v revizi 2 | Vybraný aktivní postup v revizi 2 | Výhry ze 100 |
| --- | ---: | ---: | --- | ---: |
| Ústí | 906 | 1 | Útoky z výchozích pozic včetně boje zblízka | 96 |
| Žatec | 1 000 | 0 | Doplňovat hradbu na tři a útočit | 86 |
| Lipany | 999 | 0 | Přeskupit se u vozů a od 8. kola omezeně vyrazit | 100 |

**Výjimka u Ústí je záměrně zachovaná.** V partii č. 615 s počáteční
hodnotou 390420535 automatická obrana vyřadila osmý oddíl ve 12. kole
při čtyřech vlastních ztrátách. Samotný chorál při zkoušce všech dvanácti
termínů po 40 partiích nepřinesl žádnou výhru. Útoky z místa od 5. kola
uspěly 93krát ze 100, výhradně střelecké útoky od začátku 50krát.

V Žatci útoky bez pohybu stačily v 5 případech ze 100. Doplňování
hradby na tři bez ručně zadávaných útoků uspělo 20krát. Při útocích
a doplňování pouze na dvě místa uspěl hráč 27krát. V partii č. 1001
při čekání přežilo sedm oddílů a hradbu držel jeden. Při aktivní obraně
jich přežilo jen šest, ale dva na hradbě zajistili vítězství.

U Lipan měly tyto postupy shodných prvních pět kol. Jízda a vysunutí
kušiníci se stáhli, děla se přiblížila ke křídlům vozové hradby.

| Následný postup | Výhry ze 100 | Průměr vlastních ztrát | Průměrné kolo výhry |
| --- | ---: | ---: | ---: |
| Pronásledování od 6. kola | 100 | 4,44 | 9,5 |
| Omezený protiútok od 8. kola | 100 | 1,15 | 13,0 |
| Zůstat u vozů | 74 | 5,03 | 15,0 |

Rychlé pronásledování vedlo k dřívější výhře za vyšší cenu.
Při pronásledování bez stejné přípravy stouply průměrné ztráty na 8,85.
Ztráty zahrnují zničené i uprchlé oddíly a počítají se i při prohře.

## Volitelné vyřazení velitelů

Vedle hlavní série proběhlo 2 860 dalších partií zaměřených na velitele.
Při hledání postupu se měnily rozkazy, čas výpadu a použití chorálu.
Výsledky níže ukazují, jak lze bonus získat. Z jednotlivých zkoušek
nelze odhadovat jeho četnost při běžné hře.

- **Žatec, partie č. 1608.** Posádka ustoupila do města, od pátého kola
  se vracela na hradbu a v šestém spustila chorál. Střelci a děla
  soustředili palbu na Erkingera. Přežilo všech 13 oddílů, čtyři držely
  hradbu. Se stejným načasováním získala posádka bonus v 6 z 20 partií.
- **Lipany, partie č. 1308.** Po přeskupení u vozů přišel ve čtvrtém
  kole chorál a výpad proti Divišovi Bořkovi. Léčka se spustila v šestém
  kole. Výhra s bonusem přišla až v patnáctém, se 14 ztracenými oddíly.
  S tímto načasováním vyšel bonus v 11 z 50 partií.

## Postup do IV. aktu

Každá řádka představuje 100 průchodů III. aktem bez opakování bitev.
Výchozí pověst 0, 50 nebo 100 se po každé bitvě měnila podle výsledku.
Dvacet průchodů v každé řádce mělo zapnutou mlhu. Pro odemčení dalšího
aktu jsou potřeba dvě vítězství. V Domažlicích hráč vždy čekal.

| Postup | Ústí | Tachov | Nisa | Domažlice | Odemčený IV. akt |
| --- | ---: | ---: | ---: | ---: | ---: |
| Před změnou Ústí, pouze čekání | 91 | 0 | 0 | 0 | 0 |
| Po změně Ústí, pouze čekání | 0 | 0 | 0 | 0 | 0 |
| Rozkazy v Tachově a u Nisy | 0 | 100 | 99 | 0 | 99 |
| Rozkazy v Ústí, Tachově i u Nisy | 96 | 98 | 98 | 0 | 100 |

## Rozsah kontrol

- Hlavní série má 9 236 jednotlivých partií včetně 96 s mlhou a dalších
  400 průchodů po čtyřech bitvách. Celkem 10 836 bitev. Opakované spuštění
  celé série dalo shodná data. Jednotlivé partie souhlasí s dřívějšími
  simulacemi návrhu ve výsledku, délce, ztrátách i počtu rozkazů.
- Některé hodnoty posloužily už při ladění návrhu. U Lipan se dvě taktiky
  opakují ve srovnání různých začátků. Výsledky popisují konkrétní postupy.
  Nula v sérii nevylučuje jiný výsledek při dalším hraní.
- V 96 párech s mlhou a bez ní se výsledek nezměnil.
- `node scripts/test-usti-zatec-lipany.js` spustí 36 kontrol včetně
  15 celých partií s automatickým uložením a načtením. Patří mezi ně
  i všechny tři výhry s bonusem popsané výše.
  `node scripts/audit-objectives.js` kontroluje všech 18 misí v češtině
  i angličtině. `node scripts/check.js` zahrnuje novou sadu v běžném běhu.
- Chromium a WebKit pokryly pět rozměrů od 320 × 640 do 1 280 × 800,
  oba jazyky, mlhu, stav hradby, zprávy, staré pozice, restart a sedm
  celých partií. Zbývá hraní s lidmi na skutečných telefonech.
