# Audit cílů a konců všech 18 misí

> **Aktuální pravidla** · [Nekmíř, Vítkov, Žatec a Ústí](CTYRI_BITVY.md)
> nyní vyžadují sestavit linii, nasadit posily, vystřídat stráž a podniknout
> společný výpad. Starší rozbory níže zachycují stav před těmito změnami.

> **Aktualizace 24. 12. 2026** · [Sudoměř a Hořice](SUDOMER_HORICE.md)
> mají revizi 2. Popisy obou bitev níže se vztahují k revizi 1.
> V nové Sudoměři se po 12. kole kontroluje obsazení úžiny i při vyřazení
> všech nepřátel. U Hořic jsou vrchol a výpad povinné, za obě děla je bonus.

> **Aktualizace 24. 12. 2026** · [Žatec, Ústí a Lipany](USTI_ZATEC_LIPANY.md)
> mají revizi 2. Původní popis Žatce a jeho část A5 níže platí pro revizi 1.
> V nové hře se po dvanácti kolech kontrolují přeživší i západní hradba.
> U Ústí a Lipan se změnilo chování protivníka, počty nutných vyřazení zůstaly.

> **Aktualizace 24. 12. 2026** · [Tachov a Nisa](TACHOV_A_NISA.md) mají revizi 2.
> Audit v kódu kontroluje přípravu obléhání Tachova a jízdní průzkum.
> Dřívější cíle Tachova níže platí pro revizi 1. U Nisy se změnilo chování obránců.

> **Aktualizace 23. 12. 2026** · Závěry tohoto auditu o Domažlicích platí pro
> původní pozice. [Nová pravidla Domažlic](DOMAZLICE.md) vyžadují dvakrát
> zajistit spojení s městem. Audit v kódu už kontroluje novou variantu.

Stav k 22. 10. 2026. Podklad: Alpha 0.3.10, commit
`fa77628b93b5cee2123387b366a5e9dadbff9ff9`.

Navazující první balíček (22. 10., zatím nevydaný) implementuje A1–A3
a kutnohorskou část A7. Zachovává pravidla a výslovně vynechává Tachov,
včetně jeho porážkového modalu. Kutnohorský bonus počítá živé vozy na mapě
i bezpečně vyvedené; staré neúplné záznamy přiznávají neznámé údaje.
Přidáno 33 regresí. Vizuální kontrola v prohlížeči ještě zbývá; pokus
zablokovala jeho politika. Následující inventura a nálezy popisují původní
auditovaný commit, nikoli přepsanou historii. Diagnostický skript naopak
vždy vypisuje pozorování aktuálního kódu.

Navazující druhý balíček (rovněž nevydaný) zpřesňuje Most (A6), označuje
Červenku a předměstí Nisy s počtem a okamžikem splnění (A5), odděluje
taktickou radu od hlavního cíle Žatce, Ústí a Lipan (další část A5) a odstraňuje
automatické tvrzení o ústupu nepřítele u Nisy (zbývající část A7).
Přidává 21 regresí v CS/EN. Stávající prostorové podmínky, obtížnost i Tachov
se nemění. V tomto kroku zůstávaly A4 (globální označování vyřazených vs.
zničených) a ruční vizuální kontrola otevřené.

Třetí nevydaný balíček sjednocuje terminologii A4 mimo výslovně odložený
Tachov a dokončuje vyjasnění vyšehradského cíle z A5. Výsledky a Kronika
rozlišují zničené, uprchlé/dezertované a jejich součet; staré nerozlišené
údaje neodhadují. Procenta, čítače a pravidla se nemění. Domažlický důvod
výhry rozlišuje dosažené procento od skutečné většinové paniky.
Přidáno 29 regresí a srovnávací otisk 216 rozhodovacích stavů s původním
výsledkem, jednotkami, bonusy i pověstí. Tachov zachovává i původní sdílené
texty výsledku. Ruční vizuální a hráčské ověření zůstává otevřené.

Audit našel chyby ve výsledcích Kutné Hory, přepisování závěrů při porážce,
neviditelné podmínky porážky a několik nesouladů mezi názvem cíle a pravidlem.
Nejde o důvod plošně měnit obtížnost. Nejprve opravit pravdivost informací
a vyhodnocení; [Tachov má samostatný návrh](TACHOV_PROPOSAL.md).

