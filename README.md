# Husitské války — tahová strategie

Čeština · [English](README.en.md)

![Husitské války / Hussite Wars](imgs/social-preview.png)

Historická tahová strategická hra zasazená do období husitských válek (1419-1437). Hrajte za husitské armády pod vedením Jana Žižky, Prokopa Holého a dalších legendárních velitelů.

## 🎮 O hře

Taktická tahovka na hexagonálním poli inspirovaná husitskými válkami. Vozová taktika, palné zbraně a terén tvoří základ hry; historický rámec je oddělený od herní rekonstrukce a legend.

### Hlavní funkce

- **Husitská kampaň s 18 scénáři** - Od Živohoště po poslední odpor na Sionu
- **Samostatný Most za katolickou stranu** - Obrana města a příchod míšeňské pomoci
- **Historické typy jednotek** - Cepníci, vozová hradba, střelci z ručnic, šlechtická jízda a další
- **Komplexní bojový systém** - Terén, morálka, velitelé, speciální schopnosti
- **Fog of War** - Omezená viditelnost, průzkum, skryté jednotky
- **Morálkový systém** - Jednotky mohou prchat, znovu se semknout nebo dezertovat
- **Variabilní vítězné podmínky** - Držení pozic, zničení nepřítele, přežití, únik
- **AI protivník** - Taktická AI se scénářovými pokyny
- **Kampaňový režim** - Propojené scénáře s progresí příběhu
- **Encyklopedie** - Historické informace o jednotkách, bitvách a osobnostech
- **Osobní kronika** - Paměť vašich bitev, pramenná kritika a stažitelná offline kniha

