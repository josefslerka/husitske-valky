# 📜 Changelog

Čeština · [English](CHANGELOG.en.md)

Starší plánovací oddíly níže zachováváme jako dobový záznam; nejsou aktuálním plánem vydání. Aktuální stav a otevřené úkoly jsou v [TODO.md](TODO.md).

## Alpha 0.4.1 (24. prosince 2026)

Všech 18 bitev od Živohoště po Sion i samostatná obrana Mostu mají upravené
české texty. Změny zahrnují i první opravy rozkazů a terénu zveřejněné ještě
pod číslem 0.4.0. Pravidla, obtížnost, mapy i chování protivníka zůstávají
stejné. Můžete pokračovat v rozehrané bitvě i v dosavadní kampani.

### Rozkazy a průběh bitvy

- **Cíle a výsledky.** Úvodní pokyny, panel cílů, hlášení během boje i závěry bitev přesněji popisují, co máte udělat, kdy se to vyhodnotí a za co získáte bonus. Po splnění úkolu se dozvíte, co se podařilo.
- **Živohošť, Vítkov a Žatec.** U Živohoště vidíte, kolik z osmi původních oddílů zbývá. Posily se do požadované čtveřice nepočítají. Na Vítkově stačí s posilou jednou zakončit vlastní tah na označeném svahu. V Žatci musí tentýž oddíl, který vystřídal stráž, vydržet na hradbě i přes tah nepřítele.
- **Obě strany u Mostu.** V kampani výsledek rozlišuje dobytí Hněvína, blokádu brány a splnění obou cílů. Obránci v katolické misi vidí, kde musí stát Fridrich, kdy se počítá držení brány a jak mohou přijít o Hněvín. Po jejich porážce se vítězstvím chlubí Pražané. Mise má dál vlastní výsledky mimo Kroniku kampaně.
- **Kdo je na tahu.** Deník, přehled vojsk, nápověda i zprávy o morálce používají názvy stran z dané bitvy. V osmém kole na Sionu hlášení správně připisuje pokles útoku o pět bodů vyčerpaným obráncům.
- **Bitevní deník.** Hlášení skloňují názvy všech 59 typů jednotek a přizpůsobují slovesa rodu i číslu. Správné tvary mají také počty oddílů, vozů, polí, tahů a kol. Při plošné palbě se místo `{defender}` zobrazí původní cíl i sousední oddíl, který střela zasáhla nebo zničila.
- **Ztráty a únik.** Výsledek rozlišuje zničené a uprchlé oddíly a vysvětluje, kam se počítají dezertéři. Kratší popisky se lépe vejdou na telefon. U Kutné Hory se zvlášť uvádějí vyvedené vozy, vozy na bojišti a Žižkův osud. U staré pozice s neúplnými údaji hra přizná, co nelze určit.

### Výcvik, terén a jednotky

- Úvod do hry i tři lekce výcviku vysvětlují pohyb po útoku, rozpojení a pochod vozů, krycí palbu a krytí. Nápověda k dělům uvádí, kdy po přesunu ještě mohou střílet.
- U volného pole vidíte, kolik bodů pohybu potřebuje vybraný oddíl a jak mu terén ovlivní útok a obranu. Nápověda upozorní i na možnost posledního kroku na sousední pole a odliší zamrzlou řeku od neprůchodné vody.
- Karta oddílu, nápověda na mapě a encyklopedie používají stejné popisy schopností. Náraz po přesunu zvyšuje útok rytířské jízdy o 50 %, u ostatních oddílů s nárazem o 30 %. Základní dohled zvěda je šest polí. Přesněji popisujeme i průbojnost kuší, krytí pavézami a vozy, pronásledování, plošnou palbu a návrat veteránů do boje.
- Sjednotili jsme označení kušníků a jméno Erkingera ze Seinsheimu. Upravili jsme také popisy všech čtyř aktů, historické poznámky a vysvětlení, které části bitev jsou herní rekonstrukcí.

### Kronika a stažené HTML

- **Každá bitva má vlastní vítězný zápis.** Vyprávění se může lišit podle osudu poutníků u Živohoště, způsobu vítězství u Sudoměře, Kutné Hory, Německého Brodu, Mostu, Malešova a Plzně nebo zajištění zásob u Domažlic. Při porážce dostává slovo vítězná protistrana.
- Kronikář dál straní vítězům a zlehčuje jejich ztráty. Při vítězství beze ztrát už žádný houf neodečítá. Čísla vypisuje slovy a zakončení zápisů střídá. Při dalším otevření stejného zápisu zůstane jeho znění stejné.
- V **Pramenné kritice** najdete skutečné počty oddílů, závěr vlastní partie a historický komentář. U Sionu se dobové líčení a archeologický výklad zobrazují odděleně při obou výsledcích. Opravili jsme i shrnutí jednotlivých aktů.
- Kronika ve hře a stažený soubor HTML používají stejná vyprávění. Přepnutí jazyka zachová otevřený zápis. Starší záznamy se zobrazí s upravenými texty, uložené údaje se nepřepisují. Pokud chybí podrobnosti, hra nedoplňuje neznámý způsob vítězství.

### Překlady a kontroly

- Odpovídající změny najdete i v anglických hlášeních, popisech schopností a Kronice. [Dokumentace překladů](js/i18n/README.md) vysvětluje české tvary.
- [Nové testy](scripts/test-battle-czech.js) kontrolují skloňování, počty, skutečný zásah houfnice, hlášení u Mostu a Sionu i obě jazykové verze Kroniky a exportu. Další testy porovnávají popisky schopností s výpočty hry. Při kontrole více bitev za sebou se teď vždy ověřuje zápis právě dohrané bitvy.

## Alpha 0.4.0 (24. prosince 2026)

Kampaň má dál 18 bitev. Deset z nich dostalo nové úkoly nebo změněné chování
protivníka. Přibyl samostatný Most za katolickou stranu a tři lekce výcviku.

Rozehrané bitvy z říjnové verze můžete dokončit podle původních pravidel.
Nová pravidla platí při novém začátku nebo restartu bitvy. Říjnová verze
neumí načíst nové pozice z těchto deseti bitev.

### Kampaň, ovládání a ukládání

- **Sudoměř** vyžaduje udržet úžinu do soumraku. Když padnou vozy, mohou jejich místo převzít cepníci nebo sudličníci. Zachraňte alespoň jeden vůz pro bonus.
- **Hořice** spojují obranu Gothardu s výpadem pod kopec. Vrchol i prostor pro výpad najdete na mapě od začátku. Zpráva o ústupu panské jednoty pomůže výpad načasovat. Bonus získáte za obě zachráněná děla. Staré pozice a záznamy obou bitev v Kronice zachovávají původní pravidla. [Pravidla a výsledky testů](docs/SUDOMER_HORICE.md)