Samotný původní audit neměnil herní kód, statistiky, jednotky, AI, morálku,
chorál, termíny událostí ani podmínky vítězství. Níže uvedené nálezy a návrhy
zachycují tento výchozí stav; implementované navazující balíčky jsou uvedeny výše.

## Co bylo ověřeno a co ještě ne

Porovnání scénářových dat, CS/EN překladů, skutečných vyhodnocovacích metod,
výsledkového okna a osobního epilogu Kroniky. Reprodukční nástroj:
[scripts/audit-objectives.js](../scripts/audit-objectives.js).

```sh
node scripts/audit-objectives.js
node scripts/audit-objectives.js --json
node scripts/check.js
```

Diagnostika používá skutečný engine v izolovaném testovacím úložišti. V obou
jazycích ověřuje počáteční stav, platné a průchozí cílové souřadnice, úplné vyřazení každé
strany, hranice hlavních a volitelných podmínek a existenci obou závěrů
včetně Kroniky. Výsledek: 242 kontrol prošlo, 0 selhalo; navíc 38 záznamů
pozorovaného chování, včetně níže uvedených chyb. Zelený výsledek znamená
funkční reprodukci pravidel, nikoli bezchybnost textů nebo schválení k betě.

Stavy se připravují přímo v testovacím enginu. **Nejde o 18 dohraných partií**
ani o důkaz, že lze všechny bonusy získat legální posloupností rozkazů.
Není to nové historické posouzení pramenů. Fyzický mobil, úplné průchody
a začátečnický playtest zůstávají otevřené podle TODO.

Pozorování chyb nejsou přidána jako požadované chování do CI. Po opravě má
vzniknout regresní test správného výsledku. Dosavadní `scripts/check.js`
rovněž prošel; sémantické rozpory popsané auditem dosavadní brána nezachytila.

## Jak číst skutečné podmínky

- Počty jsou oddíly, ne lidé. Procentní cíle vycházejí z počátečního počtu
  jednotek; pozdější nepřátelské posily tento jmenovatel nezvyšují.
- U přežití se počítají původní vlastní oddíly, nikoli posily. Požadovaných
  N kol musí celých doběhnout, včetně N-tého nepřátelského tahu.
- Cíle `destroy_percent`, `destroy_or_rout` a obsazení Plzně se průběžně
  kontrolují po vlastním tahu. Úplné vyřazení soupeře může bitvu ukončit už
  během něj. Průlom se kontroluje při předání tahu a na začátku vlastního kola.
- Volitelné prostorové cíle se hodnotí **při vítězství**, ne jako nepřerušené
  držení od začátku. Výjimkou jsou hlavní časové cíle Mostu: souvislé držení
  požadovaných polí na konci vlastních tahů; opuštění držení vynuluje.
- `enemiesKilled` navzdory názvu obsahuje zničené **i uprchlé/dezertované**
  nepřátelské oddíly. Pouhé prchání dosud přítomné jednotky ho nezvyšuje.
  V tabulkách proto používáme „vyřadit“, nikoli automaticky „zabít“.
- U Tachova a Domažlic existují dvě různé větve: dosažení procenta původní
  armády, **nebo** `moraleBroken` a prchání více než poloviny právě živých
  nepřátel. Druhá větev není procentem z původního počtu.
- Všech 18 misí má obecnou výhru, jakmile na mapě nezůstane živý nepřítel,
  a prohru po úplné ztrátě vlastního vojska. Tato kontrola má přednost před
  scénářovými podmínkami a nečeká na dosud nepřišlé posily. Audit toto
  existující alternativní vítězství neruší.
- Souřadnice `[sloupec,řádek]` jsou interní, od nuly. Nemají nahrazovat
  označení na mapě, které potřebuje hráč.

## Inventura všech misí v pořadí kampaně

Sloupec „Výsledek“ popisuje výherní závěr a místní nesoulady. Společný problém
porážkového okna se týká všech misí kromě Lipan a Sionu — viz nález A2.
Při prohře se volitelné cíle standardně neudělují.

### Akt I — Zrození

