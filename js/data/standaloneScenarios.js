// Samostatné mise mají vlastní registr, výsledky a savy. Scenarios a Campaign
// zůstávají původní osmnáctimisiovou husitskou kampaní.
const StandaloneScenarios = {
    catholic_most_1421: {
        id: 'catholic_most_1421', standalone: true, playerFaction: 'crusaders',
        name: 'Most — město, které vydrželo', date: '5.–6. srpna 1421',
        type: 'dual_objective_battle', difficulty: 3, mapRevision: 1,
        description: 'Udržte Hněvín, převezměte míšeňskou pomoc a otevřete cestu k Mostu.',
        historicalSignificance: 'Vítězství mosteckých obránců a míšeňské pomoci nad pražským svazem. Přesný průběh střetu je nejistý.',
        factionNames: { hussites: 'Pražský husitský svaz', crusaders: 'Mostečtí a Míšeňané' },
        briefing: {
            hussites: 'Samostatná mise za katolickou stranu. Nenechte protivníka současně obsadit obě červeně označená pole Hněvína. Na začátku 4. kola dorazí Fridrichova pomoc ze severu. Přiveďte živého neprchajícího Fridricha nejvýše 2 hexy od některého z obou zlatě označených polí přístupu k městu a obě pole držte vlastními živými oddíly na konci 2 po sobě jdoucích vlastních tahů, nejpozději ve 14. kole. Počítání začne nejdříve ve 4. kole; ztráta podmínky ho vynuluje. Úplné vyřazení obléhatelů je také vítězství.',
            crusaders: 'Samostatná mise za katolickou stranu. Nenechte protivníka současně obsadit obě červeně označená pole Hněvína. Na začátku 4. kola dorazí Fridrichova pomoc ze severu. Přiveďte živého neprchajícího Fridricha nejvýše 2 hexy od některého z obou zlatě označených polí přístupu k městu a obě pole držte vlastními živými oddíly na konci 2 po sobě jdoucích vlastních tahů, nejpozději ve 14. kole. Počítání začne nejdříve ve 4. kole; ztráta podmínky ho vynuluje. Úplné vyřazení obléhatelů je také vítězství.'
        },
        tacticalAdvice: 'Kopí a kuše pomohou posádce přečkat první útoky. Po příchodu pomoci využijte jízdu na volnějším terénu a spojte její postup s výpadem městských obránců. Na sepnuté vozy a připravené střelce útočte s podporou. Chorál je husitská schopnost a v této misi jej neovládáte.',
        mapSize: { ...Scenarios.most_1421.mapSize },
        terrain: JSON.parse(JSON.stringify(Scenarios.most_1421.terrain)),
        mapLabels: JSON.parse(JSON.stringify(Scenarios.most_1421.mapLabels)),
        forces: {
            crusaders: { commander: 'Mostecká posádka', units: [
                { type: 'KOPINICI', col: 8, row: 1 }, { type: 'KOPINICI', col: 10, row: 1 },
                { type: 'KUSNICI', col: 9, row: 0 }, { type: 'KUSNICI', col: 9, row: 1 },
                { type: 'KOPINICI', col: 9, row: 13 }, { type: 'KUSNICI', col: 8, row: 13 },
                { type: 'PAVEZNICI_KRIZACI', col: 10, row: 13 }
            ], reinforcements: { turn: 4,
                message: 'Míšeňská pomoc vstupuje na bojiště ze severu. Fridrichovy oddíly jsou nyní pod vaším velením.',
                units: [
                    { type: 'FRIDRICH_MISNENSKY', col: 9, row: 0 },
                    { type: 'TEZKY_RYTIR', col: 5, row: 0 }, { type: 'TEZKY_RYTIR', col: 6, row: 0 },
                    { type: 'TEZKY_RYTIR', col: 12, row: 0 },
                    { type: 'KOPINICI', col: 7, row: 0 }, { type: 'KOPINICI', col: 11, row: 0 },
                    { type: 'KUSNICI', col: 5, row: 1 }, { type: 'KUSNICI', col: 12, row: 1 }
                ]
            } },
            hussites: { commander: 'Jan Želivský', units: [
                { type: 'JAN_ZELIVSKY', col: 9, row: 6 },
                { type: 'CEPNICI', col: 8, row: 4 }, { type: 'CEPNICI', col: 10, row: 4 },
                { type: 'SUDLICNICI', col: 9, row: 3 },
                { type: 'KUSINICI_HUSITI', col: 7, row: 5 }, { type: 'KUSINICI_HUSITI', col: 11, row: 5 },
                { type: 'RUCNICARI', col: 8, row: 5 },
                { type: 'HOUFNICE', col: 9, row: 7 },
                { type: 'VOZOVA_HRADBA', col: 8, row: 8 }, { type: 'VOZOVA_HRADBA', col: 10, row: 8 },
                { type: 'CEPNICI', col: 8, row: 10 }, { type: 'SUDLICNICI', col: 10, row: 10 },
                { type: 'KUSINICI_HUSITI', col: 9, row: 9 }
            ] }
        },
        phases: [
            { id: 1, name: 'Město čeká', turnRange: [1, 3], description: 'Udržte hrad a připravte městskou posádku. Pomoc je očekávána ve 4. kole.', events: [] },
            { id: 2, name: 'Míšeňská pomoc', turnRange: [4, 8], description: 'Postupujte od Hněvína k oběma označeným polím u městské brány.', events: [] },
            { id: 3, name: 'Otevřete cestu', turnRange: [9, 14], description: 'K dokončení spojení je třeba Fridrich u přístupu a obě pole udržet dva vlastní konce tahu.', events: [] }
        ],
        victoryConditions: { primary: {
            type: 'dual_objective_battle', description: 'Do 14. kola spojte míšeňskou pomoc s městem a držte přístup 2 vlastní konce tahu',
            hintKey: 'standalone.most.goalHint', statusKey: 'standalone.most.status',
            objectives: [{ id: 'relief', labelKey: 'mostGate', type: 'capture_position', positions: [[9,11], [9,12]], holdTurns: 2,
                availableFromTurn: 4, requiredUnit: 'FRIDRICH_MISNENSKY', unitRadius: 2,
                description: 'Držte obě zlatá pole 2 vlastní konce tahu; živý neprchající Fridrich musí být nejvýše 2 hexy od některého z nich.' }]
        }, secondary: [
            { type: 'survive_commander', target: 'FRIDRICH_MISNENSKY', description: 'Fridrich přežije a dorazí na bojiště' },
            { type: 'max_losses', maxLosses: 4, description: 'Ztraťte nejvýše 4 vlastní oddíly' }
        ] },
        defeatConditions: { alternative: { type: 'lose_positions', positions: [[9,0], [9,1]] } },
        debriefing: {
            victory: 'V tomto střetu jste odvrátili porážku obránců Mostu. Výsledek odpovídá historické záchraně města; přesné rozmístění, výpad posádky a cesta Fridrichových oddílů jsou herní rekonstrukce. Mostecké vítězství neukončilo husitskou válku. Žižkovo pozdější přiblížení přispělo k odchodu míšeňských ze země.',
            defeat: 'V této partii se obranu a vyproštění Mostu nepodařilo dokončit. Skutečnou příčinu porážky uvádí výsledek výše. Jde o herní alternativu: historicky pražský svaz u Mostu utrpěl porážku.'
        },
        aiDoctrine: { charge: 'none', pursueRouted: false, flankSeeking: false, holdWagonFort: true,
            fearThreshold: 18, advance: 'assault', avoidFireUnlessOrdered: false,
            objectivePositions: [[9,0], [9,1]] },
        maxTurns: 14
    }
};