- **Nekmíř** vyžaduje ve 2., 3. nebo 4. kole udržet souvislou linii tří vozů přes tah protivníka. Po 10. kole musí zůstat osm oddílů včetně pěti vozů a Hynek musí být vyřazen. Bonus získáte za všech sedm vozů.
- **Vítkov** vyžaduje nasadit pražské posily na jižním svahu. Po osmém kole stačí udržet jediné pole šíje a zachránit tři původní obránce. Isenburg postupuje od šestého kola.
- **Žatec** přidává vystřídání stráže z města. Nová stráž musí vydržet přes tah nepřítele. Po 12. kole musí žít šest oddílů a držet se dvě pole hradby.
- **Ústí** spojuje vyřazení osmi protivníkových oddílů s výpadem pěchoty a jízdy na stejném křídle. Hra ohlásí skutečný začátek ústupu. Všechny čtyři bitvy mají nové české i anglické rozkazy a zachovávají pravidla rozehraných pozic. [Pravidla a výsledky testů](docs/CTYRI_BITVY.md)
- **Lipany** mají jízdní zálohu. Pronásledování může spustit léčku už v šestém kole. Pokud vyčkáte, koalice zaútočí ve dvanáctém. Staré pozice zachovávají původní pravidla. [Pravidla a ověření](docs/USTI_ZATEC_LIPANY.md)
- Na úzkém displeji se zprávy z bitvy drží uprostřed viditelné plochy i při přesahu mapy.

- **Tachov** vyžaduje do konce 10. vlastního tahu dělo na dostřel bran a dva pěší nebo střelecké oddíly v předpolí. Útěk výpravy už bitvu neukončí. Mapa rozlišuje dostřel obou děl, panel ukazuje stav krytí. Bonusy získáte za včasný jízdní průzkum a vítězství beze ztrát.
- **Nisa** má stejný cíl vyřadit 11 z 18 obránců do konce 10. kola. Prvních pět kol drží obránci postavení. Obě mise mají nové pokyny v češtině i angličtině. Starší pozice zachovávají původní pravidla až do dohrání nebo restartu. [Pravidla a ověření](docs/TACHOV_A_NISA.md)

- **Domažlice** vyžadují pomoc obleženému městu do devíti tahů. Pěchota nebo střelci hlídají vozy, průchod musí být bez nepřítele a druhý oddíl ve městě. Spojení se kontroluje na konci dvou vlastních tahů za sebou. Zanechaný trén je nový bonus. Bod pověsti za rychlost lze získat do 7. tahu. Rozehrané pozice si ponechají původní pravidla až do dohrání nebo restartu.

- Rozkaz **Zpět** vrátí oddíl jen na volné pole. Když se po útoku přesune jiný oddíl, zruší se tím i možnost vrátit předchozí přesun.
- Pokud selže zápis výsledku do kampaně nebo Kroniky, hra zachová poslední automaticky uloženou pozici a nabídne **Znovu uložit výsledek**. Po úspěšném opakování se bitva i změna pověsti započítají jen jednou.
- Hra se automaticky uloží na začátku hráčova tahu, jakmile soupeř dokončí své akce. Po načtení tak hráč pokračuje v novém kole, i když v předchozím jen vyčkával.
- Na telefonu na šířku lze posouvat seznam bitev i na nízkém displeji. Ovladače mapy už nepřekrývají nabídku pro uložení a načtení hry.
- Při zapnuté mlze války přehled ukazuje jen nepřátele v dohledu a skrývá celkovou morálku jejich armády. Při přesunu přes hranici dohledu deník uvede pouze viditelné pole. U zásahu ze skrytu ohlásí poškození vlastního oddílu.
- Animace pohybu a boje už nepřekreslují panel cílů. U Mostu se po obsazení nebo uvolnění brány aktualizuje příslušný řádek a tlačítko **Ukázat na mapě** si zachová zaměření klávesnice.

### Samostatný Most a výcvik

- Vánoční titulní list nabízí přímý návrat k rozehrané obraně Mostu. Pokud hrajete i kampaň nebo rychlou bitvu, uvidíte kolo Mostu na řádku **Katolická mise**. Rozkazy i prameny rozbalíte na kartě epizody. Historické poznámky rozlišují obránce a obléhatele.
- V nabídce **Katolická mise** najdete první epizodu **Most — město, které vydrželo**. Velíte modrým štítům mostecké posádky a míšeňské pomoci. Braňte Hněvín a ve čtvrtém kole převezměte posily. Do konce 14. kola udržte obě zlatá pole u brány po dva vlastní konce tahu s Fridrichem nejvýše dva hexy od jednoho z nich. Vyhrát můžete také vyřazením všech obléhatelů.
- Panel cílů ukazuje, jestli čekáte na posily, potřebujete obsadit pole, nebo přivést Fridricha blíž. Při hodnocení ztrát získáte bonus i za přesně čtyři ztracené oddíly. V původní husitské misi zůstává limit pět.
- Most má vlastní ruční i automatické ukládání a výsledky. Hra za katolickou stranu neovlivní postup, pověst, odměny ani Kroniku husitské kampaně. [Podklady a pravidla](docs/CATHOLIC_MOST.md) rozlišují historicky doložený výsledek od herní rekonstrukce.
- Ve třech lekcích **Výcviku** si vyzkoušíte pohyb po útoku, sepnutí a pochod vozů i rozdíl mezi krycí palbou a krytím. Na telefonu na šířku zůstávají při pochodu v záběru vlastní vozy.
- Rozkazy lze zadávat přímo u pokynů i na kartě oddílu. Po dokončení lekce můžete pokračovat ve volném cvičení, zopakovat ji nebo přejít dál. Výcvik zachová uložené pozice kampaně i samostatného Mostu.

## Změny na veřejném webu k 30. říjnu 2026

Tyto poznámky popisují stav před vánoční úpravou bitev.

- Pověst ovlivňuje jen počáteční morálku nepřítele u Tachova a Domažlic, nově nejvýše o ±5 bodů kolem neutrální pověsti 50. Při pověsti 100 začínají křižáci u Tachova s morálkou 35 místo 25. Pověst už nenásobí morální náraz chorálu (základních 8 bodů), nemění úroveň scénářové paniky a podíl oddílů při scénářovém hromadném útěku je v obou misích vždy 75 %, zaokrouhlených nahoru. V ostatních misích jsou tyto účinky beze změny. Jde o schválenou úpravu bojové obtížnosti, nikoli novou podmínku vítězství.
- Získávání pověsti, nejlepší výsledky, odemykání aktů, Lipanský propad i uložené hodnoty zůstávají beze změn. Není potřeba migrace; už rozehrané savy si ponechají dosavadní morálku, útok a prchání, budoucí události používají nový model. Tato říjnová změna ponechala původní cíle Tachova.
- Přidána CS/EN vysvětlivka přímo u pověsti a podrobnější popis v pravidlech. Doprovodné hlášky už nevydávají pověst za automatický útěk. Přidáno 25 regresí: rozsah a průběh modifikátoru, skutečný chorál/panika/útěk při různých pověstech, RNG, 576 kombinací nezměněných odměn, staré savy v1–v4, původní scénářová data, přepnutí jazyka a zobrazení vysvětlení. Automatické kontroly nenahrazují srovnávací playtest obou misí.

