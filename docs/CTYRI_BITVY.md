# Nekmíř, Vítkov, Žatec a Ústí

| Bitva | Co musí hráč udělat | Co musí platit při závěrečné kontrole | Bonus |
| --- | --- | --- | --- |
| Nekmíř | Udržet tři spojené vozy přes jeden nepřátelský tah ve 2., 3. nebo 4. kole | Po 10. kole zbývá 8 oddílů včetně 5 vozů a Hynek je vyřazen | Zachránit všech 7 vozů |
| Vítkov | Ukončit vlastní tah s cepníky či kušníky z pražských posil na jižním svahu | Po 8. kole držet jedno pole šíje a zachránit 3 původní obránce | Vyřadit Isenburga |
| Žatec | Přivést stráž z města na hradbu a udržet ji přes odpověď nepřítele | Po 12. kole držet 2 z 5 polí a zachránit 6 oddílů | Vyřadit Erkingera |
| Ústí | Vyslat pěchotu pro boj zblízka a jízdu na stejné křídlo | Do konce 12. kola mít oba druhy vojska na křídle a zároveň vyřazeno 8 z 15 nepřátelských oddílů | Vyřadit 12 z 15 |

Počty v tabulce jsou minima. U tří obran si hra zapamatuje kolo, ve kterém
se rozkaz povedl. U Ústí musí být obě podmínky splněné najednou.
Vyřazení celého nepřátelského vojska žádný z úkolů neruší. Prchající oddíl
nedrží pole. Pozice si lze najít přes **Cíle → Ukázat na mapě**.
Souřadnice níže začínají nulou jako v [datech scénářů](../js/data/scenarios.js).

## Nekmíř

Sedm vozů začíná rozpojených. Tři čelní vozy na polích `[10,6]` až `[10,8]`
jsou příklad. Počítá se libovolná souvislá skupina alespoň tří sepnutých
vozů mimo pochod. Rozkaz **Celá linie** můžete použít už v prvním tahu.
Sestava musí obstát při předání tahu i po odpovědi v témže kole.
Pokud se to nepodaří ani v posledním ze tří možných kol, hra končí
po čtvrté odpovědi protivníka.

Po potvrzení se už vozy smějí rozpojit. Pět zachráněných vozů patří
do osmi přeživších z patnácti. Hynek může padnout nebo opustit bojiště.
Pokud jen prchá po mapě, zůstává ve hře.

## Vítkov

Ve čtvrtém kole přicházejí z Prahy dva oddíly cepníků, kušníci a kněz.
Jeden z bojových oddílů pošlete na `[7,5]` nebo `[7,6]`. Stačí tam zakončit
vlastní tah. V příštím tahu se může přesunout na šíji.
Kněz ani původní posádka nemohou na svahu zastoupit pražské bojovníky.

Šíji tvoří pole ve sloupcích 7–8 a řádcích 3–4. Udrží ji kterýkoli
bojeschopný vlastní oddíl včetně posil nebo srub. I po pádu obou
srubů lze vyhrát. Do počtu tří přeživších z původních sedmi obránců
se posily nezapočítají. Isenburg může od šestého kola sám postupovat.

## Žatec

Výchozí stráž obsazuje všech pět polí `[8,3]` až `[8,7]`. Jakmile se místo
uvolní, přesuňte sem přímo z města (sloupce 9–15, řádky 3–7) pěchotu nebo
střelce. Přesun podél hradby, hejtman ani dělo střídání nesplní. Oddíl
stažený do města se však smí v dalším tahu vrátit.

Přes odpověď nepřítele musí na stejném poli vydržet právě příchozí oddíl.
Když neobstojí, můžete zkusit další střídání až do 12. kola včetně.
Po potvrzení smí odejít. Závěrečná dvě pole mohou držet jiní pěší nebo
střelečtí obránci. Počítají se do šesti přeživších ze třinácti.

## Ústí

Severní křídlo leží ve sloupcích 8–10 a řádcích 1–2, jižní ve stejných
sloupcích a řádcích 8–9. Cepníci nebo sudličníci se musí sejít s jízdou
na jednom křídle. Na pořadí příchodu nezáleží. Hra kontroluje výpad
při předání vlastního tahu po vyhodnocení morálky a ještě jednou po tahu
protivníka ve 12. kole. Ztráta poslední jízdy či pěchoty pro boj zblízka
znamená porážku. Dočasné prchání ponechává možnost návratu.

Od osmého kola se nepřítel po třech ztrátách stahuje. Vyrazit lze i dřív.
Pouhý ústup ani prchání na mapě počet vyřazených nezvyšuje. Pokud už máte
osm vyřazených, nápověda u mapy ukáže, co k výpadu ještě chybí.

## Prameny a herní volby