| Mise (vlastní / nepřátelé na začátku) | Skutečný hlavní cíl a konec | Volitelné cíle | Výsledek / místní nález |
| --- | --- | --- | --- |
| Živohošť (8 / 9) | Po 5 celých kolech alespoň 4 z 8 původních oddílů; jinak prohra. Limit v datech 10, přežití rozhodne dříve. | Při vítězství vlastní oddíly na alespoň 2 ze 3 polí Červenky `[13,6]–[15,6]`; vyřazení Petra ze Šternberka. | Výhra rozlišuje všechny / část / žádné původní poutníky. Červenka nemá přesně označenou cílovou podmnožinu ani požadovaný počet v popisu (A5). Posily v 5. kole nezachrání minimum původních oddílů. |
| Nekmíř (15 / 16) | Po 10 celých kolech alespoň 8 z 15 původních oddílů **a** vyřazený Hynek. Limit v datech 12. Nesplnění kterékoli části znamená prohru. | Alespoň 5 ze 7 vlastních vozů stále živých. | Výherní závěr neprohlašuje pád konkrétního velitele ani úplné zničení nepřítele. Pasivní taktiku už hlídá existující regrese; nyní se nemění. |
| Sudoměř (13 / 15) | Po 12 celých kolech alespoň 7 z 13 původních oddílů. Alternativa při vyhodnocení: z živého nepřítele zbývají jen velitelé; dovoluje nižší vlastní přežití. | Vyřadit alespoň 8 nepřátelských oddílů (50 % z počátečních 15). | Drahá alternativní výhra má vlastní závěr. Obecná výhra za úplné vyřazení nepřítele je navíc možná dříve. Ve 6. kole přicházejí 3 nepřátelé; jmenovatel bonusu se nemění. |
| Vítkov (7 / 9) | Po 8 celých kolech alespoň 3 ze 7 původních oddílů. Vlastní posily ze 4. kola se do minima nepočítají. | Vyřadit nepřátelského velitele. | Výherní závěr rozlišuje obranu výšiny od osvobození celé Prahy. Bez další místní chyby v testovaných hranicích. |
| Vyšehrad (18 / 24) | Kostel `[15,13]` nesmí při kontrole obsazovat nepřítel; po 15 celých kolech výhra. Prázdný kostel je přípustný, vlastní posádka není vyžadována. Limit v datech 17. | Vyřadit alespoň 12 nepřátel; vyřadit oba nepřátelské velitele. | Výhra neprohlašuje celou Prahu za dobytou. Prohra v modalu přepíše opatrný závěr příběhem o včasné králově pomoci (A2). Vyjasnit „ubránit“ versus vlastní nepřetržité obsazení (A5). |

### Akt II — Žižkova éra