- Nastavení má vlastní posuvný obsah a samostatné záhlaví i potvrzovací řádek. Dialog se vejde do dostupné výšky displeje se zohledněním bezpečných okrajů a spodní lišty; pole i tlačítka se na úzké obrazovce zalamují. Uložit a Zrušit nejsou součástí dlouhého posouvaného formuláře. Přidán pojmenovaný dialog, návrat fokusu a klávesové uzavření bez zásahu do bitvy.
- Nisa už nevypíná hráčem zapnutou mlhu války. Nová i restartovaná mise respektuje uloženou volbu stejně jako ostatní bitvy; změna režimu v rozehrané bitvě aktualizuje nejbližší bezpečný checkpoint. Přidáno 20 regresí pro CS/EN, oba režimy, skutečně skryté nepřátele na mapě i minimapě, ukládání, obnovení stránky, restart, klávesnici a strukturu mobilního dialogu. Otisky hlídají nezměněná data všech misí kromě odstraněné výjimky Nisy i nezměněný výpočet pověsti. **Kutná Hora, Plzeň, pověst ani bojové statistiky se nemění.** Vzhled na fyzickém telefonu a v lištách X/LinkedIn ještě vyžaduje ruční kontrolu.

- Revidováno zbývajících 20 velitelských medailonků v CS/EN, včetně krátkých popisů, výstroje, původu a historických poznámek. Roháč má opravené přibližné narození a rodovou příslušnost, obě Fridrichovy karty vysvětlují stejnou osobu s různými tituly, Scolari spravuje solnou komoru a Arnošt Flaška už údajně nepadl u Hořic. Zikmundův medailonek rozlišuje korunovaci roku 1420, císařský titul 1433 a přijetí stavy 1436. Nedoložené výroky, osobní inventáře a příliš určité velitelské role nejsou vydávané za fakta.
- Všech 20 karet má konkrétní další čtení; přibylo 23 bibliografických položek. Žatecký hejtman je přiznaná nepojmenovaná herní postava, Jindřich Berka má výslovně nejisté ztotožnění a Bosův osud není odvozován z vyprávění o pobitých zajatcích. Přehled `docs/commander-review.json` eviduje opravy, rozsah podkladů i případy, kdy byl dostupný jen indexovaný úsek. Průchod nenahrazuje úplnou odbornou revizi celé kampaně; otevřené prosopografické otázky nejsou zakryté jistě znějícími texty.
- Přidáno 16 regresí medailonků: úplnost CS/EN, lokalizované karty a odkazy, opravené údaje a přiznané nejistoty, skutečné jednotky, save/load, přepínání jazyka a cache. Otisky chrání všechny vlastnosti 59 typů kromě redigovaných textů 20 karet, ostatní překlady, scénářová data, bojový kód a AI. **Pravidla, schopnosti, obtížnost a scénář Tachova se nemění; sdílená Prokopova karta dostává stejnou redakci ve všech pohledech.** Verze vydání se tímto balíčkem nezvyšuje.

- Sjednoceno označování výsledků v CS/EN mimo odložený Tachov: vyřazené oddíly jsou zničené a uprchlé/dezertované dohromady. Pouhé prchání na mapě není vyřazení, bezpečné vyvedení není ztráta. Výsledek odděluje oba druhy ztrát, vysvětluje jejich součet a stejnou terminologii používá účet bojiště v Kronice i offline export. Čísla označují oddíly, ne jednotlivé lidi. Staré nerozlišené součty se neodhadují; po dohrání starého savu se zachovají i v novém zápisu bez falešně přesného rozdělení. Dříve uložený archiv se nepřepisuje.
- Procentní a velitelské cíle mimo Tachov říkají „vyřadit“, pokud jejich současný výpočet zahrnuje i útěk. Odstraněno tvrzení „80 % = 2000 padlých“ u Nisy a automatické ztotožnění procenta s historickým výsledkem u Ústí. Domažlice rozlišují procentní vítězství od skutečné většinové paniky po zhroucení morálky; dosažení procenta samo neprohlašuje útěk celé armády. Čítače, procenta i okamžik konce zůstávají stejné.
- Vyšehrad výslovně požaduje 15 celých kol bez nepřátelského obsazení pole kostela sv. Pankráce při kontrole cíle. Vlastní posádka není nutná a pole může zůstat prázdné. Zadání, Cíle a taktická rada jsou v CS/EN; záhlaví ukazuje skutečný patnáctikolový cíl, zatímco původní limit scénáře 17 se nemění.
- Přidáno 29 regresí pro terminologii, skutečný útěk i dezerci, hranice procent a morální většiny, počáteční počet nepřátel a skutečné posily, modal a Kroniku, staré savy a archiv, CS/EN, vyšehradské obsazení, počítání kol a RNG. Srovnávací otisk 216 připravených stavů všech 18 misí zachovává původní výsledky, jednotky, bonusy a pověst; nenahrazuje legální hráčské průchody. **Obtížnost, pravidla a Tachov včetně dosavadních sdílených textů výsledku zůstávají beze změny.** Ruční vizuální kontrola ještě zbývá.

- Druhý balíček čitelnosti cílů: Most říká „nejvýše 5 ztracených oddílů“, jak už pravidlo skutečně fungovalo. Červenka má zlatě označená tři cílová pole a vyžaduje alespoň dvě při vítězství; předměstí Nisy obě označená pole. Panel, tooltip i výsledek sdílejí počet a tlačítko `Ukázat na mapě` pouze zaměří kameru. Popis Nisy už neslibuje neexistující mechaniku vypalování a vítězný závěr automaticky neprohlašuje ústup celé nepřátelské armády.
- Žatec, Ústí a Lipany oddělují skutečný hlavní cíl od samostatné `Taktické rady` v zadání i panelu Cíle. Žatec měří přežití původních oddílů po 12 celých kolech; u Ústí a Lipan je rozhodující vyřazení poloviny původní armády do stávajícího limitu, ne samostatná kontrola vozové formace. Rada vysvětluje rozdíl mezi vyřazením a pouhým prcháním na mapě. Texty jsou v CS/EN; změna jazyka ani načtení staršího savu nemění obsazení či pravidla.
- Přidáno 21 regresí druhého balíčku: přesné hexy a hraniční počty, okamžik vyhodnocení, skutečný výběr misí a briefing, překlady, save/load, Nisa se stále bojeschopnými nepřáteli, Kronika, kamera a fokus, nová bitva a mlha války. Otisky odděleně hlídají dvě nová prezentační metadata a nezměněná původní pravidla, jednotky, AI a limity. **Obtížnost ani Tachov se nemění.** Automatické testy nenahrazují dosud zbývající vizuální kontrolu v prohlížeči.

