# Tachov: návrh srozumitelných cílů bez změny obtížnosti

> **Archiv** · Tento rozbor se týká revize 1. Od 24. 12. 2026 se v nové
> partii hraje [příprava obléhání](TACHOV_A_NISA.md). Starší pozice lze dohrát.

Návrh k 22. 10. 2026 pro Alpha 0.3.10, commit
`fa77628b93b5cee2123387b366a5e9dadbff9ff9`.
Navazuje na [audit všech 18 misí](OBJECTIVE_AUDIT.md). **Není implementovaný.**

Samostatně schváleno a implementováno 30. 10. 2026: bojový vliv pověsti
je omezen na ±5 bodů počáteční morálky, chorál má základní náraz 8 bodů,
panika scénářovou úroveň a skriptovaný útěk vždy 75 % oddílů. Získávání ani
uložená pověst se nepřepočítávají. Tato oddělená úprava nemění cíle,
bonusy, rozmístění nebo načasování Tachova a neimplementuje variantu A níže.

Doporučení: ponechat současný střet s rozpadající se polní armádou, ale
přesně vysvětlit, kdy končí a co jsou pouze volitelné výzvy. Neprodlužovat
zatím bitvu, nedělat z dobytí města povinný cíl a nezvyšovat odolnost nepřítele.

## Co hra dělá nyní

| Prvek | Skutečné pravidlo |
| --- | --- |
| Síly | 17 vlastních a 28 nepřátelských oddílů; žádné nepřátelské posily. |
| Hlavní výhra A | `enemiesKilled >= 14`: alespoň 50 % počátečních nepřátel vyřazeno. Čítač zahrnuje i oddíly, které již uprchly nebo dezertovaly. |
| Hlavní výhra B | `moraleBroken` a více než polovina právě živých nepřátel prchá. Nejde o 50 % z počátečních 28. |
| Okamžik vyhodnocení | Hlavní větve se kontrolují po vlastním tahu. Úplné vyřazení všech živých nepřátel může ukončit bitvu i dříve. |
| Limit | 10 celých kol; nesplněný hlavní cíl znamená prohru. |
| Město | Bonus vyžaduje vlastní jednotku na **každém** z `[16,5]`, `[17,5]` při vítězství. Další dvě městská pole nestačí. |
| Procentní bonus | `enemiesKilled >= 21`, tedy alespoň 75 % původních 28. Žádná samostatná kontrola „před útěkem“ neexistuje. |
| Morálka a události | Základní morálka nepřítele 40, dále ovlivněná pověstí kampaně; zadní voj dostane obranný postoj v 1. kole s `untilTurn: 4`. Panika v kolech 2/3/5, událost útěku v 6. kole. |

Závěr už rozlišuje rozpad polního vojska od pozdějšího dobytí města a hradu.
Briefing ale stále vybízí k dobytí Tachova, jako by šlo o hlavní povinnost,
a označení obou bonusových polí chybí. Navíc některé hlášky stále předem
oznamují prchání celých oddílů; případná textová úprava nesmí měnit účinky událostí.

## Co audit prokázal

- Řízený stav se spuštěnou událostí útěku v 6. kole může vyhrát bez dobytí
  města a bez jediného zničeného oddílu. Je to reprodukce větve vítězství,
  **ne dohraná partie bez rozkazů**.
- Skutečný útěk oddílu přes okraj zvyšuje počítadlo pro procentní cíle.
  Formulace „75 % zničených před útěkem“ tedy nepopisuje současné pravidlo.
- Bonus 75 % **není logicky nemožný** jen proto, že hlavní cíl má 50 %.
  Kontrola neprobíhá po každém běžném zásahu; při jednom vyhodnocení lze mít
  už 21 vyřazených a získat bonus. Stejné chování bylo ověřeno u Ústí a Nisy.
- Z toho neplyne, že je 21 vyřazených nebo obsazení města takticky dosažitelné
  v běžné partii před prvním koncem. To potřebuje legální průchod, ne pouze
  připravený stav nebo aritmetické srovnání prahů.

## Doporučená varianta A — vyjasnit současnou hru

### 1. Jednoznačný hlavní cíl

Krátký nadpis v CS:

> Zlomte křižáckou armádu do 10. kola.

EN:

> Break the crusading army by the end of round 10.

Podrobnost v CS:

> Vyřaďte alespoň 14 z 28 nepřátelských oddílů, nebo po morálním zhroucení
> obraťte na útěk více než polovinu zbývajících nepřátel. Do vyřazení se
> počítají zničené oddíly i ty, které už uprchly či dezertovaly. Samotné
> prchání dosud přítomného oddílu se počítá pouze pro morální vítězství.

EN:

> Put at least 14 of the 28 enemy units out of action, or break their morale
> and rout more than half of the remaining enemy units. Destroyed units and
> units that have already fled or deserted count as out of action. Routing
> units still on the field count only towards the morale victory condition.

Přidat vysvětlení konce v CS/EN:

> Po splnění hlavního cíle bitva skončí při vyhodnocení po vašem tahu.
> Vyřazení posledního nepřítele ji může ukončit dříve. Volitelné cíle se
> posoudí v tomto okamžiku; potom již nelze pokračovat v pronásledování.

> Once the main objective is met, the battle ends at the check after your
> turn. Removing the last enemy can end it earlier. Optional objectives are
> assessed at that moment; there is no further pursuit afterwards.