| Mise (vlastní / nepřátelé na začátku) | Skutečný hlavní cíl a konec | Volitelné cíle | Výsledek / místní nález |
| --- | --- | --- | --- |
| Žatec (13 / 14) | Po 12 celých kolech alespoň 6 ze 13 původních oddílů. Samostatná kontrola vlastnictví hradeb neexistuje. | Vyřadit Erkingera. | Výhra je obecná obrana města. Text „udržet hradby“ zní jako prostorová podmínka, ale pravidlem je přežití (A5). |
| Kutná Hora (16 / 23) | Vyvést 5 oddílů přes severozápadní zónu ke Kolínu do 8. kola; pátý únik ihned ukončí misi. Alternativa po 8 celých kolech: z nepřítele zbývají jen velitelé a Žižka je živý na mapě. | Žižka přežije; zachránit alespoň 4 z 8 vozů. | Historický únik vynechá důvod i vyhodnocení bonusů; bezpečně uniklé oddíly se ztratí pro jejich výpočet (A1). Úplné vyřazení nepřítele bez jediného úniku chybně oznámí úspěšný průlom (A7). Scénářová alternativa jinak má vlastní závěr. |
| Německý Brod (15 / 15) | Vlastní oddíl alespoň na jednom z `[7,11]`, `[8,11]`, `[9,11]` do 9. kola; bez průlomu prohra po jeho dokončení. Limit v datech 12. | Vyřadit Scolariho; zvítězit do 10. kola. | Obecná výhra vyřazením nepřítele bez obsazení má správný vlastní text. Bonus rychlosti se běžnou hlavní výhrou do 9. kola splní automaticky (A8). |
| Most (14 / 4) | Do 10. kola držet **obě** pole Hněvína `[9,0]`, `[9,1]` 2 vlastní konce tahu **nebo** bránu `[9,12]` 6 vlastních konců tahu. Potom okamžitá výhra; jinak prohra na limitu. | Obě lokality současně obsazené a jeden časový cíl splněný; Želivský; alespoň jedna houfnice; nejvýše 5 ztrát. | Závěr rozlišuje hrad / bránu / obě lokality / obecnou alternativu. Popis „méně než 5“ neodpovídá povoleným pěti (A6). Ve 3. a 5. kole přichází 4 a 9 nepřátel; obecný konec na ně nečeká (A9). |
| Hořice (23 / 41) | Vyřadit alespoň 25 nepřátelských oddílů (60 %) do 14. kola. | Při vítězství držet alespoň 2 ze 4 označených polí Gothardu `[8,5]–[11,5]`. | Výhra správně odděluje porážku vojska od držení Gothardu. Popis ani výpočet už nevyžadují celobitevní držení. Porážkový modal však tvrdí dobytí Gothardu bez kontroly jeho obsazení (A2). |
| Malešov (26 / 33) | Obsazení alespoň jednoho z `[8,11]`, `[9,11]`, `[10,11]` do 10. kola; bez průlomu prohra po jeho dokončení. Limit v datech 15. | Při vítězství alespoň 2 ze 4 označených polí stanoviště `[7,3]–[10,3]`; Jan Žižka; méně než 30 % ztrát, tedy nejvýše 7 z 26. | Návrat na stanoviště před vítězstvím stačí. Závěr rozlišuje průlom a výhru úplným vyřazením nepřítele; neprohlašuje automaticky smrt Žižky. |

### Akt III — Prokopova éra

| Mise (vlastní / nepřátelé na začátku) | Skutečný hlavní cíl a konec | Volitelné cíle | Výsledek / místní nález |
| --- | --- | --- | --- |
| Ústí (20 / 15) | Vyřadit alespoň 8 nepřátelských oddílů (50 %) do 12. kola. Stav vozové hradby se zvlášť nekontroluje. | Vyřadit alespoň 12 nepřátel (75 %). | Vyšší bonus lze při jednom vyhodnocení získat; není logicky blokován 50% prahem. „Udržte vozovou hradbu“ v zadání oddělit jako taktickou radu (A5). |
| Tachov (17 / 28) | Vyřadit alespoň 14 nepřátel (50 %) **nebo** morální zlom a prchání více než poloviny právě živých nepřátel; limit 10. | Při vítězství obě pole `[16,5]`, `[17,5]`; vyřadit alespoň 21 nepřátel (75 %). | Útěk může ukončit misi bez města. „Před jejich útěkem“ není v počítadle vynuceno (A4). Briefing navíc mluví o městě jako o úkolu bez označení jeho volitelnosti. Viz samostatný návrh. |
| Nisa (19 / 18) | Vyřadit alespoň 11 nepřátel (60 %) do 10. kola. | Obě pole předměstí `[13,5]`, `[14,5]`; vyřadit alespoň 15 nepřátel (80 %). | Dva cílové hexy jsou typu `church`, nejsou označené jako cíle a nic se nezapaluje. „2000 padlých“ není údaj o výsledku partie (A4/A5). Závěr hlásí ústup i při 7 bojeschopných neprchajících nepřátelích (A7). |
| Domažlice (19 / 30, původní pravidla) | Vyřadit alespoň 18 nepřátel (60 %) **nebo** morální zlom a prchání více než poloviny živého nepřítele; limit 12. | Při vítězství obě označená pole `[16,6]`, `[17,6]`. | Výhra rozlišuje zlom vojska a zvlášť zajištěný přístup. Automatický konec může bonus nechat nesplněný; samotné vítězství nedokazuje obsazení města. Vysvětlit obě větve hlavního cíle (A4). |

### Akt IV — Konec