- Kutná Hora po úspěšném úniku uvede důvod vítězství a vyhodnotí volitelné cíle. Bezpečně vyvedený Žižka a vozy už nezmizí z jejich hodnocení. U vozů se zachovává dosavadní započtení živých oddílů na mapě a přidává se evidence těch vyvedených. Počty zachráněných oddílů, vozy a skutečný Žižkův osud se uchovají přes save/load i v osobní Kronice. Starší uložení zůstávají čitelná; neznámé údaje se neodhadují a nerozhodnutelný bonus není označen za prohru. Úplné vyřazení nepřítele má vlastní závěr a nehlásí neprovedený průlom.
- Porážkový výsledek u 17 misí zachová skutečné shrnutí partie a teprve za ním uvede označené, záměrně nespolehlivé podání protistrany. Žatec, Ústí a Malešov automaticky neprohlašují prolomení hradeb či vozové hradby, ústup armády nebo osud Žižky, které samotná porážka nedokazuje. Tachov je z této úpravy výslovně vynechaný.
- Podmínky porážky Plzně a Sionu jsou v zadání, panelu Cíle a záhlaví bitvy. Plzeň ukazuje živé ztráty a hranici porážky (15 z 24 oddílů). Sion výslovně vyžaduje přeživšího velitele a varuje před současným obsazením obou polí hradního jádra; pole mají červený obrys s `!`, vysvětlení a tlačítko pro zaměření mapy. Roháčovo přežití se v rozhraní neduplikuje mezi volitelnými cíli. Značky neodhalují skrytého nepřítele.
- Přidáno 33 regresí v CS/EN: skutečný únik pohybem, hranice bonusů, staré a poškozené savy, Kronika, všechny neodložené porážky, podmínky a čítače, fokus, nová bitva, mlha války a nezměněné scénářové parametry. **Obtížnost, bojové statistiky, hlavní cíle, jejich limity a načasování událostí se nemění. Tachov včetně překladů a porážkového modalu zůstává beze změn.**

## Alpha 0.3.10 (17. října 2026)

- Kratší a přirozenější scénářové hlášky v CS/EN: místo vysvětlování scénářového skriptu stručně popisují stav oddílů a připomínají užitečný další krok. Zkráceny také opakované zprávy o osudu velitelů a některé závěry. Historické poznámky dál odlišují prameny od dění v partii. Tři nové regrese hlídají stručnost, odstranění technických formulací a zachování všech stavových i výsledkových větví; herní pravidla, obtížnost a Tachov se nemění.

- Scénářové hlášky v CS/EN respektují stav velitelů a bojových skupin: přítomný, prchající, padlý či uprchlý velitel; bojeschopné, prchající nebo nepřítomné oddíly. Opraveny zejména Hořice, Malešov, Plzeň, Nekmíř, Vyšehrad, Žatec a Sion. Prchání střelců se nezaměňuje za útěk celé pěchoty a samotný děs z ručnic není prchání. Neznámý nebo skrytý stav používá neutrální text bez odhalování jednotek v mlze války.
- Zpřesněny také názvy a popisy fází: nové kolo samo neprohlašuje hráčův protiútok, nepřátelský útěk, střelbu, ztráty či zisk kořisti. Očekávané posily jsou odlišené od potvrzení skutečného příchodu. Historické příběhy a osudy nejsou automaticky vydávány za právě provedené akce v partii.
- Závěry Brodu, Plzně a Malešova odlišují vyřazení nepřítele od obsazení hlavních cílových polí. Domažlice potvrdí zajištěný přístup jen s oběma obsazenými cílovými poli. Sion uvádí skutečný Roháčův osud; porážky v raných misích automaticky nezabíjejí Žižku ani všechny poutníky. Nové větve se uchovávají také v osobní Kronice a překládají bez přepisování starých záznamů.
- Přidáno 24 regresních testů reaktivních hlášek: CS/EN, všechny varianty, smíšené skupiny, neznámí velitelé, mlha války, čekající zprávy, save/load, skutečné vítězné větve a Kronika. Testy porovnávají bojové účinky i spotřebu RNG a hlídají nezměněná herní data všech 18 scénářů. Nová úvodní hláška Malešova ručně ověřena v CS na desktopu 1280×720 a EN v mobilním rozložení 375×812. **Obtížnost ani pravidla se nemění; Tachov včetně obou překladů zůstává nedotčený.**

- Hořice, Malešov a Domažlice mají přesně označená pole volitelných cílů: zlatý obrys s ◇, živý počet obsazených polí, vysvětlení v tooltipu a tlačítko `Ukázat na mapě`. Hořice a Malešov vyžadují nejméně 2 ze 4 označených polí při vítězství, Domažlice obě pole; nejde o libovolný kopec či město ani o nepřetržité držení. Stejný výpočet obsazení používá panel, tooltip a závěrečné hodnocení. Zadání je zpřesněné v CS/EN, hlavní cíle a rozmístění se nemění.
- Malešov správně vyhodnocuje ztráty **menší než 30 %** původního hráčského vojska, nikoli až 30 ztracených oddílů. Podmínka přežití Žižky už nemůže projít díky jinému přeživšímu veliteli. Do obsazení cílů se nepočítají mrtvé ani uprchlé oddíly.
- Vítězné Lipany už nevynucují historický propad pověsti. Jednorázový propad zůstává jen při skutečné herní porážce před prvním vítězstvím; opakovaná prohra nesmaže dříve dosažené vítězství. Výsledky ukazují skutečnou změnu pověsti včetně hranic 0–100. Již uložené záznamy a dříve snížená pověst se zpětně nepřepočítávají.
- Rychlost soupeřova tahu lze přepínat **oběma směry** přímo v indikátoru i přes `Menu → Tah soupeře`. Ovládání ukazuje aktuální režim a dostupnou změnu, funguje klávesnicí a lze je použít i mezi tahy. Volba se ukládá s rozehranou bitvou; nová bitva začne normálně. Rozpracované akce se neruší, pravidla ani rozhodování AI se nemění.
- Přidáno 36 regresních testů cílů, rychlosti, kampaňových výsledků a kresby značek: přesná pole, opuštění a návrat, pohyb/undo, procentní hranice, konkrétní velitel, save/load, CS/EN, pověst bez farmení, fokus a mlha války. Ručně ověřeny cíle a přepínač v rozloženích 1280×720, 375×812 a 320×640, včetně návratu na normální rychlost během stejného tahu. **Tachov zůstává beze změn**; jeho panika, obtížnost, předčasný konec a definice volitelných cílů nejsou součástí tohoto balíčku.