- [Letopisy v přepisu obce Žilov](https://www.zilov.cz/evt_file.php?file=1793#page=4) popisují sedm vozů a Hynkův pád. Tvar obrany u Nekmíře ponechává hra hráči.
- [Popis boje na Vítkově](https://valecnehroby.mo.gov.cz/aktuality/bitva-na-vitkove-1420) vysvětluje směr příchodu pomoci. Kušníci a chvíle, kdy Isenburg vyrazí, jsou volby pro tuto misi.
- [Studie o Čeradické bráně](https://pruzkumypamatek.cz/pdfs/prp/1997/01/12.pdf#page=6) popisuje nejistotu kolem přesné podoby obléhání Žatce. Střídání stráže představuje dlouhou obranu města. Mapa proto používá označení **Ohrožený úsek hradeb**.
- [Vojenský historický ústav](https://www.vhu.cz/exhibit/luzek-borivoj-po-stopach-husitstvi-v-usteckem-kraji/) a [dějiny Ústí](https://www.usti.cz/dejiny/stredvek/ul-2-8.htm) popisují přechod od obrany k výpadu. Obě vyznačená křídla dávají hráči volbu směru.

Počty kol, hranice ztrát a přesná pole jsou herní pravidla. Další odkazy
obsahuje [soupis pramenů](../js/data/historicalSources.js).

## Uložení a kompatibilita

| Bitva | Nová partie | Nadále načítané předchozí revize |
| --- | ---: | --- |
| Nekmíř | 2 | 1 |
| Vítkov | 3 | 2 |
| Žatec | 3 | 1, 2 |
| Ústí | 3 | 1, 2 |

Uložená pozice zachovává pravidla své revize. Nový začátek použije
aktuální pravidla. Staré zápisy v Kronice se nepřepisují. Formát uložení
zůstává v4. U nových partií se po přesunu ukládá výchozí i cílové pole
a kolo. Vrácení přesunu obnoví předchozí záznam. Vynucený pohyb rozkaz
nenahradí. Po potvrzení obrany se uloží číslo kola.

## Ověření

| Bitva | Výhry čekáním před úpravou z 5 000 | Nyní z 5 000 | Výhry s rozkazy z 200 | Z nich s bonusem | S mlhou ze 100 |
| --- | ---: | ---: | ---: | ---: | ---: |
| Nekmíř | 28 | 0 | 200 | 130 | 100 |
| Vítkov | 2 | 0 | 163 | 39 | 79 |
| Žatec | 3 | 0 | 169 | 0 | 83 |
| Ústí | 12 | 0 | 196 | 106 | 98 |

Pasivní hráč pouze ukončuje tah. Automatická obrana, krycí palba i reakce
na útok zůstávají zapnuté podle pravidel hry. Srovnání používá stejné
začátky 1–1 000, 20 001–21 000 a 42 001–45 000. Všech 45 dřívějších výher
šlo v nové verzi zopakovat aktivně. Výhru nepřinesl ani samotný chorál ve čtvrtém kole
(400 pokusů), ani čekání s mlhou (800 pokusů).

Aktivní série používají začátky 71 001–71 200, s mlhou prvních sto.
Hráč bez chorálu spojuje vozy a upřednostňuje Hynka, vede posily na svah
a doplňuje šíji, v Žatci obnovuje tři stráže a u Ústí útočí po ohlášení
ústupu. U všech 2 000 aktivních partií v deseti variantách a dalších
400 s mlhou se výsledek i získání bonusu shodovaly s návrhem.

- U Nekmíře nestačil samotný rozkaz spojit vozy v 1., 2., 3. ani 4. kole.
  V každé variantě prohrálo všech 1 000 pokusů. Při spojení pouze tří
  čelních vozů a aktivním boji vyšlo 200 výher z 200, všechny s bonusem.
- Na Vítkově zvýšil chorál ve čtvrtém kole počet výher ze 163 na 199.
- V Žatci běžná obrana bonus nezískala. Při cíleném útoku na Erkingera
  s chorálem v šestém kole vyšlo 96 výher z 200, z toho 71 s bonusem.
- U Ústí po stažení krajních jezdců v prvním kole vyšlo 200 výher z 200,
  z toho 191 s bonusem. Samotná jízda ani samotná pěchota nestačily.

V celé kampani vyšlo **0 výher z 21 600** při pouhém ukončování tahů.
Na každou z 18 bitev připadlo 1 000 her při pověsti 50, dalších 100 s mlhou
a po 50 při pověsti 0 a 100. Tato série se s tabulkou částečně překrývá.
Čísla popisují konkrétní automatické postupy. Obtížnost pro nové hráče
a ovládání na skutečném telefonu zbývá ověřit s lidmi.

### Opakování kontrol v repozitáři

```sh
node scripts/test-maneuvers.js
node scripts/audit-objectives.js --json
node scripts/check.js
```

[32 cílených testů](../scripts/test-maneuvers.js) zahrnuje všech 45 párů
starých a nových pasivních výsledků, skutečné rozkazy, vrácení pohybu,
obnovu pozice, mlhu, přepnutí jazyka a šest úplných partií s rozkazy.
Mezi nimi je i prohra 189 u Nekmíře po ztrátě třetího vozu, žatecký
bonus 1 608 a společný výpad na jihu 1 082. Velké série jsou samostatné
měření mimo běžnou sadu testů.

V Chromiu a WebKitu prošlo otevření rozkazů a vyhledání cílů na mapě ve
všech 16 kombinacích čtyř bitev a čtyř profilů (čeština a angličtina,
šířky 375, 390, 844 a 1 280 pixelů). V každé bitvě proběhlo také jedno
vítězství a jedna pasivní porážka včetně zápisu do Kroniky. Test používá
tlačítka rozhraní a pro opakované rozkazy hráče volá funkce hry.