| Mise (vlastní / nepřátelé na začátku) | Skutečný hlavní cíl a konec | Volitelné cíle | Výsledek / místní nález |
| --- | --- | --- | --- |
| Plzeň (24 / 19) | Obsazení 3 libovolných z 20 cílových polí, sloupce 16–19 a řádky 4–8, do 14. kola. Navíc porážka při ztrátě alespoň 60 % původního vojska: 14 ztrát ještě dovoleno, 15 už ne. | Vyřadit alespoň 14 obránců (70 %); vyřadit Viléma Švihovského. | Městská zóna a konec obsazením jsou sjednocené; vyřazení všech nepřátel bez města má vlastní závěr. Limit ztrát není v panelu cílů (A3). |
| Lipany (17 / 17) | Vyřadit alespoň 9 nepřátel (50 %) do 15. kola. Stav vozové hradby se zvlášť nekontroluje. | Vyřadit Diviše Bořka. | Výhra i prohra a Prokopův osud se rozlišují. Výhra už nevyvolá historický propad pověsti. Porážkový nepřátelský hlas je oddělený a označený. Taktická rada o hradbě není další podmínkou (A5). |
| Sion (12 / 14) | Přežít 12 celých kol. Dřívější prohra: žádný živý vlastní velitel, nebo nepřítel na **obou** polích jádra `[6,8]`, `[7,8]`. | Vyřadit alespoň 6 útočníků (40 % z počátečních 14); Roháč přežije. | Roháčův skutečný osud a historické podání jsou oddělené. Povinné podmínky porážky nejsou v cílech; přežití Roháče se tváří jako bonus (A3). Šest nepřátelských posil ve 4. kole nezmění jmenovatel bonusu a nebrání dřívější obecné výhře (A9). |

## Potvrzené nálezy a návrhy oprav

### A1 — Kutná Hora ztrácí údaje o zachráněných oddílech

Priorita před betou: vysoká. Obě jazykové verze.

Reprodukce `escape-summary`: Žižka a 4 vozy skutečně projdou přes únikovou
zónu; zbývající 4 vozy jsou zničeny. Hra vyhraje, ale `reason` je `null`
a `secondaryObjectives` je prázdné. I dodatečně zavolaný evaluator označí
Žižku a čtyři zachráněné vozy za nesplněné.

Příčina: `Game.checkEscapeZone()` odstraní oddíl z `units`, přičte jen
`escapedUnits` a zavolá přímo `showVictory()`. Obchází společný důvod výsledku
i vyhodnocení bonusů. Evaluator pak hledá velitele a vozy pouze na mapě.

Navržená oprava bez nového pravidla vítězství: jednotně finalizovat únik,
evidovat typ a osud bezpečně vyvedených oddílů, rozlišit je od poražených
dezertérů, uložit evidenci do savu i konečného záznamu. U starých savů s pouhým
součtem nepředstírat neznámý počet vozů nebo osud velitele. Zachovat požadavek
5 uniklých oddílů, limit 8 i existující alternativu.

Regrese: čtyři uniklé vozy se započítají jako zachráněné, tři nikoli; bezpečně
uniklý Žižka není padlý; výsledek má důvod a oba bonusy. Stejný výsledek po
save/load, CS/EN a v Kronice. Zvlášť rozhodnout, zda text „zachránit vozy“
znamená uniklé, živé na mapě, nebo obojí — nesjednocovat to skrytou změnou.

### A2 — Porážkový modal přepíše skutečný závěr kronikou protivníka

Priorita před betou: vysoká. Společná cesta 16 misí, CS/EN.

`Game.showVictory()` při prohře nahradí `getDebriefing(false)` textem
protistrany. Jen Lipany a Sion díky `debriefing.unitStatus` zachovají skutečný
závěr a připojí explicitně označený nespolehlivý hlas.

Reprodukce `defeat-copy-replaced`: Vyšehrad ukáže včasnou královu pomoc,
přestože neutrální závěr správně říká, že z herní prohry tato událost neplyne.
Hořice hlásí dobytí Gothardu, aniž by se pro tento závěr četlo jeho obsazení.
Text je sice označený jako stylizace, ale nahrazuje informaci o skutečné partii.
Osobní epilog Kroniky přitom používá jinou, neutrální cestu.

