# Tachov a Nisa ve III. aktu

V Tachově má hráč dostat dělo před brány, zatímco se výprava rozpadá.
U Nisy má převzít iniciativu a porazit polní vojsko. V obou misích zůstává
deset kol, automatická obrana, krycí palba i účinky chorálu.

## Tachov 1427 · Před zavřenými branami

**Na konci jednoho vlastního tahu musí být současně připravené dělo
i jeho krytí.** Rozhoduje stav po vyhodnocení morálky, naposledy v desátém
tahu. Rozpad vojska ani útěk posledního křižáka misi neukončí. Dělo nemusí
vystřelit a do města není třeba vstoupit.

Souřadnice mají pořadí `[sloupec, řádek]` od nuly. Pro všechna uvedená pole
platí řádky 5 až 7.

| Značka | Sloupec | Co se počítá |
| --- | --- | --- |
| 1 | 13 | Jedna tarasnice nebo houfnice. |
| 1H | 12 | Další palebná postavení pro houfnici. |
| Štít 2 | 14 a 15 | Dvě libovolná pole z šesti. Na každém pěchota nebo střelci. |
| ◇ | 11 a 12 | Volitelný průzkum. Jízda na jednom poli na konci vlastního tahu do 4. tahu včetně. |

- Počítají se živé vlastní oddíly, které jsou na mapě a neprchají. Trvalá
  ztráta posledního děla nebo pokles pod dva možné krycí oddíly ukončí
  bitvu porážkou. Dočasně prchající jednotka má možnost se vrátit.
- Houfnice začíná na `[4,4]`, aby stihla dojet. Rychlejší tarasnice zůstává
  na `[0,7]`. Výběr děla ukáže jeho postavení. Panel **Cíle** umí zaměřit
  dělo, krytí i prostor průzkumu.
- Po splnění průzkumu lze hlídku stáhnout. Druhý bonus získá vítěz,
  který neztratil žádný oddíl. Poškození oddílu nevadí.

