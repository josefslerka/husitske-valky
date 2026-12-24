# Vítězné a porážkové podmínky

## Implementované primární podmínky (primary)

### ✅ Standardní
- **`survive`** - Zachovat požadovaný podíl původních oddílů. [Sudoměř](SUDOMER_HORICE.md) přidává úžinu, [Nekmíř, Vítkov a Žatec](CTYRI_BITVY.md) vlastní rozkaz a závěrečné podmínky.
- **`flank_attack`** - U [Ústí](CTYRI_BITVY.md) současně vyřadit 8 z 15 protivníkových oddílů a mít na jednom křídle jízdu i pěchotu pro boj zblízka.
- **`counterattack`** - U [Hořic](SUDOMER_HORICE.md) současně vyřadit 25 nepřátelských oddílů, držet dvě pole vrcholu a dvě v pásu výpadu.
- **`survive_turns`** - Přežít určitý počet kol
- **`destroy_percent`** - Vyřadit potřebný podíl původního počtu nepřátel.
- **`destroy_or_rout`** - Vyřadit potřebný podíl vojska nebo zlomit jeho morálku a rozehnat většinu zbývajících oddílů
- **`prepare_siege`** - Dovést [dělo před Tachov](TACHOV_A_NISA.md) a současně zajistit předpolí dvěma oddíly
- **`relieve_town`** - Udržet [spojení s Domažlicemi](DOMAZLICE.md) na konci dvou vlastních tahů za sebou
- **`escape`** - Určitý počet jednotek musí uniknout
- **`hold_position`** - Udržet určité pozice
- **`capture_position`** - Obsadit určité pozice
- **`dual_objective`** - Splnit jeden z více cílů
- **`dual_objective_battle`** - Alias pro dual_objective ✨ NOVĚ
- **`tutorial_complete`** - Dokončení tutoriálu ✨ NOVĚ

## Implementované sekundární podmínky (secondary)

### ✅ Bonusové cíle
- **`kill_commander`** - Zabít nepřátelského velitele
- **`eliminate_commander`** - Alias pro kill_commander ✨ NOVĚ
- **`survive_commander`** - Velitel musí přežít ✨ NOVĚ
- **`no_losses`** - Žádné ztráty
- **`scout_position`** - Ukončit vlastní tah s jízdou v označeném prostoru do tahu `byTurn` včetně
- **`max_losses`** - Maximum X ztrát
- **`fast_victory`** - Vítězství do X kol
- **`hold_position`** - Udržet pozice ✨ NOVĚ
- **`capture_position`** - Obsadit pozice ✨ NOVĚ
- **`destroy_percent`** - Zničit X% nepřátel ✨ NOVĚ
- **`capture_wagons`** - Zajmout nepřátelské vozy ✨ NOVĚ

## Porážkové podmínky (defeatConditions)

### ✅ Okamžitá porážka
- **`commander_death`** - Smrt velitele
- **`lose_positions`** - Ztráta klíčových pozic
- **`lose_percent`** - Ztráta X% jednotek

## Příklady použití

### Přežití s minimálními ztrátami
```javascript
victoryConditions: {
    primary: {
        type: 'survive',
        minUnitsPercent: 40,
        description: 'Přežijte s alespoň 40% jednotek'
    },
    secondary: [
        { type: 'no_losses', description: 'Bez ztrát' },
        { type: 'fast_victory', maxTurns: 5, description: 'Rychlé vítězství' }
    ]
}
```

### Zničení nebo zlomení nepřítele
```javascript
victoryConditions: {
    primary: {
        type: 'destroy_or_rout',
        description: 'Zničte nebo přiměřte nepřítele k útěku'
    },
    secondary: [
        { type: 'eliminate_commander', description: 'Zabijte nepřátelského velitele' },
        { type: 'capture_wagons', count: 2, description: 'Zajměte 2 nepřátelské vozy' }
    ]
}
```

### Držení pozic
```javascript
victoryConditions: {
    primary: {
        type: 'hold_position',
        positions: [[10,5], [11,5], [12,5]],
        description: 'Udržte klíčový kopec'
    },
    secondary: [
        { type: 'survive_commander', description: 'Žižka musí přežít' }
    ]
}
```

### Duální cíl
```javascript
victoryConditions: {
    primary: {
        type: 'dual_objective',
        objectives: [
            {
                id: 'hill',
                type: 'capture_position',
                positions: [[10,5], [11,5]],
                holdTurns: 3,
                description: 'Obsaďte kopec a držte 3 kola'
            },
            {
                type: 'hold_position',
                positions: [[5,5], [6,5]],
                description: 'NEBO udržte výchozí pozici'
            }
        ]
    }
}
```

## Poznámky k implementaci

- U Sudoměře platí minimum 7 přeživších ze 13. Po vyřazení celého polního vojska protivníka včetně případu bez přeživších (`alternative.allowEmpty`) stačí držet jedno pole úžiny. Vyhodnocení proběhne po 12. kole.
- Hořice kontrolují všechny tři počty při předání tahu protivníkovi a po jeho posledním tahu ve 14. kole. Ani jedna z těchto dvou bitev nekončí automatickou výhrou při vyřazení posledního nepřítele.

- Nekmíř kontroluje souvislou linii alespoň tří sepnutých vozů před i po tahu AI ve stejném kole (2–4). Po 10. kole musí přežít osm oddílů včetně pěti vozů a Hynek musí být vyřazen.
- Vítkov uznává posily na jižním svahu na konci vlastního tahu. Po 8. kole musí být obsazená šíje a žít tři původní obránci.
- Žatec započte přesun z města na hradbu, pokud týž oddíl na místě vydrží přes odpověď AI. Po 12. kole musí zbýt šest oddílů a být obsazena dvě pole hradby. Revize 2 nevyžaduje střídání, revize 1 vyžaduje jen přežití.
- Ústí kontroluje obě podmínky při předání tahu po morálce a po posledním tahu AI ve 12. kole. Staré verze Ústí a současné Lipany používají **destroy_percent** s hranicí 50 %. Prchání na mapě ani taktický ústup se do vyřazení nepočítají.
- Ve všech čtyřech případech zůstává místní úkol povinný i po vyřazení posledního nepřítele. Vynucený pohyb a vrácený rozkaz se za vyslání posil, vystřídání ani výpad nepočítají.
- **destroy_or_rout** zůstává pro rozehraný Tachov a Domažlice z revize 1.
- **prepare_siege** se kontroluje po morálce na konci vlastního tahu, včetně posledního. Útěk protivníka misi neukončí. Nenávratná ztráta posledního děla nebo možnosti sestavit krytí znamená porážku.
- **relieve_town** pokračuje i po útěku posledního nepřítele. Spojení se kontroluje po morálce při předání tahu AI. Splnění ve finálním tahu má přednost před vypršením limitu.
- **capture_wagons** počítá pouze zničené/zajmuté vozy (unitClass === 'wagon')
- **hold_position** jako sekundární cíl vyžaduje alespoň 50% pozic (zaokrouhleno nahoru)
- **capture_position** jako sekundární cíl vyžaduje všechny pozice (nebo specifikovaný count)
- **dual_objective_battle** je alias pro dual_objective - obě fungují stejně

## Testování

Všechny podmínky jsou implementovány v `js/systems/VictoryConditionsSystem.js`.
Podmínky se kontrolují:
- Po každém tahu (checkVictory)
- Po uplynutí maxTurns (checkScenarioVictoryConditions)
- Průběžně pro dual objectives (checkDualObjectiveProgress)