Navržená oprava: zachovat důvod a skutečný závěr vždy. Protistranu připojit
jako samostatné označené podání, ne ji odstranit ze hry. Regrese musí volat
skutečné `showVictory()`, nikoli pouze pomocné `getDebriefing()`; pokrýt všech
18 misí, oba výsledky, CS/EN a pozdější čtení Kroniky.

### A3 — Plzeň a Sion mají neviditelné povinné podmínky

Priorita před betou: vysoká.

`updateObjectivesPanel()` zobrazuje hlavní a volitelné cíle, ale ne
`defeatConditions`. Pravidla porážku skutečně vyvolají:

- Plzeň: `loss-limit-14` ještě pokračuje, `loss-limit-15` prohraje.
- Sion: `commander-loss` prohraje po Roháčově smrti; `castle-core-loss`
  prohraje při obsazení obou polí nepřítelem. Prázdné pole není totéž.

Navržená oprava: viditelná sekce podmínek porážky v briefingu a Cílech,
počítadlo plzeňských ztrát a jasné vyznačení jádra Sionu. U Sionu nepředstírat
volitelnost požadavku, který normální výhra už musí splnit. Neměnit 60 %,
12 kol, podmínku obou polí ani způsob vyhodnocení velitele.

### A4 — Zničení, útěk a morální vítězství mají různý význam

Priorita před betou: vysoká pro pravdivé popisy; změna pravidel vyžaduje rozhodnutí.

Reprodukce `escape-counted-as-destroyed`: obrněná pěchota v Tachově uteče
přes okraj; `fledByFaction.crusaders` vzroste o 1, skutečné ztráty zůstanou
0, ale `enemiesKilled` také vzroste o 1. Tento čítač používají všechny
procentní cíle. Současný tachovský požadavek „před jejich útěkem“ se nevynucuje.

Pravidlo `destroy_or_rout` navíc nemá jeden společný procentní práh pro
zničení i prchání. Morální větev vyžaduje zlom a nadpoloviční většinu živých,
nikoli 50 % či 60 % původní armády. Chorál může ovlivnit morálku a prchání;
sám ale přímo nezavolá vítězství ani sám nenastaví `moraleBroken`.

Bez změny obtížnosti lze přesně pojmenovat existující vyřazení, vysvětlit
obě větve a oddělit zničené a uprchlé oddíly ve výsledku. Globální přepsání
všech procentních cílů na skutečně zničené by změnilo hratelnost — audit to
nenavrhuje jako automatickou opravu. Historické počty lidí neztotožňovat
s herním procentem oddílů, např. „80 % = 2000 padlých“ u Nisy.

### A5 — Některé názvy míst a taktické rady vypadají jako další pravidla

Priorita: střední, informace a označení bez změny pravidel.

- Červenka: označit konkrétní tři cílové hexy, uvést „2 ze 3 při vítězství“.
- Nisa: označit oba konkrétní hexy předměstí a říkat „obsadit“, nikoli
  naznačovat existující mechaniku zapalování.
- Tachov: označit oba městské cíle, odlišit je od dalších dvou městských
  hexů; uvést okamžik vyhodnocení. Zpracováno samostatně.
- Vyšehrad: říci, že cílem je nepustit nepřítele na kostel při kontrole,
  ne povinně držet vlastní posádku po celou dobu.
- Žatec: neprezentovat vlastnictví hradeb jako samostatně kontrolovanou podmínku.
- Ústí a Lipany: vozová hradba je taktická rada; měřeným cílem je procento
  vyřazeného nepřítele. Přidat povinnou kontrolu hradby by byla změna obtížnosti.

Hořice, Malešov a přístup k Domažlicím už mají přesné značky, počty a pravidlo
„při vítězství“. Nepřidávat jim znovu neexistující podmínku celobitevního držení.

### A6 — Most povoluje pět ztrát, ale text slibuje méně než pět

Priorita: střední, malá textová oprava.

`max_losses` počítá `unitsLost <= 5`. Pozorování `loss-boundary` potvrzuje
splnění s pěti. Pro zachování obtížnosti upravit CS na „Nejvýše 5 ztracených
oddílů“ a EN na „At most 5 lost units“. Nepřepínat porovnání na `< 5`.

### A7 — Dva výherní závěry stále tvrdí událost, kterou pravidlo nedokazuje