Čísla v budoucí implementaci odvozovat ze scénáře a počátečních počtů,
nevkládat další nezávislý práh do UI.

### 2. Město přiznat jako samostatnou výzvu

Označit oba skutečné cílové hexy a ukázat obsazení `0/2`, `1/2`, `2/2`.
Nerozšiřovat cílovou oblast ani neměnit okamžik splnění.

CS:

> Při vítězství mějte vlastní oddíl na obou označených polích Tachova.

EN:

> Have one of your units on each of the two marked Tachov hexes when you win.

V briefingu explicitně říci, že jde o výzvu navíc před automatickým koncem,
nikoli podmínku vítězství. U výsledku rozlišit „polní vojsko zlomeno“
a „obě cílová pole obsazena“; samotný útěk neoznačovat za dobytí města.

### 3. Procentní bonus pojmenovat podle stávajícího čítače

CS:

> Vyřaďte alespoň 21 z 28 nepřátelských oddílů (75 %).

EN:

> Put at least 21 of the 28 enemy units out of action (75%).

V podrobnosti zopakovat, že zahrnuje zničení i dokončený útěk/dezerci.
Odstranit „před jejich útěkem“: současné pravidlo takovou výzvu neumí
ověřit. Neměnit `>= 21` ani nahrazovat čítač skutečnými úmrtími.

Výsledek může ukázat zvlášť zničené oddíly, uprchlé/dezertované oddíly
a celkem vyřazené. Nezobrazovat tento součet jako počet padlých lidí.

Pokud chceme skutečně „zničit před útěkem“, je nutné vědomě schválit jinou,
obtížnější bonusovou podmínku a její vlastní metriku. Není to textová oprava.

### 4. Důvod a závěr podle vítězné větve

- Procentní větev má oznámit dosažený počet vyřazených, ne automaticky
  prchání celé armády. Samotný příznak `moraleBroken` nestačí pro tvrzení,
  že v daném výsledku prchá většina.
- Morální větev má oznámit, že po zhroucení morálky prchá většina zbývajících
  oddílů, nikoli že všech 28 padlo nebo uteklo.
- Obecná eliminace má uvést, že na bojišti nezůstal nepřítel.
- Výsledek městského bonusu uvést zvlášť; neprohlašovat dobytí jen podle
  vítězství nad polní armádou. Zachovat oddělení hry od historické poznámky.
- Porážku zobrazit spolu se skutečným důvodem; kroniku protistrany připojit
  jako označený hlas podle společné opravy A2, ne jí nahrazovat shrnutí partie.

Zpracovat CS i EN a stejné údaje uchovat pro osobní epilog Kroniky.

## Co varianta A výslovně nemění

Síly, rozmístění, pohyb, dostřel, poškození, AI, výchozí morálku ani její
vazbu na pověst. Beze změny zůstanou chorál, účinky a kola paniky/útěku,
limit 10, prahy 50/75 %, většinová větev, obě cílové souřadnice a okamžik
konce. Žádné čekání na dobytí města, nový povinný střet nebo odolnost proti
chorálu. Současný balíček je jen návrh, nemění ani tyto texty v runtime.

## Alternativy, které teď nedoporučujeme

| Varianta | Přínos | Cena / důvod odložení |
| --- | --- | --- |
| B: po vítězství nabídnout nepovinné pronásledování | Hráč může dokončit obsazení a další cíle bez odebrání už získané výhry. | Nový stav bitvy: kdy se uzamkne výhra, bonusy, ztráty, Kronika a pověst; save/load, návrat a dvojí zápis. Nová mechanika, ne malá oprava před betou. |
| C: město povinné nebo útěk oddálit/omezit | Delší střet a více času pro bonusy. | Mění hlavní úkol, tempo nebo obtížnost. Vyžaduje samostatné schválení a testování. |

Varianta A opraví očekávání a názvy. Sama o sobě nevyřeší případnou
prokázanou nedosažitelnost bonusu. Pokud ji legální průchody prokážou,
neoznačovat bonus za ověřený a vrátit se k návrhovému rozhodnutí, nikoli
tajně změnit pravidla při opravě textu.

## Ověření před případnou implementací a po ní

1. Hrát při nízké, střední a vysoké pověsti (např. 20/50/80), zaznamenat
   přesný postup, chorál, první konec a oba bonusy. Potřebujeme doložitelnou
   legální cestu k městu i k 75 %, ne jen úspěšný připravený stav.
2. V engine regresích: 13 vyřazených bez morální větve nestačí, 14 stačí;
   20 nestačí na bonus, 21 stačí. Samotné prchání oddílu není vyřazení,
   dokončený útěk ano. Většinová větev vyžaduje zlom a striktní většinu živých.
3. Při stejném seedovaném průběhu/RNG a rozkazech před a po informační změně
   zachovat stejná kola, stav jednotek, účinky událostí i výsledek.
4. Město: jedno cílové pole nestačí, dvě ano; jiná městská pole se nepočítají.
   Počítadlo, tooltip, výsledek a Kronika si nesmí odporovat.
5. CS/EN, mobilní panel cílů, přepnutí jazyka a rozehraný save/load.
   Po načtení se nesmí znovu spustit útěk ani změnit hranice cílů.
6. Spustit diagnostický audit i plnou bránu `node scripts/check.js`.
   Ruční testy a známé nejasnosti zapsat zvlášť; průchod automatů je nenahrazuje.
