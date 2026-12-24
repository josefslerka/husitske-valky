# Most za katolickou stranu — samostatná mise

Od Alpha 0.4.0 je samostatná mise `catholic_most_1421` dostupná přímo
v nabídce **Katolická mise** jako první epizoda **Most — město, které vydrželo**.
Nevyžaduje postup v kampani. Karta epizody zobrazuje hlavní úkol a umožňuje
přímo zahájit bitvu. Podrobné rozkazy a prameny se rozbalují nezávisle.
V historických poznámkách najdete velitele podle jejich role v obléhání,
a to před bitvou i po jejím skončení.

## Průběh a podmínky

Hráč ovládá modré štíty mosteckých obránců a míšeňské pomoci. Husitská AI
ovládá červené kruhové žetony pražského svazu vedeného Janem Želivským.
Oddíly mají původní statistiky a schopnosti; chorál není katolický rozkaz.

- Sedm obranných oddílů ve dvou skupinách u Hněvína a města proti třinácti
  husitským oddílům, včetně dvou vozů a houfnice.
- Na začátku 4. kola přichází ze severu osm míšeňských oddílů s Fridrichem.
  Běžný systém hledá volná pole a brání opakovanému příchodu posil.
- Hlavní výhra: od 4. kola mít živé vlastní oddíly současně na **obou**
  zlatých polích `[9,11]` a `[9,12]`, s živým neprchajícím Fridrichem nejvýše
  dva hexy od alespoň jednoho z nich. Podmínky musí platit při dvou po sobě
  jdoucích koncích vlastního tahu, nejpozději ve 14. kole. Při nesplnění
  některé podmínky při další kontrole se čítač vynuluje.
- Alternativní výhra: úplně vyřadit protivníkovy oddíly. Závěr netvrdí,
  že tím byla automaticky splněna trasa pomoci.
- Porážka: nepřítel současně obsadí obě červená pole hradního jádra
  `[9,0]` a `[9,1]`, hráč přijde o všechny oddíly, nebo vyprší limit.
- Volitelné cíle: Fridrich dorazí a přežije; nejvýše čtyři ztracené vlastní
  oddíly. Výsledek používá stejný systém jako ostatní dobrovolné úkoly.

Nová AI má prostorový úkol obsadit opuštěné hradní jádro. Sepnuté vozy
drží pozice. Mise neobsahuje skriptovaný automatický útěk husitů.

## Historické podklady

1. **Josef Dolejší — Leonid Křížek: Husité. Vrchol válečného umění v Čechách
   1419–1434. Elka Press, 2009.** Konzultována místní EPUB kopie v `zdroje/`:
   oddíl o létě 1421 (`index_split_000.html`) a medailonek Jana Želivského
   (`index_split_003.html`). EPUB nemá spolehlivé stránkování; čísla stran
   nejsou odhadována. Kniha se do hry ani do repozitáře nepřibaluje.
2. **Josef Veselý: Toulky českou minulostí, 219. schůzka — Hra na vítěze
   a poražené.** [Český rozhlas](https://dvojka.rozhlas.cz/219-schuzka-hra-na-viteze-a-porazene-7939071).
   Popularizační výklad porovnává rozdílná podání průběhu střetu. Datum webové
   stránky není vydáváno za datum původního vysílání.
3. **Jiří Šlajsna: Bitva u Mostu.** [Oblastní muzeum a galerie v Mostě,
   2021](https://www.muzeummost.cz/detail/bitva-u-mostu).
   Institucionální kontext připomenutí bitvy; přesný taktický plán se z této
   krátké stránky neodvozuje. Odkazovaný komiks nebyl samostatně ověřen.

Podklady podporují porážku pražského svazu po zásahu míšeňské pomoci.
Průběh, poměr denního střetu a nočního ústupu i počty se v podáních liší.
Datum 5.–6. srpna vystihuje zvolený rámec; nedokládá přesné trvání mapové
rekonstrukce. Žižkovo pozdější přiblížení patří do následného kontextu.

Rozdělení hráčových sil, výpad posádky, rozmístění, počty herních oddílů,
příchod pomoci, Fridrichova vzdálenost, cílová pole i časový limit jsou
**herní rekonstrukce**, nikoli doložený rozkaz nebo přesný plán bitvy.
Příběh postřeleného koně není mechanickou příčinou porážky. Briefing
i výsledek mají vlastní poznámky a bibliografii v CS/EN.

## Oddělení kampaně a uložení

- `StandaloneScenarios` je samostatný registr; `Scenarios` a `Campaign`
  nadále obsahují původních 18 misí, beze změn dat a obtížnosti.
- `Game.playerFaction` a `Game.aiFaction` oddělují historickou stranu od
  ovládání. Výchozí hodnoty zůstávají Husité / Křižáci. Role řídí tahy,
  rozkazy, mlhu, dojezd, výsledky a uložení. Barvy, tvary žetonů, statistiky,
  formace a fyzické schopnosti se nepřevracejí.
- Je-li rozehraný pouze Most, hlavní volba v menu pokračuje v jeho obraně.
  Při souběhu má hlavní volbu kampaň nebo rychlá bitva. Kolo Mostu je pak
  uvedené na řádku katolické mise. Její karta nabízí jako první pokračování
  a před novým začátkem žádá potvrzení přepsání automatické pozice.
- Ruční save: `husitskeValky_standalone_save`; automatický:
  `husitskeValky_standalone_autosave`. Původní klíče zůstávají zachované.
  Validátor nejdříve ověří obsah i správný registr, teprve potom ruší
  rozehranou instanci. Formát uložené bitvy zůstává v4.
- Výsledky: `husitskeValky_standalone_results`. Vítězství přežije pozdější
  prohru. Mise nezapisuje husitskou Kroniku ani postup, nemění pověst
  a neodemyká odměny. Herní nastavení zůstává společné.
- Mapa je hlubokou kopií dosavadního Mostu; cíle a síly patří pouze
  novému samostatnému scénáři.

## Ověření a zbývající práce

`node scripts/test-catholic-most.js` obsahuje 38 testů. Ověřují menu v CS/EN,
modré hráčovy rozkazy, husitskou AI a její obsazení hradu, posily, mlhu,
dotykovou inspekci, jazyk, hranice cílů, výsledky, savy a ochranu kampaně.
Panel rozlišuje čekání na posily, neobsazená pole, příliš vzdáleného,
prchajícího i ztraceného Fridricha. Výsledková obrazovka zohledňuje i útěk
vlastního oddílu. Po načtení platí stejný limit čtyř ztrát. V husitské
kampani u Mostu zůstává limit pěti.

Hlavní úkol lze dokončit legálními rozkazy proti skutečné AI bez přepisování
jednotek nebo pravidel. Deterministický průchod se zdrženlivostí vůči
Želivskému vyhrál spojením města v 10. kole; pasivní průchod skončil
porážkou. To ověřuje dosažitelnost, nikoli vyvážení a přístupnost nováčkům.

Před zobecněním stran byl zachycen otisk legálních akcí a skutečné AI
v prvních třech kolech všech 18 původních misí. Test vyžaduje stejný otisk,
vedle zmrazených dat scénářů, šablon jednotek a dosavadních kontrol výsledků.
U zobecněných systémů nahrazuje kontrolu bajtů celého souboru tato kontrola
výchozího chování; fyzické bojové předpisy zůstávají doslova původní.

S hráči zbývá vyzkoušet obtížnost a srozumitelnost cílů na počítači i na
skutečném telefonu s mlhou i bez ní.
Nová mise není podmínkou bety původní kampaně.