- Revidováno 33 medailonků jednotek a velitelů v CS/EN: popisy, výzbroj, původ a poznámky rozlišují historický rámec od herní rekonstrukce. Odstraněny smyšlené či nepodloženě připsané výroky a anachronické vybavení; opraven vztah Viktorína a Hynka k Jiřímu z Poděbrad, Divišův vztah k Žižkovi a příliš určité údaje o raných bitvách. S dlouhými medailonky jsou sladěny také dotčené krátké popisky. Jde o cílený první průchod, ne úplný audit všech životopisů.
- Encyklopedie už autorskou poznámku automaticky neobaluje uvozovkami ani nevykresluje jako citát kroniky. U 18 karet přibylo konkrétní další čtení; katalog doplňuje osm muzejních a odborných podkladů. Úvod vysvětluje, že odkazy nedokládají přesné herní statistiky ani nasazení každého typu v každé bitvě. Texty a bibliografie se bezpečně escapují, odkazy povolují pouze HTTPS.
- Svah má světlejší podklad, měkké vrstevnice a krátké šrafy místo ostrých skalních štítů. Sdílená kresba se promítá do Vítkova, ostatních map i legendy terénu. Náklady pohybu, obranné bonusy a rozmístění terénu se nemění; ověřeno při 100% a 64% přiblížení mapy.
- Ručně ověřeno skutečné zvětšení Chromu na 125–150 %: zadání mise, posouvání karty jednotky a cílů i dostupnost spodního ovládání; kontrola zahrnuje CS/EN. Revidované karty a dlouhé odkazy ověřeny také v mobilním viewportu 375×812. Přidáno 10 redakčních/pramenných regresí a jeden test kresby svahu, včetně nezměněných bojových vlastností všech 59 typů. Fyzický telefon, systémové zvětšení písma a lišty X/LinkedIn zůstávají k ověření. Obtížnost ani bojová pravidla se nemění.

- Jednotky mají srozumitelnější názvy: `Rytířská jízda` místo `Těžký rytíř` a `Střelci z ručnic` místo `Ručničáři`. Anglická jízda se jmenuje `Knightly Cavalry`, střelci dál `Handgunners`; stejná jména používají detail, tooltip, přehled, encyklopedie i načtené hry. Český název střelců je sjednocený také ve Vozové hradbě. Typy jednotek, statistiky a formát ukládání se nemění.
- `Volitelné cíle` nahradily označení bonusů. Zadání mise, panel cílů, pravidla a výsledek vysvětlují, že jde o výzvy navíc, vyhodnocené v závěru bitvy, nikoli podmínky vítězství nebo zdroj nových jednotek a bojových bonusů.
- Tlačítko `Bojový chorál` / `Battle hymn` přímo ukazuje `1× za bitvu`, zbývající kola nebo vyčerpání. Úvodní nápověda, pravidla a popisek tlačítka rozlišují okamžitou bojovou schopnost od ovládání hudby; účinky, aktivace i fungování při vypnutém zvuku se nemění. Delší popisek nestlačuje ostatní tlačítka na mobilu; anglické tlačítko cílů má kratší název `Goals`. Ručně ověřeny CS/EN, názvy jednotek, přehled, cíle a ovládání v rozloženích 1280×720, 375×812, 320×640 a 844×390.
- Tři závěry Živohoště mají kratší texty podle počtu zbývajících skupin poutníků. `Hlas z bojiště (fikce, ne citace pramene)` nadále výslovně označuje smyšlenou řeč; úprava ji nevydává za historický pramen. Všechny změny mají CS/EN texty a 17 nových regresních testů; obtížnost zůstává stejná.

- Živohošť před bitvou výslovně uvádí přežití pěti celých kol a nejméně 40 % původních oddílů (4 z 8). Záhlaví i panel cílů ukazují živý počet původních oddílů a minimum; ukazatel kola používá skutečný pětikolový cíl. Nápověda vysvětluje, že posily přicházejí na začátku pátého kola, nezapočítávají se do minima a samotné prchání nepřítele nenahrazuje přežití.
- Úvodní tip odkazuje na pojmenovaný kopec Červenka vpravo na mapě. Rozlišuje obranný terén od zeleného zvýraznění dostupného pohybu.
- Briefing, pravidla a rozbalovací nápověda u rozkazů vysvětlují pohybové body, jeden přesun za tah, terénní náklady, průchod přes spojence, zónu kontroly a garantovaný sousední krok. Ceny pro vybraný oddíl čtou skutečná pravidla; tooltip ukazuje cenu vstupu, nikoli celé trasy. Nepohyblivé jednotky a pochod vozů mají vlastní vysvětlení. Vše v CS/EN.
- Přidáno 21 regresních testů zaučení: briefing, hranice výhry i dosavadní dřívější vítězství úplným vyřazením protivníka, nezapočítávání posil, dokončená kola, save/load, přepnutí jazyka, skutečný pohyb, sdílené ceny terénu a ochrana informací v mlze války. Ručně ověřeny briefingy CS/EN, klávesnice, obnovení a rozložení 1280×720, 375×812, 320×640 a 844×390. Obtížnost, složení vojsk, bojové statistiky i načasování posil zůstávají stejné.

## Alpha 0.3.9 (7. října 2026)