Hrajte zdarma a bez registrace na [hussitewars.com](https://hussitewars.com/).

## 🚀 Jak spustit

Hra je čistý HTML/CSS/JavaScript bez instalačních závislostí. Kvůli načítání lokalizačních JSON souborů ji spouštějte přes lokální HTTP server:

```bash
# V kořeni projektu
python3 -m http.server 8000
```

Pak otevřete [http://localhost:8000](http://localhost:8000). Přímé otevření `index.html` přes `file://` nemusí kvůli bezpečnostním pravidlům prohlížeče načíst překlady.

**Doporučené prohlížeče:** aktuální Chrome, Firefox nebo Safari.

Nasazení na GitHub Pages a postup aktualizace jsou v
[DEPLOYMENT_GUIDE.md](DEPLOYMENT_GUIDE.md).

### První zážitek

**První bitva · Živohošť** otevře rovnou rozkazy a stručné ovládání. Hlavní cíl
je oddělený od volitelných bonusů. Situační řádek pod mapou vysvětlí výběr oddílu,
pohyb, sepnutý vůz, útěk nebo čekání na protivníka; nevydává rozkazy za hráče.
Výsledek zvýrazňuje důvod konce a ponechává další volby dostupné i při dlouhém
vyprávění. Z uloženého výsledku lze rovnou otevřít osobní kroniku. **Další mise**
vede nejprve na její detail s rozkazy, prameny a historickým úvodem; bitva začne
až po kliknutí na **Zahájit bitvu**.

Menu čeká na načtení překladů. Při chybě nabídne čitelný dvojjazyčný návod;
poškozené nastavení nebo blokované úložiště preferencí nebrání samotnému startu.
Stručný návod pro hráče je v [START_HERE.md](START_HERE.md).

### Samostatná mise za katolickou stranu

V menu zvolte **Katolická mise**. U epizody **Most — město, které vydrželo**
můžete rozbalit **Rozkazy a podmínky vítězství** nebo **Historii a prameny**.
Tlačítko **Zahájit bitvu** vás z téže karty zavede přímo na bojiště.
Ovládáte modré štíty obránců Mostu a míšeňské pomoci proti husitskému svazu.
Nejprve udržte Hněvín; ve 4. kole převezmete Fridrichovy posily. Do 14. kola
spojte pomoc s městem a udržte obě zlatá pole po dva vlastní konce tahu,
s živým neprchajícím Fridrichem nejvýše dva hexy od některého z nich.
Úplné vyřazení protivníka je další možnost výhry. Zadání i mapa ukazují
také podmínky porážky.

Máte-li rozehraný jen Most, pokračujte přímo z hlavního menu. Hrajete-li
také kampaň nebo rychlou bitvu, u **Katolické mise** uvidíte kolo Mostu.
Otevřete ji a zvolte **Pokračovat v misi**.

Mise má vlastní ruční i automatické uložení a výsledky. Nezasahuje do 18 misí
husitské kampaně, pověsti, odměn ani Kroniky. Texty jsou v CS/EN a poznámky
rozlišují prameny od herní rekonstrukce. [Podklady a přesná pravidla](docs/CATHOLIC_MOST.md).
Panel u brány připomene, kdy dorazí posily a zda je potřeba přivést Fridricha
blíž. Za nejvýše čtyři ztracené oddíly získáte bonus. V husitské kampani
u Mostu zůstává limit pěti.

### Praktický výcvik

V hlavním menu najdete pod **Výcvikem** tři lekce v CS/EN. Vyzkoušíte útok
a následný přesun stejného oddílu, rozevření/sepnutí vozů včetně celé linie
a společného pochodu a rozdíl mezi krycí palbou a rozkazem **Krýt se**.
Cepníci se po útoku dostanou až o dvě pole. Hradbě můžete velet z kteréhokoli
vozu připraveného k rozkazu. S kušníky nakonec sami zamíříte na kopiníky.
Rozkaz můžete vydat přímo u zadání nebo na kartě oddílu. Po splnění lekce
můžete pokračovat ve volném cvičení, přejít dál nebo lekci zopakovat.

Výcvik používá stejné bojové a pohybové výpočty. Nezapisuje pověst, odměny ani
Kroniku a nepřepisuje ruční ani automatické pozice kampaně či samostatného Mostu.

### Mlha války a mobilní nastavení

V **Nastavení → Obtížnost** zvolte začátečnický režim bez mlhy nebo pokročilý
režim s mlhou války a potvrďte **Uložit nastavení**. Volbu respektují všechny
nově spuštěné i restartované mise, včetně Nisy. Na malém displeji se posouvá
obsah nastavení; tlačítka Uložit/Zrušit zůstávají v samostatném řádku.

Načtení obnoví režim uložené bitvy. U starší rozehrané Nisy lze mlhu zapnout
znovu přes Nastavení; potvrzená změna se při bezpečném hráčově tahu promítne
také do automatického checkpointu. Ručně uložená pozice se tím nepřepisuje.

### Kontroly před testováním

```bash
node scripts/check.js
```

Příkaz ověří syntaxi JS, HTML vstup a jeho assety, strukturu a pořadí CSS, scénáře,
překlady a regresní testy. Regrese průběhu bitvy lze samostatně spustit přes
`node scripts/test-battle.js`; používají skutečné herní třídy a hexovou mřížku
s řízeným časem a vloženým testovacím pohledem, bez přepisování metod `Game`.
`node scripts/test-presentation.js` ověřuje hranici mezi pravidly a zobrazením
i úklid skutečného prohlížečového adaptéru nad zjednodušeným DOM.
`node scripts/test-scenario-events.js` hlídá fáze, jednorázové události, oba formáty
posil a jejich obnovu ze savu. Posily se umisťují na nejbližší volné průchodné hexy;
pokud se nevejde celá skupina, počká na uvolnění místa. Čekání přežije uložení hry.
`node scripts/test-save.js` ověřuje ochranu posledního funkčního savu.
`node scripts/test-narrative.js` používá skutečné CS/EN překlady a ověřuje reaktivní
závěry Živohoště, Prokopův osud u Lipan, přepnutí jazyka i save/load.
`node scripts/test-chronicle.js` hlídá uchování závěrů, staré a poškozené zápisy,
oddělení zničených a uprchlých jednotek i bezpečný offline export.
`node scripts/test-first-experience.js` ověřuje situační pokyny, jejich obnovu po
save/load, chyby překladů a nastavení i jednotný účet výsledků včetně posil.
`node scripts/test-touch.js` ověřuje přímý přesun, útok i konec tahu, gesta, kameru,
samostatné automatické ukládání a přerušení hry přepnutím aplikace.
`node scripts/test-storage.js` ověřuje oddělení savů, postupu a preferencí
testovacího webu od stabilní hry, včetně mazání a opětovného načtení.
`node scripts/validate-entrypoint.js` hlídá pořadí všech klasických skriptů a lokální
cesty v HTML, hudbě i načítání překladů, včetně velikosti písmen a relativních URL.
Samotnou kontrolu vstupu testuje `node scripts/test-entrypoint.js`.

Nové cílené kontroly:

- `node scripts/test-maneuvers.js` — 32 kontrol včetně srovnání 45 dřívějších
  výher čekáním v obou verzích a šesti partií s rozkazy a načítáním pozic.
- `node scripts/test-sudomer-horice.js` — 37 kontrol obou revizí včetně
  12 celých bitev proti AI s opakovaným načtením pozice.
- `node scripts/test-usti-zatec-lipany.js` — 36 kontrol starších pravidel a Lipan, z toho
  15 celých partií proti AI s načtením pozice a ukázkami všech tří bonusů.
- `node scripts/test-tachov-nisa.js` — 25 kontrol obou revizí, devět celých partií
  proti AI s načtením pozice v pátém tahu.
- `node scripts/test-domazlice.js` — 22 kontrol včetně šesti celých partií proti AI,
  ukládání při spojení 1/2 a dohrání staré verze mise.
- `node scripts/audit-objectives.js` — 242 logických kontrol cílů a konců všech
  18 misí v CS/EN; nejde o 18 ručně dohraných partií.
- `node scripts/test-objective-bundle.js` a `node scripts/test-objective-clarity.js`
  — únik, podmínky porážky, cílové hexy, skutečné závěry a starší savy.
- `node scripts/test-unit-outcomes.js` — zničené, uprchlé a vyřazené oddíly,
  vyšehradský kostel a zachování výsledků v připravených stavech.
- `node scripts/test-commander-editorial.js` — 20 doplněných velitelských
  medailonků, zdroje, úplnost CS/EN a nezměněné bojové vlastnosti.
- `node scripts/test-settings-fog.js` — mobilní struktura nastavení, ovládání,
  skutečná viditelnost u Nisy, restart a save/load.
- `node scripts/test-reputation-balance.js` — omezené bojové účinky pověsti,
  zachování odměn, staré savy a CS/EN vysvětlivky.
- `node scripts/test-catholic-most.js` — samostatná mise, pokyny pro modré štíty,
  Fridrich u brány, limit ztrát a oddělené ukládání.
- `node scripts/test-training.js` — kamera u vozů, tři praktické lekce v CS/EN,
  skutečné rozkazy, navazování kroků, krajní hody, restart, mlha a ochrana uložení.

Uvedené regresní sady jsou součástí hlavního příkazu; audit cílů je samostatná
diagnostika. Nenahrazují srovnávací playtest ani vizuální kontrolu na fyzickém telefonu.

Workflow [.github/workflows/ci.yml](.github/workflows/ci.yml) spouští stejný příkaz
na Node.js 24 při každém pushi a pull requestu, případně ručně přes GitHub Actions.
Nevyžaduje `npm install`, nic nenasazuje a má pouze právo číst repozitář.
Začne fungovat po pushi souboru na GitHub; povinné kontroly pro merge jsou samostatné
nastavení repozitáře.

Hru lze uložit během hráčova tahu po dokončení rozpracované akce. Načítání z hlavního
menu, herního menu i pauzy obnoví celý scénář. Save v4 zachovává i změněný terén;
starší verze v1–v3 lze nadále načíst. Neplatný save ponechá rozehranou bitvu beze změny.
Před zápisem se ověří skutečný serializovaný snapshot stejnými pravidly jako při
načítání; chyba sestavení, validace nebo zápisu nepřepíše předchozí uloženou hru.

Živohošť má tři vítězné závěry podle toho, kolik původních skupin poutníků zůstalo
na bojišti. Krátký hlas svědka je označený jako autorská fikce, ne citace pramene.
Lipanské zprávy a závěr rozlišují živého, padlého a uprchlého Prokopa; nepřisuzují
hráči předem danou taktiku. Tato vyprávěcí úprava nemění pravidla vítězství ani
historické podklady.

V hlavním menu otevřete **Kroniku** a pod zápisem rozbalte **Pramennou kritiku**.
Uvidíte odděleně nespolehlivý hlas kronikáře, skutečný účet herních jednotek a epilog
své partie. Nové zápisy pamatují i osudy poutníků a Prokopa; staré záznamy zůstávají
čitelné a chybějící závěry se zpětně nevymýšlejí. Přepnutí CS/EN historii nemění.
**Stáhnout kroniku** vytvoří samostatný HTML dokument bez připojení, skriptů nebo
externích souborů. Lze jej sdílet a vytisknout (včetně tisku do PDF přes prohlížeč).
Jde o čtenářský archiv, **nikoli zálohu savu**: nelze z něj obnovit rozehranou hru.

První řízený playtest je popsaný v [docs/ACT_I_PLAYTEST.md](docs/ACT_I_PLAYTEST.md).
Lokální dotykové ovládání a kontrola na telefonu/tabletu jsou popsány v
[docs/MOBILE_PLAYTEST.md](docs/MOBILE_PLAYTEST.md). Nejde o potvrzení podpory fyzických
zařízení; ta je nutné otestovat před publikací.

## 📁 Struktura projektu

```
strategie/
├── .github/workflows/ci.yml # Automatické kontroly při pushi a pull requestu
├── index.html              # Hlavní HTML soubor
├── style.css               # Vstupní manifest: pevné pořadí CSS importů
├── styles/                 # Devět částí stylů včetně kompaktního dotykového rozložení
├── js/
│   ├── core/              # Základní herní logika
│   │   ├── game.js        # Hlavní herní třída
│   │   └── hex.js         # Hexagonální mřížka
│   ├── systems/           # Herní systémy
│   │   ├── BattleActionSystem.js   # Akce, pauza a rušení čekání
│   │   ├── CombatSystem.js         # Bojový systém
│   │   ├── SaveGameSystem.js       # Validace a obnova uložené bitvy
│   │   ├── ScenarioEventSystem.js  # Fáze, jednorázové události a posily
│   │   ├── CampaignProgressSystem.js # Postup kampaně a pověst
│   │   ├── ChronicleSystem.js     # Datový archiv bitev a jejich vyprávění
│   │   ├── FogOfWarSystem.js       # Systém viditelnosti
│   │   ├── MoraleSystem.js         # Systém morálky
│   │   ├── VictoryConditionsSystem.js  # Vítězné podmínky
│   │   └── TutorialSystem.js       # Tutorial
│   ├── entities/          # Herní entity
│   │   ├── Unit.js        # Třída jednotky
│   │   └── UnitFactory.js # Factory pro vytváření jednotek
│   ├── data/              # Herní data
│   │   ├── unitTypes.js   # Definice typů jednotek
│   │   ├── scenarios.js   # Scénáře bitev
│   │   ├── campaign.js    # Struktura kampaně
│   │   └── battleLore.js  # Historické texty
│   ├── ui/                # UI komponenty
│   │   ├── WoodcutRenderer.js # Dřevořezová mapa a společné vektorové značky oddílů
│   │   ├── BattleView.js  # Vstupy bitvy, kamera, vykreslování a UI lifecycle
│   │   ├── BattleMapInput.js # Posun, zoom, gesta a souřadnice
│   │   ├── BattleOrders.js # Přímé dotykové rozkazy a bezpečná inspekce mapy
│   │   ├── BattlePanels.js # Panely jednotek, armád a fází
│   │   ├── BattleTooltip.js # Obsah a stav tooltipu
│   │   ├── ChronicleView.js # Kronika, pramenná kritika a offline export
│   │   ├── main.js        # UI logika
│   │   ├── sound.js       # Zvukové efekty
│   │   └── music.js       # Hudba — instrumentální chorál, menu a jednorázové přehrání
│   └── ai.js              # AI protivníka
├── docs/                  # Dokumentace
│   ├── CODE_STRUCTURE.md       # Hranice odpovědností, CSS a testování
│   ├── VICTORY_CONDITIONS.md    # Dokumentace vítězných podmínek
│   ├── CONSISTENCY_REPORT.md    # Report konzistence herní logiky
│   └── design/            # Design dokumenty
├── assets/                # Grafické assety
├── audio/                 # Zvukové soubory
└── imgs/                  # Obrázky
```

## 🎯 Herní mechaniky

Hudební motiv má vlastní instrumentální aranžmá pro flétnu, fagot, violoncella
a harfu. [Původ, licence samplů a postup nového renderu](audio/README.md).
Při hraní se přehrává hotové lokální MP3, bez externí hudební služby.

### Bojový systém

Útok a ukončení tahu jsou přímé rozkazy bez dalšího potvrzení. Přeživší pěchota
s útokem alespoň 28 může v boji zblízka protiútočit; střelci po vlastním zásahu
automaticky neopětují palbu. Stojící oddíl s dostřelem 2+ a zbývajícím výstřelem
na konci tahu připraví **krycí palbu**, která reaguje na pohyb protivníka a
nepřidává bonus obrany. Ostatní nevyužité oddíly se automaticky brání a dostanou
−30 % příchozího poškození. U střelců se ruční obranný rozkaz jmenuje **Krýt se**:
chrání oddíl, ale spotřebuje jeho reakční výstřel. Karta přímo nad rozkazy ukazuje,
zda je krycí palba připravena, nebo proč není dostupná. Jde o vědomou volbu mezi
palbou a ochranou, nikoli dva sčítající se bonusy.

Přesun žetonu je krátce animovaný; krycí palba a navazující útok začnou až po
jeho příjezdu. Při omezení animací nebo zrychleném tahu AI se efekt přeskočí.
Klidné bojiště se nepřekresluje v každém animačním snímku.

- **Damage calculation** - Komplexní pipeline s 13 kroky výpočtu
- **Terrain bonuses** - Les (+20% obrana), kopce (+30%), města (+40%)
- **Special abilities** - Reach, RapidFire, Charge, ArmorPiercing, Siege...
- **Formation bonuses** - Wagenburg obrana, shield wall, commander auras
- **Random factor** - ±20% variance pro taktickou hloubku

### Pověst kampaně

Pověst má bojový vliv pouze u **Tachova a Domažlic**. Mění počáteční morálku
nepřítele nejvýše o ±5 bodů: při pověsti 50 je modifikátor nulový, při 100
se odečte 5 bodů a při 0 se přičte až 5 bodů, nejvýše do maxima oddílu.
Mezilehlé hodnoty dávají postupný, zaokrouhlený vliv.

Pověst neposiluje chorál ani scénářovou paniku. Morální náraz chorálu zůstává
na 8 bodech a scénářový hromadný útěk v těchto dvou bitvách zasáhne 75 %
zbývajících nepřátelských oddílů, zaokrouhlených nahoru. Nová počáteční
morálka se použije při novém startu mise. Dosavadní výsledky, pověst i postup
kampaní zůstávají zachované. V nových Domažlicích se bod pověsti za rychlost
počítá za vítězství nejpozději v 7. tahu.

### Jednotky

- **Husité**: Cepníci, sudličníci, kušiníci, střelci z ručnic, vozy, houfnice
- **Křižáci**: Rytířská jízda, kopiníci, halapartníci, kušníci, lučištníci
- **Legendary commanders**: Jan Žižka, Prokop Holý, Zikmund Korybutovič, Hynek Krušina

### Vítězné podmínky

**Sudoměř** vyžaduje po posledním nepřátelském tahu ve 12. kole alespoň
jeden sepnutý vůz mimo pochod, cepníky nebo sudličníky v označené úžině.
Z původních 13 oddílů jich musí přežít sedm. Po vyřazení celého polního
vojska protivníka stačí držet úžinu. Bonus získáte za záchranu alespoň jednoho vozu.

**Hořice** vyhrajete, když do konce 14. kola vyřadíte 25 ze 41 nepřátelských
oddílů a současně držíte dvě pole na Gothardu (**1**) a dvě pod kopcem (**2**).
K výpadu se počítá jízda a pěchota pro boj zblízka. Načasovat ho můžete
podle zprávy o ústupu. Za obě zachráněná děla získáte bonus.
Staré pozice obou bitev zachovávají původní pravidla.
[Pravidla a výsledky testů](docs/SUDOMER_HORICE.md)

**Nekmíř** začíná se sedmi rozpojenými vozy. Ve 2., 3. nebo 4. kole
udržte alespoň tři spojené vozy přes nepřátelský tah. Po 10. kole musí
zbýt osm oddílů včetně pěti vozů a Hynek musí být vyřazen.
Za všech sedm zachráněných vozů získáte bonus.

**Vítkov** vyžaduje, aby cepníci nebo kušníci z pražských posil ukončili
váš tah na jižním svahu (**2**). Po 8. kole musí na šíji (**1**) držet
alespoň jeden oddíl nebo srub a z původních sedmi obránců přežít tři.

**Žatec** vyžaduje alespoň jednou vystřídat stráž. Přesuňte pěchotu nebo
střelce přímo z města na uvolněné pole se štítem a vydržte tam přes tah
nepřítele. Po 12. kole musí zbýt šest ze třinácti oddílů a pěchota nebo
střelci musí držet alespoň dvě z pěti polí hradby.

**Ústí** vyžaduje do konce 12. kola vyřadit 8 z 15 protivníkových oddílů
a současně mít na stejném křídle jízdu i pěchotu pro boj zblízka.
Šetřete jezdce. Od 8. kola se nepřítel po třech ztrátách stahuje,
na dosah dál bojuje. Rozehrané pozice všech čtyř bitev zachovávají
svá pravidla. [Pravidla a výsledky testů](docs/CTYRI_BITVY.md)

**Lipany** vyžadují vyřadit 9 ze 17 oddílů do konce 15. kola. Pronásledování
při klamném ústupu může přivolat jízdní zálohu. Pokud se držíte u vozů,
koalice sama zaútočí ve 12. kole. Staré pozice zachovávají původní pravidla. [Pravidla a výsledky testů](docs/USTI_ZATEC_LIPANY.md)

**Tachov** vyžaduje přípravu obléhání i po útěku křižáků. Do konce desátého
vlastního tahu postavte dělo na pole **1** a dva pěší nebo střelecké oddíly
na pole **2**. Houfnice smí i na **1H**. Jízdní průzkum do čtvrtého tahu
a vítězství bez ztraceného oddílu jsou volitelné.

**Nisa** vyžaduje vyřazení alespoň 11 z 18 obránců do konce desátého kola.
Prvních pět kol drží obránci postavení. Vyrazte včas s pěchotou a kryjte ji
palbou. Rozehrané pozice obou bitev zachovají původní pravidla až do dohrání
nebo restartu. [Pravidla a výsledky testů](docs/TACHOV_A_NISA.md)

**Domažlice** mají limit devíti tahů. Pěchotou nebo střelci zajistěte vozy,
uvolněte průchod a pošlete druhý oddíl do města. Spojení musí platit na konci
dvou vlastních tahů za sebou, poprvé nejpozději v osmém. Zásobovací vozy
za městem jsou volitelný cíl. Staré pozice lze dohrát s původním cílem
a limitem 12 tahů. Opakování už spustí novou misi.

[Podrobná pravidla a ověření Domažlic](docs/DOMAZLICE.md) · [Přehled vítězných podmínek](docs/VICTORY_CONDITIONS.md)

Ve vybraných pozičních úkolech lze přes panel **Cíle** zaměřit přesné označené
hexy. Zadání odlišuje povinné podmínky, volitelné výzvy a taktickou radu;
například u Vyšehradu může kostel zůstat prázdný, nesmí jej však při kontrole
obsadit nepřítel.

**Vyřazené oddíly** jsou zničené a uprchlé/dezertované oddíly dohromady.
Jednotka, která dosud jen prchá po mapě, není automaticky vyřazená; bezpečné
vyvedení vlastního oddílu není ztráta. Výsledky a Kronika rozlišují tyto stavy
a neodhadují chybějící rozpad starých záznamů. Viz [audit cílů a konců](docs/OBJECTIVE_AUDIT.md).

## 📚 Dokumentace

- **[CODE_STRUCTURE.md](docs/CODE_STRUCTURE.md)** - Rozdělení herní logiky a prezentace, pravidla údržby CSS a testů
- **[VICTORY_CONDITIONS.md](docs/VICTORY_CONDITIONS.md)** - Kompletní přehled vítězných a porážkových podmínek
- **[CONSISTENCY_REPORT.md](docs/CONSISTENCY_REPORT.md)** - Analýza konzistence herní logiky
- **[OBJECTIVE_AUDIT.md](docs/OBJECTIVE_AUDIT.md)** - Audit skutečných cílů a konců všech 18 misí
- **[commander-review.json](docs/commander-review.json)** - Opravy 20 velitelských medailonků, podklady a přiznané nejistoty
- **[docs/design/](docs/design/)** - Design dokumenty a poznámky

## 🛠️ Tech Stack

- **Vanilla JavaScript** (ES6+) - Žádné závislosti, čistý JS
- **HTML5 Canvas** - Rendering hexagonální mapy
- **CSS3** - Responsivní UI s custom properties
- **Class-based architecture** - OOP design pro lepší maintainability

## 🎨 Grafický styl

Současná hra používá **dřevořez**: teplý papír, tmavou rytinu krajiny a střídmou
červenou/modrou pro strany. Vlastní oddíly mají kruhové žetony, protivník štíty;
značky zbraní jsou společné pro mapu a přehled armády. Pohyb má přerušovaný obrys
s tečkou, útok červený obrys s křížky a výběr dvojitou linku.

Vykreslení je oddělené v `WoodcutRenderer`; nemění scénáře, pravidla ani formát
savu. `node scripts/test-woodcut.js` hlídá terény, značky, mlhu, geometrii a kreslení
všech 18 scénářů. Podrobnosti a ruční kontrola: [WOODCUT_PLAYTEST.md](docs/WOODCUT_PLAYTEST.md).

## 🏛️ Historická autenticita

Všech 18 scénářů má v briefingu, výsledcích i osobní kronice rozbalovací oddíl
**Historie a prameny**: doložený rámec, herní rekonstrukce, tradice a nejistoty.
Odkazy rozlišují odborné studie, institucionální přehledy a sekundární popularizaci.
Shrnutí nejsou vydávána za doslovné citace kronik. Jednotky, tahy a souřadnice hexů
nepředstavují historická měřítka; alternativní vítězství mění příběh partie, nikoli dějiny.

Rozhodnutí, rozsah a omezení revize: [HISTORICAL_AUDIT.md](docs/HISTORICAL_AUDIT.md).
Seznam použité četby: [historicalSources.js](js/data/historicalSources.js).
Nejde o úplný rozbor kritických edic ani odborné potvrzení každého detailu map.

Zbývajících 20 velitelských medailonků prošlo cílenou revizí v CS/EN s konkrétní
četbou a 23 novými bibliografickými položkami. Neznámá identita nebo nejistý
osud nejsou vydávány za ověřenou biografii. [Záznam revize](docs/commander-review.json)
uvádí i případy, kdy byl dostupný pouze indexovaný úsek zdroje.

## 📝 Stav vývoje

**Verze:** Alpha 0.4.1 (24. prosince 2026)

**Produkční adresa:** [hussitewars.com](https://hussitewars.com/)

**Stav:** veřejná alfa pro zpětnou vazbu; podrobnosti vydání jsou v [changelogu](CHANGELOG.md).

### Co přináší Alpha 0.4.1

- Přesnější rozkazy, hlášení a výsledky ve všech 18 bitvách i v samostatné obraně Mostu. Nápověda u jednotek vysvětluje, jak se jejich schopnosti projeví v boji.
- Každá bitva má vlastní vítězný zápis v Kronice. Kronikář straní vítězům. V části **Pramenná kritika** můžete jeho vyprávění porovnat s výsledkem své partie i s historickými zprávami.
- Rozehrané partie z verze 0.4.0 můžete dohrát. Pravidla, obtížnost a postup kampaní zůstávají stejné.

### Co přinesla Alpha 0.4.0

- Zahrajte si **Most za katolickou stranu**. Velíte modrým štítům a mise má vlastní uložené pozice i výsledky.
- Ve třech lekcích **Výcviku** si vyzkoušíte pohyb po útoku, vozovou hradbu a krycí palbu.
- Deset bitev má upravené úkoly nebo chování protivníka. U Nekmíře spojte vozy, u Sudoměře udržte úžinu a na Vítkově nasaďte posily. V Žatci vystřídejte stráž, u Hořic braňte Gothard i při výpadu a u Ústí spojte jízdu s pěchotou na jednom křídle. Před Tachov dopravte dělo s krytím, u Nisy počítejte s vyčkávající obranou, u Domažlic pomozte městu a u Lipan si dejte pozor na léčku.
- Automatické ukládání zachytí začátek vašeho tahu. Při chybě zápisu můžete uložení výsledku zopakovat. Zpět už nevrací oddíl na obsazené pole a mlha války lépe chrání skryté informace.

Rozehrané bitvy z říjnové verze můžete dokončit podle původních pravidel. Nová pravidla si vyzkoušíte v nové nebo restartované bitvě. Říjnová verze neumí načíst nové pozice z upravených bitev.

### Dokončeno
- ✅ Kompletní bojový systém
- ✅ 18 historických scénářů
- ✅ AI protivník
- ✅ Fog of War
- ✅ Morálkový systém
- ✅ Vítězné podmínky
- ✅ Praktický výcvik: útok → pohyb, vozy a krycí palba versus krytí
- ✅ Encyklopedie
- ✅ Save/Load system
- ✅ Česká a anglická lokalizace
- ✅ Doktríny AI, postup kampaně a pověst
- ✅ Kronika hráče i vítězné protistrany

### Známé limity

- AI používá čitelné historické doktríny, ale nenahrazuje lidského soupeře.
- Balanc scénářů, hlavně v pozdějších aktech, potřebuje ověřit reálnými hráči.
- Dotykové ovládání funguje, ale některé texty na úzkých telefonech ještě potřebují ověřit a upravit.
- Postup i savy jsou v `localStorage`; vymazání dat webu je odstraní a mezi prohlížeči se nesynchronizují.
- Hra nemá backend, multiplayer ani cloudové ukládání.

### Další práce

Zbývá ručně ověřit cíle a závěry napříč kampaní, skutečný telefon včetně zvětšeného
písma a lišt X/LinkedIn a porovnat Tachov/Domažlice při různých pověstech.
Ústup od Kutné Hory, vyvážení Plzně a čitelnost nových úkolů III. aktu potřebují
samostatný playtest. Podrobnosti a další odložené náměty jsou v [TODO.md](TODO.md).

## 🤝 Contributing

Projekt je otevřený pro příspěvky. Při přidávání nových featur dodržujte:
- Existující code style (class-based OOP)
- Separaci concerns (systems/, entities/, data/)
- Historickou autenticitu u nových jednotek/scénářů

## 📜 Licence

Zdrojový kód je dostupný pod [licencí MIT](LICENSE).

## 🙏 Autorství a poděkování

- **Koncept, herní návrh a texty:** Josef Šlerka
- **Vývoj:** Vytvořeno metodou vibe codingu ve spolupráci s OpenAI Codex a Claude Code
- **Historická rešerše:** Prameny a odborná literatura uvedené u jednotlivých bitev
- **Testování:** Díky všem hráčům, kteří testují alfa verzi a posílají připomínky

## 💝 Support

Líbí se ti hra? Podpoř vývoj: https://buymeacoffee.com/josefslerka

## 📧 Zpětná vazba

- [Nahlásit chybu nebo navrhnout změnu](https://github.com/josefslerka/husitske-valky/issues)

---

*"Kdo jsú boží bojovníci, a zákona jeho... 🎵"*