Scénář spojuje závěr pronásledování a přípravu obléhání.
[Historický přehled Tachova](https://www.tachov.cz/husitstvi.html)
a [přehled třetí výpravy](https://husitstvi.cz/vojenstvi/bitvy-a-tazeni/iii-krizova-vyprava-1427/)
jsou podkladem pro rozlišení rozpadu výpravy a pozdějšího dobytí města a hradu.
Palebná postavení a složení krytí jsou herní rekonstrukce. Průchozí
městská pole představují okolí bran. Hradby jsou zakreslené až za nimi.

## Nisa 1428 · Vyrazit včas

**Do konce desátého kola vyřaďte 11 z 18 obránců.** Během prvních pěti kol
útočí obránci z místa nebo popojdou o jedno pole, pokud tím získají cíl
v dosahu. Od šestého kola se vrátí k běžnému rozhodování. Obě události
paniky ve 4. a 7. kole i bojové vlastnosti jednotek zůstávají stejné.

Pěchota vpředu, střelci za ní a děla o řadu dál se v pokusech osvědčili.
Hráč může zvolit jakékoli rozestavení. Obě pole předměstí `[13,5]` a `[14,5]`
při vítězství jsou volitelný cíl. Druhý bonus vyžaduje vyřazení 15 z 18
obránců. Pět kol obrany je herní volba pro tuto misi. Ostatní scénáře
používají své dosavadní chování AI.

## Uložené pozice

Nová partie i opakování mají `mapRevision: 2`. Rozehrané pozice z revize 1
nebo bez čísla revize si ponechají původní pravidla. V Tachově to zahrnuje
vítězství po rozpadu vojska a oba původní bonusy, u Nisy chování AI od prvního
kola. Nový Tachov si v ruční i automatické pozici pamatuje tah průzkumu.
Předchozí výsledky, pověst a odemčené akty se nepřepočítávají.

## Ověření z 24. 12. 2026

Z kořene repozitáře lze spustit cílené testy, audit cílů a celou sadu.

```bash
node scripts/test-tachov-nisa.js
node scripts/audit-objectives.js
node scripts/check.js
```

Cílená sada má 25 testů. Devět kompletních partií proti AI zahrnuje
načtení automatické pozice v pátém tahu. Samostatné kontroly pokrývají
poslední tah, ústup, kritické ztráty, obě jazykové verze, mlhu, Kroniku,
ruční uložení i starší a neplatné pozice.

### Srovnání s návrhem

Ve 3 732 jednotlivých partiích odpovídaly výsledky návrhu včetně počtu
tahů, ztrát, vyřazených protivníků, přesunů i útoků. Stejná kontrola prošla
pro 2 000 původních průběhů v revizi 1. Následující tabulka uvádí vybrané
série při pověsti 50 bez mlhy. První dva řádky srovnávají párově shodné
počáteční hodnoty generátoru náhodných čísel, ostatní mají další sadu 100 her.

| Bitva a postup | Výhry | Pozorování |
| --- | ---: | --- |
| Tachov, čekání | 0 / 1 000 | V revizi 1 vyšlo 1 000 / 1 000. |
| Nisa, čekání | 0 / 1 000 | V revizi 1 vyšlo 1 000 / 1 000. |
| Každá z obou bitev, pouze chorál | 0 / 100 | V každé samostatně. |
| Tachov, tarasnice s doprovodem a hlídkou | 100 / 100 | Oba bonusy pokaždé, konec v 7.–10. tahu. |
| Tachov, houfnice s doprovodem | 100 / 100 | Bez ztrát, konec v 8.–10. tahu. |
| Tachov, tarasnice a dva oddíly sudličníků | 90 / 100 | Pouze přesuny, bez zadaných útoků. |
| Nisa, útoky z výchozích pozic | 0 / 100 | Nejvýše 9 vyřazených. |
| Nisa, pěchota ve sloupci 8, střelci v 7, děla v 6 | 100 / 100 | Průměrná ztráta 1,82 oddílu. |
| Nisa, stejná sestava o pole vzadu | 97 / 100 | Všechny výhry v 10. kole. |
| Nisa, přímý postup k předměstí | 39 / 100 | Průměrná ztráta 12,59 oddílu. |

Další série u Nisy ověřila dosažitelnost obou bonusů v oddělených partiích.
Ve 200 pokusech s pěchotou ve sloupci 9, střelci v 8 a děly v 7 padl bonus
za 80 % jednou. Při přímém postupu v téže sérii se podařilo udržet obě
pole předměstí při vítězství třikrát. Oba úspěšné průběhy jsou v regresní
sadě. V další stovce s mlhou zvítězila sestava 8/7/6 v 99 případech.

### Postup do IV. aktu

Toto měření předcházelo úpravě Ústí. [Nové srovnání po úpravě Ústí](USTI_ZATEC_LIPANY.md#postup-do-iv-aktu)
zachovává stejné výchozí podmínky.

Každá varianta se odehrála 100krát. Hra postupně vyhodnotila Ústí, Tachov,
Nisu a Domažlice, vždy bez opakování a s přenosem pověsti. Výchozí pověst
byla 0, 50 nebo 100, dvacet sérií v každé variantě mělo mlhu. Ústí i Domažlice
používaly stejná pravidla ve všech třech variantách.

| Varianta | Ústí | Tachov | Nisa | Domažlice | Odemčený IV. akt |
| --- | ---: | ---: | ---: | ---: | ---: |
| Tachov a Nisa v revizi 1, čekání | 91 | 100 | 100 | 0 | 100 |
| Obě mise v revizi 2, čekání | 91 | 0 | 0 | 0 | 0 |
| Revize 2, rozkazy pouze v Tachově a u Nisy | 91 | 100 | 99 | 0 | 100 |

Prohlížečové testy v Chromiu a WebKitu pokryly pět rozměrů od 320 × 640
do 1 280 × 800, obě řeči, značky, poslední tah, restart i načtení starých
pozic. Čtyři celé partie se znovunačtením v pátém tahu ověřily výhru
i prohru v obou misích. Simulace měří úspěšnost konkrétních rozkazů.
Srozumitelnost pro nové hráče a ovládání na fyzickém telefonu zbývá
ověřit při hraní s lidmi.