- Jízda a dělostřelectvo mají vybrané rozlišovací siluety v současném dřevořezovém stylu: lehká jízda prostého koně, těžkooděnci a šlechtická jízda koně se štítem, těžký rytíř koně s kopím. Tarasnice má dlouhou úzkou hlaveň, houfnice krátkou širší hlaveň a bombarda pevnou lafetu. Mapa, přehled armád a encyklopedie používají stejnou kresbu; pražské houfnice sdílejí profil houfnice a nové značky používá i bonusová Vozová hradba. Barvy a tvary stran, označení akcí, zdravotní lišty ani herní pravidla se nemění.
- Přidány čtyři regresní testy siluet a rozšířena kontrola katalogu v CS/EN: přiřazení typů včetně pražských variant a bonusové hry, shoda Canvas/SVG v různých měřítkách i po vyčerpání a zachované skrývání jednotek na mapě a minimapě v mlze války. Ručně ověřeno oddálení mapy na 64 %, nabídka bonusové hry a encyklopedie v šířkách 320 a 375 px.
- Hlavní menu má samostatný vstup `Jak hrát — pravidla, ovládání a taktika`. Stejná nápověda z bitevního menu i pauzy začíná na Pravidlech; Encyklopedie dál začíná historií. Aktivní záložka se na úzké liště posune do výřezu, zavření vrátí fokus a přepnutí CS/EN zachová otevřenou kartu i rozsah seznamu jednotek.
- Panel, tooltip a encyklopedie uvádějí u sudličníků základní dosah 1 a shodně vysvětlují podmíněný útok na 2 hexy přes spojence. Pražské varianty mají stručné herní popisy v CS/EN bez přebírání cizích schopností; interní `wagon` nahradil srozumitelný název. Encyklopedie sdílí s detailem pořadí akcí dělostřelectva, čísla čte z dat a pravidla používají stejné popisky dosahu, krytu vozů a plošného útoku jako karty.
- Vozová hradba má nahoře viditelný odkaz `Zpět do Husitských válek` / `Back to Hussite Wars`. Relativní cesta funguje i v podadresáři a při přímém vstupu; odkaz nevyužívá historii prohlížeče ani nemění kampaňový postup. Ověřeno klávesnicí a v rozložení širokém 320 a 375 px.
- Přidáno 17 regresních testů nápovědy, statistik a návratu: otevření z menu, bitvy i pauzy, aktivní karta a fokus, skutečná podmínka dosahu sudličníků, pražské varianty, sdílené texty dělostřelectva, živé přepnutí jazyka, relativní odkazy a zachování odměny hlavní kampaně.
- Rozkazy vozů mají popisky a rozbalovací vysvětlení v CS/EN, dostupné myší, dotykem i klávesnicí. Rozlišují jediný vůz a celou propojenou linii, ukazují počet ovlivnitelných vozů a vysvětlují spotřebu pohybu, skupinový pochod, překážky a poloviční kryt. Rozevření neslibuje okamžitý přesun: vůz se samostatně rozjede až příští tah. Otevřená nápověda neznepřístupní detail jednotky ani na desktopu.
- Detail dělostřelectva a pravidla přesně popisují současné pořadí akcí: houfnice po pohybu nevystřelí, ale po výstřelu se ještě může přesunout; mobilní tarasnice může obojí v libovolném pořadí. Nepohyblivá děla mají vlastní vysvětlení. Mechaniky ani bojové statistiky se nemění.
- Stav `Prchá` vysvětluje pokusy o zformování na začátku vlastního tahu, automatický ústup, útěk přes okraj, dezertování uvnitř mapy a zničení jednotky bez možnosti ústupu. Detail i tooltip ukazují zbývající pokusy; hlášky v CS/EN rozlišují dezertování od útěku a po zničení či odchodu oddílu už netvrdí, že stále prchá. Šance a načasování zůstávají stejné: dva skutečné pokusy, při dalším zpracování dezertování.
- Přidáno 35 regresních testů rozkazů a nápovědy: skutečný skupinový pochod, překážky, spotřeba akcí, obě pořadí palby, možné konce prchání, vliv velitele, lokalizace za běhu a ochrana informací v mlze války.
- Most má označenou městskou bránu na konci cesty i obě cílová pole Hněvína. Panel cílů, záhlaví a popis pole ukazují držení hradu `0/2` a brány `0/6`; tlačítko `Ukázat na mapě` přesune pohled na přesnou lokalitu. Briefing i nápověda v CS/EN vysvětlují, že městská pole Mostu nejsou brána a počítadlo se aktualizuje na konci vlastního tahu.
- Opraven falešně splněný bonus Mostu. Výhra stále nastane po jednom časovém cíli; bonus `Ovládni hrad i bránu` vyžaduje při této výhře obsazení všech tří cílových polí. Obě počítadla se vyhodnotí před rozhodnutím, takže výsledek nezávisí na pořadí cílů. Závěr a osobní zápis v Kronice rozlišují dobytí hradu, blokování brány a ovládnutí obou lokalit; brzké zničení nepřítele nevymýšlí splnění těchto úkolů. Opravena hláška `Dobudeme hrad silou`.
- Detail jednotky znovu umožňuje posouvání. V nízkém okně a dotykovém režimu se posouvá celý levý panel, aby dlouhé rozkazy vozu nenechaly detailu jen pár řádků. Sbalená lišta nezobrazuje obsah ani tlačítka; nový oddíl otevře panel nahoře, aktualizace stejného oddílu zachová místo čtení. Ověřeno v CS/EN na desktopu i v mobilním rozložení na výšku a na šířku.
- Přidáno 22 regresních testů Mostu a panelu: správné cílové hexy, počítání jen vlastních tahů, přerušení držení, samostatná vítězství, skutečný bonus, deadline, save/load, překlady, Kronika, kamera bez vydání rozkazu a mlha války. Síla jednotek ani načasování posil se nemění.
- Tooltip viditelného nepřítele už nezakrývá jeho zvýrazněný dojezd ani žeton prohlíženého oddílu. Karta hledá volné místo na mapě; pokud se nevejde, zobrazí plné informace v pravém panelu. Po ukončení inspekce se přehled i jeho původní sbalení obnoví. Náhled nemění vybraný oddíl, rozkazy ani pravidla mlhy války; testy pokrývají okraje, zoom, posun mapy a dlouhé karty.

## Alpha 0.3.8 (30. září 2026)

- Úvod Vozové hradby jasně rozlišuje stavební pole od cesty nepřítele: volná pole jsou před první vlnou zelená s výrazným pluskem, legenda a první tip vysvětlují zákaz stavby na cestě i objížďkách. Značky nezakrývají náhled dosahu a po zahájení boje zmizí. Texty jsou česky i anglicky; obtížnost ani pravidla se nemění.
- Karta vlastního střelce ukazuje krycí palbu přímo nad rozkazy, včetně konkrétního důvodu nedostupnosti po pohybu, vyčerpání výstřelů, ukrytí nebo útěku. Stejnou informaci obsahují tooltipy. Rozkaz střelců se jmenuje `Krýt se` a výslovně uvádí ochranu o 30 % i ztrátu zbývajícího výstřelu; texty jsou česky i anglicky.
- Bombarda má dostřel 5 hexů a při obléhání Plzně začíná za pěchotou mimo okamžitý dostřel obránců. Od začátku může ostřelovat dva předsunuté lučištnické oddíly; na celou posádku města nedosáhne. Nadále je nepohyblivá a zranitelná při nepřátelském výpadu.

## Alpha 0.3.7 (27. září 2026)

- Po vítězství ve všech pěti bitvách I. aktu Zrození se v hlavním menu odemkne odkaz na bonusovou Vozovou hradbu. Odemčení se zachová po obnovení stránky; přímý odkaz na minihru zůstává dostupný i testerům bez dokončeného aktu.
- Scénářové události a samostatné skupiny posil mají úplné české i anglické texty v překladech. Přepnutí jazyka aktualizuje také právě otevřené a čekající bitevní hlášky, aniž by znovu spustilo jejich herní účinky; stavové varianty zpráv zůstávají zachované.
- Lokalizační kontrola hlídá chybějící texty i nesoulad scénářových událostí s jejich překlady. Regresní testy pokrývají odemčení odměny, přepnutí jazyka během fronty hlášek a pozdější příchod posil.

## Alpha 0.3.6 (25. září 2026)