Priorita: střední; společně s A1/A2 vhodné opravit před betou.

- Kutná Hora, `annihilation-without-breakout`: 23 nepřátel vyřazeno, žádný
  vlastní oddíl neunikl. Obecná výhra správně uvede vyřazení nepřítele,
  ale navazující text chybně říká „Průlom se podařil“ / „The breakout succeeded“.
  Doplnit zvláštní závěr pro tuto existující cestu, neměnit její pravidlo.
- Nisa, `victory-with-standing-enemies`: 11 nepřátel vyřazeno, 7 stojí
  a neprchá. Závěr přesto říká „Polní protivník ustoupil“ / „The opposing
  field force withdrew“. Nahradit neutrálním popisem porážky polního vojska
  nebo vybírat text podle skutečného stavu.

### A8 — Brod nemá samostatnou výzvu za rychlou hlavní výhru

Priorita: nízká, návrhové rozhodnutí.

Průlom musí nastat do 9. kola, bonus požaduje výhru do 10. Běžná hlavní výhra
ho proto splní automaticky. Není to rozbitý evaluator. Zkrácení bonusového
času nebo nová podmínka by měnily výzvu; nyní ponechat a vědomě rozhodnout později.

### A9 — Úplné vyřazení armády ukončí misi i před posilami

Priorita: rozhodnutí o záměru, ne automaticky chyba.

`annihilation-before-reinforcements` potvrzuje výhru u Živohoště, Mostu
a Sionu ještě před dalšími skupinami. Most tedy v řízeném stavu vyhraje už
vyřazením čtyř počátečních obránců; Sion čtrnácti. Test neprokazuje, že se
k nim dá v běžné partii takto rychle dostat.

Obecné alternativní vítězství ponechat a popsat v pravidlech. Čekání na
budoucí posily, povinný původní cíl i po eliminaci nebo změna přednosti
kontrol by zasahovaly do hry. V rámci oprav pouze zajistit pravdivý důvod
a odpovídající závěr pro každou existující cestu.

## Doporučené pořadí práce před betou

1. **Výsledky a povinné podmínky:** Kutná Hora (A1), porážkové okno (A2),
   Plzeň a Sion (A3). Počty ani termíny neměnit.
2. **Textové a mapové sjednocení:** Most (A6), Nisa a úplná eliminace u
   Kutné Hory (A7), cílové značky a odlišení taktické rady (A5).
3. **Přesné názvy čítačů:** vyřazení versus zničení, CS/EN, výsledky (A4).
   Tachov samostatně schválit podle [návrhu](TACHOV_PROPOSAL.md).
4. **Ověření skutečnými partiemi:** pro každý cíl, který lze minout časným
   vítězstvím, doložit legální postup; zvlášť Tachov, Nisa, Ústí a Domažlice.
   Neúspěch několika pokusů sám neprokazuje nemožnost cíle.
5. Před označením beta sladit starší `VICTORY_CONDITIONS.md` a
   `CONSISTENCY_REPORT.md` s implementovanými opravami. Neberou se jako důkaz
   aktuální správnosti jen proto, že dříve uváděly zelený stav.

Při opravách zachovat existující regresní sady pro Most, Živohošť, cíle
Hořic/Malešova/Domažlic, pověst Lipan a reaktivní hlášky. Doplnit skutečné
koncové cesty, kontrolu Kroniky, CS/EN a save/load tam, kde se ukládá nový stav.
Ruční scénářové checkboxy v TODO se tímto auditem neuzavírají.

## Zdrojová místa

- [Definice 18 scénářů](../js/data/scenarios.js) a [pořadí kampaně](../js/data/campaign.js).
- [Vyhodnocování vítězství a bonusů](../js/systems/VictoryConditionsSystem.js).
- [Únik, výsledkové okno a čítače](../js/core/game.js).
- [Morálka a útěk](../js/systems/MoraleSystem.js).
- [Výběr skutečného závěru](../js/systems/ScenarioEventSystem.js) a
  [Kronika](../js/systems/ChronicleSystem.js).
- [Panel cílů](../js/ui/main.js), [CS](../js/i18n/locales/cs.json),
  [EN](../js/i18n/locales/en.json).