- Samostatná bonusová tower defense hra [Vozová hradba](https://hussitewars.com/bonus/vozova-hradba/) nabízí osm vln, stavbu a vylepšování oddílů, záseky a válečné porady. Funguje česky i anglicky a není propojená s menu ani postupem hlavní kampaně.
- Viditelný nepřítel ukáže možný dojezd v příštím tahu: na počítači při najetí myší, na dotyku po dlouhém podržení bez vydání rozkazu. Náhled respektuje terén a mlhu války a neodhaluje skryté oddíly.
- Nekmíř už nelze vyhrát pouhým čekáním: do konce 10. kola musí přežít alespoň 50 % vlastních oddílů a Hynek z Nekmíře musí být vyřazen. Záchrana pěti vozů zůstává vedlejším cílem. Briefing, závěr a hlášky v průběhu bitvy odpovídají novým podmínkám a skutečnému stavu bojiště.
- Pláň, kopec a svah mají odlišnější barvy a kresbu, aby šly rozpoznat i bez tooltipu.
- Na úzkých telefonech se lépe zalamují texty v panelech, briefingu a ovládání; opraveno rozložení pověsti, mapových tlačítek a bitevní notifikace. Spodní ovládání i notifikace zohledňují bezpečný odstup od lišty mobilního prohlížeče. Skutečné lišty X/LinkedIn a zvětšené systémové písmo ještě čekají na ověření na telefonu.
- Regresní testy pokrývají náhled dojezdu bez úniku informací, pasivní taktiku u Nekmíře, podmíněné hlášky, terénní kresbu a mobilní ovládání.

## Alpha 0.3.5 (19. září 2026)

- Cíl obléhání Plzně nyní počítá všech dvacet polí města: vítězství přinesou libovolná tři obsazená městská pole, ne skrytá šestice souřadnic odlišná od popisku mapy.
- Celá plzeňská cílová zóna je na mapě označena a záhlaví cíle průběžně ukazuje `Obsazeno 0/3`; česká i anglická verze používají stejné pravidlo a srozumitelný text.
- Regresní testy hlídají shodu městského terénu, názvu Plzně a vítězné zóny i skutečné vítězství na dříve nepočítaných polích.
- `TODO.md` je zkrácený na skutečně otevřené priority a odložené náměty; dokončenou práci zachovává changelog.

## Alpha 0.3.4 (19. září 2026)

- Spodní herní menu i pauza nabízejí `Zkusit znovu`; restart současný postup zahodí až po potvrzení a zrušený dialog bezpečně obnoví předchozí stav hry.
- Kutná Hora zachovává historický ústup jako hlavní cíl, ale na konci uzná i alternativní vítězství, pokud z nepřátelské polní armády zůstanou pouze velitelé a Žižka přežije; tato odchylka od historie má vlastní závěr.
- Plzeňská bombarda začíná v předsunuté baterii, odkud má i s nulovým pohybem obránce ihned v dostřelu.
- Křižácký zadní voj u Tachova a Domažlic nejprve několik kol klade odpor a teprve potom ustupuje; u Tachova vede ústup ke scénářovému únikovému bodu směrem k Bavorsku.
- Velitelé řízení AI neutíkají jen kvůli nízké morálce a během jednoho tahu se přesunou nejvýše o tři hexy, takže nepřebíhají přes polovinu bojiště.
- Regresní testy hlídají postavení bombard, počáteční odpor zadního voje, směr ústupu i chování velitelů.

## Alpha 0.3.3 (16. září 2026)

- Changelog má úplnou anglickou verzi propojenou s českým originálem.
- Odkaz `Změny` v titulním menu otevírá český nebo anglický changelog podle právě zvoleného jazyka, včetně první návštěvy podle nastavení prohlížeče.
- Anglický README odkazuje přímo na anglickou historii vydání; regresní testy hlídají oba jazykové směry i případ, kdy se překlad nepodaří načíst.
- Obrazovka `O hře` už neopakuje copyrightovou řádku; autorství zůstává v příslušné sekci a standardní notice v souboru `LICENSE`.

## Alpha 0.3.2 (15. září 2026)

- Klidné bojiště už nepřekresluje celou mapu a minimapu v každém animačním snímku; smyčka běží jen po dobu krátkého pohybu žetonu, projektilu nebo exploze.
- Jednotlivé oddíly při pohybu krátce plynule dojedou na cílové pole. Krycí palba a navazující útok začnou až po vizuálním příjezdu; během pauzy animace stojí, omezený pohyb a zrychlený tah AI ji přeskočí.
- Plzeňský výpad a bonus morálky se neohlásí, pokud u bran nezůstalo dost bojeschopných obránců včetně Viléma Švihovského. Název fáze už netvrdí, že výpad skutečně probíhá.
- Nevyužité stojící oddíly s dostřelem 2+ a zbývajícím výstřelem na konci tahu připraví krycí palbu bez bonusu obrany; ostatní nevyužité oddíly se automaticky brání. Ruční `Bránit` střelce ochrání, ale spotřebuje jeho výstřel. Rozdíl je vysvětlený u rozkazu, v nápovědě a tutoriálu česky i anglicky; viditelný nepřátelský střelec ukazuje připravenost krycí palby.
- Tlačítko `Bránit` se vejde i do úzkého panelu; text u rozkazu výslovně říká, že krycí palba není obrana a obě možnosti se nesčítají.
- `Další mise` po vítězství otevře nejdřív její detail s rozkazy, prameny a historickým úvodem; nový boj začne až po kliknutí na `Zahájit bitvu`.
- Tutoriál a pravidla boje nyní přesně uvádějí, kdo v boji zblízka protiútočí a že krycí palba střelce reaguje na pohyb nepřítele, nikoli na zásah.
- Velitel AI se bez bezprostřední hrozby nestahuje jen proto, že má málo sousedních spojenců; z dobré podpůrné pozice se také bezúčelně nepřesouvá.
- Regresní testy hlídají klidnou animační smyčku, stav plzeňské posádky, krycí palbu po konci tahu, ruční obranu a uložení postojů.

## Alpha 0.3.1 (14. září 2026)

Opravy a úpravy ovládání podle prvního veřejného playtestu.

- Útok i ukončení tahu se provedou přímo, bez potvrzovacího mezikroku; rychlý druhý vstup během animace nevydá duplicitní rozkaz.
- Nevyužité akce se při ukončení tahu automaticky převedou na obranu. Rozhraní i nápověda jasně uvádějí její účinek.
- Po skončení bitvy lze skrýt výsledek, prohlédnout poslední stav bojiště a stejný debriefing znovu otevřít.
- Opravené zůstávající dosahy při přepínání oddílů, překrytý cíl mise a spodní ovládání v mobilních prohlížečích uvnitř aplikací.
- Sudoměř uzná draze zaplacené vítězství, pokud z nepřátelské armády zůstal pouze velitel.
- Nekmíř spouští rozhodující fázi včas, vede Hynka do boje a ponechává bonusový cíl dosažitelný.
- Vyšehrad už v 7. kole hromadně nemaže prchající vojsko; pozdější pravidlo „bez milosti“ platí jen pro historickou past u Podolí.
- Rozšířené regresní testy ovládání, výsledků, scénářových událostí, mobilního rozložení a dvojjazyčných textů.

## Alpha 0.3 (12. září 2026)

Vydání pro GitHub Pages s vlastní doménou `hussitewars.com`.
Přechod na novou adresu nepřenáší staré savy ani kroniky; původní data se nemažou.

- Sjednocený dřevořez titulního menu, dialogů a kroniky; čitelnější velitelé a ovládání na dotyku.
- Síla útoku zohledňuje oslabení oddílu; opraven postup útočící AI na Vítkově.
- Revidovaný historický kontext všech 18 scénářů, s rozlišením pramenů a herní rekonstrukce.
- Nová instrumentální úprava chorálu a spolehlivější ovládání hudby.
- Menu doporučuje vstup podle rozehraných a odehraných bitev, prázdné ruční uložení nezobrazuje.
- Přepínač ukazuje cílový jazyk EN/CS. Bez uložené volby se vybírá první podporovaný jazyk v preferencích prohlížeče; jinak čeština.
- Jednotný údaj o verzi v menu i obou obrazovkách O hře; odkaz podpory přejmenován na Buy me a coffee.

## Dřevořez — testovací výtvarný směr (8. září 2026)

- Ryté lesy, stavby, vodní šrafy a papírová mapa místo sytých plošek a zářících žetonů.
- Kruhové vlastní oddíly a nepřátelské štíty, společné vektorové značky v mapě i přehledu armády.
- Výběr, přesun, útok, únik a stavy jednotek mají rozlišitelné tvary; zdraví je čitelné i po vyčerpání oddílu.
- Geometrie kreslených hran odpovídá stávajícím sousedům; souřadnice a dosahy se nemění.
- Kreslení přesunuto z `HexGrid` do `WoodcutRenderer`, bez změny bojových pravidel, scénářů a formátu savu.
- Deset nových regresí pokrývá všech 13 terénů, typy jednotek, 18 scénářů, mlhu i stabilitu kreslení.
- Výtvarná změna patří pouze do testovací větve; ostré vydání vyžaduje samostatné schválení.

## Automatické kontroly a scénářové události (6. září 2026)

- Přidán GitHub Actions workflow pro push, pull request i ruční spuštění; běží stejná kontrola projektu na Node.js 24.
- CI má jen oprávnění ke čtení, připnuté verze akcí a časový limit; neinstaluje závislosti ani nenasazuje web.
- Fáze, události a posily přesunuty z `Game` do `ScenarioEventSystem`, bez změn mechanik a formátu savu.
- Zachována veřejná rozhraní i jediný stav scénáře používaný ukládáním a lokalizací.
- Sedmnáct nových regresí prošlo před extrakcí i po ní: časování, podmínky, deduplikace, posily, save/load a mechanické účinky.
- Jednotná kontrola projektu nyní spouští 55 testů; hranice prezentace se hlídá i pro nový systém.

## Oddělení prezentace a úklid CSS (6. září 2026)

- `Game` a `CombatSystem` již přímo nepoužívají DOM ani animační smyčku. Prohlížečovou prezentaci vlastní `BattleView`, `BattlePanels` a `BattleTooltip`.
- `Game` je přibližně o tisíc řádků menší; veřejné UI metody zatím zůstávají tenkými delegáty pro kompatibilitu.
- Pravidla lze testovat s vloženým pohledem bez globálního `document` a `window`; vykreslení nepřepočítává viditelnost ani morálku.
- Osm nových regresních testů hlídá prezentační kontrakt, vstupy, log a úklid UI. Celkem 38 testů v jednotné kontrole projektu.
- Původní CSS rozděleno do sedmi částí při zachování pořadí kaskády. Odstraněno 189 deklarací přepsaných pozdějšími pravidly a devět prázdných bloků.
- Přidána kontrola struktury, pořadí importů a cest v CSS a dokumentace hranic odpovědností.
- Bez záměrných změn balancu nebo vzhledu; vybrané stavy menu a bitvy porovnány s původním CSS při šířkách 390, 753 a 1280 px.

## Stabilizace bitev (6. září 2026)

- Opravená předčasná porážka na Sionu a dvojí ztráta morálky kvůli žízni.
- Útok spotřebuje akci okamžitě; dvojklik, konec tahu a ukládání nemohou přerušit rozpracovaný souboj.
- AI čeká na celý nájezd, reakční palbu i protiútok, také při zrychlení.
- Zvýraznění cílů i provedení útoku používá společnou kontrolu viditelnosti.
- Jednotné načítání celé bitvy s validací savu před výměnou instance; save v4 a kompatibilita v1–v3.
- Pauza zastavuje čekající akce. Výměna bitvy ruší staré časovače a listenery minimapy.
- Rychlá bitva nepřebírá cíle předchozí mise; po načtení nezůstávají stará čísla poškození.
- Integrační regrese nad skutečnými třídami; původní AI testy používají skutečnou hexovou mřížku.
- Jediný příkaz pro všechny kontroly: `node scripts/check.js`.

## Připravovaná Alpha 0.2 (3. září 2026)

### Nové
- Názvy míst na všech 18 mapách, respektující fog of war a jazyk hry.
- Scénářové doktríny AI: útok jízdy, pronásledování, hledání boků, klamný ústup a držení vozové hradby.
- Kampaňová pověst, odemykání aktů a jednorázový zlom po Lipanech.
- Shrnutí čtyř aktů a kronika vítězné protistrany; Sion zachovává kronikářskou i archeologickou verzi.
- Lokalizační validátor a deterministický testovací balík herního jádra.

### Změny
- Historické přesily u Hořic, Tachova a Domažlic jsou vyjádřeny počtem žetonů a doktrínou AI, ne navýšením HP.
- Ústí dostalo dvě jednotky husitské šlechtické jízdy; Plzeň mechanický tlak hladu a dezercí.
- Dynamické panely, jednotky, tooltipy, události a kampaň se překládají bez reloadu.
- Rozhraní při šířce 753 px dovoluje sbalit boční panely bez překrývání obsahu.

### Opravy
- Úplný datový kontrakt událostí, fronta notifikací, jednotná evidence úmrtí a routu.
- Save v3 ukládá čas, pověst, AI stance a stav jednorázových mechanik.
- Nová bitva čistí starý herní log; opravené překlady tlačítka zvuku a briefingu Hořic.

## Alpha 0.1 (3. února 2026)

### ✨ Features
- 🎮 18 historických scénářů
- 🎓 Interaktivní tutorial
- 🏰 Kompletní bojový systém s morálkou
- 🗺️ Fog of War systém
- 👑 Velitelské schopnosti a aury
- 🎯 Vítězné podmínky (survive, destroy, hold position, escape...)
- 🤖 AI protivník
- 📚 Encyklopedie (jednotky, taktika, historie)
- 💾 Save/Load system
- 🎵 Hudba a zvukové efekty

### 🎨 Design
- Středověký rukopis styl
- Parchment textury
- Zlaté ornamenty
- Palatino Linotype font (konzistentní napříč celou hrou)

### ⚖️ Balance
- Všechny scénáře validní (0 chyb)
- Balance ratio: průměr 1.05
- Opravené unit types
- Implementované všechny victory conditions

### 🐛 Známé problémy
- AI občas dělá divné tahy
- Mobile UX není optimalizováno
- Některé scénáře mohou být těžké
- Save může selhat v některých prohlížečích

---

## Plánované pro Beta 0.2
- 🎮 Multiplayer/hotseat mode
- 🛠️ Scenario editor
- 🏆 Achievement system
- 🌍 Lokalizace (EN/CZ)
- 📱 Mobile optimalizace
- 🤖 Vylepšená AI

---

**Alpha = Testovací verze s bugy**
**Beta = Téměř hotová verze**
**Release = Finální verze**
