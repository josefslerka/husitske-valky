
// Jediný zdroj pravdy pro herní plochu Plzně. Městský terén, popisek mapy
// i vítězná zóna musí obsahovat stejné hexy, jinak hráč vidí jiný cíl, než
// jaký ve skutečnosti vyhodnocují pravidla.
const PLZEN_CITY_HEXES = [
    [16,4], [17,4], [18,4], [19,4],
    [16,5], [17,5], [18,5], [19,5],
    [16,6], [17,6], [18,6], [19,6],
    [16,7], [17,7], [18,7], [19,7],
    [16,8], [17,8], [18,8], [19,8]
];
const plzenCityHexes = () => PLZEN_CITY_HEXES.map(([col, row]) => [col, row]);

const Scenarios = {
    // ==========================================
    // BITVA 0: ŽIVOHOŠŤ (4. listopadu 1419) - TUTORIÁL
    // ==========================================
    zivohost_1419: {
        id: 'zivohost_1419',
        name: 'Bitva u Živohoště',
        date: "4. nebo 6. listopadu 1419",

        type: 'field_battle',
        difficulty: 3,
        tutorial: false,
        description: 'První větší střetnutí husitských válek. Jihočeští poutníci musí přežít útok do příchodu posil.',
        historicalSignificance: 'Ukázka nutnosti organizované obrany, předchůdce vozové hradby.',

        briefing: {
            hussites: 'Petr ze Šternberka přepadl u brodu váš houf jihočeských poutníků. Chraňte bezbranné poutníky a využijte kopec Červenka vpravo. Hlavní cíl: do konce 5. kola musí přežít alespoň 40 % původních oddílů — na začátku jich máte 8, potřebujete nejméně 4. Posily z Nového Knína dorazí na začátku 5. kola, ale do tohoto počtu se nezapočítávají. Samotné prchání nepřítele podmínku přežití nenahrazuje.',
            crusaders: 'Dohoňte husitské poutníky dříve, než se jim dostane pomoci. Máte převahu - využijte ji!'
        },

        mapSize: { width: 18, height: 14 },

        terrain: {
            // Kopec Červenka - keltské hradiště (pravá strana mapy)
            hills: [
                [13,5], [14,5], [15,5],
                [13,6], [14,6], [15,6],
                [14,7], [15,7]
            ],
            // Brod přes Vltavu (levý horní roh)
            water: [
                [0,2], [1,2], [2,2],
                [0,3], [1,3]
            ],
            // Řídký les
            forest: [
                [15,0], [16,0], [17,0],
                [16,1], [17,1],
                [0,11], [1,11], [2,11],
                [0,12], [1,12], [2,12], [3,12],
                [0,13], [1,13], [2,13]
            ],
            // Benešovská silnice
            road: [
                [0,7], [1,7], [2,7], [3,7], [4,7], [5,7], [6,7], [7,7], [8,7]
            ],
            plains: 'default'
        },

        mapLabels: [
            { text: 'Červenka', hexes: [[13,5], [14,5], [15,5], [14,6], [15,6]] },
            { text: 'Brod přes Vltavu', i18nKey: 'vltavaFord', hexes: [[0,2], [1,2], [2,2], [0,3], [1,3]], offset: [0.5, 0] }
        ],

        forces: {
            hussites: {
                commander: 'Břeněk Švihovský z Rýzmburka',
                units: [
                    // Kněz Koranda - kazatel na vrcholu kopce, drží morálku poutníků
                    { type: 'VACLAV_KORANDA', col: 14, row: 6 },
                    // Ozbrojení bojovníci - kryjí ústup poutníků na kopec
                    { type: 'CEPNICI', col: 10, row: 6 },
                    { type: 'SUDLICNICI', col: 10, row: 7 },
                    { type: 'KUSINICI_HUSITI', col: 13, row: 5 },  // na kopci - střílí z výšiny
                    { type: 'JIZDA_HUSITI', col: 8, row: 7 },       // zdržuje nepřítele vpředu
                    // Bezbranní poutníci (ženy, děti, chudina) - stáhni je na kopec Červenka!
                    { type: 'POUTNICI', col: 11, row: 5 },
                    { type: 'POUTNICI', col: 11, row: 7 },
                    { type: 'POUTNICI', col: 12, row: 6 }
                ],
                reinforcements: {
                    turn: 5,
                    units: [
                        // Posily z Nového Knína - přicházejí blíže k boji
                        { type: 'BRENEK_SVIHOVSKY', col: 6, row: 7 },
                        { type: 'CEPNICI', col: 5, row: 6 },
                        { type: 'CEPNICI', col: 5, row: 8 },
                        { type: 'CEPNICI', col: 6, row: 6 },
                        { type: 'SUDLICNICI', col: 6, row: 8 },
                        { type: 'SUDLICNICI', col: 7, row: 7 },
                        { type: 'KUSINICI_HUSITI', col: 7, row: 6 },
                        { type: 'KUSINICI_HUSITI', col: 7, row: 8 },
                        { type: 'JIZDA_HUSITI', col: 5, row: 7 }
                    ],
                    message: 'Posily z Nového Knína přicházejí! Břeněk Švihovský vede oddíl na pomoc!'
                }
            },
            crusaders: {
                commander: 'Petr Konopišťský ze Šternberka',
                units: [
                    // VELITEL - Petr ze Šternberka (historicky ~1300 jezdců)
                    { type: 'PETR_STERNBERK', col: 4, row: 7 },
                    // Těžká jízda - hlavní útočná síla
                    { type: 'TEZKY_RYTIR', col: 3, row: 6 },
                    { type: 'TEZKY_RYTIR', col: 3, row: 7 },
                    { type: 'TEZKY_RYTIR', col: 3, row: 8 },
                    // Lehká jízda
                    { type: 'LEHKA_JIZDA', col: 5, row: 6 },
                    { type: 'LEHKA_JIZDA', col: 5, row: 8 },
                    // Pěchota
                    { type: 'KOPINICI', col: 2, row: 6 },
                    { type: 'KOPINICI', col: 2, row: 7 },
                    { type: 'HALAPARTNICI', col: 1, row: 7 }
                ]
            }
        },

        phases: [
            {
                id: 1,
                name: 'Překvapivý útok',
                turnRange: [1, 2],
                description: 'Šternberk útočí na unavené jihočeské poutníky.',
                events: [
                    { trigger: 'turn_1', message: 'Petr ze Šternberka vás dostihl! Opevněte se na kopci Červenka!' },
                    { trigger: 'turn_1', type: 'tutorial', text: 'TIP: Kopec Červenka je označený názvem vpravo na mapě. Jeho kopcovitá pole poskytují obranný bonus; zelené zvýraznění po výběru oddílu ukazuje dostupný pohyb, nikoli druh terénu.' }
                ]
            },
            {
                id: 2,
                name: 'Obrana na kopci',
                turnRange: [3, 4],
                description: 'Husité budují improvizovanou obranu.',
                events: [
                    { trigger: 'turn_3', type: 'tutorial', text: "TIP: Pokud ještě máte poutníky na bojišti, stáhněte je na kopec za bojovníky. Střelci na kopci získávají výškový bonus." }
                ]
            },
            {
                id: 3,
                name: 'Příchod posil',
                turnRange: [5, 7],
                description: 'Posily z Nového Knína přicházejí na pomoc.',
                events: [
                    { trigger: 'turn_5', message: 'Břeněk Švihovský přivádí posily! Držte pozice!' }
                ]
            },
            {
                id: 4,
                name: 'Protiútok',
                turnRange: [8, 10],
                description: 'S posilami můžete přejít do protiútoku.',
                events: [
                    { trigger: 'turn_8', message: 'Šternberk vidí přesilu a váhá. Teď je čas udeřit!' }
                ]
            }
        ],

        victoryConditions: {
            primary: {
                type: 'survive',
                turns: 5,
                minUnitsPercent: 40,
                description: 'Do konce 5. kola musí přežít alespoň 40 % původních oddílů (nejméně 4 z 8; posily se nepočítají).'
            },
            secondary: [
                { id: 'hold_cervenka', mapMarker: true, type: 'hold_position', positions: [[13,6], [14,6], [15,6]], description: 'Při vítězství držte alespoň 2 ze 3 označených polí Červenky' },
                { type: 'eliminate_commander', description: 'Vyřaďte Petra ze Šternberka z bitvy' }
            ]
        },

        debriefing: {
            victory: 'Vítězství u Živohoště otevírá cestu dál. O jeho ceně však rozhoduje i osud těch, které jste měli chránit.',
            defeat: "Podmínky přežití u Živohoště se nepodařilo splnit. To však neznamená, že padli všichni poutníci.",
            // Skupiny na mapě, nikoli počet jednotlivých lidí; uprchlí nejsou padlí.
            victoryVariants: {
                allPilgrims: 'Bitva je vyhraná. Na bojišti zůstaly všechny původní skupiny poutníků.\n\nHlas z bojiště (fikce, ne citace pramene):\n„Volali jsme na ostatní skupiny. Všechny se ozvaly.“',
                somePilgrims: 'Bitva je vyhraná, ale na bojišti zůstala jen část původních skupin poutníků.\n\nHlas z bojiště (fikce, ne citace pramene):\n„Volali jsme na ostatní. Ne všichni odpověděli.“',
                noPilgrims: 'Vojsko zvítězilo, ale žádná z původních skupin poutníků už na bojišti nezůstala.\n\nHlas z bojiště (fikce, ne citace pramene):\n„Bitva je naše. Ale poutníci tu už nejsou.“'
            }
        },

        maxTurns: 10,
        playerFaction: 'hussites'
    },

    // ==========================================
    // BITVA 0.5: NEKMÍŘ (prosinec 1419) - PRVNÍ VOZOVÁ HRADBA
    // ==========================================
    nekmir_1419: {
        id: 'nekmir_1419',
        mapRevision: 2,
        name: 'Bitva u Nekmíře',
        date: "prosinec 1419 / leden 1420",

        type: 'field_battle',
        difficulty: 2,
        description: "Raný doklad husitské vozové taktiky. Jan Žižka s malým houfem odráží útok plzeňského landfrýdu.",

        historicalSignificance: "Jeden z nejranějších písemně zachycených bojů husitů s využitím vozů; nikoli první použití vozů v dějinách.",

        aiDoctrine: {
            charge: 'reckless',
            pursueRouted: true,
            flankSeeking: true,
            fearThreshold: 18,
            // Hynek je nyní součástí hlavního cíle a podle tradice v boji padl:
            // nesmí používat obecnou velitelskou logiku útěku do týlu.
            aggressiveCommanders: ['HYNEK_NEKMIRE']
        },

        tacticalAdvice: 'Vyberte vůz a použijte Celou linii, nebo sepněte tři sousední vozy jednotlivě. Značky ukazují příklad. Zbytek může krýt boky.',
        briefing: {
            hussites: "Plzeňský landfrýd dostihl váš houf. Srazte vozy, kryjte střelce a odrazte Hynka. Letopisy připomínají sedm vozů. Jejich přesné rozestavení neznáme.",
            crusaders: "Dostihnete husitské kacíře, než stihnou zničit tvrz Nekmíř. Máte jasnou početní převahu. Zničte je!"
        },

        mapSize: { width: 20, height: 15 },

        terrain: {
            // Cesta k Nekmíři
            road: [
                [0,7], [1,7], [2,7], [3,7], [4,7], [5,7], [6,7], [7,7], [8,7], [9,7],
                [10,7], [11,7], [12,7], [13,7], [14,7], [15,7]
            ],
            // Tvrz Nekmíř - cíl výpadu
            town: [
                [18,7], [19,7], [18,8], [19,8]
            ],
            // Řídký les po stranách
            forest: [
                [0,0], [1,0], [2,0], [3,0], [4,0],
                [0,1], [1,1], [2,1], [3,1], [4,1],
                [16,12], [17,12], [18,12], [19,12],
                [16,13], [17,13], [18,13], [19,13],
                [17,14], [18,14], [19,14]
            ],
            plains: 'default'
        },

        mapLabels: [
            { text: 'Tvrz Nekmíř', i18nKey: 'nekmirFortress', hexes: [[18,7], [19,7], [18,8], [19,8]], offset: [-0.45, 0] }
        ],

        forces: {
            hussites: {
                commander: 'Jan Žižka z Trocnova',
                units: [
                    // VELITEL - Jan Žižka (jeho první známá bitva jako velitele!)
                    { type: 'JAN_ZIZKA', col: 11, row: 7 },
                    // POUZE 7 VOZŮ - startují ROZPOJENÉ (formation:'open'), protože
                    // Žižka je vezl na pochodu (obléhací trén k Nekmíři) a landfrýd
                    // ho dostihl v poli - hradbu si musel sbít NARYCHLO. Hráč si tedy
                    // polokruh sepne SÁM (viz briefing), ne že by rozpojoval hotovou
                    // hradbu. Bezpečné: nejbližší rytíři ~6 hexů (pohyb 3), hráč táhne
                    // první -> jistý 1. tah na sepnutí.
                    { type: 'VOZOVA_HRADBA', col: 10, row: 6, formation: 'open' },
                    { type: 'VOZOVA_HRADBA', col: 10, row: 7, formation: 'open' },
                    { type: 'VOZOVA_HRADBA', col: 10, row: 8, formation: 'open' },
                    { type: 'VOZOVA_HRADBA', col: 11, row: 5, formation: 'open' },
                    { type: 'VOZOVA_HRADBA', col: 11, row: 6, formation: 'open' },
                    { type: 'VOZOVA_HRADBA', col: 11, row: 8, formation: 'open' },
                    { type: 'VOZOVA_HRADBA', col: 11, row: 9, formation: 'open' },
                    // Pěchota za vozy
                    { type: 'CEPNICI', col: 12, row: 6 },
                    { type: 'CEPNICI', col: 12, row: 7 },
                    { type: 'CEPNICI', col: 12, row: 8 },
                    { type: 'SUDLICNICI', col: 13, row: 7 },
                    // Střelci
                    { type: 'KUSINICI_HUSITI', col: 13, row: 6 },
                    { type: 'KUSINICI_HUSITI', col: 13, row: 8 },
                    { type: 'RUCNICARI', col: 14, row: 7 }
                ]
            },
            crusaders: {
                commander: 'Bohuslav ze Švamberka',
                units: [
                    // VELITEL - Bohuslav ze Švamberka (hejtman landfrýdu)
                    { type: 'BOHUSLAV_SVAMBERK', col: 3, row: 7 },
                    // Těžká jízda - hlavní útočná síla (800 jezdců!)
                    { type: 'TEZKY_RYTIR', col: 4, row: 5 },
                    { type: 'TEZKY_RYTIR', col: 4, row: 6 },
                    { type: 'TEZKY_RYTIR', col: 4, row: 7 },
                    { type: 'TEZKY_RYTIR', col: 4, row: 8 },
                    { type: 'TEZKY_RYTIR', col: 4, row: 9 },
                    { type: 'TEZKOODENCI', col: 5, row: 6 },
                    { type: 'TEZKOODENCI', col: 5, row: 7 },
                    { type: 'TEZKOODENCI', col: 5, row: 8 },
                    // Lehká jízda
                    { type: 'LEHKA_JIZDA', col: 3, row: 5 },
                    { type: 'LEHKA_JIZDA', col: 3, row: 9 },
                    // Pěchota (nezasáhla do bitvy)
                    { type: 'KOPINICI', col: 1, row: 6 },
                    { type: 'KOPINICI', col: 1, row: 7 },
                    { type: 'KOPINICI', col: 1, row: 8 },
                    { type: 'HALAPARTNICI', col: 0, row: 7 },
                    // Hynek z Nekmíře - majitel tvrze (zahyne v boji)
                    { type: 'HYNEK_NEKMIRE', col: 6, row: 7 }
                ]
            }
        },

        phases: [
            {
                id: 1,
                name: "Husitský výpad z Plzně",
                turnRange: [1,2],
                description: "Žižka vytahuje z Plzně směrem k Nekmíři.",
                events: [
                    {"trigger":"turn_1","message":"Plzeňský landfrýd dostihl husitskou kolonu! Rychle vytvořte vozovou hradbu!"},
                    {
                        trigger: "turn_1",
                        type: "tutorial",
                        text: "Vozy jsou rozpojené. Sepněte alespoň tři sousední vozy. Linii můžete připravit hned, první zkouška přijde ve 2. kole."
                    }
                ]
            },
            {
                id: 2,
                name: "Formování vozové obrany",
                turnRange: [3,4],
                description: "Houf využívá vozy jako obranné postavení.",
                events: [
                    {"trigger":"turn_3",message: "Zkontrolujte propojení vozů a kryt střelců.", unitStatus: {
                            "type": "JAN_ZIZKA",
                            "faction": "hussites",
                            "texts": {
                                "alive": "Žižka zůstává v boji. Sepněte vozy a kryjte střelce.",
                                "routing": "Jan Žižka prchá; nemůže přijímat rozkazy.",
                                "fallen": "Jan Žižka padl.",
                                "escaped": "Jan Žižka opustil bojiště."
                            }
                        }},
                    {"trigger":"turn_4","type":"message","condition":{"type":"wagon_line"},"text":"Vozy tvoří souvislou linii. Kryjte její boky."}
                ]
            },
            {
                id: 3,
                name: "Hrozba jezdeckého útoku",
                turnRange: [5,5],
                description: "Hlídejte přístupy k vozům a mezery v hradbě.",
                events: [
                    {"trigger":"turn_5",message: "Hlídejte dojezd jízdy landfrýdu a mezery mezi vozy.", forceStatus: {
                            "faction": "crusaders",
                            "kind": "cavalry",
                            "texts": {
                                "ready": "Jízda landfrýdu je stále hrozbou. Hlídejte mezery mezi vozy.",
                                "routing": "Zbývající nepřátelská jízda prchá. Hlídejte ostatní oddíly.",
                                "absent": "Nepřátelská jízda už na bojišti není. Hlídejte ostatní oddíly."
                            }
                        }}
                ]
            },
            {
                id: 4,
                name: "Klíčová fáze bitvy",
                turnRange: [6,8],
                description: "Boj o vozové postavení pokračuje.",
                events: [
                    {"trigger":"turn_6","type":"message","condition":{"type":"ready_units","faction":"crusaders","requiredType":"HYNEK_NEKMIRE","visible":true,"area":{"minCol":7,"maxCol":14,"minRow":4,"maxRow":10}},"text":"Hynek se přiblížil k vozům. Připravte proti němu úder, dokud je na dostřel."}
                ]
            },
            {
                id: 5,
                name: "Závěr střetu",
                turnRange: [9,10],
                description: "O výsledku rozhodnou poslední kola a osud Hynka.",
                events: [
                    {"trigger":"turn_9","condition":{"type":"ready_units","faction":"crusaders","requiredType":"HYNEK_NEKMIRE","visible":true},"message":"Hynek je stále v boji. Soustřeďte na něj palbu."}
                ]
            }
        ],

        victoryConditions: {
            primary: {
                type: 'survive',
                turns: 10,
                minUnitsPercent: 50,
                requiredEnemyType: 'HYNEK_NEKMIRE',
                maneuver: 'line', firstTurn: 2, byTurn: 4, minWagons: 5,
                objectives: [
                    { id: 'line', labelKey: 'wagonExample', count: 3, requireSteady: true,
                        positions: [[10,6], [10,7], [10,8]],
                        description: 'Stačí libovolné tři spojené vozy kdekoli na mapě. Nesmějí pochodovat ani prchat.' }
                ],
                description: 'Ve 2., 3. nebo 4. kole udržte tři spojené vozy přes tah nepřítele. Po 10. kole zachraňte 8 oddílů včetně 5 vozů a vyřaďte Hynka.'
            },
            secondary: [
                { type: 'protect_wagons', minWagons: 7, description: 'Zachraňte všech sedm vozů' }
            ]
        },

        specialMechanics: {
            firstWagonWall: {
                description: 'Raný doklad husitské obrany od vozů',
                wagonsAvailable: 7,
                formationPossible: 'semicircle_only',
                bonuses: {
                    defense: 3,
                    cavalryNegation: true,
                    rangedCover: true
                },
                vulnerabilities: {
                    openFlank: true,
                    noChains: true
                }
            }
        },

        debriefing: {
            victory: "Vozová obrana obstála. V této partii se vám podařilo odrazit landfrýd. Historický střet u Nekmíře patří k raným dokladům Žižkovy taktiky; přesný průběh a počty ztrát však neznáme.",
            defeat: "Houf u Nekmíře nesplnil celý rozkaz. Přesný průběh historického střetu neznáme."
        },

        maxTurns: 10,
        playerFaction: 'hussites'
    },

    // ==========================================
    // BITVA 1: SUDOMĚŘ (25. března 1420)
    // ==========================================
    sudomere_1420: {
        id: 'sudomere_1420',
        mapRevision: 2,
        name: 'Bitva u Sudoměře',
        date: '25. března 1420',
        type: 'field_battle',
        difficulty: 2,
        description: "Houf vedený Břeňkem Švihovským a Janem Žižkou brání postavení mezi rybníky proti přesile katolických pánů.",
        historicalSignificance: "Obrana houfu s vozy v rybniční krajině. Raný významný úspěch husitů, nikoli počátek používání vozů ve světových dějinách.",

        tacticalAdvice: 'Vyberte vůz a rozkazem Celá linie sepněte všechny tři. Přisuňte Žižku blíž k vozům a pošlete cepníky krýt jižní bok. Pěchota může převzít obranu i po ztrátě všech vozů.',
        briefing: {
            hussites: 'Houf míří k Táboru. S námi jdou i ženy a děti. Sepněte vozy na hrázi a hlídejte bahnité dno Škaredého, kudy nás mohou obejít. Vydržte do soumraku.',
            crusaders: 'Dostihněte houf mezi rybníky a prorazte jeho obranu před setměním.'
        },

        mapSize: { width: 20, height: 12 },

        terrain: {
            // Hráz - úzký průchod mezi rybníky (2 hexy, řady 5-6)
            dam: [
                [9,5], [9,6]
            ],
            // Rybník Markovec - napuštěný (neprůchodný) - SEVERNĚ od hráze.
            // Historicky: hráz vedla mezi plným Markovcem a vypuštěným
            // Škaredým - útočník musel buď úzkou hrází, nebo bahnem
            water: [
                [6,0], [7,0], [8,0], [9,0], [10,0], [11,0], [12,0], [13,0],
                [6,1], [7,1], [8,1], [9,1], [10,1], [11,1], [12,1], [13,1],
                [6,2], [7,2], [8,2], [9,2], [10,2], [11,2], [12,2], [13,2],
                [6,3], [7,3], [8,3], [9,3], [10,3], [11,3], [12,3], [13,3],
                [6,4], [7,4], [8,4], [9,4], [10,4], [11,4], [12,4], [13,4]
            ],
            // Rybník Škaredý - vypuštěný (bahno) - JIŽNĚ od hráze, na straně
            // útočníka: jediný obchvat vozové hradby vede jeho dnem.
            // Pěchota platí 2 body za hex, jízda 3 - pod palbou z hráze
            mud: [
                [6,7], [7,7], [8,7], [9,7], [10,7], [11,7], [12,7], [13,7],
                [6,8], [7,8], [8,8], [9,8], [10,8], [11,8], [12,8], [13,8],
                [6,9], [7,9], [8,9], [9,9], [10,9], [11,9], [12,9], [13,9],
                [6,10], [7,10], [8,10], [9,10], [10,10], [11,10], [12,10], [13,10],
                [6,11], [7,11], [8,11], [9,11], [10,11], [11,11], [12,11], [13,11]
            ],
            // Vyvýšenina na hrázi je součástí dam terénu (dam poskytuje +20% obranu)
            plains: 'default'
        },

        mapLabels: [
            { text: 'Rybník Markovec', i18nKey: 'markovecPond', hexes: [[7,1], [9,1], [11,1], [13,1]] },
            { text: 'Hráz', i18nKey: 'causeway', hexes: [[9,5], [9,6]], offset: [-2, -1.6] },
            { text: 'Rybník Škaredý (vypuštěný)', i18nKey: 'skaredyPondDrained', hexes: [[7,9], [9,9], [11,9], [13,9]] }
        ],

        forces: {
            hussites: {
                commander: 'Jan Žižka z Trocnova',
                units: [
                    // Vozová hradba - čelní zeď, ucpává úžinu mezi rybníky.
                    // formation:'open' - Žižkovu kolonu na útěku z Plzně dostihli
                    // v poli, hradbu musel sbít na hrázi narychlo (Dolejší). Hráč
                    // ji může sepnout rozkazem Celá linie.
                    // Bezpečné: nejbližší rytíři jsou ~6 hexů daleko (pohyb 3),
                    // hráč táhne v kole první, takže má jistý 1. tah na sepnutí.
                    { type: 'VOZOVA_HRADBA', col: 9, row: 5, formation: 'open' },
                    { type: 'VOZOVA_HRADBA', col: 9, row: 6, formation: 'open' },
                    // 3. vůz na (8,6) - společný soused obou předchozích, kryje
                    // i severní okraj bahenního rybníka (jediný obchvat hradby).
                    // isInWagonLine chce 2+ sousední vozy na bonus - trojice
                    // (9,5)-(9,6)-(8,6) je vzájemně sousedící trojúhelník, takže
                    // po sepnutí bonus dostanou všechny tři, ne jen jedna z nich.
                    { type: 'VOZOVA_HRADBA', col: 8, row: 6, formation: 'open' },
                    // Střelci - TĚSNĚ za vozy, dostřel kryje úžinu (col 9) i
                    // severní okraj bahna (řady 7-8) - bagrující jízda dostane palbu
                    { type: 'KUSINICI_HUSITI', col: 10, row: 5 },
                    { type: 'KUSINICI_HUSITI', col: 10, row: 6 },
                    { type: 'RUCNICARI', col: 11, row: 5 },
                    { type: 'RUCNICARI', col: 11, row: 6 },
                    // Pěchota - druhá řada, drží linii a vyráží k protiútoku
                    { type: 'CEPNICI', col: 12, row: 5 },
                    { type: 'CEPNICI', col: 12, row: 6 },
                    { type: 'SUDLICNICI', col: 13, row: 5 },
                    // Žižka stojí mimo dosah vozů. Z [11,7] dosáhne ke všem třem.
                    { type: 'JAN_ZIZKA', col: 13, row: 6 },
                    // Kněz Koranda - morální kotva za hradbou (Dolejší: byl u Sudoměře)
                    { type: 'VACLAV_KORANDA', col: 14, row: 5 },
                    // Jízda - záloha připravená k výpadu
                    { type: 'JIZDA_HUSITI', col: 14, row: 6 }
                ]
            },
            crusaders: {
                commander: 'Bohuslav ze Švamberka',
                units: [
                    // VELITEL - Bohuslav ze Švamberka
                    { type: 'BOHUSLAV_SVAMBERK', col: 2, row: 5 },
                    // Těžká jízda - musí projet úzkým průchodem
                    { type: 'TEZKY_RYTIR', col: 3, row: 5 },
                    { type: 'TEZKY_RYTIR', col: 3, row: 6 },
                    { type: 'TEZKY_RYTIR', col: 4, row: 5 },
                    { type: 'TEZKY_RYTIR', col: 4, row: 6 },
                    { type: 'TEZKOODENCI', col: 5, row: 5 },
                    { type: 'TEZKOODENCI', col: 5, row: 6 },
                    // Pěchota
                    { type: 'KOPINICI', col: 2, row: 6 },
                    { type: 'HALAPARTNICI', col: 1, row: 5 },
                    { type: 'HALAPARTNICI', col: 1, row: 6 },
                    // Střelci
                    { type: 'KUSNICI', col: 0, row: 5 },
                    { type: 'KUSNICI', col: 0, row: 6 },
                    // Historická přesila jízdy - Sudoměř bylo ~400 husitů proti tisícům
                    // jezdců. Rozšíření náporu na SUCHÉ řady 4 a 7 (rybníky jsou od col 6).
                    { type: 'TEZKY_RYTIR', col: 3, row: 4 },
                    { type: 'TEZKY_RYTIR', col: 4, row: 7 },
                    { type: 'TEZKOODENCI', col: 3, row: 7 }
                ],
                // Druhá vlna - landfrýd dorážel na hráz opakovaně. Čerstvá jízda
                // přijede od západu v kole 6, právě když hráč ubránil první nápor.
                reinforcements: {
                    turn: 6,
                    units: [
                        { type: 'TEZKY_RYTIR', col: 0, row: 4 },
                        { type: 'TEZKY_RYTIR', col: 1, row: 7 },
                        { type: 'TEZKOODENCI', col: 0, row: 7 }
                    ],
                    message: 'Druhá vlna! Čerstvá jízda landfrýdu se žene na hráz!'
                }
            }
        },

        phases: [
            {
                id: 1,
                name: 'Počáteční rozestavení',
                turnRange: [1, 3],
                description: 'Husité se opevňují na hrázi, katolíci se přibližují.',
                events: []
            },
            {
                id: 2,
                name: 'Čelní útok',
                turnRange: [4, 7],
                description: 'Johanité a královské vojsko útočí po hrázi.',
                events: [
                    { trigger: 'turn_4', message: "Hráz je úzká. Sledujte přístup nepřátelských oddílů.", forceStatus: {
                            "faction": "crusaders",
                            "kind": "field",
                            "texts": {
                                "ready": "Nepřátelské oddíly mohou stále bojovat. Hlídejte hráz i další průchody.",
                                "routing": "Zbývající bojové oddíly nepřítele prchají. Hlídejte hlavní cíl.",
                                "absent": "Bojové oddíly nepřítele už na bojišti nejsou. Hlídejte hlavní cíl."
                            }
                        } }
                ]
            },
            {
                id: 3,
                name: 'Do soumraku',
                turnRange: [8, 12],
                description: 'Doplňte obranu úžiny na hrázi nebo těsně za ní.',
                events: [
                    { trigger: 'turn_10', message: 'Slunce se kloní k západu. Na označených polích mohou místo vozů vydržet i cepníci nebo sudličníci.' }
                ]
            }
        ],

        victoryConditions: {
            primary: {
                type: 'survive',
                turns: 12,
                minUnitsPercent: 50,
                alternative: { type: 'eliminate_field_army', allowEmpty: true },
                objectives: [
                    { id: 'causeway', labelKey: 'narrows', count: 1, requireSteady: true,
                        positions: [[9,5], [9,6], [10,5], [10,6]],
                        description: 'Na jednom ze čtyř polí musí stát sepnutý vůz mimo pochod, cepníci nebo sudličníci. Prchající oddíl úžinu nedrží.' }
                ],
                description: 'Po tahu protivníka ve 12. kole držte jedno pole úžiny sepnutým vozem nebo pěchotou pro boj zblízka. Zachovejte 7 ze 13 oddílů. Po vyřazení celého nepřátelského polního vojska stačí držet úžinu.'
            },
            secondary: [
                { type: 'protect_wagons', minWagons: 1, description: 'Zachraňte alespoň jeden ze tří vozů kdekoli na mapě.' }
            ]
        },

        debriefing: {
            victory: 'Za soumraku jste stále drželi úžinu. Houf může po boji pokračovat k Táboru.',
            defeat: 'Houf u Sudoměře nesplnil podmínky obrany. Historicky se husité ubránili a pokračovali k Táboru.',
            victoryVariants: {
                fieldArmyEliminated: 'Ztratili jste většinu houfu. Přesto jste udrželi úžinu a vyřadili celé nepřátelské polní vojsko. Cesta k Táboru zůstává otevřená.'
            }
        },

        maxTurns: 12,
        playerFaction: 'hussites'
    },

    // ==========================================
    // BITVA 2: VÍTKOV (14. července 1420)
    // ==========================================
    vitkov_1420: {
        id: 'vitkov_1420',
        mapRevision: 3,
        // Útočníci musí projít nevýhodným svahem až ke srubům, ne hlídat rovinu.
        aiDoctrine: { advance: 'assault', aggressiveCommanders: ['HEINRICH_ISENBURG'], aggressiveFromTurn: 6 },
        name: 'Bitva na Vítkově',
        date: '14. července 1420',
        type: 'defensive_battle',
        difficulty: 2,
        description: 'Obrana Prahy proti první křížové výpravě. Malá posádka na Vítkově musí odolat do příchodu posil.',
        historicalSignificance: 'Zlomový okamžik první křížové výpravy, obrana Prahy.',

        tacticalAdvice: 'Ve 4. kole přijdou Pražané. Pošlete jejich cepníky či kušníky na šipku 2. Šíji se štíty 1 může udržet i posila nebo stojící srub.',
        briefing: {
            hussites: "Braňte sruby a zídku na šíji Vítkova. Až dorazí pomoc z Prahy, veďte ji jižním svahem do boku útočníků. Ztracený srub můžete nahradit oddílem z plošiny.",
            crusaders: "Dobyjte husitské opevnění na Vítkově a otevřete cestu k Praze."
        },

        mapSize: { width: 12, height: 8 },

        terrain: {
            // Vítkov = pevnost na úzké šíji (Dolejší). Plošina na východě,
            // obehnaná strmými srázy; jediný přístup je 2hexové hrdlo (řady 3-4)
            // se sruby. Jízda se v hrdle namačká a nemůže se rozvinout.
            // Vrcholová plošina - obránci (+30% obrana)
            hills: [
                [8,1], [9,1], [10,1], [11,1],
                [8,2], [9,2], [10,2], [11,2],
                [8,3], [9,3], [10,3], [11,3],
                [8,4], [9,4], [10,4], [11,4],
                [8,5], [9,5], [10,5], [11,5],
                [8,6], [9,6], [10,6], [11,6]
            ],
            // Strmé srázy obklopující plošinu - trychtýřují útok do hrdla.
            // 'slope' je průchozí, ale pomalý (jízda 3): svahem se dá jen
            // zemřít pod palbou, rychlá cesta vede jen hrdlem.
            slope: [
                [4,0], [5,0], [6,0], [7,0], [8,0], [9,0], [10,0], [11,0],
                [4,1], [5,1], [6,1], [7,1],
                [4,2], [5,2], [6,2], [7,2],
                [4,5], [5,5], [6,5], [7,5],
                [4,6], [5,6], [6,6], [7,6],
                [4,7], [5,7], [6,7], [7,7], [8,7], [9,7], [10,7], [11,7]
            ],
            // Příkopy v hrdle ("tři pásy úzkých příkopů" - Dolejší) - zpomalují
            // namačkanou jízdu těsně před sruby
            mud: [
                [5,3], [6,3],
                [5,4], [6,4]
            ],
            plains: 'default'
        },

        mapLabels: [
            { text: 'Hřeben Vítkov', i18nKey: 'vitkovRidge', hexes: [[8,2], [9,2], [10,2], [11,2]], offset: [0, -0.25] },
            { text: 'Špitálské pole', i18nKey: 'hospitalField', hexes: [[0,3], [1,3], [2,3], [3,3]], offset: [0.35, 0] }
        ],

        forces: {
            hussites: {
                commander: "Jan Žižka z Trocnova",
                units: [
                    {"type":"POLNI_OPEVNENI","col":7,"row":3},
                    {"type":"POLNI_OPEVNENI","col":7,"row":4},
                    {"type":"JAN_ZIZKA","col":9,"row":4},
                    {"type":"CEPNICI","col":8,"row":3},
                    {"type":"CEPNICI","col":8,"row":2},
                    {"type":"SUDLICNICI","col":8,"row":4},
                    {"type":"KUSINICI_HUSITI","col":9,"row":3}
                ],
                reinforcements: {
                    turn: 4,
                    units: [
                        {"type":"JAN_ZELIVSKY","col":10,"row":5},
                        {"type":"CEPNICI","col":10,"row":6},
                        {"type":"CEPNICI","col":11,"row":5},
                        {"type":"KUSINICI_HUSITI","col":11,"row":6}
                    ],
                    message: "Pražané jsou tu. Pošlete jejich cepníky či kušníky na jižní svah a obsazujte mezery u srubů."
                }
            },
            crusaders: {
                commander: "Heinrich z Isenburgu",
                units: [
                    {"type":"HEINRICH_ISENBURG","col":1,"row":3},
                    {"type":"TEZKY_RYTIR","col":0,"row":2},
                    {"type":"TEZKY_RYTIR","col":0,"row":3},
                    {"type":"TEZKY_RYTIR","col":0,"row":4},
                    {"type":"TEZKOODENCI","col":1,"row":2},
                    {"type":"TEZKOODENCI","col":1,"row":4},
                    {"type":"KUSNICI","col":2,"row":2},
                    {"type":"KUSNICI","col":2,"row":4},
                    {"type":"LEHKA_JIZDA","col":3,"row":5}
                ]
            }
        },

        phases: [
            {
                id: 1,
                name: "Útok na šíji",
                turnRange: [1,3],
                description: "Míšeňská a duryňská jízda se valí do úzkého hrdla šíje.",
                events: [
                    {
                        trigger: "turn_3",
                        message: "Hlídejte přístupy ke srubům. Pomoc z Prahy je očekávána."
                    }
                ]
            },
            {
                id: 2,
                name: "Boj o přístupy",
                turnRange: [4,6],
                description: "Pošlete pomoc z Prahy na jižní svah do boku útočníků.",
                events: []
            },
            {
                id: 3,
                name: "Závěr obrany",
                turnRange: [7,8],
                description: "Udržte šíji a zachraňte alespoň tři původní obránce.",
                events: []
            }
        ],

        victoryConditions: {
            primary: {
                type: 'survive',
                turns: 8,
                minUnitsPercent: 30,
                maneuver: 'slope',
                objectives: [
                    { id: 'neck', labelKey: 'vitkovNeck', count: 1, requireSteady: true,
                        positions: [[7,3], [7,4], [8,3], [8,4]],
                        description: 'Po posledním útoku zde musí zůstat alespoň jeden bojeschopný oddíl nebo srub.' },
                    { id: 'slope', labelKey: 'southSlope', count: 1, requireSteady: true,
                        positions: [[7,5], [7,6]],
                        description: 'Ukončete zde svůj tah s cepníky či kušníky z pražských posil. Pak mohou odejít.' }
                ],
                description: 'Ukončete tah s pražskou pomocí na jižním svahu. Po 8. kole držte šíji a zachraňte 3 ze 7 původních obránců.'
            },
            secondary: [
                { type: 'kill_commander', description: 'Vyřaďte nepřátelského velitele z bitvy' }
            ]
        },

        debriefing: {
            victory: "Vítkov jste ubránili. Historicky obrana výšiny pomohla uchovat spojení Prahy s okolím; obléhání ani válku tím ještě neukončila.",
            defeat: "Vítkov se nepodařilo ubránit. Prohra na výšině však není dobytím celé Prahy."
        },

        maxTurns: 8,
        playerFaction: 'hussites'
    },

    // ==========================================
    // BITVA 2.5: VYŠEHRAD (1. listopadu 1420)
    // ==========================================
    vysehrad_1420: {
        tacticalAdvice: "Na poli kostela nemusí stát vlastní oddíl; může zůstat prázdné. Rozhoduje nepřátelské obsazení při kontrole cíle, nikoli souvislé držení vlastní posádkou.",
        id: 'vysehrad_1420',
        mapRevision: 2,
        name: 'Bitva pod Vyšehradem',
        date: '1. listopadu 1420',
        type: 'relief_battle',
        difficulty: 4,
        description: 'Rozhodující husitské vítězství. Zikmund přichází pozdě a česká šlechta je pobita v úvozu pod Podolím.',
        historicalSignificance: "Porážka královského vojska umožnila převzetí Vyšehradu a oslabila Zikmundovo postavení v Čechách.",
        aiDoctrine: { charge: 'reckless', pursueRouted: true, flankSeeking: true, fearThreshold: 20 },

        briefing: {
            hussites: "Obléháte Vyšehrad. Posádka slíbila kapitulaci, pokud jí do dohodnuté lhůty nepřijde pomoc. Lhůta uplynula a Zikmundovo vojsko se blíží k pankráckým pozicím. Braňte příkopy i západní bok od Podolí.",
            crusaders: "Musíte prorazit k Vyšehradu a zachránit posádku! Česká šlechta útočí od Podolí, hlavní voj čelně."
        },

        mapSize: { width: 30, height: 25 },

        terrain: {
            town: [
                [5,5],
                [5,6],
                [5,7],
                [6,5],
                [6,6],
                [6,7],
                [7,5],
                [7,6],
                [7,7],
                [8,5],
                [8,6],
                [8,7],
                [9,5],
                [9,6],
                [9,7],
                [6,8],
                [7,8],
                [8,8],
                [9,8]
            ],
            plains: "default",
            trenches: [
                [12,12],
                [13,12],
                [14,12],
                [15,12],
                [16,12],
                [17,12],
                [18,12],
                [12,13],
                [13,13],
                [14,13],
                [15,13],
                [16,13],
                [17,13],
                [18,13],
                [13,14],
                [14,14],
                [15,14],
                [16,14],
                [17,14]
            ],
            church: [
                [15,13]
            ],
            slope: [
                [6,18],
                [6,19],
                [6,20],
                [7,18],
                [7,19],
                [7,20],
                [8,18],
                [8,19],
                [8,20],
                [9,18],
                [9,19],
                [9,20],
                [10,18],
                [10,19],
                [10,20],
                [7,21],
                [8,21],
                [9,21],
                [10,21]
            ],
            mud: [
                [4,21],
                [5,21],
                [4,22],
                [5,22],
                [6,22],
                [4,23],
                [5,23],
                [6,23],
                [7,23]
            ],
            forest: [
                [14,3],
                [14,4],
                [15,3],
                [15,4],
                [16,3],
                [16,4],
                [17,3],
                [17,4],
                [18,3],
                [18,4],
                [19,3],
                [19,4],
                [20,3],
                [20,4]
            ],
            water: [
                [0,0],
                [0,1],
                [0,2],
                [0,3],
                [0,4],
                [0,5],
                [0,6],
                [0,7],
                [0,8],
                [0,9],
                [0,10],
                [0,11],
                [0,12],
                [0,13],
                [0,14],
                [0,15],
                [0,16],
                [0,17],
                [0,18],
                [0,19],
                [0,20],
                [0,21],
                [0,22],
                [0,23],
                [0,24],
                [1,0],
                [1,1],
                [1,2],
                [1,3],
                [1,4],
                [1,5],
                [1,6],
                [1,7],
                [1,8],
                [1,9],
                [1,10],
                [1,11],
                [1,12],
                [1,13],
                [1,14],
                [1,15],
                [1,16],
                [1,17],
                [1,18],
                [1,19],
                [1,20],
                [1,21],
                [1,22],
                [1,23],
                [1,24],
                [2,0],
                [2,1],
                [2,2],
                [2,3],
                [2,4],
                [2,5],
                [2,6],
                [2,7],
                [2,8],
                [2,9],
                [2,10],
                [2,11],
                [2,12],
                [2,13],
                [2,14],
                [2,15],
                [2,16],
                [2,17],
                [2,18],
                [2,19],
                [2,20],
                [2,21],
                [2,22],
                [2,23],
                [2,24],
                [3,0],
                [3,1],
                [3,2],
                [3,3],
                [3,4],
                [3,5],
                [3,6],
                [3,7],
                [3,8],
                [3,9],
                [3,10],
                [3,11],
                [4,2],
                [5,2],
                [6,2],
                [7,2],
                [8,2],
                [9,2],
                [10,2],
                [11,2],
                [12,2],
                [13,2],
                [14,2],
                [15,2],
                [16,2],
                [17,2],
                [18,2],
                [19,2],
                [20,2],
                [21,2],
                [22,2],
                [23,2],
                [24,2],
                [25,2],
                [26,2],
                [27,2],
                [28,2],
                [29,2]
            ],
            road: [
                [15,24],
                [15,23],
                [15,22],
                [15,21],
                [15,20],
                [15,19],
                [15,18],
                [15,17],
                [15,16],
                [15,15]
            ],
            hills: [
                [4,4],
                [5,4],
                [6,4],
                [7,4],
                [8,4],
                [9,4],
                [10,4],
                [10,5],
                [10,6],
                [10,7],
                [5,8],
                [5,9],
                [6,9],
                [7,9],
                [8,9],
                [9,9]
            ]
        },

        mapLabels: [
            {
                text: "Vyšehrad",
                hexes: [
                    [6,5],
                    [7,6],
                    [8,7]
                ],
                offset: [-0.5,0]
            },
            {
                text: "Pankrácká pláň",
                i18nKey: "pankracPlain",
                hexes: [
                    [13,12],
                    [15,12],
                    [17,12],
                    [15,14]
                ],
                offset: [0,-0.35]
            },
            {
                text: "Podolský svah",
                i18nKey: "podoliSlope",
                hexes: [
                    [7,18],
                    [8,19],
                    [9,20]
                ],
                offset: [0.65,0]
            },
            {
                text: "Vltava",
                i18nKey: "vltava",
                hexes: [
                    [1,9],
                    [1,13],
                    [1,17]
                ]
            },
            {
                text: "Botič",
                i18nKey: "botic",
                hexes: [
                    [14,2],
                    [20,2]
                ]
            }
        ],

        forces: {
            hussites: {
                commander: "Hynek Krušina z Lichtenburka",
                units: [
                    {"type":"HYNEK_KRUSINA","col":15,"row":13},
                    {"type":"CEPNICI","col":13,"row":12},
                    {"type":"CEPNICI","col":14,"row":12},
                    {"type":"CEPNICI","col":15,"row":12},
                    {"type":"CEPNICI","col":16,"row":12},
                    {"type":"CEPNICI","col":17,"row":12},
                    {"type":"SUDLICNICI","col":12,"row":13},
                    {"type":"SUDLICNICI","col":18,"row":13},
                    {"type":"KUSINICI_HUSITI","col":14,"row":13},
                    {"type":"KUSINICI_HUSITI","col":16,"row":13},
                    {"type":"KUSINICI_HUSITI","col":15,"row":14},
                    {"type":"CEPNICI","col":8,"row":16},
                    {"type":"SUDLICNICI","col":9,"row":16},
                    {"type":"CEPNICI","col":14,"row":14},
                    {"type":"SUDLICNICI","col":16,"row":14},
                    {"type":"CEPNICI","col":15,"row":15},
                    {"type":"JIZDA_HUSITI","col":12,"row":15},
                    {"type":"JIZDA_HUSITI","col":18,"row":15}
                ]
            },
            crusaders: {
                commander: "Zikmund Lucemburský",
                units: [
                    {"type":"ZIKMUND","col":15,"row":22},
                    {"type":"TEZKY_RYTIR","col":15,"row":21},
                    {"type":"LEHKA_JIZDA","col":14,"row":21},
                    {"type":"LEHKA_JIZDA","col":13,"row":21},
                    {"type":"LEHKA_JIZDA","col":17,"row":21},
                    {"type":"TEZKOODENCI","col":14,"row":22},
                    {"type":"TEZKOODENCI","col":16,"row":22},
                    {"type":"LEHKA_JIZDA","col":12,"row":20},
                    {"type":"LEHKA_JIZDA","col":18,"row":20},
                    {"type":"KOPINICI","col":14,"row":23},
                    {"type":"KOPINICI","col":15,"row":23},
                    {"type":"KOPINICI","col":16,"row":23},
                    {"type":"HALAPARTNICI","col":13,"row":22},
                    {"type":"HALAPARTNICI","col":17,"row":22},
                    {"type":"KUSNICI","col":14,"row":24},
                    {"type":"KUSNICI","col":16,"row":24},
                    {"type":"KUSNICI","col":13,"row":24},
                    {"type":"KUSNICI","col":17,"row":24},
                    {"type":"TEZKY_RYTIR","col":8,"row":20},
                    {"type":"TEZKY_RYTIR","col":9,"row":20},
                    {"type":"TEZKY_RYTIR","col":10,"row":21},
                    {"type":"TEZKOODENCI","col":10,"row":20},
                    {"type":"TEZKOODENCI","col":9,"row":21},
                    {"type":"JINDRICH_PLUMOV","col":7,"row":20}
                ]
            }
        },

        reinforcements: {
            orebska_zaloha: {
                turn: 7,
                faction: 'hussites',
                message: 'Hynek Krušina nasazuje orebské cepníky z rezervy!',
                units: [
                    { type: 'CEPNICI', col: 14, row: 15 },
                    { type: 'CEPNICI', col: 16, row: 15 },
                    { type: 'SUDLICNICI', col: 15, row: 16 }
                ]
            },
            vysehradske_oddily: {
                turn: 8,
                faction: 'hussites',
                message: 'Jednotky uvolněné z obléhání Vyšehradu se připojují k bitvě!',
                units: [
                    { type: 'JIZDA_HUSITI', col: 15, row: 18 },
                    { type: 'JIZDA_HUSITI', col: 20, row: 18 }
                ]
            }
        },

        phases: [
            {
                id: 1,
                name: "Po vypršení lhůty",
                turnRange: [1,2],
                description: "Dohodnutá lhůta pro pomoc posádce vypršela; královské vojsko teprve nastupuje do bitvy.",
                events: [
                    {"trigger":"turn_1","message":"Lhůta vypršela. Vyšehradská posádka se podle dohody nemá zapojit do boje."},
                    {"trigger":"turn_2",message: "Podle dohody se vyšehradská posádka nemá zapojit do boje.", unitStatus: {
                            "type": "ZIKMUND",
                            "faction": "crusaders",
                            "texts": {
                                "alive": "Zikmund zůstává na bojišti. Podle dohody se vyšehradská posádka nemá zapojit do boje.",
                                "routing": "Zikmund prchá; nemůže přijímat rozkazy.",
                                "fallen": "Zikmund padl.",
                                "escaped": "Zikmund opustil bojiště."
                            }
                        }}
                ]
            },
            {
                id: 2,
                name: "Útok na pankrácká opevnění",
                turnRange: [3,4],
                description: "Uhři a Němci čelně útočí na husitské příkopy.",
                events: [
                    {
                        id: "trench_attack_msg",
                        trigger: "turn_3",
                        triggerBefore: "turn_5",
                        condition: {
                            type: "units_in_area",
                            faction: "crusaders",
                            area: {"minCol":10,"maxCol":20,"minRow":10,"maxRow":16},
                            minCount: 3
                        },
                        message: "Zkontrolujte nepřátelské oddíly u příkopů a jejich možnosti postupu."
                    },
                    {"trigger":"turn_3","type":"trench_bonus","text":"Připravené pozice poskytují +3 k obraně!"}
                ]
            },
            {
                id: 3,
                name: "Boční útok české šlechty",
                turnRange: [5,8],
                description: "Česká a moravská šlechta útočí od Podolí.",
                events: [
                    {
                        id: "plumov_warning",
                        trigger: "turn_4",
                        triggerBefore: "turn_7",
                        condition: {
                            type: "units_in_area",
                            faction: "crusaders",
                            area: {"minCol":4,"maxCol":10,"minRow":15,"maxRow":21},
                            minCount: 2
                        },
                        message: "Česká a moravská šlechta nastupuje od Podolí. Strmý přístup omezuje její jízdu."
                    },
                    {
                        id: "nobility_dismount_msg",
                        trigger: "turn_5",
                        triggerBefore: "turn_8",
                        condition: {
                            type: "units_in_area",
                            faction: "crusaders",
                            area: {"minCol":6,"maxCol":10,"minRow":18,"maxRow":23},
                            minCount: 2
                        },
                        message: "Strmý přístup ztěžuje postup jízdy. Hlídejte, kudy nepřítel postupuje."
                    },
                    {
                        id: "nobility_dismount_effect",
                        trigger: "turn_5",
                        triggerBefore: "turn_8",
                        condition: {
                            type: "units_in_area",
                            faction: "crusaders",
                            area: {"minCol":6,"maxCol":10,"minRow":18,"maxRow":23},
                            minCount: 2
                        },
                        type: "dismount",
                        faction: "crusaders",
                        text: "Jízda na svahu ztrácí bonus nárazu a část pohybu."
                    }
                ]
            },
            {
                id: 4,
                name: "Možnost protiútoku",
                turnRange: [7,9],
                description: "Zvažte protiútok podle stavu nepřítele. Sledujte příchod záloh.",
                events: [
                    {"trigger":"turn_7",message: "Zvažte protiútok a sledujte příchod záloh."},
                    {"trigger":"turn_8","message":"Jednotky z obléhání Vyšehradu se připojují k bitvě!"}
                ]
            },
            {
                id: 5,
                name: "Boj v úvozu",
                turnRange: [10,14],
                description: "Úvoz může ztížit ústup. Hlídejte průchod a prchající oddíly.",
                events: [
                    {
                        id: "nobility_trapped",
                        trigger: "turn_9",
                        triggerBefore: "turn_14",
                        condition: {
                            "type":"units_routing",
                            "faction":"crusaders",
                            "minCount":2,
                            "area":{"minCol":6,"maxCol":10,"minRow":18,"maxRow":23}
                        },
                        message: "V úvozu jsou prchající nepřátelské oddíly. Jejich další ústup a ztráty sledujte na mapě."
                    },
                    {
                        id: "massacre_event",
                        trigger: "turn_10",
                        triggerBefore: "turn_14",
                        condition: {
                            "type":"units_routing",
                            "faction":"crusaders",
                            "minCount":3,
                            "area":{"minCol":6,"maxCol":10,"minRow":18,"maxRow":23}
                        },
                        type: "massacre",
                        faction: "crusaders",
                        text: "Prchající oddíly v úvozu riskují další ztráty."
                    }
                ]
            },
            {
                id: 6,
                name: "Závěrečná kola",
                turnRange: [15,17],
                description: "Sledujte stav královského vojska a stále platný cíl obrany.",
                events: [
                    {
                        id: "retreat_order",
                        trigger: "turn_12",
                        triggerBefore: "turn_17",
                        condition: {"type":"faction_losses_percent","faction":"crusaders","percent":40},
                        message: "Hlídejte zbývající královské oddíly a jejich ústupové cesty.", unitStatus: {
                                "type": "ZIKMUND",
                                "faction": "crusaders",
                                "texts": {
                                    "alive": "Zikmund zůstává na bojišti. Hlídejte pohyb jeho oddílů.",
                                    "routing": "Zikmund prchá; nemůže přijímat rozkazy.",
                                    "fallen": "Zikmund padl.",
                                    "escaped": "Zikmund opustil bojiště."
                                }
                            }
                    },
                    {
                        trigger: "turn_17",
                        message: "Hlídejte cíl obrany pod Vyšehradem až do konce bitvy."
                    }
                ]
            }
        ],

        victoryConditions: {
            primary: {
                type: "hold_position",
                positions: [
                    [15,13]
                ],
                turns: 15,
                description: "Braňte kostel sv. Pankráce 15 celých kol: při kontrole na jeho poli nesmí být nepřítel."
            },
            secondary: [
                {"type":"destroy_percent","percent":50,"description":"Vyřaďte alespoň 50 % původních královských oddílů"},
                {"type":"kill_commander","description":"Vyřaďte všechny nepřátelské velitele z bitvy"}
            ]
        },

        specialMechanics: {
            capitulationAgreement: {
                description: 'Lhůta dohodnutá pro pomoc vyšehradské posádce vypršela',
                effect: 'no_vysehrad_sortie',
                note: 'Posádka do bitvy nezasáhne bez ohledu na průběh'
            },
            lateArrival: {
                description: 'Zikmund dorazil po vypršení dohodnuté lhůty',
                effect: 'no_pincer_movement'
            },
            terrainTrap: {
                description: 'Podolský svah - past pro těžkou jízdu',
                effect: 'cavalry_must_dismount',
                retreatBlocked: true,
                massacrePotential: true
            },
            noQuarterGiven: {
                description: 'Táboři a orebité nebrali zajatce',
                effect: 'routed_units_destroyed',
                exception: 'hussite_nobles_could_ransom',
                activeFromTurn: 10,
                requiresEvent: 'massacre_event',
                area: { minCol: 6, maxCol: 10, minRow: 18, maxRow: 23 }
            }
        },

        debriefing: {
            victory: "Vaše obrana pod Vyšehradem obstála. Historicky královské vojsko utrpělo těžkou porážku a Vyšehrad přešel do rukou husitů. Padla řada českých a moravských pánů včetně Jindřicha z Plumlova. Přesné součty ztrát jsou nejisté; Praha přitom ještě nebyla celá pod husitskou kontrolou.",
            defeat: "Obrana pod Vyšehradem v této partii neuspěla. Z toho neplyne, že Zikmund dorazil před dohodnutou lhůtou nebo že byla posádka automaticky zachráněna."
        },

        maxTurns: 17,
        playerFaction: 'hussites'
    },

    // ==========================================
    // BITVA: ŽATEC (10. září - 2. října 1421) - 2. křížová výprava
    // ==========================================
    zatec_1421: {
        id: 'zatec_1421',
        mapRevision: 3,
        name: 'Obrana Žatce',
        date: "září – 2. října 1421",

        type: 'defensive_battle',
        difficulty: 3,
        description: "Křižácká výprava obléhá město nad Ohří. Udržte opevnění, dokud se útočící vojsko nestáhne.",
        tacticalAdvice: 'Pošlete pěchotu či střelce přímo z města na uvolněné pole se štítem vlevo od města. Po tahu protivníka tam musí stát tentýž oddíl a nesmí prchat.',
        historicalSignificance: 'Neúspěch u Žatce nalomil 2. křížovou výpravu - bez jediné polní bitvy se Žižkou.',
        aiDoctrine: { charge: 'reckless', pursueRouted: false, flankSeeking: false, fearThreshold: 35,
            objectivePositions: [[8,4], [8,5], [8,6]] },

        briefing: {
            hussites: 'Žatec čelí opakovaným útokům. Připravte ve městě zálohu, vystřídejte stráž na ohroženém úseku hradeb a vydržte až do konce obléhání.',
            crusaders: 'Přisuňte děla pod ochranným krytem, rozbijte žateckou hradbu a vezměte město.'
        },

        mapSize: { width: 18, height: 11 },

        terrain: {
            // Město Žatec na ostrožně - hradby a zástavba (obrana)
            town: [
                [8,3],[9,3],[10,3],[11,3],[12,3],[13,3],[14,3],[15,3],
                [8,4],[9,4],[10,4],[11,4],[12,4],[13,4],[14,4],[15,4],
                [8,5],[9,5],[10,5],[11,5],[12,5],[13,5],[14,5],[15,5],
                [8,6],[9,6],[10,6],[11,6],[12,6],[13,6],[14,6],[15,6],
                [8,7],[9,7],[10,7],[11,7],[12,7],[13,7],[14,7],[15,7]
            ],
            // Řeka Ohře - obtéká ostrožnu ze tří stran (S, V, J), neprůchodná
            water: [
                [7,2],[8,2],[9,2],[10,2],[11,2],[12,2],[13,2],[14,2],[15,2],[16,2],
                [16,3],[16,4],[16,5],[16,6],[16,7],
                [7,8],[8,8],[9,8],[10,8],[11,8],[12,8],[13,8],[14,8],[15,8],[16,8]
            ],
            // Glacis před západní hradbou - útočníci ho přecházejí pomalu pod palbou
            slope: [
                [6,3],[7,3],[6,4],[7,4],[6,5],[7,5],[6,6],[7,6],[6,7],[7,7]
            ],
            plains: 'default'
        },

        mapLabels: [
            { text: 'Ohře', hexes: [[8,2], [10,2], [12,2], [14,2]], offset: [0, -0.15] },
            { text: 'Ohrožený úsek hradeb', i18nKey: 'threatenedWall', hexes: [[6,3], [6,5], [6,7]], offset: [-0.45, 0] },
            { text: 'Žatec', hexes: [[10,4], [12,5], [14,6]], offset: [0.35, 0] }
        ],

        forces: {
            hussites: {
                commander: 'Žatecký hejtman (jméno nedoloženo)',
                units: [
                    // Velitel obrany - bezejmenný žatecký hejtman, uvnitř města
                    { type: 'ZATECKY_HEJTMAN', col: 11, row: 5 },
                    // Západní hradba - hlavní obranná linie
                    { type: 'SUDLICNICI', col: 8, row: 3 },
                    { type: 'CEPNICI', col: 8, row: 4 },
                    { type: 'KUSINICI_HUSITI', col: 8, row: 5 },
                    { type: 'CEPNICI', col: 8, row: 6 },
                    { type: 'SUDLICNICI', col: 8, row: 7 },
                    // Druhá řada - dělo a palné zbraně (Žatec je měl)
                    { type: 'TARASNICE', col: 9, row: 4 },
                    { type: 'RUCNICARI', col: 9, row: 5 },
                    { type: 'KUSINICI_HUSITI', col: 9, row: 6 },
                    // Záloha
                    { type: 'CEPNICI', col: 10, row: 4 },
                    { type: 'KUSINICI_HUSITI', col: 10, row: 6 },
                    // Balanc: posílení obrany "pevnosti Slunce" (ratio bylo 0.46, neubránitelné)
                    { type: 'TARASNICE', col: 10, row: 5 },
                    { type: 'KUSINICI_HUSITI', col: 11, row: 6 }
                ]
            },
            crusaders: {
                commander: 'Erkinger ze Seinsheim',
                units: [
                    // VELITEL - Erkinger ze Seinsheim
                    { type: 'ERKINGER_SEINSHEIM', col: 2, row: 5 },
                    // Obléhací děla - bombardují hradbu
                    { type: 'HOUFNICE', col: 0, row: 4 },
                    { type: 'HOUFNICE', col: 0, row: 6 },
                    // Těžká jízda a pěchota - útok na hradby
                    { type: 'TEZKY_RYTIR', col: 1, row: 3 },
                    { type: 'TEZKY_RYTIR', col: 1, row: 4 },
                    { type: 'TEZKY_RYTIR', col: 1, row: 6 },
                    { type: 'TEZKY_RYTIR', col: 1, row: 7 },
                    { type: 'TEZKOODENCI', col: 2, row: 4 },
                    { type: 'TEZKOODENCI', col: 2, row: 6 },
                    { type: 'HALAPARTNICI', col: 3, row: 3 },
                    { type: 'HALAPARTNICI', col: 3, row: 7 },
                    { type: 'KOPINICI', col: 3, row: 4 },
                    { type: 'KOPINICI', col: 3, row: 6 },
                    { type: 'KUSNICI', col: 3, row: 5 }
                ]
            }
        },

        phases: [
            {
                id: 1,
                name: 'Obležení',
                turnRange: [1, 3],
                description: 'Křižáci obkličují Žatec a zahajují palbu z děl.',
                events: [
                    { trigger: 'turn_1', message: 'Křižácké vojsko obklíčilo Žatec. Děla pálí na hradby!' }
                ]
            },
            {
                id: 2,
                name: "Obrana přístupů",
                turnRange: [4, 8],
                description: "Doplňujte ohrožený úsek hradeb z městských záloh.",
                events: [
                    { trigger: 'turn_4', message: "Hlídejte ohrožený úsek hradeb.", unitStatus: {
                            "type": "ERKINGER_SEINSHEIM",
                            "faction": "crusaders",
                            "texts": {
                                "alive": "Erkinger ze Seinsheimu zůstává na bojišti. Hlídejte přístupy k městu.",
                                "routing": "Erkinger ze Seinsheimu prchá; nemůže přijímat rozkazy.",
                                "fallen": "Erkinger ze Seinsheimu padl.",
                                "escaped": "Erkinger ze Seinsheimu opustil bojiště."
                            }
                        } },
                    { trigger: 'turn_6', type: 'morale_boost', faction: 'hussites', modifier: 12, title: "Odhodlání obránců", text: "Morálka obránců roste. Využijte jejich odhodlání." }
                ]
            },
            {
                id: 3,
                name: "Krize výpravy",
                turnRange: [8, 12],
                description: "Zprávy z ležení oslabují morálku výpravy.",
                events: [
                    { trigger: 'turn_8', type: 'panic', faction: 'crusaders', level: 2, title: 'Požár ležení!', text: 'Křižácké ležení vzplálo! Hlad, spory knížat a falešná zpráva o blížícím se pražském vojsku lámou výpravu.' },
                    { id: 'zatec-final', trigger: 'turn_12', message: 'Poslední kolo. Střídání lze ještě stihnout. Po odpovědi protivníka musí na hradbě zůstat alespoň dva obránci.' }
                ]
            }
        ],

        victoryConditions: {
            primary: {
                type: 'survive',
                turns: 12,
                minUnitsPercent: 40,
                maneuver: 'rotation', town: { minCol: 9, maxCol: 15, minRow: 3, maxRow: 7 },
                objectives: [
                    { id: 'wall', labelKey: 'threatenedWall', count: 2, requireGuard: true, requireSteady: true,
                        positions: [[8,3], [8,4], [8,5], [8,6], [8,7]],
                        description: 'Obsaďte alespoň dvě pole se štítem pěchotou nebo střelci. Prchající obránci se nepočítají.' }
                ],
                description: 'Vystřídejte stráž z města a udržte ji přes tah nepřítele. Po 12. kole držte 2 z 5 polí hradby a zachraňte 6 ze 13 oddílů.'
            },
            secondary: [
                { type: 'kill_commander', description: 'Vyřaďte Erkingera ze Seinsheimu z bitvy' }
            ]
        },

        debriefing: {
            victory: "Žatec obstál. Historická výprava skončila ústupem; cenu vaší obrany ukazují výsledky bitvy.",
            defeat: 'Žatecká posádka nesplnila celý rozkaz. Výsledek této obrany sám o sobě nerozhoduje o osudu města.'
        },

        maxTurns: 12,
        playerFaction: 'hussites'
    },

    // ==========================================
    // BITVA: KUTNÁ HORA (21.-22. prosince 1421)
    // ==========================================
    kutna_hora_1421: {
        id: 'kutna_hora_1421',
        mapRevision: 2,
        factionNames: { crusaders: 'Zikmundovo vojsko' },
        name: 'Bitva u Kutné Hory',
        date: "21.–22. prosince 1421",

        type: 'breakout_battle',
        difficulty: 4,
        description: 'Žižka obklíčen přesilou u Kutné Hory po zradě měšťanů. Musí v noci prorazit vozovou hradbou!',
        historicalSignificance: "Úspěšný průlom obklíčení přes Kaňk ukázal význam soudržnosti houfu, vozů a palebné podpory.",

        briefing: {
            hussites: "Královské vojsko získalo Kutnou Horu a hrozí vám obklíčení. Připravte průlom přes Kaňk na severozápad ke Kolínu. Kryjte ustupující oddíly vozy a palbou.",
            crusaders: "Husité jsou v pasti! Obklíčili jsme je před městem. Zničte Žižkovu vozovou hradbu dříve, než unikne!"
        },

        mapSize: {"width":16,"height":15},

        mapLabels: [
            {
                text: "Kutná Hora",
                hexes: [
                    [12,13],
                    [13,12],
                    [14,13],
                    [15,12],
                    [12,12],
                    [13,11],
                    [14,12],
                    [15,11],
                    [12,11],
                    [13,10],
                    [14,11],
                    [15,10]
                ]
            },
            {
                text: "Kaňk",
                hexes: [
                    [5,3],
                    [6,3],
                    [7,3],
                    [8,3]
                ],
                offset: [0,-0.65]
            }
        ],

        terrain: {
            town: [
                [12,13],
                [13,12],
                [14,13],
                [15,12],
                [12,12],
                [13,11],
                [14,12],
                [15,11],
                [12,11],
                [13,10],
                [14,11],
                [15,10]
            ],
            hills: [
                [5,3],
                [5,4],
                [6,3],
                [6,4],
                [7,3],
                [7,4],
                [8,3],
                [8,4]
            ],
            road: [
                [8,7],
                [7,5],
                [6,5],
                [5,3],
                [4,3],
                [3,1],
                [2,1],
                [12,10],
                [11,8],
                [10,8],
                [9,6]
            ],
            forest: [
                [0,14],
                [1,13],
                [2,14],
                [0,13],
                [1,12],
                [2,13],
                [0,12],
                [1,11],
                [0,4],
                [1,3],
                [0,3],
                [1,2],
                [2,3],
                [14,4],
                [15,3],
                [14,3],
                [15,2],
                [15,1]
            ],
            plains: "default"
        },

        forces: {
            hussites: {
                commander: "Jan Žižka z Trocnova",
                units: [
                    {"type":"JAN_ZIZKA","col":8,"row":8},
                    {"type":"VOZOVA_HRADBA","col":7,"row":8},
                    {"type":"VOZOVA_HRADBA","col":8,"row":9},
                    {"type":"VOZOVA_HRADBA","col":9,"row":8},
                    {"type":"VOZOVA_HRADBA","col":7,"row":7},
                    {"type":"VOZOVA_HRADBA","col":9,"row":7},
                    {"type":"VOZOVA_HRADBA","col":7,"row":6},
                    {"type":"VOZOVA_HRADBA","col":8,"row":7},
                    {"type":"VOZOVA_HRADBA","col":9,"row":6},
                    {"type":"CEPNICI","col":7,"row":5},
                    {"type":"CEPNICI","col":9,"row":5},
                    {"type":"SUDLICNICI","col":8,"row":6},
                    {"type":"RUCNICARI","col":7,"row":9},
                    {"type":"RUCNICARI","col":9,"row":9},
                    {"type":"KUSINICI_HUSITI","col":6,"row":9},
                    {"type":"KUSINICI_HUSITI","col":10,"row":9}
                ]
            },
            crusaders: {
                commander: "Zikmund Lucemburský",
                units: [
                    {"type":"ZIKMUND","col":13,"row":10},
                    {"type":"TEZKY_RYTIR","col":6,"row":12},
                    {"type":"TEZKY_RYTIR","col":7,"row":11},
                    {"type":"TEZKY_RYTIR","col":8,"row":12},
                    {"type":"TEZKY_RYTIR","col":9,"row":11},
                    {"type":"LEHKA_JIZDA","col":5,"row":10},
                    {"type":"LEHKA_JIZDA","col":10,"row":11},
                    {"type":"KOPINICI","col":11,"row":8},
                    {"type":"KOPINICI","col":11,"row":7},
                    {"type":"KOPINICI","col":11,"row":6},
                    {"type":"HALAPARTNICI","col":12,"row":8},
                    {"type":"TEZKY_RYTIR","col":4,"row":9},
                    {"type":"TEZKY_RYTIR","col":4,"row":7},
                    {"type":"LEHKA_JIZDA","col":5,"row":7},
                    {"type":"FILIPPO_SCOLARI","col":6,"row":4},
                    {"type":"KOPINICI","col":6,"row":5},
                    {"type":"KOPINICI","col":7,"row":4},
                    {"type":"KOPINICI","col":8,"row":5},
                    {"type":"LEHKA_JIZDA","col":5,"row":3},
                    {"type":"LEHKA_JIZDA","col":9,"row":3},
                    {"type":"KUSNICI","col":10,"row":10},
                    {"type":"KUSNICI","col":6,"row":10},
                    {"type":"KUSNICI","col":10,"row":6}
                ]
            }
        },

        phases: [
            {
                id: 1,
                name: "Obklíčení",
                turnRange: [1,2],
                description: "Kutnohorští zradili! Křižáci svírají husity ze všech stran.",
                events: [
                    {
                        trigger: "turn_1",
                        message: "Kutnohorští horníci otevřeli Kolínskou bránu! Křižáci proudí do města - jste v obklíčení!"
                    },
                    {"trigger":"turn_2","message":"Připravte průlom přes Kaňk. Cíl ústupu ke Kolínu leží na severozápadě mapy."},
                    {"trigger":"turn_1","message":"Sevření se stahuje. Udržte houf pohromadě a nenechte si uzavřít cestu ke Kaňku."}
                ]
            },
            {
                id: 2,
                name: "Noční průlom",
                turnRange: [3,5],
                description: "Vojsko připravuje průlom z obklíčení pod ochranou vozů a palby.",
                events: [
                    {"trigger":"turn_3","message":"K průlomu! Střelci kryjí postup, vozy drží houf pohromadě."},
                    {"trigger":"turn_4","message":"Křižáci v nočním zmatku nedokáží koordinovat obranu!"}
                ]
            },
            {
                id: 3,
                name: "Ke Kolínu",
                turnRange: [6,8],
                description: "Ústupová cesta vede přes Kaňk na severozápad ke Kolínu.",
                events: [
                    {
                        trigger: "turn_6",
                        message: "Pokračujte přes Kaňk na severozápad ke Kolínu. Dostaňte oddíly do vyznačené únikové zóny."
                    },
                    {"trigger":"turn_8","message":"Dokončete ústup. O bezpečí houfu rozhodne počet oddílů, které skutečně uniknou."}
                ]
            }
        ],

        victoryConditions: {
            primary: {
                type: "escape",
                escapeZone: [
                    [2,2],
                    [2,1],
                    [3,1],
                    [3,0]
                ],
                unitsRequired: 5,
                zoneLabel: "↖ Kolín",
                zoneLabelKey: "towardKolin",
                alternative: { type: 'eliminate_field_army', survivingCommander: 'JAN_ZIZKA' },
                description: "Probijte se z obklíčení ke Kolínu (alespoň 5 jednotek). Alternativa: do konce bitvy rozbijte nepřátelskou polní armádu a zachraňte Žižku."
            },
            secondary: [
                {"type":"survive_commander","description":"Žižka musí přežít"},
                {"type":"save_wagons","count":4,"description":"Zachraňte alespoň 4 vozy"}
            ]
        },

        specialMechanics: {
            betrayal: {
                description: 'Kutnohorští měšťané zradili husity',
                effect: 'city_hostile',
                note: 'Město je v rukou nepřítele od začátku'
            },
            nightBreakout: {
                description: 'Noční průlom - snížená viditelnost',
                effect: 'reduced_enemy_accuracy',
                note: 'Od tahu 3: křižáci mají -20% přesnost střelby'
            },
            mobileFirearms: {
                description: 'Střelba z jedoucích vozů',
                effect: 'wagons_can_shoot_after_move',
                note: 'Historicky první použití palných zbraní za pohybu'
            }
        },

        debriefing: {
            victory: "Průlom se podařil! Zachráněné oddíly se vydávají ke Kolínu. Historicky Žižka unikl z obklíčení a na začátku ledna 1422 se vrátil do protiútoku.",
            defeat: "Nepodařilo se zachránit dost oddílů ani splnit alternativní cíl. Bitva končí porážkou.",
            victoryVariants: {
                fieldArmyEliminated: "Místo historického ústupu ke Kolínu jste na bojišti rozdrtili Zikmundovu polní armádu. Žižka přežil a důvod k průlomu zanikl. Je to alternativní vítězství: výsledek se od doloženého průběhu bitvy vědomě odchyluje.",
                enemyEliminated: "Vyhráli jste úplným vyřazením nepřítele. Historický průlom ke Kolínu tím tato partie nenapodobila; rozhodující bylo vítězství na bojišti."
            }
        },

        maxTurns: 8,
        playerFaction: 'hussites'
    },

    // ==========================================
    // BITVA: NĚMECKÝ BROD (8.-10. ledna 1422)
    // ==========================================
    nemecky_brod_1422: {
        id: 'nemecky_brod_1422',
        mapRevision: 2,
        factionNames: { crusaders: 'Zikmundovo vojsko' },
        name: 'Bitva u Německého Brodu',
        date: "8.–10. ledna 1422",

        type: 'pursuit_battle',
        difficulty: 2,
        description: 'Pronásledování ustupujícího Zikmundova vojska od Kutné Hory. Led na Sázavě se propadá pod těžkými vozy.',
        historicalSignificance: "Vyvrcholení zimního tažení: porážka ustupujícího vojska a zpustošení města. Součty ztrát a kořisti jsou nejisté.",

        briefing: {
            hussites: "Po ústupu od Kutné Hory a střetu u Habrů pronásledujete královské vojsko k Německému Brodu. Obsaďte městský přístup k mostu dříve, než nepřítel unikne přes Sázavu k Jihlavě. Led na řece představuje riskantní cestu.",
            crusaders: "Ustupujete od Habrů přes Německý Brod. Město leží před řekou: pokračujte přes Sázavu směrem k Jihlavě. Most je úzkým hrdlem; cesta po ledu je nebezpečná."
        },

        mapSize: { width: 16, height: 16 },

        mapLabels: [
            {
                text: "Německý Brod",
                hexes: [
                    [7,9],
                    [7,10],
                    [7,11],
                    [8,9],
                    [8,10],
                    [8,11],
                    [9,9],
                    [9,10],
                    [9,11]
                ],
                offset: [3,-1.5]
            },
            {
                text: "Sázava",
                hexes: [
                    [0,12],
                    [1,12],
                    [2,12],
                    [3,12],
                    [4,12],
                    [5,12],
                    [6,12],
                    [7,12],
                    [8,12],
                    [9,12],
                    [10,12],
                    [11,12],
                    [12,12],
                    [13,12],
                    [14,12],
                    [15,12]
                ]
            },
            {
                text: "Od Habrů",
                i18nKey: "fromHabry",
                hexes: [
                    [8,0],
                    [8,1]
                ],
                offset: [3,0]
            },
            {
                text: "K Jihlavě",
                i18nKey: "towardJihlava",
                hexes: [
                    [8,14],
                    [8,15]
                ],
                offset: [2,0]
            }
        ],

        terrain: {
            hills: [
                [3,1],
                [4,1],
                [5,1],
                [3,2],
                [4,2],
                [5,2]
            ],
            water: [
                [0,12],
                [1,12],
                [2,12],
                [3,12],
                [4,12],
                [5,12],
                [6,12],
                [7,12],
                [9,12],
                [10,12],
                [11,12],
                [12,12],
                [13,12],
                [14,12],
                [15,12]
            ],
            road: [
                [8,11],
                [8,12],
                [8,13],
                [8,0],
                [8,1],
                [8,2],
                [8,3],
                [8,4],
                [8,5],
                [8,6],
                [8,7],
                [8,8],
                [8,9],
                [8,10],
                [8,14],
                [8,15]
            ],
            forest: [
                [5,3],
                [6,3],
                [7,3],
                [9,3],
                [10,3],
                [11,3],
                [5,4],
                [6,4],
                [10,4],
                [11,4],
                [0,5],
                [1,5],
                [13,5],
                [14,5],
                [15,5],
                [13,6],
                [14,6]
            ],
            town: [
                [7,9],
                [7,10],
                [7,11],
                [8,9],
                [8,10],
                [8,11],
                [9,9],
                [9,10],
                [9,11]
            ],
            plains: "default"
        },

        forces: {
            hussites: {
                commander: 'Jan Žižka z Trocnova',
                units: [
                    // VELITEL - Žižka (již slepý na obě oči) - přichází ze severu
                    { type: 'JAN_ZIZKA', col: 8, row: 1 },
                    // Vozová hradba - hlavní síla
                    { type: 'VOZOVA_HRADBA', col: 7, row: 2 },
                    { type: 'VOZOVA_HRADBA', col: 8, row: 2 },
                    { type: 'VOZOVA_HRADBA', col: 9, row: 2 },
                    // Táborité - pěchota
                    { type: 'CEPNICI', col: 6, row: 3 },
                    { type: 'CEPNICI', col: 7, row: 3 },
                    { type: 'CEPNICI', col: 9, row: 3 },
                    { type: 'CEPNICI', col: 10, row: 3 },
                    { type: 'SUDLICNICI', col: 6, row: 4 },
                    { type: 'SUDLICNICI', col: 10, row: 4 },
                    // Střelci
                    { type: 'KUSINICI_HUSITI', col: 7, row: 4 },
                    { type: 'KUSINICI_HUSITI', col: 9, row: 4 },
                    { type: 'RUCNICARI', col: 8, row: 3 },
                    // Jízda - pronásledování (křídla)
                    { type: 'JIZDA_HUSITI', col: 4, row: 2 },
                    { type: 'JIZDA_HUSITI', col: 12, row: 2 }
                ]
            },
            crusaders: {
                commander: 'Filippo Scolari',
                units: [
                    // VELITEL - Scolari (velí ústupu, blíž k řece)
                    { type: 'FILIPPO_SCOLARI', col: 8, row: 9 },
                    // Uherská jízda - prchá k řece
                    { type: 'TEZKY_RYTIR', col: 7, row: 10 },
                    { type: 'TEZKY_RYTIR', col: 8, row: 10 },
                    { type: 'TEZKY_RYTIR', col: 9, row: 10 },
                    { type: 'LEHKA_JIZDA', col: 6, row: 9 },
                    { type: 'LEHKA_JIZDA', col: 10, row: 9 },
                    // Německá pěchota - zadní voj (blíž k husitům)
                    { type: 'KOPINICI', col: 7, row: 6 },
                    { type: 'KOPINICI', col: 8, row: 6 },
                    { type: 'KOPINICI', col: 9, row: 6 },
                    { type: 'HALAPARTNICI', col: 7, row: 7 },
                    { type: 'HALAPARTNICI', col: 9, row: 7 },
                    // Střelci - krytí ústupu
                    { type: 'KUSNICI', col: 8, row: 7 },
                    { type: 'KUSNICI', col: 10, row: 8 },
                    // Těžkoodění - stráž u mostu
                    { type: 'TEZKOODENCI', col: 7, row: 11 },
                    { type: 'TEZKOODENCI', col: 9, row: 11 }
                ]
            }
        },

        phases: [
            {
                id: 1,
                name: "Pronásledování od Kutné Hory",
                turnRange: [1,3],
                description: "Žižkovo vojsko pronásleduje ustupující křižáky.",
                events: [
                    {"trigger":"turn_1",message: "Tato mise navazuje na historické pronásledování od Kutné Hory. Proti vám stojí Scolariho zadní voj."},
                    {"trigger":"turn_2","message":"Křižáci zanechávají kořist po cestě. Nedejte se rozptýlit - ničte vojsko!"}
                ]
            },
            {
                id: 2,
                name: "Zadní voj před Brodem",
                turnRange: [4,6],
                description: "Po dřívějším střetu u Habrů kryje zadní voj přístup do Německého Brodu.",
                events: [
                    {"trigger":"turn_4","message":"Zadní voj se staví do cesty před Brodem. Prorazte k městu a mostu."},
                    {"trigger":"turn_5",message: "Sledujte, zda zadní voj drží pozice, nebo už ustupuje k řece."}
                ]
            },
            {
                id: 3,
                name: "Cesta přes Sázavu",
                turnRange: [7,9],
                description: "Hlídejte ústupové cesty přes most a zamrzlou Sázavu.",
                events: [
                    {"trigger":"turn_7",message: "Hlídejte ústupové cesty přes most a zamrzlou Sázavu."},
                    {"trigger":"turn_8",message: "Těžké oddíly na zamrzlé řece riskují ztráty."}
                ]
            },
            {
                id: 4,
                name: "Závěr pronásledování",
                turnRange: [10,12],
                description: "Dokončete průlom k městu a mostu.",
                events: [
                    {"trigger":"turn_10",message: "Zkontrolujte zbývající odpor i cestu k hlavnímu cíli.", forceStatus: {
                            "faction": "crusaders",
                            "kind": "field",
                            "texts": {
                                "ready": "Část královského vojska stále drží. Dokončete průlom k cíli.",
                                "routing": "Zbývající bojové oddíly nepřítele prchají. Hlídejte hlavní cíl.",
                                "absent": "Bojové oddíly nepřítele už na bojišti nejsou. Hlídejte hlavní cíl."
                            }
                        }},
                    {
                        trigger: "turn_12",
                        message: "Ústupová cesta vede přes řeku k Jihlavě. Vítězství závisí na splnění cíle této bitvy."
                    }
                ]
            }
        ],

        victoryConditions: {
            primary: {
                type: "breakthrough",
                positions: [
                    [7,11],
                    [8,11],
                    [9,11]
                ],
                count: 1,
                deadline: 9,
                zoneLabel: "↓ Brod",
                zoneLabelKey: "towardBrod",
                description: "Obsaďte městský přístup k mostu do kola 9, než vojsko unikne přes Sázavu"
            },
            secondary: [
                {"type":"kill_commander","target":"FILIPPO_SCOLARI","description":"Vyřaďte Filippa Scolariho z bitvy"},
                {"type":"fast_victory","maxTurns":10,"description":"Zvítězte do 10. kola"}
            ]
        },

        specialMechanics: {
            frozenRiver: {
                description: 'Zamrzlá Sázava - tenký led',
                effect: 'heavy_units_drown',
                note: 'Těžké jednotky (rytíři, vozy) riskují propadnutí při přechodu řeky'
            },
            pursuit: {
                description: 'Pronásledování - křižáci ustupují',
                effect: 'enemy_retreating',
                note: 'AI křižáků se snaží utéct přes řeku, ne bojovat'
            },
            bridgeBottleneck: {
                description: 'Most je úzký - jen 1 jednotka za tah',
                effect: 'bridge_limit',
                position: [8, 12]
            }
        },

        debriefing: {
            victory: "Dostihli jste ustupující vojsko u Brodu. Historicky následovalo dobytí a zpustošení města; ztráty v bitvě, při útěku a při násilí po dobytí nelze zaměňovat. Zprávy o propadajícím se ledu a množství kořisti je třeba číst s opatrností, ne jako přesné počítadlo této partie.", victoryVariants: {"enemyEliminated":"Vyhráli jste vyřazením nepřítele. Potřebný počet hlavních cílových polí však při vítězství obsazený nebyl."},
            defeat: "Městský přístup k mostu se nepodařilo včas zajistit. Pronásledování skončilo porážkou."
        },

        maxTurns: 12,
        playerFaction: 'hussites'
    },

    // ==========================================
    // BITVA: MOST (5. srpna 1421)
    // ==========================================
    most_1421: {
        id: 'most_1421',
        name: 'Bitva u Mostu',
        date: '5. srpna 1421',
        type: 'dual_objective_battle',
        difficulty: 4,
        description: "Pražské vojsko obléhá Most a Hněvín. Příchod protivníkových posil ohrožuje jeho postavení.",
        historicalSignificance: "Významná porážka pražského svazu. Neprokazuje, že bez Žižky či vozové hradby nemohli husité vítězit.",

        briefing: {
            hussites: 'Stačí splnit jeden cíl do konce 10. kola: obsadit obě zlatě označená pole Hněvína a držet je 2 kola, NEBO držet označenou městskou bránu 6 kol. Brána je na konci cesty před Mostem; obsazení městských polí nestačí. Držení se počítá na konci vašich tahů. Bonus získáte, pokud při vítězství současně ovládáte hrad i bránu.',
            crusaders: 'Držte hrad za každou cenu! Posily markraběte Fridricha jsou na cestě. Mostečtí vyrazí z brány a udeří husitům do boku.'
        },

        mapSize: { width: 18, height: 16 },

        mapLabels: [
            { text: 'Hrad Hněvín', i18nKey: 'hnevinCastle', hexes: [[8,0],[9,0],[10,0],[8,1],[9,1],[10,1]] },
            { text: 'Most', hexes: [[7,13],[8,13],[9,13],[10,13],[7,14],[8,14],[9,14],[10,14],[8,15],[9,15]] },
            { text: 'Klášter', i18nKey: 'monastery', hexes: [[8,7],[9,7]] },
            { text: 'Městská brána', i18nKey: 'mostGate', hexes: [[9,12]], offset: [0, -0.65] }
        ],

        terrain: {
            // Hrad Hněvín (sever) + Město Most (jih)
            town: [
                // Hrad Hněvín
                [8,0], [9,0], [10,0],
                [8,1], [9,1], [10,1],
                // Město Most
                [7,13], [8,13], [9,13], [10,13],
                [7,14], [8,14], [9,14], [10,14],
                [8,15], [9,15]
            ],
            // Svahy kopce
            hills: [
                [7,1], [11,1],
                [6,2], [7,2], [8,2], [9,2], [10,2], [11,2], [12,2],
                [6,3], [7,3], [8,3], [9,3], [10,3], [11,3], [12,3],
                [7,4], [8,4], [9,4], [10,4], [11,4]
            ],
            // Klášter - husitský tábor
            church: [
                [8,7], [9,7]
            ],
            // Cesta od brány (končí před městem)
            road: [
                [9,10], [9,11], [9,12]
            ],
            // Lesy po stranách
            forest: [
                [0,4], [1,4], [2,4],
                [0,5], [1,5], [2,5],
                [15,4], [16,4], [17,4],
                [15,5], [16,5], [17,5],
                [0,10], [1,10],
                [16,10], [17,10]
            ],
            plains: 'default'
        },

        forces: {
            hussites: {
                commander: 'Jan Želivský',
                units: [
                    // VELITEL - Želivský (u kláštera)
                    { type: 'JAN_ZELIVSKY', col: 9, row: 6 },
                    // Pěchota - připravena k útoku na hrad
                    { type: 'CEPNICI', col: 8, row: 5 },
                    { type: 'CEPNICI', col: 9, row: 5 },
                    { type: 'CEPNICI', col: 10, row: 5 },
                    { type: 'SUDLICNICI', col: 7, row: 5 },
                    { type: 'SUDLICNICI', col: 11, row: 5 },
                    { type: 'SUDLICNICI', col: 9, row: 4 },
                    // Střelci
                    { type: 'KUSINICI_HUSITI', col: 7, row: 6 },
                    { type: 'KUSINICI_HUSITI', col: 11, row: 6 },
                    { type: 'RUCNICARI', col: 8, row: 6 },
                    { type: 'RUCNICARI', col: 10, row: 6 },
                    // Obléhací zařízení
                    { type: 'HOUFNICE', col: 9, row: 7 },
                    // Vozy (málo užitečné na svahu)
                    { type: 'VOZOVA_HRADBA', col: 8, row: 8 },
                    { type: 'VOZOVA_HRADBA', col: 10, row: 8 }
                ]
            },
            crusaders: {
                commander: 'Fridrich IV. Bojovný',
                units: [
                    // HRADNÍ POSÁDKA (na hradě)
                    { type: 'KOPINICI', col: 8, row: 1 },
                    { type: 'KOPINICI', col: 10, row: 1 },
                    { type: 'KUSNICI', col: 9, row: 0 },
                    { type: 'KUSNICI', col: 9, row: 1 },
                    // MOSTECKÁ POSÁDKA (ve městě - vyjde v tahu 3)
                    // Přidány jako reinforcements
                ]
            }
        },

        reinforcements: {
            // Mostecká posádka - boční úder
            mostecka_posadka: {
                turn: 3,
                faction: 'crusaders',
                message: 'Mostecká hotovost vyráží z městské brány!',
                units: [
                    { type: 'KOPINICI', col: 9, row: 12 },
                    { type: 'KOPINICI', col: 8, row: 12 },
                    { type: 'KOPINICI', col: 10, row: 12 },
                    { type: 'TEZKY_RYTIR', col: 9, row: 13 }
                ]
            },
            // Míšeňská armáda - hlavní posily
            misenska_armada: {
                turn: 5,
                faction: 'crusaders',
                message: 'Míšeňská armáda markraběte Fridricha přichází ze severu!',
                units: [
                    { type: 'FRIDRICH_MISNENSKY', col: 9, row: 0 },
                    { type: 'TEZKY_RYTIR', col: 7, row: 0 },
                    { type: 'TEZKY_RYTIR', col: 8, row: 0 },
                    { type: 'TEZKY_RYTIR', col: 10, row: 0 },
                    { type: 'KOPINICI', col: 11, row: 0 },
                    { type: 'KOPINICI', col: 6, row: 0 },
                    { type: 'KOPINICI', col: 12, row: 0 },
                    { type: 'KUSNICI', col: 7, row: 1 },
                    { type: 'KUSNICI', col: 11, row: 1 }
                ]
            }
        },

        phases: [
            {
                id: 1,
                name: 'Obléhání',
                turnRange: [1, 2],
                description: 'Hrad Hněvín je na dosah. Posádka nabídla kapitulaci, ale Želivský odmítl.',
                events: [
                    { trigger: 'turn_1', message: "Rozhodněte se mezi držením Hněvína a blokováním městské brány.", unitStatus: {
                            "type": "JAN_ZELIVSKY",
                            "faction": "hussites",
                            "texts": {
                                "alive": "Želivský zůstává v boji. Držte Hněvín, nebo blokujte městskou bránu.",
                                "routing": "Jan Želivský prchá; nemůže přijímat rozkazy.",
                                "fallen": "Jan Želivský padl.",
                                "escaped": "Jan Želivský opustil bojiště."
                            }
                        } },
                    { trigger: 'turn_2', message: "Zkontrolujte obě cílová pole Hněvína a cestu k městské bráně." }
                ]
            },
            {
                id: 2,
                name: "Hrozba bočního úderu",
                turnRange: [3, 4],
                description: "Hlídejte městskou bránu. Zde je očekávána mostecká hotovost.",
                events: [
                    { trigger: 'turn_3', message: "Mostecká hotovost je očekávána u městské brány. Hlídejte bok." },
                    { trigger: 'turn_4', message: 'Musíte se rozhodnout - pokračovat v útoku na hrad, nebo se otočit?' }
                ]
            },
            {
                id: 3,
                name: "Očekávané posily",
                turnRange: [5, 7],
                description: "Míšeňská pomoc je očekávána ze severu.",
                events: [
                    { trigger: 'turn_5', message: "Míšeňská pomoc je očekávána ze severu. Kryjte severní přístupy." },
                    { trigger: 'turn_6', message: 'Útok na hrad je nyní velmi riskantní. Zvažte alternativní cíl.' },
                    { trigger: 'turn_5', message: "Hlídejte příchozí posily a morálku vlastních oddílů." }
                ]
            },
            {
                id: 4,
                name: 'Rozhodnutí',
                turnRange: [8, 10],
                description: 'Splňte alespoň jeden cíl, nebo čelíte porážce.',
                events: [
                    { trigger: 'turn_8', message: 'Čas se krátí! Držte bránu, nebo dobyjte hrad!' },
                    { trigger: 'turn_10', message: 'Poslední šance! Buď splníte cíl, nebo je vše ztraceno.' }
                ]
            }
        ],

        victoryConditions: {
            primary: {
                type: 'dual_objective',
                description: 'Do 10. kola: Hněvín 2 kola NEBO městská brána 6 kol',
                objectives: [
                    {
                        id: 'capture_castle',
                        labelKey: 'hnevinCastle',
                        type: 'capture_position',
                        positions: [[9,0], [9,1]],
                        holdTurns: 2,
                        description: 'Obsaď obě označená pole Hněvína a drž je 2 kola'
                    },
                    {
                        id: 'block_gate',
                        labelKey: 'mostGate',
                        type: 'capture_position',
                        positions: [[9,12]],
                        // Brána je 5 hexů od nejbližší jednotky (pohyb 2) - obsadit ji lze
                        // nejdřív v kole 3, při maxTurns 10 je tedy strop držení 8 kol
                        holdTurns: 6,
                        description: 'Obsaď označenou bránu na konci cesty před Mostem a drž ji 6 kol'
                    }
                ]
            },
            secondary: [
                { type: 'control_objectives', description: 'Ovládni hrad i bránu při splnění jednoho časového cíle' },
                { type: 'survive_commander', description: 'Želivský přežije' },
                { type: 'protect_artillery', description: 'Zachraň houfnici' },
                { type: 'max_losses', maxLosses: 5, description: 'Nejvýše 5 ztracených oddílů' }
            ]
        },

        specialMechanics: {
            weakCommander: {
                description: 'Želivský je kněz, ne voják',
                effect: 'reduced_aura',
                note: 'Menší velitelská aura, žádné bojové bonusy'
            },
            flanking: {
                description: 'Boční úder z města',
                effect: 'reinforcements_from_south',
                note: 'V tahu 3 vyrazí mostecká posádka z brány'
            },
            dualObjective: {
                description: 'Dva cíle - stačí splnit jeden',
                effect: 'alternative_victory',
                note: 'Dobyj hrad NEBO zablokuj bránu'
            }
        },

        debriefing: {
            victory: 'Pražské vojsko vyhrálo tento herní střet. Jde o alternativní výsledek; historické obléhání Mostu skončilo porážkou.',
            victoryVariants: {
                castleCaptured: 'Obsadili jste obě klíčové pozice Hněvína a udrželi je po požadovanou dobu. Vítězství přineslo dobytí hradu, nikoli současné ovládnutí městské brány. Jde o herní alternativu k historické porážce pražského vojska.',
                gateBlocked: 'Městskou bránu před Mostem jste udrželi zablokovanou po požadovanou dobu. Tento cíl přinesl vítězství; dobytí Hněvína se tím neprohlašuje. Jde o herní alternativu k historické porážce pražského vojska.',
                bothControlled: 'Splnili jste jeden časový cíl a při vítězství současně obsadili obě klíčové pozice Hněvína i městskou bránu. Získáváte také bonus za ovládnutí obou lokalit. Jde o herní alternativu k historické porážce pražského vojska.'
            },
            defeat: "Žádný hlavní cíl jste nesplnili včas. Stejně jako historicky skončilo obléhání porážkou pražského vojska."
        },

        maxTurns: 10,
        playerFaction: 'hussites'
    },

    // ==========================================
    // BITVA 3: ÚSTÍ NAD LABEM (16. června 1426)
    // ==========================================
    usti_1426: {
        id: 'usti_1426',
        mapRevision: 3,
        factionNames: { crusaders: 'Sasové a Míšeňané' },
        name: 'Bitva u Ústí nad Labem',
        date: '16. června 1426',
        type: 'field_battle',
        difficulty: 2,
        description: "Spojená husitská vojska brání vozové postavení na Běhání proti vojsku přicházejícímu na pomoc Ústí.",
        tacticalAdvice: 'Od 8. kola se protivník po ztrátě tří oddílů stahuje. Vyrazit můžete i dřív. Na stejném křídle spojte cepníky či sudličníky s jízdou. Vyřazení znamená zničení nebo útěk z mapy.',
        historicalSignificance: "Výrazné vítězství husitských svazů. Kronikářské údaje o nepatrných vlastních a obrovských nepřátelských ztrátách vyžadují kritické čtení.",

        aiDoctrine: { withdrawal: { fromTurn: 8, losses: 3, target: [2,5], order: 'flank' } },

        briefing: {
            hussites: 'Z návrší Na Běhání kryjete obléhání Ústí. Odrazte nápor Sasů a Míšeňanů palbou od vozů. Poté udeřte pěchotou a jízdou kolem jednoho konce potoka.',
            crusaders: 'Prorazte husitské opevnění a osvoboďte obležené Ústí nad Labem. Vrchní velení má kondotiér Boso z Vitzthumu.'
        },

        mapSize: { width: 22, height: 14 },

        terrain: {
            // Návrší Na Běhání (kóta 212)
            hills: [
                [14,4], [15,4], [16,4], [17,4], [18,4],
                [14,5], [15,5], [16,5], [17,5], [18,5],
                [14,6], [15,6], [16,6], [17,6], [18,6],
                [15,7], [16,7], [17,7]
            ],
            // Chabařovický potok pod svahem (po bitvě prý celý rudý krví)
            water: [
                [10,3], [11,4], [12,5], [11,6], [10,7]
            ],
            // Cesta od Chabařovic
            road: [
                [0,5], [1,5], [2,5], [3,5], [4,5], [5,5]
            ],
            plains: 'default'
        },

        mapLabels: [
            { text: 'Na Běhání', hexes: [[14,4], [16,5], [18,6]] },
            { text: 'Ústí nad Labem', hexes: [[20,5], [21,5], [20,6], [21,6]], offset: [-0.25, 0] }
        ],

        forces: {
            hussites: {
                commander: 'Prokop Holý',
                units: [
                    // VELITEL - Prokop Holý
                    { type: 'PROKOP_HOLY', col: 17, row: 5 },
                    // Dvojitá vozová hradba - vnější linie (první pás)
                    { type: 'VOZOVA_HRADBA', col: 14, row: 4 },
                    { type: 'VOZOVA_HRADBA', col: 14, row: 5 },
                    { type: 'VOZOVA_HRADBA', col: 14, row: 6 },
                    // Vnitřní linie (druhý pás)
                    { type: 'VOZOVA_HRADBA', col: 16, row: 4 },
                    { type: 'VOZOVA_HRADBA', col: 16, row: 5 },
                    { type: 'VOZOVA_HRADBA', col: 16, row: 6 },
                    // Pěchota mezi vozy
                    { type: 'CEPNICI', col: 15, row: 4 },
                    { type: 'CEPNICI', col: 15, row: 6 },
                    { type: 'SUDLICNICI', col: 15, row: 5 },
                    // Střelci za vnitřní linií
                    { type: 'KUSINICI_HUSITI', col: 17, row: 4 },
                    { type: 'KUSINICI_HUSITI', col: 17, row: 6 },
                    { type: 'RUCNICARI', col: 18, row: 5 },
                    // Dělostřelectvo - houfnice a tarasnice
                    { type: 'HOUFNICE', col: 18, row: 4 },
                    { type: 'TARASNICE', col: 17, row: 7 },
                    { type: 'TARASNICE', col: 18, row: 6 },
                    // Jízda - křídla a těžké družiny husitské šlechty
                    { type: 'JIZDA_HUSITI', col: 13, row: 5 },
                    { type: 'JIZDA_HUSITI', col: 13, row: 7 },
                    { type: 'SLECHTICKA_JIZDA_HUSITI', col: 13, row: 3 },
                    { type: 'SLECHTICKA_JIZDA_HUSITI', col: 13, row: 8 }
                ]
            },
            crusaders: {
                commander: 'Boso z Vitzthumu',
                units: [
                    // VELITEL - kondotiér Boso z Vitzthumu (vrchní polní velení, padl). Fridrich Bojovný výpravu zorganizoval, ale bitvy se neúčastnil.
                    { type: 'BOSO_VITZTHUM', col: 2, row: 5 },
                    // Saská a míšeňská jízda - hlavní útočná síla
                    { type: 'TEZKY_RYTIR', col: 3, row: 4 },
                    { type: 'TEZKY_RYTIR', col: 3, row: 5 },
                    { type: 'TEZKY_RYTIR', col: 3, row: 6 },
                    { type: 'TEZKOODENCI', col: 4, row: 4 },
                    { type: 'TEZKOODENCI', col: 4, row: 6 },
                    // Pěchota
                    { type: 'HALAPARTNICI', col: 1, row: 4 },
                    { type: 'HALAPARTNICI', col: 1, row: 6 },
                    { type: 'KOPINICI', col: 0, row: 4 },
                    { type: 'KOPINICI', col: 0, row: 6 },
                    // Střelci
                    { type: 'KUSNICI', col: 2, row: 3 },
                    { type: 'KUSNICI', col: 2, row: 7 },
                    { type: 'LUCISTNICI', col: 1, row: 3 },
                    { type: 'LUCISTNICI', col: 1, row: 7 },
                    // Lehká jízda
                    { type: 'LEHKA_JIZDA', col: 5, row: 5 }
                ]
            }
        },

        phases: [
            {
                id: 1,
                name: 'Křižácký útok',
                turnRange: [1, 4],
                description: 'Němci útočí v parném vedru.',
                events: [
                    { trigger: 'turn_1', message: 'Protiútok bude potřebovat jízdu. Stáhněte alespoň část jezdců za vozy.' },
                    { trigger: 'turn_2', message: "Sledujte dojezd nepřátelské jízdy a přístupy do svahu.", forceStatus: {
                            "faction": "crusaders",
                            "kind": "cavalry",
                            "texts": {
                                "ready": "Část nepřátelské jízdy stále drží. Hlídejte její dojezd.",
                                "routing": "Zbývající nepřátelská jízda prchá. Hlídejte ostatní oddíly.",
                                "absent": "Nepřátelská jízda už na bojišti není. Hlídejte ostatní oddíly."
                            }
                        } }
                ]
            },
            {
                id: 2,
                name: "Palebná postavení",
                turnRange: [5, 8],
                description: "Využijte dostřel střelců a kryt vozové hradby.",
                events: []
            },
            {
                id: 3,
                name: "Závěrečný odpor",
                turnRange: [9, 12],
                description: "Hlídejte zbývající odpor i prchající oddíly.",
                events: [
                    { trigger: 'turn_9', message: "Hlídejte zbývající odpor a prchající nepřátelské oddíly.", forceStatus: {
                            "faction": "crusaders",
                            "kind": "field",
                            "texts": {
                                "ready": "Část nepřátelských oddílů stále drží. Nepolevujte.",
                                "routing": "Zbývající bojové oddíly nepřítele prchají. Hlídejte hlavní cíl.",
                                "absent": "Bojové oddíly nepřítele už na bojišti nejsou. Hlídejte hlavní cíl."
                            }
                        } },
                    { trigger: 'turn_11', message: "Zprávy o osudu zajatců se rozcházejí. Pro výpad spojte jízdu a pěchotu na jednom křídle." }
                ]
            }
        ],

        victoryConditions: {
            primary: {
                type: 'flank_attack', percent: 50,
                objectives: [
                    { id: 'north', labelKey: 'northWing', count: 2, requireSteady: true,
                        positions: [[8,1], [9,1], [10,1], [8,2], [9,2], [10,2]],
                        description: 'Severní cesta kolem potoka. Pošlete sem pěchotu pro boj zblízka i jízdu, nebo oba oddíly veďte druhou cestou.' },
                    { id: 'south', labelKey: 'southWing', count: 2, requireSteady: true,
                        positions: [[8,8], [9,8], [10,8], [8,9], [9,9], [10,9]],
                        description: 'Jižní cesta kolem potoka. Pošlete sem pěchotu pro boj zblízka i jízdu, nebo oba oddíly veďte druhou cestou.' }
                ],
                description: 'Do konce 12. kola vyřaďte 8 z 15 nepřátelských oddílů a současně mějte na jednom křídle pěchotu pro boj zblízka i jízdu.'
            },
            secondary: [
                { type: 'destroy_percent', percent: 75, description: 'Vyřaďte alespoň 12 z 15 nepřátelských oddílů' }
            ]
        },

        specialMechanics: {
            noQuarterGiven: {
                description: 'Herní zkratka pro tvrdost boje. Zprávy o zajatcích se rozcházejí.',
                effect: 'routed_units_destroyed',
                exception: 'pážata a štítonoši, kteří se boje nezúčastnili, byli ušetřeni'
            }
        },

        debriefing: {
            victory: "Nepřátelskou polní armádu jste porazili. Vaše ztráty ukazují statistiky bitvy; historické zprávy o padlých a zajatcích najdete níže.",
            defeat: 'U Ústí se nepodařilo splnit podmínku vítězství nad polní armádou. Tento výsledek sám neříká, zda byla vozová hradba prolomena.'
        },

        maxTurns: 12,
        playerFaction: 'hussites'
    },

    // ==========================================
    // BITVA: TACHOV (3.-4. srpna 1427)
    // ==========================================
    tachov_1427: {
        id: 'tachov_1427',
        mapRevision: 2,
        name: 'Bitva u Tachova',
        date: "3.–4. srpna 1427",

        type: 'pursuit_battle',
        difficulty: 1,
        description: 'Křižáci ustupují od Stříbra. Přiveďte dělo před zavřené brány Tachova a zajistěte předpolí.',
        tacticalAdvice: 'Vyrazte s dělem včas. Pomalejší houfnice dostřelí i ze zadní řady. Nechte jí volnou cestu a pošlete pěchotu před ni.',
        historicalSignificance: "Neúspěch další výpravy proti husitům. Ústup polního vojska předcházel samostatnému dobývání Tachova a hradu.",
        aiDoctrine: { charge: 'cautious', pursueRouted: false, flankSeeking: false, fearThreshold: 50 },

        briefing: {
            hussites: 'Od Stříbra táhneme v patách křižákům. Brány Tachova jsou zavřené. I když se výprava rozprchne, musíme připravit obléhání. Dostaňte dělo na dostřel a zajistěte předpolí.',
            crusaders: 'Husité se blíží! Vaše vojsko je demoralizované po neúspěšném obléhání Stříbra. Pokuste se zorganizovat obranu, nebo ustupte k bavorským hranicím.'
        },

        mapSize: { width: 22, height: 14 },

        terrain: {
            // Město Tachov
            town: [
                [16,5], [17,5], [16,6], [17,6]
            ],
            // Vrch u Tachova (pozice křižáckého velení)
            hills: [
                [18,4], [19,4], [18,5], [19,5]
            ],
            // Šumavské hvozdy směrem k Bavorsku
            forest: [
                [19,0], [20,0], [21,0],
                [19,1], [20,1], [21,1],
                [20,2], [21,2],
                [19,11], [20,11], [21,11],
                [19,12], [20,12], [21,12],
                [20,13], [21,13]
            ],
            // Cesta od Stříbra (západ)
            road: [
                [0,6], [1,6], [2,6], [3,6], [4,6], [5,6], [6,6], [7,6], [8,6], [9,6], [10,6], [11,6], [12,6]
            ],
            // Cesta k Bavorsku (východ) - úniková trasa
            road2: [
                [19,6], [20,6], [21,6]
            ],
            // Křižácký tábor severně od města (pláně)
            plains: 'default'
        },

        // Speciální hexy pro únik
        escapeZone: [[20,6], [21,6], [20,5], [21,5], [20,7], [21,7]],

        mapLabels: [
            { text: 'Brány Tachova', i18nKey: 'tachovGates', hexes: [[16,5], [17,5], [16,6], [17,6]], offset: [0.25, 0] },
            { text: 'K Bavorsku', i18nKey: 'towardBavaria', hexes: [[20,6], [21,6]] },
            { text: 'Od Stříbra', i18nKey: 'fromStribro', hexes: [[0,6], [1,6]] },
            { text: 'Vrch', i18nKey: 'hill', hexes: [[18,4], [19,4]] }
        ],

        forces: {
            hussites: {
                commander: 'Prokop Holý',
                units: [
                    // VELITEL - Prokop Holý
                    { type: 'PROKOP_HOLY', col: 3, row: 6 },
                    // Táborité - hlavní síla
                    { type: 'VOZOVA_HRADBA', col: 2, row: 5 },
                    { type: 'VOZOVA_HRADBA', col: 2, row: 6 },
                    { type: 'VOZOVA_HRADBA', col: 2, row: 7 },
                    { type: 'CEPNICI', col: 3, row: 5 },
                    { type: 'CEPNICI', col: 3, row: 7 },
                    { type: 'SUDLICNICI', col: 4, row: 5 },
                    { type: 'SUDLICNICI', col: 4, row: 7 },
                    // Sirotci
                    { type: 'CEPNICI', col: 1, row: 6 },
                    { type: 'SUDLICNICI', col: 1, row: 5 },
                    // Střelci
                    { type: 'KUSINICI_HUSITI', col: 1, row: 7 },
                    { type: 'RUCNICARI', col: 0, row: 6 },
                    // Dělostřelectvo
                    { type: 'HOUFNICE', col: 4, row: 4 },
                    { type: 'TARASNICE', col: 0, row: 7 },
                    // Pražané
                    { type: 'PAVEZNICI', col: 4, row: 6 },
                    // Jízda - pronásledování
                    { type: 'JIZDA_HUSITI', col: 5, row: 4 },
                    { type: 'JIZDA_HUSITI', col: 5, row: 8 }
                ]
            },
            crusaders: {
                commander: 'Ota z Ziegenheimu',
                units: [
                    // Křižácké velení na vrchu - demoralizované
                    { type: 'TEZKY_RYTIR', col: 18, row: 4 },
                    { type: 'TEZKY_RYTIR', col: 19, row: 4 },
                    // Hlavní síla v táboře severně od Tachova
                    { type: 'TEZKOODENCI', col: 15, row: 3 },
                    { type: 'TEZKOODENCI', col: 16, row: 3 },
                    { type: 'KOPINICI', col: 14, row: 4 },
                    { type: 'KOPINICI', col: 14, row: 5 },
                    { type: 'HALAPARTNICI', col: 15, row: 4 },
                    // Angličtí lučištníci kardinála Beauforta
                    { type: 'LUCISTNICI', col: 17, row: 3 },
                    { type: 'LUCISTNICI', col: 18, row: 3 },
                    // Lehká jízda - průzkum
                    { type: 'LEHKA_JIZDA', col: 13, row: 5 },
                    { type: 'LEHKA_JIZDA', col: 13, row: 7 },
                    // Jízda Jindřicha z Plavna (vrátila se bez boje)
                    { type: 'TEZKY_RYTIR', col: 12, row: 6 },
                    // Oddíly plzeňského landfrýdu
                    { type: 'KUSNICI', col: 14, row: 6 },
                    { type: 'KUSNICI', col: 15, row: 5 },
                    // Početní převaha kruciáty je na mapě komprimovaná, ale už
                    // tvoří skutečnou masu, která se po zlomu pověsti dává na útěk.
                    { type: 'KOPINICI', col: 12, row: 2 },
                    { type: 'HALAPARTNICI', col: 13, row: 2 },
                    { type: 'KOPINICI', col: 14, row: 2 },
                    { type: 'HALAPARTNICI', col: 15, row: 2 },
                    { type: 'KOPINICI', col: 16, row: 2 },
                    { type: 'HALAPARTNICI', col: 17, row: 2 },
                    { type: 'KOPINICI', col: 18, row: 2 },
                    { type: 'LEHKA_JIZDA', col: 12, row: 8 },
                    { type: 'KUSNICI', col: 13, row: 8 },
                    { type: 'KUSNICI', col: 14, row: 8 },
                    { type: 'KUSNICI', col: 15, row: 8 },
                    { type: 'TEZKOODENCI', col: 16, row: 8 },
                    { type: 'TEZKOODENCI', col: 17, row: 8 },
                    { type: 'TEZKOODENCI', col: 18, row: 8 }
                ]
            }
        },

        phases: [
            {
                id: 1,
                name: 'Husitský pochod',
                turnRange: [1, 2],
                description: 'Husité postupují od Stříbra. Křižáci vysílají jízdu, aby zpomalila postup.',
                events: [
                    { trigger: 'turn_1', message: 'Od Stříbra k Tachovu! Vydejte dělu rozkaz k pochodu. Jízdní hlídku můžete vyslat napřed do konce 4. tahu.' },
                    // Zadní voj první kola kryje ústup. Hráč tak skutečně
                    // narazí na odpor, ne pouze na oddíly prchající od prvního tahu.
                    { id: 'tachov-rear-guard', trigger: 'turn_1', type: 'ai_stance', mode: 'defensive', untilTurn: 4 },
                    { trigger: 'turn_2', type: 'panic', faction: 'crusaders', level: 1, text: 'V zadním voji výpravy se šíří zmatek. Pozor na jízdu před městem.' }
                ]
            },
            {
                id: 2,
                name: 'Panika v táboře',
                turnRange: [3, 5],
                description: 'Strach se šíří křižáckým táborem. Jednotky začínají dezertovat.',
                events: [
                    { trigger: 'turn_3', type: 'panic', faction: 'crusaders', level: 2, text: 'Strach se šíří od zadního voje do ležení.' },
                    { trigger: 'turn_4', message: 'Kardinál Beaufort se pokouší shromáždit vojsko. Končí čas pro jízdní průzkum.' },
                    { trigger: 'turn_5', type: 'panic', faction: 'crusaders', level: 3, text: 'Velení výpravy ztrácí nad vojskem kontrolu. Brány města zůstávají zavřené.' }
                ]
            },
            {
                id: 3,
                name: 'Útěk k Bavorsku',
                turnRange: [6, 10],
                description: 'Cesta k Tachovu se uvolňuje. Připravte obléhání.',
                events: [
                    { trigger: 'turn_6', type: 'rout', faction: 'crusaders', text: 'Polní vojsko výpravy se rozpadá. Posádka za branami dál drží Tachov.' },
                    { id: 'tachov-approach', trigger: 'turn_7', message: 'Před branami Tachova zbývá připravit obléhání.' }
                ]
            }
        ],

        specialMechanics: {
            // Křižáci se snaží uprchnout
            pursuit: true,
            escapeTarget: { col: 21, row: 6 },
            // Demoralizace - křižáci mají sníženou morálku
            startingMorale: {
                crusaders: 40  // Křižáci začínají s nízkou morálkou
            }
        },

        victoryConditions: {
            primary: {
                type: 'prepare_siege',
                description: 'Do 10. tahu přiveďte dělo před Tachov a zajistěte předpolí dvěma oddíly pěchoty nebo střelců. Oba úkoly splňte současně na konci svého tahu.',
                objectives: [
                    { id: 'battery', labelKey: 'siegeGun', count: 1, positions: [[13,5], [13,6], [13,7]],
                        howitzerOnly: [[12,5], [12,6], [12,7]],
                        description: 'Na pole 1 postavte tarasnici nebo houfnici. Ze zadní řady 1H dostřelí jen houfnice.' },
                    { id: 'screen', labelKey: 'siegeGuard', count: 2,
                        positions: [[14,5], [14,6], [14,7], [15,5], [15,6], [15,7]],
                        description: 'Na dvou polích se štítem 2 držte pěchotu nebo střelce. Jízda ani vozy se nepočítají.' }
                ]
            },
            secondary: [
                { id: 'scout', type: 'scout_position', mapMarker: true, byTurn: 4,
                    positions: [[11,5], [11,6], [11,7], [12,5], [12,6], [12,7]],
                    description: 'Po stopě zadního voje. Do 4. tahu včetně ukončete vlastní tah s jízdou na jednom z polí ◇.' },
                { type: 'no_losses', description: 'Šetrný hejtman. Zvítězte bez ztráty vlastního oddílu.' }
            ]
        },

        debriefing: {
            victory: 'Dělo je na místě a předpolí drží naši. Obléhání může začít. Husité dobyli město 11. srpna 1427 a posádka hradu kapitulovala 14. srpna.',
            defeat: 'Před zavřenými branami Tachova jste nedokázali připravit dělo s dostatečným krytím.'
        },

        maxTurns: 10,
        playerFaction: 'hussites'
    },

    // ==========================================
    // BITVA: NISA (18. března 1428) - Spanilá jízda do Slezska
    // ==========================================
    nisa_1428: {
        id: 'nisa_1428',
        mapRevision: 2,
        name: 'Bitva u Nisy',
        date: "březen 1428",

        type: 'assault_battle',
        difficulty: 2,
        description: 'Slezské vojsko čeká před hradbami Nisy. Veďte útok proti jeho polnímu šiku.',
        tacticalAdvice: 'Prvních pět kol obránci drží postavení. Přibližte pěchotu, za ní střelce a děla. Od 6. kola může soupeř vyrazit proti vám.',
        historicalSignificance: "Střet ve slezském tažení roku 1428. Polní vítězství před Nisou neznamená dobytí jejího opevněného jádra.",

        briefing: {
            hussites: 'Vojsko vratislavského biskupa čeká před Nisou. Vyrazte včas a porazte je do deseti kol. Obsazení předměstí je dobrovolné.',
            crusaders: 'Husité táhnou na Nisu! Shromážděte sedláky a měšťany k obraně. Město musí být ubráněno za každou cenu!'
        },

        mapSize: { width: 20, height: 14 },

        terrain: {
            // Město Nisa (hradby na východě)
            town: [
                [16,5], [17,5], [18,5],
                [16,6], [17,6], [18,6],
                [16,7], [17,7], [18,7]
            ],
            // Předměstí (mezi husity a městem)
            church: [
                [13,5], [14,5], [13,6], [14,6]
            ],
            // Řeka Nisa (pod městem)
            water: [
                [15,9], [16,9], [17,9], [18,9], [19,9],
                [16,10], [17,10], [18,10], [19,10],
                [17,11], [18,11], [19,11]
            ],
            // Cesta od západu (odkud přicházejí husité)
            road: [
                [0,6], [1,6], [2,6], [3,6], [4,6], [5,6], [6,6], [7,6], [8,6]
            ],
            // Lesy kolem
            forest: [
                [0,0], [1,0], [2,0],
                [0,1], [1,1],
                [0,12], [1,12], [2,12],
                [0,13], [1,13], [2,13]
            ],
            // Kopce na severu
            hills: [
                [10,0], [11,0], [12,0],
                [10,1], [11,1], [12,1]
            ],
            plains: 'default'
        },

        mapLabels: [
            { text: 'Nisa', hexes: [[16,5], [17,5], [18,5], [16,6], [17,6], [18,6]] },
            { text: 'Předměstí', i18nKey: 'suburb', hexes: [[13,5], [14,5], [13,6], [14,6]] },
            { text: 'Řeka Nisa', i18nKey: 'nysaRiver', hexes: [[16,9], [17,9], [18,9]] }
        ],

        forces: {
            hussites: {
                commander: 'Prokop Holý',
                units: [
                    // Sirotci pod Velkem z Březnice
                    { type: 'VOZOVA_HRADBA', col: 3, row: 5 },
                    { type: 'VOZOVA_HRADBA', col: 3, row: 6 },
                    { type: 'VOZOVA_HRADBA', col: 3, row: 7 },
                    { type: 'CEPNICI', col: 4, row: 5 },
                    { type: 'CEPNICI', col: 4, row: 6 },
                    { type: 'CEPNICI', col: 4, row: 7 },
                    { type: 'SUDLICNICI', col: 5, row: 5 },
                    { type: 'SUDLICNICI', col: 5, row: 7 },
                    // Táboři pod Prokopem Holým
                    { type: 'PROKOP_HOLY', col: 2, row: 6 },
                    { type: 'PAVEZNICI', col: 5, row: 6 },
                    { type: 'KUSINICI_HUSITI', col: 2, row: 5 },
                    { type: 'KUSINICI_HUSITI', col: 2, row: 7 },
                    // Dělostřelectvo
                    { type: 'HOUFNICE', col: 1, row: 5 },
                    { type: 'HOUFNICE', col: 1, row: 7 },
                    { type: 'TARASNICE', col: 1, row: 6 },
                    // Ručničáři
                    { type: 'RUCNICARI', col: 4, row: 4 },
                    { type: 'RUCNICARI', col: 4, row: 8 },
                    // Jízda - pronásledování
                    { type: 'JIZDA_HUSITI', col: 6, row: 4 },
                    { type: 'JIZDA_HUSITI', col: 6, row: 8 }
                ]
            },
            crusaders: {
                commander: 'Půta z Častolovic',
                units: [
                    // Obrana města - vojsko biskupa Konráda pod Půtou z Častolovic
                    // Sedláci a měšťané (slabá pěchota)
                    { type: 'KOPINICI', col: 11, row: 5 },
                    { type: 'KOPINICI', col: 11, row: 6 },
                    { type: 'KOPINICI', col: 11, row: 7 },
                    { type: 'KOPINICI', col: 12, row: 5 },
                    { type: 'KOPINICI', col: 12, row: 7 },
                    { type: 'HALAPARTNICI', col: 12, row: 6 },
                    // Městská hotovost
                    { type: 'TEZKOODENCI', col: 13, row: 6 },
                    { type: 'TEZKOODENCI', col: 14, row: 6 },
                    { type: 'KUSNICI', col: 13, row: 7 },
                    { type: 'KUSNICI', col: 14, row: 7 },
                    // Rytíři Půty z Častolovic
                    { type: 'TEZKY_RYTIR', col: 10, row: 6 },
                    { type: 'TEZKY_RYTIR', col: 9, row: 6 },
                    { type: 'LEHKA_JIZDA', col: 10, row: 5 },
                    { type: 'LEHKA_JIZDA', col: 10, row: 7 },
                    // Obrana hradeb
                    { type: 'TEZKOODENCI', col: 15, row: 5 },
                    { type: 'TEZKOODENCI', col: 15, row: 7 },
                    { type: 'KUSNICI', col: 16, row: 5 },
                    { type: 'LUCISTNICI', col: 17, row: 6 }
                ]
            }
        },

        phases: [
            {
                id: 1,
                name: 'Husitský útok',
                turnRange: [1, 3],
                description: 'Husité zahajují útok na slezské vojsko před hradbami.',
                events: [
                    { trigger: 'turn_1', message: 'Husitské vojsko postupuje s vozy a děly proti obráncům Nisy!' },
                    { trigger: 'turn_2', message: "Prohlédněte přístupy před hradbami a v předměstí." },
                    { id: 'nisa-defence', trigger: 'turn_1', type: 'ai_stance', mode: 'defensive', untilTurn: 5 }
                ]
            },
            {
                id: 2,
                name: "Tlak na obranu",
                turnRange: [4, 6],
                description: "Hledejte slabé místo slezské obrany.",
                events: [
                    { trigger: 'turn_4', type: 'panic', faction: 'crusaders', level: 1, text: "Slezským oddílům klesá útok. Hledejte slabé místo obrany." },
                    { trigger: 'turn_5', message: "Prohlédněte obránce před hradbami a cestu k nim." }
                ]
            },
            {
                id: 3,
                name: "Závěrečný střet",
                turnRange: [7, 10],
                description: "Zlomte odpor slezských oddílů před hradbami.",
                events: [
                    { trigger: 'turn_7', type: 'panic', faction: 'crusaders', level: 2, text: "Strach oslabuje slezské oddíly. Hlídejte zbývající odpor." },
                    { trigger: 'turn_8', message: "Cílem je porazit polní vojsko, ne dobýt město." }
                ]
            }
        ],

        victoryConditions: {
            primary: {
                type: 'destroy_percent',
                percent: 60,
                description: 'Vyřaďte alespoň 60 % původního slezského vojska do 10. kola'
            },
            secondary: [
                { id: 'capture_nisa_suburbs', mapMarker: true, type: 'capture_position', positions: [[13,5], [14,5]], description: 'Při vítězství mějte vlastní oddíl na obou označených polích předměstí Nisy', bonus: 'Historické vítězství' },
                { type: 'destroy_percent', percent: 80, description: 'Vyřaďte alespoň 80 % původních nepřátelských oddílů' }
            ]
        },

        debriefing: {
            victory: "V této partii jste porazili slezské polní vojsko. Historicky střet u Nisy patřil k tažení do Slezska v roce 1428. Vítězství mimo hradby neznamenalo automatické dobytí města ani konec odporu celého Slezska.",
            defeat: "V této partii jste slezské polní vojsko neporazili. Obrana města a historické tažení jsou širší příběh; tento výsledek sám neurčuje Půtův osobní osud."
        },

        maxTurns: 10,
        playerFaction: 'hussites'
    },

    // ==========================================
    // BITVA 4: DOMAŽLICE (14. srpna 1431)
    // ==========================================
    domazlice_1431: {
        id: 'domazlice_1431',
        name: 'Bitva u Domažlic',
        date: '14. srpna 1431',
        type: 'pursuit_battle',
        difficulty: 1,
        mapRevision: 2,
        description: "Cesta k obleženým. Křižáci stahují zásoby k lesu, ale část vozů ještě hájí. Domažlice čekají na pomoc.",
        historicalSignificance: "Rozpad výpravy roku 1431 urychlil cestu k jednání. Chorál je symbolem vítězství, ne prokázanou jedinou příčinou útěku.",
        aiDoctrine: { charge: 'cautious', pursueRouted: false, flankSeeking: false, fearThreshold: 58 },

        tacticalAdvice: 'Pošlete pěší napřed. Až se křižácké šiky rozestoupí, může záloha projet do města. Prchající vlastní oddíly cíle nedrží.',
        briefing: {
            hussites: "Z Baldova už vidíte Domažlice. Část vozů míří k lesu. U ostatních stojí křižáci připravení zdržet váš postup. Pod ochranou střelců otevřete cestu k posádce.",
            crusaders: "Husité se blíží! Pokuste se zformovat obranu, nebo alespoň bezpečně ustupte do Bavorska."
        },

        mapSize: { width: 24, height: 14 },

        terrain: {
            // Město Domažlice
            town: [
                [16,6], [17,6], [16,7], [17,7]
            ],
            // Šumavské hvozdy
            forest: [
                [20,0], [21,0], [22,0], [23,0],
                [20,1], [21,1], [22,1], [23,1],
                [21,2], [22,2], [23,2],
                [20,11], [21,11], [22,11], [23,11],
                [20,12], [21,12], [22,12], [23,12],
                [21,13], [22,13], [23,13]
            ],
            // Všerubský průsmyk (únik)
            road: [
                [22,6], [23,6], [22,7], [23,7]
            ],
            hills: [
                [12,5], [13,5], [12,6], [13,6]
            ],
            plains: 'default'
        },

        mapLabels: [
            { text: 'Baldov', hexes: [[12,5], [13,5], [12,6], [13,6]], offset: [0, -0.25] },
            { text: 'Domažlice', hexes: [[16,6], [17,6], [16,7], [17,7]], offset: [0.75, 0.22] },
            { text: 'Všerubský průsmyk', i18nKey: 'vserubyPass', hexes: [[22,6], [23,6], [22,7], [23,7]], offset: [-0.8, 0] }
        ],

        forces: {
            hussites: {
                commander: 'Prokop Holý',
                units: [
                    // Husitský proud
                    { type: 'VOZOVA_HRADBA', col: 2, row: 5 },
                    { type: 'VOZOVA_HRADBA', col: 2, row: 6 },
                    { type: 'VOZOVA_HRADBA', col: 2, row: 7 },
                    { type: 'VOZOVA_HRADBA', col: 2, row: 8 },
                    { type: 'CEPNICI', col: 3, row: 5 },
                    { type: 'CEPNICI', col: 3, row: 6 },
                    { type: 'CEPNICI', col: 3, row: 7 },
                    { type: 'SUDLICNICI', col: 4, row: 5 },
                    { type: 'SUDLICNICI', col: 4, row: 8 },
                    { type: 'KUSINICI_HUSITI', col: 1, row: 6 },
                    { type: 'KUSINICI_HUSITI', col: 1, row: 7 },
                    { type: 'RUCNICARI', col: 1, row: 5 },
                    { type: 'RUCNICARI', col: 1, row: 8 },
                    { type: 'HOUFNICE', col: 0, row: 6 },
                    { type: 'HOUFNICE', col: 0, row: 7 },
                    { type: 'JIZDA_HUSITI', col: 5, row: 4 },
                    { type: 'JIZDA_HUSITI', col: 5, row: 9 },
                    // Jízda - pronásledování
                    { type: 'JIZDA_HUSITI', col: 6, row: 6 },
                    { type: 'JIZDA_HUSITI', col: 6, row: 7 }
                ]
            },
            crusaders: {
                commander: 'Fridrich Braniborský',
                units: [
                    // Dezorganizované křižácké vojsko
                    { type: 'TEZKY_RYTIR', col: 14, row: 5 },
                    { type: 'TEZKY_RYTIR', col: 14, row: 8 },
                    { type: 'TEZKOODENCI', col: 15, row: 6 },
                    { type: 'TEZKOODENCI', col: 15, row: 7 },
                    { type: 'LEHKA_JIZDA', col: 16, row: 5 },
                    { type: 'LEHKA_JIZDA', col: 16, row: 8 },
                    { type: 'KOPINICI', col: 13, row: 6 },
                    { type: 'KOPINICI', col: 13, row: 7 },
                    { type: 'HALAPARTNICI', col: 14, row: 6 },
                    { type: 'HALAPARTNICI', col: 14, row: 7 },
                    { type: 'KUSNICI', col: 12, row: 5 },
                    { type: 'KUSNICI', col: 12, row: 8 },
                    // Vizuálně komprimovaná masa páté kruciáty: další šiky
                    // zaplní tábor, aby bylo vidět rozpad početní přesily.
                    { type: 'KOPINICI', col: 11, row: 3 },
                    { type: 'KOPINICI', col: 12, row: 3 },
                    { type: 'KOPINICI', col: 13, row: 3 },
                    { type: 'KOPINICI', col: 14, row: 3 },
                    { type: 'KOPINICI', col: 15, row: 3 },
                    { type: 'KOPINICI', col: 16, row: 3 },
                    { type: 'KOPINICI', col: 17, row: 3 },
                    { type: 'KOPINICI', col: 18, row: 3 },
                    { type: 'HALAPARTNICI', col: 11, row: 4 },
                    { type: 'HALAPARTNICI', col: 12, row: 4 },
                    { type: 'HALAPARTNICI', col: 13, row: 4 },
                    { type: 'HALAPARTNICI', col: 14, row: 4 },
                    { type: 'KUSNICI', col: 15, row: 4 },
                    { type: 'KUSNICI', col: 16, row: 4 },
                    { type: 'KUSNICI', col: 17, row: 4 },
                    { type: 'KUSNICI', col: 18, row: 4 },
                    { type: 'TEZKOODENCI', col: 17, row: 9 },
                    { type: 'TEZKOODENCI', col: 18, row: 9 }
                ]
            }
        },

        phases: [
            {
                id: 1,
                name: "Husitský pochod",
                turnRange: [1,3],
                description: "Husité se rychle přibližují k Domažlicím.",
                events: [
                    {"trigger":"turn_1","message":"Před námi jsou Domažlice. Křižáci kryjí ústup zásobovacích vozů."},
                    // Před skriptovaným ústupem ve 4. kole drží zadní voj
                    // krátkou obranu, aby pronásledování obsahovalo i střet.
                    { id: "domazlice-rear-guard", trigger: "turn_1", type: "ai_stance", mode: "defensive", untilTurn: 3 },
                    {
                        trigger: "turn_2",
                        type: "panic",
                        faction: "crusaders",
                        level: 1,
                        text: "Zvědové hlásí: Husité jsou blíž, než jsme čekali!"
                    }
                ]
            },
            {
                id: 2,
                name: "Zmatek v ležení",
                turnRange: [4,6],
                description: "Přesuny vojska, nejednotné velení a zprávy o husitském příchodu živí paniku.",
                events: [
                    {
                        trigger: "turn_4",
                        type: "activate_choral",
                        duration: 3,
                        text: "Zvuk chorálu děsí křižáky!",
                        message: "Husitský houf se blíží. V ležení se přesuny oddílů vykládají jako začínající útěk."
                    },
                    {
                        trigger: "turn_4",
                        type: "panic",
                        faction: "crusaders",
                        level: 2,
                        text: "Zmatek a strach oslabují morálku křižáckého vojska."
                    },
                    {"trigger":"turn_5",message: "Historická poznámka: traduje se příběh o Cesariniho útěku a ztraceném klobouku."},
                    {"trigger":"turn_5","type":"panic","faction":"crusaders","level":3,"text":"Panika se šíří křižáckým táborem!"},
                    {
                        trigger: "turn_4",
                        type: "ai_stance",
                        mode: "retreat",
                        target: {"col":23,"row":6},
                        message: "Mezi křižáky se šíří zmatek. První oddíly ustupují k průsmyku.",
                        text: "Strach z příchodu husitů a narušené velení šíří paniku. Některé oddíly však mohou klást odpor."
                    }
                ]
            },
            {
                id: 3,
                name: "Cesta k obleženým",
                turnRange: [7,9],
                description: "Křižácké šiky se rozpadají. Hlídejte přístup k Domažlicím.",
                events: [
                    {"trigger":"turn_7","type":"rout","faction":"crusaders",text: "V ležení propuká panika. Zkontrolujte cestu k městu.", forceStatus: {
                            "faction": "crusaders",
                            "kind": "field",
                            "texts": {
                                "ready": "Část křižáckých oddílů stále drží. Hlídejte přístup k Domažlicím.",
                                "routing": "Zbývající bojové oddíly nepřítele prchají. Hlídejte hlavní cíl.",
                                "absent": "Bojové oddíly nepřítele už na bojišti nejsou. Hlídejte hlavní cíl."
                            }
                        }}
                ]
            }
        ],

        victoryConditions: {
            primary: {
                type: 'relieve_town',
                holdTurns: 2,
                description: 'Pěchotou nebo střelci zajistěte vozy. Uvolněte průchod a pošlete druhý oddíl do města. Vše musí platit na konci dvou vašich tahů za sebou, nejpozději v 8. a 9. tahu.',
                objectives: [
                    { id: 'wagons', labelKey: 'guardWagons', positions: [[14,6], [14,7]],
                        description: 'Na jednom ze dvou polí u vozů držte pěchotu nebo střelce. Samotná jízda nestačí.' },
                    { id: 'passage', labelKey: 'reliefPassage', positions: [[15,6]],
                        description: 'Mezi vozy a městem nesmí stát žádný nepřítel, ani prchající. Pole může zůstat prázdné.' },
                    { id: 'town', labelKey: 'reachTown', positions: [[16,6], [16,7]],
                        description: 'Pošlete další vlastní oddíl na jedno ze dvou označených polí Domažlic.' }
                ]
            },
            secondary: [
                { id: 'supplies', type: 'capture_position', mapMarker: true, requireSteady: true,
                    positions: [[18,6], [18,7]], count: 1,
                    description: 'Zanechaný trén. Při vítězství mějte oddíl u jednoho ze dvou zásobovacích vozů za městem.' }
            ]
        },

        specialMechanics: {
            // Pověst upravuje pouze počáteční morálku, nejvýše o 5 bodů.
            // Panika, chorál a podíl scénářového útěku už na pověsti nezávisí.
            startingMorale: { crusaders: 65 }
        },

        debriefing: {
            victory: 'Posádka Domažlic se dočkala pomoci. Vaše stráž zajistila cestu kolem vozů a spojení s městem vydrželo dva tahy.',
            victoryVariants: {
                suppliesSecured: 'Domažlice jsou vysvobozeny. Udrželi jste cestu k posádce a získali i zásobovací vozy, které křižáci zanechali za městem.'
            },
            defeat: 'Váš houf nezajistil cestu k obleženým Domažlicím. Pěší stráž a oddíl ve městě musí udržet spojení dva tahy za sebou.'
        },

        maxTurns: 9,
        playerFaction: 'hussites'
    },

    // ==========================================
    // BITVA: OBLÉHÁNÍ PLZNĚ (1433-1434)
    // ==========================================
    oblehani_plzne_1433: {
        id: 'oblehani_plzne_1433',
        name: 'Obléhání Plzně',
        date: "14. července 1433 – 9. května 1434",

        type: 'siege_assault',
        difficulty: 3,
        description: "Herní výsek dlouhého obléhání Plzně: pokus o útok na městské opevnění. Nejde o rekonstrukci doloženého generálního útoku v konkrétní den.",

        historicalSignificance: 'Největší neúspěch husitů. Plzeň odolala téměř rok a získala velblouda do znaku.',
        aiDoctrine: { charge: 'cautious', pursueRouted: false, flankSeeking: false, fearThreshold: 16, holdWagonFort: true },

        briefing: {
            hussites: 'Po měsících obléhání je čas na rozhodující útok! Prorazte hradby a dobyjte město. Prokop Holý sleduje z týla - nesmi selhat!',
            crusaders: 'Husité chystají generální útok! Vilém Švihovský z Rýzmberka vede obranu. Udrž hradby za každou cenu!'
        },

        mapSize: { width: 22, height: 14 },

        terrain: {
            // Město Plzeň (východ mapy)
            town: plzenCityHexes(),
            // Kostel sv. Bartoloměje (centrum města)
            church: [
                [17,6], [18,6]
            ],
            // Řeka Mže (jižně od města)
            water: [
                [14,10], [15,10], [16,10], [17,10], [18,10], [19,10], [20,10], [21,10],
                [15,11], [16,11], [17,11], [18,11], [19,11], [20,11], [21,11]
            ],
            // Příkopy a opevnění husitů (západ)
            trenches: [
                [6,4], [6,5], [6,6], [6,7], [6,8],
                [7,3], [7,9]
            ],
            // Husitské tábory (pět obléhacích bašt)
            hills: [
                [2,2], [3,2], [2,3], [3,3],   // Tábor 1 - sever
                [2,10], [3,10], [2,11], [3,11], // Tábor 2 - jih
                [0,6], [1,6], [0,7], [1,7]    // Hlavní tábor - střed
            ],
            // Cesty k hradbám
            road: [
                [8,6], [9,6], [10,6], [11,6], [12,6], [13,6], [14,6]
            ],
            road2: [
                [8,4], [9,4], [10,4], [11,4], [12,4],
                [8,8], [9,8], [10,8], [11,8], [12,8]
            ],
            // Zbytky lesů
            forest: [
                [0,0], [1,0], [0,1],
                [20,0], [21,0], [20,1], [21,1],
                [0,12], [1,12], [0,13], [1,13]
            ],
            plains: 'default'
        },

        mapLabels: [
            { text: 'Plzeň', hexes: plzenCityHexes(), offset: [0, -3.4] },
            { text: 'Sv. Bartoloměj', hexes: [[17,6], [18,6]], offset: [2.5, 2.2] },
            { text: 'Řeka Mže', i18nKey: 'mzeRiver', hexes: [[16,10], [17,10], [18,10]] },
            { text: 'Husitský tábor', i18nKey: 'hussiteCamp', hexes: [[0,6], [1,6], [0,7], [1,7]] },
            { text: 'Příkopy', i18nKey: 'trenches', hexes: [[6,5], [6,6], [6,7]] }
        ],

        forces: {
            hussites: {
                commander: 'Prokop Holý',
                units: [
                    // Prokop Holý v týlu (po hádce s hejtmany)
                    { type: 'PROKOP_HOLY', col: 1, row: 6 },
                    // Vozová hradba - obléhací pozice
                    { type: 'VOZOVA_HRADBA', col: 5, row: 4 },
                    { type: 'VOZOVA_HRADBA', col: 5, row: 5 },
                    { type: 'VOZOVA_HRADBA', col: 5, row: 6 },
                    { type: 'VOZOVA_HRADBA', col: 5, row: 7 },
                    { type: 'VOZOVA_HRADBA', col: 5, row: 8 },
                    // Táboři - hlavní útočná síla (Jan Pardus z Horky)
                    { type: 'CEPNICI', col: 7, row: 5 },
                    { type: 'CEPNICI', col: 7, row: 6 },
                    { type: 'CEPNICI', col: 7, row: 7 },
                    { type: 'SUDLICNICI', col: 8, row: 5 },
                    { type: 'SUDLICNICI', col: 8, row: 7 },
                    // Sirotci (Bedřich ze Strážnice)
                    // POZOR: typ musí mít faction: 'hussites' - HALAPARTNICI jsou křižácká šablona
                    { type: 'PAVEZNICI', col: 9, row: 6 },
                    { type: 'SUDLICNICI', col: 9, row: 5 },
                    { type: 'SUDLICNICI', col: 9, row: 7 },
                    // Střelci
                    { type: 'KUSINICI_HUSITI', col: 6, row: 4 },
                    { type: 'KUSINICI_HUSITI', col: 6, row: 8 },
                    { type: 'RUCNICARI', col: 4, row: 5 },
                    { type: 'RUCNICARI', col: 4, row: 7 },
                    // Dělostřelectvo - klíč k průlomu hradeb
                    { type: 'HOUFNICE', col: 3, row: 5 },
                    { type: 'HOUFNICE', col: 3, row: 7 },
                    { type: 'TARASNICE', col: 3, row: 6 },
                    // Pevná baterie za pěchotou: dostřel 5 pokryje předsunuté
                    // lučištníky, ale ne celou posádku města. Výpad ji může ohrozit.
                    { type: 'BOMBARDA', col: 8, row: 6 },
                    // Jízda - záloha
                    { type: 'JIZDA_HUSITI', col: 2, row: 4 },
                    { type: 'JIZDA_HUSITI', col: 2, row: 8 }
                ]
            },
            crusaders: {
                commander: 'Vilém Švihovský z Rýzmberka',
                units: [
                    // Obrana hradeb - Vilém Švihovský a Děpolt z Dolan
                    // Těžkooděnci na hradbách
                    { type: 'TEZKOODENCI', col: 15, row: 4 },
                    { type: 'TEZKOODENCI', col: 15, row: 5 },
                    { type: 'TEZKOODENCI', col: 15, row: 6 },
                    { type: 'TEZKOODENCI', col: 15, row: 7 },
                    { type: 'TEZKOODENCI', col: 15, row: 8 },
                    // Kopiníci - záloha
                    { type: 'KOPINICI', col: 16, row: 5 },
                    { type: 'KOPINICI', col: 16, row: 7 },
                    { type: 'HALAPARTNICI', col: 16, row: 6 },
                    // Střelci na hradbách
                    { type: 'KUSNICI', col: 14, row: 4 },
                    { type: 'KUSNICI', col: 14, row: 5 },
                    { type: 'KUSNICI', col: 14, row: 7 },
                    { type: 'KUSNICI', col: 14, row: 8 },
                    { type: 'LUCISTNICI', col: 13, row: 5 },
                    { type: 'LUCISTNICI', col: 13, row: 7 },
                    // Městská děla
                    { type: 'POLNI_DELO', col: 14, row: 6 },
                    // Rytíři Viléma Švihovského - mobilní záloha
                    // Vilém je cílem podmínky kill_commander - musí být na mapě
                    { type: 'VILEM_SVIHOVSKY', col: 18, row: 5 },
                    { type: 'TEZKY_RYTIR', col: 17, row: 5 },
                    { type: 'TEZKY_RYTIR', col: 17, row: 7 },
                    { type: 'LEHKA_JIZDA', col: 18, row: 6 }
                ]
            }
        },

        phases: [
            {
                id: 1,
                name: "Dělostřelecká příprava",
                turnRange: [1,3],
                description: "Děla mohou krýt postup k městu. Hlídejte jejich dostřel.",
                events: [
                    {"trigger":"turn_1",message: "Bombarda může ostřelovat obránce v dostřelu."},
                    {"trigger":"turn_2",message: "Zkontrolujte obránce u městských pozic a jejich dostřel.", unitStatus: {
                            "type": "VILEM_SVIHOVSKY",
                            "faction": "crusaders",
                            "texts": {
                                "alive": "Vilém Švihovský zůstává na bojišti. Pozor na městský kryt obránců.",
                                "routing": "Vilém Švihovský prchá; nemůže přijímat rozkazy.",
                                "fallen": "Vilém Švihovský padl.",
                                "escaped": "Vilém Švihovský opustil bojiště."
                            }
                        }},
                    {"trigger":"turn_3",message: "Ke splnění cíle obsaďte tři označená městská pole."}
                ]
            },
            {
                id: 2,
                name: "Přístupy k městu",
                turnRange: [4,7],
                description: "Před postupem k městu zkontrolujte obránce, terén a možnosti krycí palby.",
                events: [
                    {"trigger":"turn_4",message: "Před postupem k městu zkontrolujte kryt a nepřátelský dostřel.", forceStatus: {
                            "faction": "hussites",
                            "kind": "field",
                            "texts": {
                                "ready": "Máte bojeschopné oddíly. Zvažte postup k městu.",
                                "routing": "Vaše zbývající bojové oddíly prchají. Vyčkejte, zda se znovu zformují.",
                                "absent": "Vaše bojové oddíly už na bojišti nejsou. Zkontrolujte zbývající síly."
                            }
                        }},
                    {"trigger":"turn_5",message: "Prohlédněte přístupy k městským pozicím.", forceStatus: {
                            "faction": "crusaders",
                            "kind": "field",
                            "texts": {
                                "ready": "Část obránců ještě drží. Hlídejte přístupy a nepřátelský dostřel.",
                                "routing": "Zbývající bojové oddíly nepřítele prchají. Hlídejte hlavní cíl.",
                                "absent": "Bojové oddíly nepřítele už na bojišti nejsou. Hlídejte hlavní cíl."
                            }
                        }},
                    {"trigger":"turn_6",message: "Prorazte k označeným cílovým polím."}
                ]
            },
            {
                id: 3,
                name: "Boj o brány",
                turnRange: [8,10],
                description: "Posádka se může pokusit o výpad, pokud má ještě sílu. Boj pokračuje u opevnění.",
                events: [
                    {
                        trigger: 'turn_8', triggerBefore: 'turn_8',
                        message: 'Vilém Švihovský připravuje výpad z bran. Bojeschopní obránci se shromažďují u opevnění.',
                        condition: { type: 'ready_units', faction: 'crusaders', minCount: 5,
                            requiredType: 'VILEM_SVIHOVSKY',
                            area: { minCol: 15, maxCol: 18, minRow: 4, maxRow: 8 } }
                    },
                    {
                        trigger: "turn_9",
                        triggerBefore: 'turn_9',
                        type: "morale_boost",
                        faction: "crusaders",
                        modifier: 15,
                        text: "Bojeschopným obráncům u bran roste sebedůvěra.",
                        condition: { type: 'ready_units', faction: 'crusaders', minCount: 5,
                            requiredType: 'VILEM_SVIHOVSKY',
                            area: { minCol: 15, maxCol: 18, minRow: 4, maxRow: 8 } }
                    }
                ]
            },
            {
                id: 4,
                name: "Rozhodnutí",
                turnRange: [11,14],
                description: "Útok buď uspěje, nebo husité budou muset ustoupit.",
                events: [
                    {"trigger":"turn_11",message: "Čas na obsazení městských pozic se krátí.", unitStatus: {
                            "type": "PROKOP_HOLY",
                            "faction": "hussites",
                            "texts": {
                                "alive": "Prokop zůstává v boji. Čas na obsazení městských pozic se krátí.",
                                "routing": "Prokop Holý prchá; nemůže přijímat rozkazy.",
                                "fallen": "Prokop Holý padl.",
                                "escaped": "Prokop Holý opustil bojiště."
                            }
                        }},
                    {
                        trigger: "turn_13",
                        type: "morale",
                        faction: "hussites",
                        amount: 2,
                        text: "Únava obléhání snižuje útok i morálku vašich oddílů."
                    }
                ]
            }
        ],

        victoryConditions: {
            primary: {
                type: 'capture_position',
                positions: plzenCityHexes(),
                count: 3,
                description: 'Obsaďte 3 libovolná pole Plzně',
                zoneLabel: 'CÍL: PLZEŇ'
            },
            secondary: [
                { type: 'destroy_percent', percent: 70, description: 'Vyřaďte alespoň 70 % původních obránců' },
                { type: 'kill_commander', description: 'Vyřaďte Viléma Švihovského z bitvy' }
            ]
        },

        defeatConditions: {
            primary: {
                type: 'lose_percent',
                percent: 60,
                description: 'Ztratíte 60% vojska'
            }
        },

        debriefing: {
            victory: "Do města jste pronikli. Tím se tato partie odchýlila od historie: obléhání v letech 1433–1434 skončilo neúspěchem polních vojsk. Dobyli jste městské pozice, ne však ztracenou jednotu husitských svazů.", victoryVariants: {"enemyEliminated":"Vyhráli jste vyřazením nepřítele. Potřebný počet hlavních cílových polí však při vítězství obsazený nebyl."},
            defeat: "Plzeň odolala, stejně jako při historickém obléhání ukončeném 9. května 1434. Dlouhé tažení oslabovalo polní vojska a prohlubovalo jejich krizi. Ukořistěný velbloud se stal městským symbolem; tuto figuru si Plzeňané přidali do znaku sami, ne jako Zikmundovu odměnu."
        },

        maxTurns: 14,
        playerFaction: 'hussites'
    },

    // ==========================================
    // BITVA 5: LIPANY (30. května 1434)
    // ==========================================
    lipany_1434: {
        id: 'lipany_1434',
        mapRevision: 2,
        factionNames: { hussites: 'Polní vojska', crusaders: 'Panská jednota' },
        name: 'Bitva u Lipan',
        date: '30. května 1434',
        type: 'civil_war',
        difficulty: 3,
        description: 'Bratrovražedná bitva mezi husity. Umírnění kališníci a katolíci porazí radikální Tábory a Sirotky.',
        tacticalAdvice: 'Kryjte křídla vozové hradby. Při pronásledování se můžete dostat mezi pěchotu a jízdní zálohu. I když zůstanete u vozů, koalice ve 12. kole přejde do útoku.',
        historicalSignificance: "Porážka radikálních polních vojsk a smrt Prokopa Holého. Významný obrat, nikoli okamžitý konec všech husitských válek.",

        aiDoctrine: { charge: 'cautious', pursueRouted: true, flankSeeking: true, fearThreshold: 18, feignedRetreat: true,
            cavalryReserve: { fromTurn: 6, triggerColumn: 10, holdFrom: 8, releaseTurn: 12 } },

        briefing: {
            hussites: 'Polní vojska drží Lipskou horu. Panská jednota má v záloze jízdu. Když její pěší začnou ustupovat, zvažte, jak daleko se za nimi odvážíte.',
            crusaders: 'Vedete koalici umírněných. Použijte klamný útěk, vylákat radikály z vozové hradby a udeřte z boku jízdou.'
        },

        mapSize: { width: 22, height: 14 },

        terrain: {
            // Lipská hora - pozice radikálů
            hills: [
                [14,3], [15,3], [16,3],
                [14,4], [15,4], [16,4],
                [14,5], [15,5], [16,5]
            ],
            // Vesnice
            town: [
                [18,6], [19,6]
            ],
            // Rybník
            water: [
                [17,2], [18,2], [17,3], [18,3]
            ],
            // Potok Bylanka - skrytá pozice
            forest: [
                [4,6], [4,7], [4,8], [5,6], [5,7], [5,8]
            ],
            plains: 'default'
        },

        mapLabels: [
            { text: 'Lipská hora', i18nKey: 'lipskaHill', hexes: [[14,3], [15,3], [16,3], [15,4], [15,5]] },
            { text: 'Hřiby', hexes: [[18,6], [19,6]], offset: [0, 0.35] }
        ],

        forces: {
            hussites: {
                commander: 'Prokop Holý',
                faction_name: 'Radikálové (Táboři a Sirotci)',
                units: [
                    // Prokop Holý - event i debriefing čtou jeho skutečný stav.
                    { type: 'PROKOP_HOLY', col: 16, row: 6 },
                    // Vozová hradba radikálů
                    { type: 'VOZOVA_HRADBA', col: 14, row: 3 },
                    { type: 'VOZOVA_HRADBA', col: 14, row: 4 },
                    { type: 'VOZOVA_HRADBA', col: 14, row: 5 },
                    { type: 'VOZOVA_HRADBA', col: 14, row: 6 },
                    // Pěchota
                    { type: 'CEPNICI', col: 15, row: 3 },
                    { type: 'CEPNICI', col: 15, row: 4 },
                    { type: 'CEPNICI', col: 15, row: 5 },
                    { type: 'SUDLICNICI', col: 15, row: 6 },
                    // Střelci
                    { type: 'KUSINICI_HUSITI', col: 16, row: 4 },
                    { type: 'KUSINICI_HUSITI', col: 16, row: 5 },
                    { type: 'RUCNICARI', col: 16, row: 3 },
                    // Dělostřelectvo
                    { type: 'HOUFNICE', col: 17, row: 4 },
                    { type: 'TARASNICE', col: 17, row: 5 },
                    // Jízda
                    { type: 'JIZDA_HUSITI', col: 13, row: 2 },
                    { type: 'JIZDA_HUSITI', col: 13, row: 7 },
                    // Kušiníci - střed
                    { type: 'KUSINICI_HUSITI', col: 12, row: 5 }
                ]
            },
            crusaders: {
                commander: 'Diviš Bořek z Miletínka',
                faction_name: 'Umírnění (Panská jednota)',
                units: [
                    // Diviš Bořek - velitel umírněných (cíl "kill_commander" ho vyžaduje na mapě,
                    // jinak je podmínka splněná automaticky - every() na prázdném poli)
                    { type: 'DIVIS_BOREK', col: 6, row: 4 },
                    // Vozová hradba umírněných (pražské vozy - modré)
                    // formation:'open' - aby mohly předstírat ústup (WP0 lure; AII toggle nedělá).
                    // Pole je před WP1 neškodné (engine ho zatím ignoruje).
                    { type: 'VOZOVA_HRADBA_PRASKY', col: 7, row: 5, formation: 'open' },
                    { type: 'VOZOVA_HRADBA_PRASKY', col: 7, row: 6, formation: 'open' },
                    { type: 'VOZOVA_HRADBA_PRASKY', col: 7, row: 7, formation: 'open' },
                    // Pěchota (pražští cepníci - modří)
                    { type: 'CEPNICI_PRASKY', col: 8, row: 5 },
                    { type: 'CEPNICI_PRASKY', col: 8, row: 6 },
                    { type: 'KOPINICI', col: 8, row: 7 },
                    { type: 'HALAPARTNICI', col: 9, row: 5 },
                    { type: 'HALAPARTNICI', col: 9, row: 7 },
                    // Střelci (pražští kušiníci - modří)
                    { type: 'KUSINICI_PRASKY', col: 6, row: 5 },
                    { type: 'KUSINICI_PRASKY', col: 6, row: 7 },
                    // Dělostřelectvo (pražské houfnice - modré)
                    { type: 'HOUFNICE_PRASKY', col: 6, row: 6 },
                    // Skrytá šlechtická jízda (u Bylanky) - zůstávají rytíři (byli tam i katoličtí spojenci)
                    { type: 'TEZKY_RYTIR', col: 4, row: 6 },
                    { type: 'TEZKY_RYTIR', col: 4, row: 7 },
                    { type: 'TEZKOODENCI', col: 5, row: 6 },
                    { type: 'TEZKOODENCI', col: 5, row: 7 },
                    // Lehká jízda - pražská (modrá)
                    { type: 'JIZDA_PRASKY', col: 4, row: 8 }
                ]
            }
        },

        phases: [
            {
                id: 1,
                name: 'Patová situace',
                turnRange: [1, 4],
                description: 'Vyjednávání selhalo. Někdejší spojenci stojí proti sobě.',
                events: [
                    { trigger: 'turn_1', message: 'Bratrovražedná bitva začíná...' },
                    { trigger: 'turn_2', message: 'Smír se nepodařilo dojednat. Proti vám stojí i muži, kteří dříve bojovali pod stejným znamením.' }
                ]
            },
            {
                id: 2,
                name: 'Pokus o léčku',
                turnRange: [5, 7],
                description: 'Koalice hledá příležitost vylákat polní vojska z obrany.',
                events: [
                    { trigger: 'turn_5', message: 'Koalice hledá slabé místo vaší obrany. Pozor na předstíraný útěk!' },
                    { trigger: 'turn_6', type: 'ai_stance', mode: 'lure', target: { col: 2, row: 6 }, untilTurn: 7, proximity: 3, message: 'Koalice dostává rozkaz předstírat ústup. Pronásledování může otevřít cestu její jízdě.' }
                ]
            },
            {
                id: 3,
                name: 'Rozhodující střet',
                turnRange: [8, 10],
                description: 'Sledujte pohyb jízdy; soudržnost obrany může rozhodnout.',
                events: [
                    { trigger: 'turn_8', message: 'Rozhodující střet. Sledujte pohyb jízdy; o opuštění hradby rozhodujete vy.' }
                ]
            },
            {
                id: 4,
                name: 'Závěr bitvy',
                turnRange: [11, 15],
                description: 'Bitva pokračuje. Rozhodnou oddíly, které ještě drží pohromadě.',
                events: [
                    {
                        trigger: 'turn_12',
                        message: 'Závěr bitvy se blíží. Rozhodující je, které oddíly ještě drží pohromadě.',
                        unitStatus: {
                            type: 'PROKOP_HOLY', faction: 'hussites',
                            texts: {
                                alive: 'Prokop Holý žije a je stále na bojišti. O výsledku bitvy se ještě bojuje.',
                                fallen: 'Prokop Holý v této bitvě padl. Zbývající oddíly bojují bez něj.',
                                escaped: 'Prokop Holý opustil bojiště. Boj pokračuje bez něj.'
                            }
                        }
                    }
                ]
            }
        ],

        victoryConditions: {
            primary: {
                type: 'destroy_percent',
                percent: 50,
                description: 'Do konce 15. kola vyřaďte alespoň 9 ze 17 oddílů koalice.'
            },
            secondary: [
                { type: 'kill_commander', description: 'Vyřaďte Diviše Bořka z bitvy' }
            ]
        },

        debriefing: {
            victory: 'Polní vojska u Lipan zvítězila a koalice utrpěla porážku. Vyhráli jste bitvu, kterou historie prohrála — rozdělená země však nezmizela. Vojenské vítězství ještě není smír.',
            defeat: 'Polní vojska u Lipan utrpěla porážku. Koalice rozhodla střetnutí ve svůj prospěch; o další cestě země budou nyní vyjednávat z pozice síly její vítězové.',
            unitStatus: {
                type: 'PROKOP_HOLY', faction: 'hussites',
                texts: {
                    alive: 'Prokop Holý tuto bitvu přežil. Jeho další osud zůstává za hranicí této partie.',
                    fallen: 'Prokop Holý v této bitvě padl. Výsledek střetnutí jeho smrt nezvrátí.',
                    escaped: 'Prokop Holý z bojiště uprchl. Není mezi padlými, ale na konci střetnutí už nestojí se svým vojskem.'
                }
            }
        },

        maxTurns: 15,
        playerFaction: 'hussites'
    },

    // ==========================================
    // BITVA: OBLÉHÁNÍ HRADU SION (1437)
    // ==========================================
    sion_1437: {
        id: 'sion_1437',
        mapRevision: 2,
        name: 'Obléhání hradu Sion',
        date: "6. září 1437",

        type: 'last_stand',
        difficulty: 4,
        description: "Závěr obléhání Sionu. Jan Roháč z Dubé drží opevněné předhradí a hradní jádro proti královskému vojsku.",

        historicalSignificance: "Pád Sionu a poprava Jana Roháče s druhy v Praze 9. září 1437 se staly výrazným symbolem potlačení ozbrojeného odporu proti Zikmundovi.",

        briefing: {
            hussites: "Od jara čelíte královskému obléhání. Braňte tři valy předhradí a hradní jádro nad Vrchlicí. Posily zvyšují tlak útočníků. Dvanáct herních kol představuje závěrečný úsek, ne celé měsíce obléhání.",
            crusaders: "Král Zikmund ztrácí trpělivost. S uherskými posilami konečně dobyjte ten prokletý hrádek a zajměte Roháče živého!"
        },

        mapSize: {"width":18,"height":14},

        terrain: {
            hills: [
                [5,6],
                [5,7],
                [5,8],
                [5,9],
                [5,10],
                [6,6],
                [6,7],
                [6,8],
                [6,9],
                [6,10],
                [7,6],
                [7,7],
                [7,8],
                [7,9],
                [7,10],
                [8,6],
                [8,7],
                [8,8],
                [8,9],
                [8,10],
                [9,6],
                [9,7],
                [9,8],
                [9,9],
                [9,10],
                [10,6],
                [10,7],
                [10,8],
                [10,9],
                [10,10]
            ],
            town: [
                [5,7],
                [6,7],
                [5,8],
                [6,8],
                [7,8],
                [6,9]
            ],
            water: [
                [2,6],
                [2,7],
                [2,8],
                [2,9],
                [3,9],
                [3,10],
                [3,11],
                [4,11],
                [4,12],
                [5,12],
                [6,12],
                [7,12],
                [8,12],
                [9,12],
                [10,13],
                [11,13]
            ],
            slope: [
                [3,6],
                [4,6],
                [4,7],
                [4,8],
                [4,9],
                [5,10],
                [6,11],
                [7,11]
            ],
            forest: [
                [0,0],
                [1,0],
                [0,1],
                [1,1],
                [0,11],
                [1,11],
                [0,12],
                [1,12],
                [0,13],
                [1,13],
                [16,0],
                [17,0],
                [16,1],
                [17,1],
                [16,12],
                [17,12],
                [16,13],
                [17,13]
            ],
            trenches: [
                [11,5],
                [11,6],
                [11,7],
                [11,8],
                [11,9],
                [12,4],
                [12,5],
                [12,6],
                [12,7],
                [12,8],
                [12,9],
                [13,4],
                [13,5],
                [13,6],
                [13,7],
                [13,8],
                [13,9],
                [13,10],
                [7,6],
                [7,7],
                [7,9],
                [11,2],
                [12,2],
                [11,11],
                [12,11]
            ],
            road: [
                [17,7],
                [16,7],
                [15,7],
                [14,7],
                [13,7],
                [12,7],
                [11,7],
                [10,7],
                [9,7],
                [8,7],
                [7,8]
            ],
            plains: "default"
        },

        mapLabels: [
            {
                text: "Hradní jádro",
                i18nKey: "castleCore",
                hexes: [
                    [5,7],
                    [6,8]
                ],
                offset: [-0.5,-0.4]
            },
            {
                text: "Vrchlice",
                i18nKey: "vrchliceBrook",
                hexes: [
                    [3,10],
                    [6,12]
                ],
                offset: [-0.5,0]
            },
            {
                text: "Tři obranné valy",
                i18nKey: "threeBanks",
                hexes: [
                    [11,5],
                    [12,5],
                    [13,5]
                ],
                offset: [0,-0.5]
            },
            {
                text: "Předhradí",
                i18nKey: "castleBailey",
                hexes: [
                    [9,7],
                    [9,8]
                ],
                offset: [0,0.7]
            },
            {
                text: "Obléhací postavení",
                i18nKey: "siegePositions",
                hexes: [
                    [11,2],
                    [12,2]
                ],
                offset: [0,-0.65]
            },
            {
                text: "Obléhací postavení",
                i18nKey: "siegePositions",
                hexes: [
                    [11,11],
                    [12,11]
                ],
                offset: [0,0.65]
            }
        ],

        forces: {
            hussites: {
                commander: "Jan Roháč z Dubé",
                units: [
                    {"type":"JAN_ROHAC","col":6,"row":8},
                    {"type":"CEPNICI","col":6,"row":7},
                    {"type":"CEPNICI","col":8,"row":8},
                    {"type":"CEPNICI","col":9,"row":7},
                    {"type":"SUDLICNICI","col":8,"row":7},
                    {"type":"SUDLICNICI","col":10,"row":7},
                    {"type":"PAVEZNICI","col":7,"row":8},
                    {"type":"SUDLICNICI","col":9,"row":6},
                    {"type":"KUSINICI_HUSITI","col":10,"row":6},
                    {"type":"KUSINICI_HUSITI","col":8,"row":9},
                    {"type":"RUCNICARI","col":10,"row":8},
                    {"type":"TARASNICE","col":9,"row":9}
                ]
            },
            crusaders: {
                commander: "Hynce Ptáček z Pirkštejna",
                units: [
                    {"type":"KOPINICI","col":15,"row":5},
                    {"type":"KOPINICI","col":15,"row":7},
                    {"type":"KOPINICI","col":15,"row":9},
                    {"type":"HALAPARTNICI","col":14,"row":5},
                    {"type":"HALAPARTNICI","col":14,"row":9},
                    {"type":"TEZKOODENCI","col":15,"row":6},
                    {"type":"KUSNICI","col":16,"row":4},
                    {"type":"KUSNICI","col":16,"row":9},
                    {"type":"LUCISTNICI","col":16,"row":6},
                    {"type":"POLNI_DELO","col":11,"row":2},
                    {"type":"HOUFNICE_PRASKY","col":11,"row":11},
                    {"type":"LEHKA_JIZDA","col":15,"row":3},
                    {"type":"LEHKA_JIZDA","col":15,"row":11},
                    {"type":"TEZKY_RYTIR","col":17,"row":7}
                ],
                reinforcements: {
                    turn: 4,
                    message: "Uherské posily Michala Országha dorazily!",
                    units: [
                        {"type":"TEZKY_RYTIR","col":17,"row":4},
                        {"type":"TEZKY_RYTIR","col":17,"row":9},
                        {"type":"TEZKOODENCI","col":16,"row":3},
                        {"type":"TEZKOODENCI","col":16,"row":11},
                        {"type":"LEHKA_JIZDA","col":17,"row":3},
                        {"type":"LEHKA_JIZDA","col":17,"row":11}
                    ]
                }
            }
        },

        phases: [
            {
                id: 1,
                name: "Obléhací postavení",
                turnRange: [1,3],
                description: "Královské vojsko tlačí na opevněné předhradí a hradní jádro.",
                events: [
                    {"trigger":"turn_1","message":"Obléhání trvá od jara. Dělostřelecká postavení svírají hrad ze severu a jihu."},
                    {
                        trigger: "turn_2",
                        message: "Hrad nemá doloženou studnu, ale chráněný přístup k Vrchlici mohl zajišťovat vodu. Držte obranné pásmo."
                    },
                    {"trigger":"turn_3","message":"Král Zikmund ztrácí trpělivost. Posílá uherské vojsko!"}
                ]
            },
            {
                id: 2,
                name: "Příchod Uhrů",
                turnRange: [4,6],
                description: "Uherské posily mění rovnováhu sil.",
                events: [
                    {"trigger":"turn_4",message: "Uherské posily jsou očekávány. Hlídejte přístupy k hradu."},
                    {
                        trigger: "turn_5",
                        type: "morale_boost",
                        faction: "crusaders",
                        modifier: 20,
                        text: "Morálka královských oddílů roste. Hlídejte obléhací postavení."
                    }
                ]
            },
            {
                id: 3,
                name: "Poslední útok",
                turnRange: [7,10],
                description: "Generální útok na hradby. Obránci bojují o holé přežití.",
                events: [
                    {
                        trigger: "turn_7",
                        message: "Děla ostřelují obranu. Rozhodující je, zda posádka udrží přístupy k hradnímu jádru."
                    },
                    {
                        trigger: "turn_8",
                        type: "panic",
                        faction: "hussites",
                        level: 1,
                        text: "Únava oslabuje obránce. Zkontrolujte soudržnost posádky.", unitStatus: {
                                "type": "JAN_ROHAC",
                                "faction": "hussites",
                                "texts": {
                                    "alive": "Roháč zůstává v boji. Hlídejte soudržnost posádky.",
                                    "routing": "Jan Roháč prchá; nemůže přijímat rozkazy.",
                                    "fallen": "Jan Roháč padl.",
                                    "escaped": "Jan Roháč opustil bojiště."
                                }
                            }
                    },
                    {"trigger":"turn_9","message":"Útočníci hledají cestu přes příkopy. Hlídejte průchody mezi valy."}
                ]
            },
            {
                id: 4,
                name: "Závěrečný odpor",
                turnRange: [11,12],
                description: "O výsledku rozhodne udržení hradního jádra.",
                events: [
                    {"trigger":"turn_11","message":"Bojuje se o přístupy k jádru. Ztráta jeho klíčových pozic ukončí obranu."},
                    {
                        trigger: "turn_12",
                        message: "Udržte klíčová pole hradního jádra. Na nich stojí obrana Sionu."
                    }
                ]
            }
        ],

        victoryConditions: {
            primary: {
                type: 'survive_turns',
                turns: 12,
                description: 'Udržte hrad 12 kol (do soumraku)'
            },
            secondary: [
                { type: 'destroy_percent', percent: 40, description: 'Vyřaďte alespoň 40 % původních útočících oddílů' },
                { type: 'survive_commander', description: 'Jan Roháč přežije' }
            ]
        },

        defeatConditions: {
            primary: {"type":"commander_death","description":"Jan Roháč padne nebo je zajat"},
            alternative: {
                type: "lose_positions",
                positions: [
                    [6,8],
                    [7,8]
                ],
                description: "Nepřítel obsadí hradní jádro"
            }
        },

        specialMechanics: {"lastStand":true},

        debriefing: {
            victory: "Sion jste ubránili. Vaše vítězství se odchýlilo od historie: hrad padl 6. září 1437 a zajatý Roháč byl se svými druhy o tři dny později popraven v Praze.", unitStatus: {
                    "type": "JAN_ROHAC",
                    "faction": "hussites",
                    "texts": {
                        "alive": "Jan Roháč tuto bitvu přežil.",
                        "fallen": "Jan Roháč v této bitvě padl.",
                        "escaped": "Jan Roháč opustil bojiště."
                    }
                },
            defeat: "Obrana Sionu v této partii skončila. Historicky hrad padl 6. září 1437; zajatý Jan Roháč a jeho druhové byli 9. září popraveni v Praze. Přesné počty obětí a dramatické podrobnosti popravy se v podáních liší. Nálezy opevnění a střeliva svědčí o skutečném boji, ne pouze předstíraném obléhání."
        },

        maxTurns: 12,
        playerFaction: 'hussites'
    },

    // ==========================================
    // BITVA: HOŘICE (20. dubna 1423)
    // ==========================================
    horice_1423: {
        id: 'horice_1423',
        mapRevision: 2,
        factionNames: { crusaders: 'Panská jednota' },
        name: 'Bitva u Hořic',
        date: "duben 1423",

        type: 'field_battle',
        difficulty: 3,
        description: "Žižkovo vojsko s vozy brání výšinu Gothard proti silám Čeňka z Vartenberka. Obranné postavení vyvažuje nepřátelskou jízdu.",

        historicalSignificance: 'Žižka u Hořic porazil vojsko Čeňka z Vartenberka. Staré letopisy české líčí, jak po obraně vozů na výšině vyslal do boje čerstvé síly.',
        aiDoctrine: { charge: 'reckless', pursueRouted: true, flankSeeking: true, fearThreshold: 18,
            withdrawal: { fromTurn: 4, losses: 15, target: [9,12], order: 'gothard' } },

        tacticalAdvice: 'Kryjte vrchol palbou a šetřete zálohu za křídly vozů. Od 4. kola se páni po ztrátě 15 oddílů začnou stahovat. Stále mohou zaútočit na dosah.',
        briefing: {
            hussites: 'Na Gothardu už stojí šest sepnutých vozů a dvě děla. Odrazte nápor vojska Čeňka z Vartenberka. Až jeho šiky povolí, vyšlete čerstvé oddíly pod kopec a udržte vrchol.',
            crusaders: 'Žižkovi radikálové se opevnili na kopci. Za panskou jednotu - máte převahu v jízdě, rozdrťte je dříve, než se zformují!'
        },

        mapSize: { width: 18, height: 14 },

        terrain: {
            // Kostel sv. Gotharda na vrcholu kopce
            church: [
                [10,4]
            ],
            // Kopec Gothard (357m) - střed mapy, vyvýšená pozice
            hills: [
                [8,4], [9,4], [11,4],
                [7,5], [8,5], [9,5], [10,5], [11,5], [12,5],
                [7,6], [8,6], [9,6], [10,6], [11,6], [12,6],
                [8,7], [9,7], [10,7], [11,7]
            ],
            // Cesta z Hořic (od severu, končí před kopci)
            road: [
                [9,0], [9,1], [9,2], [9,3],
                [0,10], [1,10], [2,10], [3,10], [4,10], [5,10]
            ],
            // Lesy na okrajích
            forest: [
                [0,0], [1,0], [2,0],
                [0,1], [1,1],
                [15,0], [16,0], [17,0],
                [16,1], [17,1],
                [0,12], [1,12], [2,12],
                [0,13], [1,13], [2,13],
                [15,12], [16,12], [17,12],
                [15,13], [16,13], [17,13]
            ],
            // Město Hořice (severní okraj)
            town: [
                [8,0], [10,0],
                [8,1], [10,1]
            ],
            plains: 'default'
        },

        mapLabels: [
            { text: 'Gothard', hexes: [[8,4], [10,5], [12,6]], offset: [0, 0.35] },
            { text: 'Hořice', hexes: [[8,0], [10,0], [8,1], [10,1]], offset: [0, 0.45] }
        ],

        forces: {
            hussites: {
                commander: 'Jan Žižka z Trocnova',
                units: [
                    // VELITELÉ - uprostřed za hradbou
                    { type: 'JAN_ZIZKA', col: 9, row: 5 },
                    { type: 'DIVIS_BOREK', col: 10, row: 5 },
                    // VOZOVÁ HRADBA - dvě řady na jižním svahu (čelí útoku do svahu),
                    // děla uvnitř. Žižka měl u Hořic ~120 vozů (Dolejší: "dvě řady vozů").
                    { type: 'VOZOVA_HRADBA', col: 8, row: 7 },
                    { type: 'VOZOVA_HRADBA', col: 9, row: 7 },
                    { type: 'VOZOVA_HRADBA', col: 10, row: 7 },
                    { type: 'VOZOVA_HRADBA', col: 11, row: 7 },
                    { type: 'VOZOVA_HRADBA', col: 7, row: 6 },
                    { type: 'VOZOVA_HRADBA', col: 12, row: 6 },
                    // Děla v hradbě
                    { type: 'HOUFNICE', col: 9, row: 6 },
                    { type: 'TARASNICE', col: 10, row: 6 },
                    // Střelci za vozy
                    { type: 'RUCNICARI', col: 8, row: 6 },
                    { type: 'RUCNICARI', col: 11, row: 6 },
                    { type: 'KUSINICI_HUSITI', col: 8, row: 5 },
                    { type: 'KUSINICI_HUSITI', col: 11, row: 5 },
                    // Pěchota uvnitř/za hradbou
                    { type: 'SUDLICNICI', col: 7, row: 5 },
                    { type: 'SUDLICNICI', col: 12, row: 5 },
                    { type: 'CEPNICI', col: 8, row: 4 },
                    { type: 'PAVEZNICI', col: 9, row: 4 },
                    { type: 'PAVEZNICI', col: 11, row: 4 },
                    // Orebitská jízda na křídlech - VÝPAD dolů ze svahu po zlomení nepřítele
                    { type: 'JIZDA_HUSITI', col: 5, row: 5 },
                    { type: 'JIZDA_HUSITI', col: 6, row: 6 },
                    { type: 'JIZDA_HUSITI', col: 13, row: 5 },
                    { type: 'JIZDA_HUSITI', col: 14, row: 6 }
                ]
            },
            crusaders: {
                commander: 'Čeněk z Vartenberka',
                units: [
                    // VELITEL
                    { type: 'CENEK_VARTENBERK', col: 9, row: 11 },
                    // Další velitelé
                    { type: 'ARNOST_FLASKA', col: 7, row: 11 },
                    { type: 'JINDRICH_BERKA', col: 11, row: 11 },
                    // Těžká jízda - hlavní útočná síla
                    { type: 'TEZKY_RYTIR', col: 6, row: 10 },
                    { type: 'TEZKY_RYTIR', col: 7, row: 10 },
                    { type: 'TEZKY_RYTIR', col: 8, row: 10 },
                    { type: 'TEZKY_RYTIR', col: 9, row: 10 },
                    { type: 'TEZKY_RYTIR', col: 10, row: 10 },
                    { type: 'TEZKY_RYTIR', col: 11, row: 10 },
                    { type: 'TEZKY_RYTIR', col: 12, row: 10 },
                    // Lehká jízda na křídlech
                    { type: 'LEHKA_JIZDA', col: 4, row: 10 },
                    { type: 'LEHKA_JIZDA', col: 5, row: 10 },
                    { type: 'LEHKA_JIZDA', col: 13, row: 10 },
                    { type: 'LEHKA_JIZDA', col: 14, row: 10 },
                    // Pěchota
                    { type: 'KOPINICI', col: 6, row: 12 },
                    { type: 'KOPINICI', col: 7, row: 12 },
                    { type: 'KOPINICI', col: 8, row: 12 },
                    { type: 'KOPINICI', col: 10, row: 12 },
                    { type: 'KOPINICI', col: 11, row: 12 },
                    { type: 'KOPINICI', col: 12, row: 12 },
                    { type: 'HALAPARTNICI', col: 9, row: 12 },
                    // Střelci
                    { type: 'KUSNICI', col: 5, row: 11 },
                    { type: 'KUSNICI', col: 13, row: 11 },
                    // Prameny mluví nejméně o trojnásobné přesile. Plný poměr by
                    // zahltil tahy AI; tyto dva šiky jej herně komprimují, ale
                    // dávají panské jednotě zřetelnou početní převahu bez HP buffů.
                    { type: 'TEZKY_RYTIR', col: 4, row: 9 },
                    { type: 'TEZKY_RYTIR', col: 5, row: 9 },
                    { type: 'TEZKY_RYTIR', col: 6, row: 9 },
                    { type: 'TEZKY_RYTIR', col: 7, row: 9 },
                    { type: 'TEZKY_RYTIR', col: 8, row: 9 },
                    { type: 'TEZKY_RYTIR', col: 9, row: 9 },
                    { type: 'TEZKY_RYTIR', col: 10, row: 9 },
                    { type: 'TEZKY_RYTIR', col: 11, row: 9 },
                    { type: 'TEZKY_RYTIR', col: 12, row: 9 },
                    { type: 'TEZKY_RYTIR', col: 13, row: 9 },
                    { type: 'KOPINICI', col: 5, row: 13 },
                    { type: 'HALAPARTNICI', col: 6, row: 13 },
                    { type: 'KOPINICI', col: 7, row: 13 },
                    { type: 'HALAPARTNICI', col: 8, row: 13 },
                    { type: 'KOPINICI', col: 9, row: 13 },
                    { type: 'HALAPARTNICI', col: 10, row: 13 },
                    { type: 'KOPINICI', col: 11, row: 13 },
                    { type: 'HALAPARTNICI', col: 12, row: 13 }
                ]
            }
        },

        phases: [
            {
                id: 1,
                name: 'Zaujmutí pozic',
                turnRange: [1, 2],
                description: 'Husité se opevňují na kopci Gothard, panská jednota se shromažďuje.',
                events: [
                    { trigger: 'turn_1', message: "Šest vozů už je sepnutých. Držte vrchol a nechte si zálohu pro výpad pod kopec.", unitStatus: {
                            "type": "JAN_ZIZKA",
                            "faction": "hussites",
                            "texts": {
                                "alive": "Žižka drží Gothard se šesti sepnutými vozy. Nechte si část pěchoty nebo jízdy v záloze pro výpad pod kopec.",
                                "routing": "Jan Žižka prchá; nemůže přijímat rozkazy.",
                                "fallen": "Jan Žižka padl.",
                                "escaped": "Jan Žižka opustil bojiště."
                            }
                        } },
                    { trigger: 'turn_2', message: 'Panská jednota se formuje k útoku pod kopcem.' }
                ]
            },
            {
                id: 2,
                name: "Hrozba čelního útoku",
                turnRange: [3, 5],
                description: "Hlídejte přístupy ke Gothardu a dojezd nepřátelské jízdy.",
                events: [
                    { trigger: 'turn_3', message: "Hlídejte přístupy ke Gothardu a pohyb panské jednoty.", unitStatus: {
                            "type": "CENEK_VARTENBERK",
                            "faction": "crusaders",
                            "texts": {
                                "alive": "Čeněk z Vartenberka zůstává na bojišti. Hlídejte přístupy ke Gothardu.",
                                "routing": "Čeněk z Vartenberka prchá; nemůže přijímat rozkazy.",
                                "fallen": "Čeněk z Vartenberka padl.",
                                "escaped": "Čeněk z Vartenberka opustil bojiště."
                            }
                        } },
                    { trigger: 'turn_4', message: "Svah brání rozjezdu. Nepřátelská jízda už nemá bonus nárazu.", forceStatus: {
                            "faction": "crusaders",
                            "kind": "cavalry",
                            "texts": {
                                "ready": "Nepřátelská jízda ztrácí na svahu bonus nárazu. Stále může bojovat.",
                                "routing": "Zbývající nepřátelská jízda prchá. Hlídejte ostatní oddíly.",
                                "absent": "Nepřátelská jízda už na bojišti není. Hlídejte ostatní oddíly."
                            }
                        } },
                    { trigger: 'turn_4', type: 'cavalry_charge_blocked' }
                ]
            },
            {
                id: 3,
                name: "Boj o Gothard",
                turnRange: [6, 8],
                description: "Využijte svah a kryjte vlastní střelce.",
                events: [
                    { trigger: 'turn_6', message: "Před dalším postupem zkontrolujte střelce a jejich dostřel.", forceStatus: {
                            "faction": "hussites",
                            "kind": "ranged",
                            "texts": {
                                "ready": "Máte bojeschopné střelce. Před palbou zkontrolujte dostřel a zbývající výstřely.",
                                "routing": "Vaši zbývající střelci prchají. Zkontrolujte ostatní oddíly.",
                                "absent": "Vaši střelci už na bojišti nejsou. Zkontrolujte ostatní oddíly."
                            }
                        } },
                    { trigger: 'turn_7', message: "Hledejte slabé místo nepřátelského houfu.", unitStatus: {
                            "type": "ARNOST_FLASKA",
                            "faction": "crusaders",
                            "texts": {
                                "alive": "Arnošt Flaška zůstává na bojišti. Hledejte slabé místo nepřátelského houfu.",
                                "routing": "Arnošt Flaška prchá; nemůže přijímat rozkazy.",
                                "fallen": "Arnošt Flaška padl.",
                                "escaped": "Arnošt Flaška opustil bojiště."
                            }
                        } },
                    { trigger: 'turn_7', type: 'morale_drop', faction: 'crusaders', amount: 2, text: "Morálka panské jednoty klesá. Hledejte slabé místo." }
                ]
            },
            {
                id: 4,
                name: "Boj na dvou místech",
                turnRange: [9, 11],
                description: "Držte vrchol i pás pod kopcem současně.",
                events: [
                    { trigger: 'turn_9', message: "Zkontrolujte obsazení vrcholu i pásu pod kopcem.", unitStatus: {
                            "type": "JAN_ZIZKA",
                            "faction": "hussites",
                            "texts": {
                                "alive": "Žižka zůstává v boji. I při výpadu nechte dva oddíly na vrcholu.",
                                "routing": "Jan Žižka prchá; nemůže přijímat rozkazy.",
                                "fallen": "Jan Žižka padl.",
                                "escaped": "Jan Žižka opustil bojiště."
                            }
                        } },
                    { trigger: 'turn_10', message: "Hlídejte zbývající odpor panské jednoty.", forceStatus: {
                            "faction": "crusaders",
                            "kind": "field",
                            "texts": {
                                "ready": "Část nepřátelských oddílů stále drží. Nepolevujte.",
                                "routing": "Zbývající bojové oddíly nepřítele prchají. Hlídejte hlavní cíl.",
                                "absent": "Bojové oddíly nepřítele už na bojišti nejsou. Hlídejte hlavní cíl."
                            }
                        } }
                ]
            },
            {
                id: 5,
                name: "Závěrečná kola",
                turnRange: [12, 14],
                description: "Závěr se blíží. Hlídejte hlavní cíl.",
                events: [
                    { trigger: 'turn_12', message: "Hlídejte oba cíle. Záchrana obou vlastních děl vám vynese bonus." },
                    { trigger: 'turn_13', message: "Závěr se blíží. Hlídejte hlavní cíl.", unitStatus: {
                            "type": "CENEK_VARTENBERK",
                            "faction": "crusaders",
                            "texts": {
                                "alive": "Čeněk z Vartenberka zůstává na bojišti. Hlídejte hlavní cíl.",
                                "routing": "Čeněk z Vartenberka prchá; nemůže přijímat rozkazy.",
                                "fallen": "Čeněk z Vartenberka padl.",
                                "escaped": "Čeněk z Vartenberka opustil bojiště."
                            }
                        } }
                ]
            }
        ],

        victoryConditions: {
            primary: {
                type: 'counterattack',
                percent: 60,
                objectives: [
                    { id: 'summit', labelKey: 'gothard', count: 2, requireSteady: true,
                        positions: [[8,5], [9,5], [10,5], [11,5]],
                        description: 'Držte dvě ze čtyř polí na vrcholu kterýmikoli vlastními oddíly.' },
                    { id: 'sortie', labelKey: 'sortie', count: 2, requireSteady: true,
                        positions: [[6,8], [7,8], [8,8], [9,8], [10,8], [11,8], [12,8], [13,8],
                                    [6,9], [7,9], [8,9], [9,9], [10,9], [11,9], [12,9], [13,9]],
                        description: 'Do označeného pásu pod kopcem pošlete dva oddíly jízdy nebo pěchoty pro boj zblízka.' }
                ],
                description: 'Do konce 14. kola vyřaďte 25 ze 41 nepřátelských oddílů. Současně držte dvě pole na Gothardu a dvě pod kopcem. Pod kopcem se počítá jen jízda a pěchota pro boj zblízka.'
            },
            secondary: [
                { type: 'protect_artillery', minCount: 2, description: 'Zachraňte obě vlastní děla.' }
            ]
        },

        debriefing: {
            victory: 'Gothard zůstal ve vašich rukou. Výpadem pod kopec jste dovršili porážku panské jednoty.',
            defeat: 'U Hořic bylo třeba spojit obranu vrcholu s výpadem a vyřadit dost nepřátelských oddílů. V této partii se to nepodařilo.'
        },

        maxTurns: 14,
        playerFaction: 'hussites'
    },

    // ==========================================
    // BITVA U MALEŠOVA (7. června 1424)
    // ==========================================
    malesov_1424: {
        id: 'malesov_1424',
        factionNames: { crusaders: 'Pražský svaz' },
        name: 'Bitva u Malešova',
        date: '7. června 1424',
        type: 'field_battle',
        difficulty: 4,
        description: "Žižkovo vojsko využívá obranné postavení proti koalici Pražanů a šlechty. Připravte protiútok ze svahu.",
        historicalSignificance: "Významné Žižkovo vítězství nad koalicí Pražanů a šlechty. Přesné místo střetu i počty padlých zůstávají předmětem výkladu.",

        briefing: {
            hussites: 'Protižižkovská koalice vás dostihla u Malešova. Využijte svah nad údolím potoka Bohynka. Nepřítel má početní převahu, ale terén je na vaší straně!',
            crusaders: 'Konečně jsme Žižku dostihli! Má méně mužů. Vtrhneme do údolí a rozdrtíme Žižkovce jednou provždy!'
        },

        mapSize: { width: 18, height: 14 },

        terrain: {
            // Svah nad údolím Bohynky (husitská pozice - horní část mapy)
            hills: [
                [4,2], [5,2], [6,2], [7,2], [8,2], [9,2], [10,2], [11,2], [12,2], [13,2],
                [5,3], [6,3], [7,3], [8,3], [9,3], [10,3], [11,3], [12,3],
                [6,4], [7,4], [8,4], [9,4], [10,4], [11,4]
            ],
            // Potok Bohynka (střed mapy - úzké údolí s brody)
            water: [
                [0,7], [1,7], [2,7], [3,7], [4,7], [5,7],
                // Brod u cesty: [9,7] vynechán
                [13,7], [14,7], [15,7], [16,7], [17,7]
            ],
            // Bažinaté údolí potoka (zpomaluje postup, ale průchodné)
            swamp: [
                [2,6], [3,6], [4,6], [5,6], [6,6], [7,6], [10,6], [11,6], [12,6], [13,6], [14,6], [15,6],
                [6,7], [7,7], [8,7], [9,7], [10,7], [11,7], [12,7],  // Údolí kolem brodu
                [2,8], [3,8], [4,8], [5,8], [6,8], [7,8], [10,8], [11,8], [12,8], [13,8], [14,8], [15,8]
            ],
            // Cesta k Malešovu (od jihu)
            road: [
                [9,13], [9,12], [9,11], [9,10], [9,9], [9,8]
            ],
            // Lesy na okrajích
            forest: [
                [0,0], [1,0], [2,0], [0,1], [1,1],
                [15,0], [16,0], [17,0], [16,1], [17,1],
                [0,12], [1,12], [0,13], [1,13],
                [16,12], [17,12], [16,13], [17,13]
            ],
            // Tvrz Malešov (jihovýchod)
            town: [
                [14,11], [15,11],
                [14,12], [15,12]
            ],
            plains: 'default'
        },

        mapLabels: [
            { text: 'Potok Bohynka', i18nKey: 'bohynkaBrook', hexes: [[1,7], [3,7], [5,7], [13,7], [15,7], [17,7]], offset: [0, 0.25] },
            { text: 'Tvrz Malešov', i18nKey: 'malesovFortress', hexes: [[14,11], [15,11], [14,12], [15,12]], offset: [-0.35, 0] }
        ],

        forces: {
            hussites: {
                commander: 'Jan Žižka z Trocnova',
                units: [
                    // VELITELÉ - Žižka a jeho průvodci
                    { type: 'JAN_ZIZKA', col: 8, row: 3 },
                    { type: 'JAN_ROHAC', col: 9, row: 3 },
                    { type: 'JAN_HVEZDA', col: 10, row: 3 },
                    { type: 'VIKTORIN_BOCEK', col: 7, row: 3 },
                    // Vozová hradba na svahu (tvořící obrannou linii)
                    { type: 'VOZOVA_HRADBA', col: 5, row: 4 },
                    { type: 'VOZOVA_HRADBA', col: 6, row: 4 },
                    { type: 'VOZOVA_HRADBA', col: 7, row: 4 },
                    { type: 'VOZOVA_HRADBA', col: 8, row: 4 },
                    { type: 'VOZOVA_HRADBA', col: 9, row: 4 },
                    { type: 'VOZOVA_HRADBA', col: 10, row: 4 },
                    { type: 'VOZOVA_HRADBA', col: 11, row: 4 },
                    { type: 'VOZOVA_HRADBA', col: 12, row: 4 },
                    // Pěchota za hradbou
                    { type: 'CEPNICI', col: 6, row: 3 },
                    { type: 'CEPNICI', col: 11, row: 3 },
                    { type: 'SUDLICNICI', col: 5, row: 3 },
                    { type: 'SUDLICNICI', col: 12, row: 3 },
                    { type: 'KOPINICI_HUSITI', col: 7, row: 2 },
                    { type: 'KOPINICI_HUSITI', col: 10, row: 2 },
                    // Střelci (ručnice a kuše)
                    { type: 'RUCNICARI', col: 8, row: 2 },
                    { type: 'RUCNICARI', col: 9, row: 2 },
                    { type: 'KUSINICI_HUSITI', col: 6, row: 2 },
                    { type: 'KUSINICI_HUSITI', col: 11, row: 2 },
                    // Děla na svahu
                    { type: 'HOUFNICE', col: 5, row: 2 },
                    { type: 'HOUFNICE', col: 12, row: 2 },
                    // Jízda na křídlech (pro protiútok)
                    { type: 'JIZDA_HUSITI', col: 4, row: 3 },
                    { type: 'JIZDA_HUSITI', col: 13, row: 3 }
                ]
            },
            crusaders: {
                commander: 'Diviš Bořek z Miletínka',
                units: [
                    // VELITELÉ koalice - Diviš Bořek vede pražské vojsko. Žižkův
                    // spojenec u Hořic 1423, o rok později jeho protivník (občanská válka).
                    { type: 'DIVIS_BOREK', col: 9, row: 11 },
                    { type: 'ARNOST_FLASKA', col: 7, row: 11 },
                    { type: 'JINDRICH_BERKA', col: 11, row: 11 },
                    // Těžká jízda - hlavní síla (7-8000 mužů historicky)
                    { type: 'TEZKY_RYTIR', col: 5, row: 10 },
                    { type: 'TEZKY_RYTIR', col: 6, row: 10 },
                    { type: 'TEZKY_RYTIR', col: 7, row: 10 },
                    { type: 'TEZKY_RYTIR', col: 8, row: 10 },
                    { type: 'TEZKY_RYTIR', col: 9, row: 10 },
                    { type: 'TEZKY_RYTIR', col: 10, row: 10 },
                    { type: 'TEZKY_RYTIR', col: 11, row: 10 },
                    { type: 'TEZKY_RYTIR', col: 12, row: 10 },
                    { type: 'TEZKY_RYTIR', col: 13, row: 10 },
                    // Lehká jízda na křídlech
                    { type: 'LEHKA_JIZDA', col: 3, row: 10 },
                    { type: 'LEHKA_JIZDA', col: 4, row: 10 },
                    { type: 'LEHKA_JIZDA', col: 14, row: 10 },
                    { type: 'LEHKA_JIZDA', col: 15, row: 10 },
                    // Pražská pěchota (umírnění husité)
                    { type: 'KOPINICI', col: 6, row: 12 },
                    { type: 'KOPINICI', col: 7, row: 12 },
                    { type: 'KOPINICI', col: 8, row: 12 },
                    { type: 'KOPINICI', col: 9, row: 12 },
                    { type: 'KOPINICI', col: 10, row: 12 },
                    { type: 'KOPINICI', col: 11, row: 12 },
                    { type: 'KOPINICI', col: 12, row: 12 },
                    { type: 'HALAPARTNICI', col: 5, row: 12 },
                    { type: 'HALAPARTNICI', col: 13, row: 12 },
                    // Pražští střelci
                    { type: 'KUSNICI', col: 5, row: 11 },
                    { type: 'KUSNICI', col: 13, row: 11 },
                    { type: 'KUSNICI', col: 6, row: 11 },
                    { type: 'KUSNICI', col: 12, row: 11 },
                    // Záloha pěchoty
                    { type: 'KOPINICI', col: 7, row: 13 },
                    { type: 'KOPINICI', col: 8, row: 13 },
                    { type: 'KOPINICI', col: 10, row: 13 },
                    { type: 'KOPINICI', col: 11, row: 13 }
                ]
            }
        },

        phases: [
            {
                id: 1,
                name: "Zaujmutí pozic",
                turnRange: [1,2],
                description: "Využijte svah nad Bohynkou a úzké přístupy údolím.",
                events: [
                    {
                        trigger: "turn_1",
                        message: "Před rozkazy si prohlédněte svah a údolí Bohynky.", unitStatus: {
                                "type": "JAN_ROHAC",
                                "faction": "hussites",
                                "texts": {
                                    "alive": "Roháč zůstává v boji. Využijte svah nad Bohynkou.",
                                    "routing": "Jan Roháč prchá; nemůže přijímat rozkazy.",
                                    "fallen": "Jan Roháč padl.",
                                    "escaped": "Jan Roháč opustil bojiště."
                                }
                            }
                    },
                    {
                        trigger: "turn_2",
                        message: "Úzké údolí omezuje možnosti rozvinutí. Využijte terén.", unitStatus: {
                                "type": "JAN_HVEZDA",
                                "faction": "hussites",
                                "texts": {
                                    "alive": "Jan Hvězda zůstává v boji. Hlídejte úzké průchody údolím.",
                                    "routing": "Jan Hvězda prchá; nemůže přijímat rozkazy.",
                                    "fallen": "Jan Hvězda padl.",
                                    "escaped": "Jan Hvězda opustil bojiště."
                                }
                            }
                    }
                ]
            },
            {
                id: 2,
                name: "Přístupy údolím",
                turnRange: [3,5],
                description: "Údolí omezuje rozvinutí jízdy. Hlídejte i ostatní přístupy.",
                events: [
                    {"trigger":"turn_3",message: "Sledujte pohyb koalice a její přístupy do údolí.", unitStatus: {
                            "type": "DIVIS_BOREK",
                            "faction": "crusaders",
                            "texts": {
                                "alive": "Diviš Bořek zůstává na bojišti. Hlídejte přístupy do údolí.",
                                "routing": "Diviš Bořek prchá; nemůže přijímat rozkazy.",
                                "fallen": "Diviš Bořek padl.",
                                "escaped": "Diviš Bořek opustil bojiště."
                            }
                        }},
                    {"trigger":"turn_4",message: "Sledujte, zda jízda využije údolí, nebo hledá jiný přístup.", forceStatus: {
                            "faction": "crusaders",
                            "kind": "cavalry",
                            "texts": {
                                "ready": "Část nepřátelské jízdy stále drží. Hlídejte přístupy do údolí.",
                                "routing": "Zbývající nepřátelská jízda prchá. Hlídejte ostatní oddíly.",
                                "absent": "Nepřátelská jízda už na bojišti není. Hlídejte ostatní oddíly."
                            }
                        }},
                    {
                        trigger: "turn_5",
                        type: "terrain_penalty",
                        faction: "crusaders",
                        text: "V této fázi mají nepřátelské jezdecké oddíly o bod pohybu méně, nejméně však jeden."
                    }
                ]
            },
            {
                id: 3,
                name: "Rozhodování v údolí",
                turnRange: [6,8],
                description: "Využijte dostřel střelců a hledejte cestu k průlomu.",
                events: [
                    {"trigger":"turn_6",message: "Zkontrolujte dostřel a zbývající výstřely svých střelců.", forceStatus: {
                            "faction": "hussites",
                            "kind": "ranged",
                            "texts": {
                                "ready": "Máte bojeschopné střelce. Před palbou zkontrolujte dostřel a zbývající výstřely.",
                                "routing": "Vaši zbývající střelci prchají. Zkontrolujte ostatní oddíly.",
                                "absent": "Vaši střelci už na bojišti nejsou. Zkontrolujte ostatní oddíly."
                            }
                        }},
                    {"trigger":"turn_7",message: "Prohlédněte koaliční oddíly na mapě a v přehledu armády."},
                    {
                        trigger: "turn_8",
                        type: "morale_drop",
                        faction: "crusaders",
                        amount: 3,
                        text: "Morálka koalice klesá. Sledujte, které oddíly ještě drží."
                    },
                    {
                        trigger: "turn_5",
                        triggerBefore: "turn_10",
                        condition: {
                            type: "units_in_area",
                            faction: "crusaders",
                            area: {"minCol":4,"maxCol":14,"minRow":5,"maxRow":9},
                            minCount: 4
                        },
                        type: "panic",
                        faction: "crusaders",
                        level: 3,
                        title: "Rozvrácené čelo kolony",
                        text: "Natěsnané oddíly se pod palbou nemohou rozvinout. Zmatek v čele kolony podlamuje soudržnost dalších šiků."
                    }
                ]
            },
            {
                id: 4,
                name: "Příležitost k průlomu",
                turnRange: [9,11],
                description: "Včas proražte k označeným cílovým polím.",
                events: [
                    {"trigger":"turn_9",message: "Dostaňte bojeschopný oddíl na označený cíl před koncem limitu.", unitStatus: {
                            "type": "JAN_ZIZKA",
                            "faction": "hussites",
                            "texts": {
                                "alive": "Žižka zůstává v boji. Připravte průlom k označeným cílovým polím.",
                                "routing": "Jan Žižka prchá; nemůže přijímat rozkazy.",
                                "fallen": "Jan Žižka padl.",
                                "escaped": "Jan Žižka opustil bojiště."
                            }
                        }},
                    {"trigger":"turn_10",message: "Před protiútokem zkontrolujte zbývající síly.", forceStatus: {
                            "faction": "hussites",
                            "kind": "field",
                            "texts": {
                                "ready": "Máte bojeschopné oddíly. Zvažte, kudy je vést k průlomu.",
                                "routing": "Vaše zbývající bojové oddíly prchají. Vyčkejte, zda se znovu zformují.",
                                "absent": "Vaše bojové oddíly už na bojišti nejsou. Zkontrolujte zbývající síly."
                            }
                        }},
                    {
                        trigger: "turn_11",
                        type: "charge_bonus",
                        faction: "hussites",
                        amount: 15,
                        text: "Útok z kopce! +15% k útoku husitských jednotek."
                    }
                ]
            },
            {
                id: 5,
                name: "Závěr střetu",
                turnRange: [12,15],
                description: "Čas se krátí. Hlídejte cílová pole i zbývající odpor.",
                events: [
                    {"trigger":"turn_12",message: "Hlídejte zbývající odpor koalice a cestu k cíli.", forceStatus: {
                            "faction": "crusaders",
                            "kind": "field",
                            "texts": {
                                "ready": "Část koaličních oddílů stále drží. Nepolevujte.",
                                "routing": "Zbývající bojové oddíly nepřítele prchají. Hlídejte hlavní cíl.",
                                "absent": "Bojové oddíly nepřítele už na bojišti nejsou. Hlídejte hlavní cíl."
                            }
                        }},
                    {"trigger":"turn_13",message: "Sledujte pohyb koaličních oddílů.", unitStatus: {
                            "type": "DIVIS_BOREK",
                            "faction": "crusaders",
                            "texts": {
                                "alive": "Diviš Bořek zůstává na bojišti. Sledujte pohyb jeho oddílů.",
                                "routing": "Diviš Bořek prchá; nemůže přijímat rozkazy.",
                                "fallen": "Diviš Bořek padl.",
                                "escaped": "Diviš Bořek opustil bojiště."
                            }
                        }},
                    {
                        trigger: "turn_14",
                        message: "Další postup zvažte podle soudržnosti a ztrát obou stran."
                    },
                    {"trigger":"turn_15",message: "Dokončete průlom k označeným cílovým polím."}
                ]
            }
        ],

        victoryConditions: {
            primary: {
                type: "breakthrough",
                positions: [
                    [8,11],
                    [9,11],
                    [10,11]
                ],
                count: 1,
                deadline: 10,
                description: "Vyrazte ze svahu a prorazte koaliční šik — obsaďte jeho pozici do kola 10"
            },
            secondary: [
                {
                    type: "hold_position",
                    id: "hold_command_post",
                    mapMarker: true,
                    count: 2,
                    positions: [
                        [7,3],
                        [8,3],
                        [9,3],
                        [10,3]
                    ],
                    description: "Při vítězství držte alespoň 2 ze 4 označených polí velitelského stanoviště"
                },
                {"type":"survive_commander","target":"JAN_ZIZKA","description":"Jan Žižka musí přežít"},
                {"type":"max_losses_percent","percent":30,"description":"Ztraťte méně než 30 % původních vlastních oddílů"}
            ]
        },

        debriefing: {
            victory: "Koaliční obrana je prolomena! V této partii uspěl váš postup ze svahu. Historicky vítězství u Malešova otevřelo Žižkovi cestu ke Kutné Hoře. Pozdější příběh o vozech s kamením není spolehlivě doloženým vysvětlením tohoto úspěchu.", victoryVariants: {"enemyEliminated":"Vyhráli jste vyřazením nepřítele. Potřebný počet hlavních cílových polí však při vítězství obsazený nebyl."},
            defeat: "Průlom u Malešova se v této partii nepodařil. Výsledek sám neurčuje Žižkův osobní osud; označení sirotci se pro část jeho následovníků ujalo až po jeho smrti."
        },

        maxTurns: 15,
        playerFaction: 'hussites'
    }
};

// Zachováme rozestavení, rozkazy i indexy událostí z doby před zavedením
// aktivní obrany. Žatec a Ústí mají ještě starší verzi odvozenou z této.
function previousDefence(scenario) {
    const { maneuver, firstTurn, byTurn, minWagons, town, objectives, ...primary } = scenario.victoryConditions.primary;
    const old = {
        ...scenario, legacyObjectives: true, legacyKey: 'previous', mapRevision: (scenario.mapRevision - 1),
        tacticalAdvice: undefined, briefing: { ...scenario.briefing },
        phases: scenario.phases.map(p => ({ ...p, events: p.events.map(e => ({ ...e })) })),
        victoryConditions: { primary, secondary: scenario.victoryConditions.secondary.map(o => ({ ...o })) }
    };
    const [opening, middle, end, attack, last] = old.phases;
    const [bonus] = old.victoryConditions.secondary;
    if (scenario.id === 'nekmir_1419') {
        old.maxTurns = 12;
        old.specialMechanics = { firstWagonWall: { ...scenario.specialMechanics.firstWagonWall,
            description: 'Historicky první použití vozové hradby' } };
        primary.description = 'Přežijte 10 kol s alespoň 50 % oddílů a vyřaďte Hynka z Nekmíře';
        bonus.minWagons = 5;
        bonus.description = 'Uchraňte alespoň 5 vozů';
        old.briefing.hussites = 'Landfrýd dostihl váš houf s vozy poblíž Nekmíře. Sražte vozy do obrany, kryjte pěchotu a vyřaďte Hynka. Pouhé čekání k vítězství nestačí. Sedm vozů a jejich polokruhová formace představují herní zpracování stručné zprávy, ne přesný plán bitvy.';
        opening.events[1].text = 'TIP: Vozy máš na pochodu (rozpojené). Sepni je do vozové hradby — polokruh otevřený k tvrzi. Na uzavřený kruh 7 vozů nestačí.';
        middle.events[1].condition = { type: 'closed_wagons', faction: 'hussites', minCount: 3 };
        middle.events[1].text = 'Vozy drží pohromadě. Střelci mohou bezpečněji krýt pěchotu — využijte chvíle k útoku na Hynka.';
        const { visible, ...condition } = attack.events[0].condition;
        attack.events[0].condition = condition;
        last.events[0].condition = { type: 'faction_losses_percent', faction: 'crusaders', percent: 50 };
        last.events[0].message = 'Landfrýd utrpěl těžké ztráty. Zbývá dokončit střet s Hynkem.';
        old.debriefing = { ...old.debriefing, defeat: 'U Nekmíře se nepodařilo udržet potřebnou sílu a vyřadit Hynka. Přesný průběh historického střetu neznáme; výsledek této partie je herní rekonstrukce.' };
    } else if (scenario.id === 'vitkov_1420') {
        old.aiDoctrine = { advance: 'assault' };
        old.briefing.hussites = 'Braňte sruby a zídku na Vítkově. Úzká šíje omezuje rozvinutí útočníků; vydržte do příchodu pražské pomoci. Kronikář líčí malou posádku včetně žen, nikoli vozovou hradbu.';
        const force = scenario.forces.hussites;
        const help = force.reinforcements;
        old.forces = { ...old.forces, hussites: { ...force, reinforcements: {
            ...help, message: 'Z Prahy přichází pomoc! Udržte opevnění a kryjte její postup.',
            units: help.units.map(u => u.type === 'KUSINICI_HUSITI' ? { ...u, type: 'SUDLICNICI' } : u)
        } } };
        middle.description = 'Hlídejte přístupy ke srubům. Pomoc z Prahy je očekávána.';
        end.description = 'Udržte potřebný počet oddílů do konce stanoveného kola.';
        primary.description = 'Přežijte do kola 8 s alespoň 30% jednotek';
    } else if (scenario.id === 'zatec_1421') {
        old.tacticalAdvice = 'Pošlete na západní hradbu třetí oddíl jako zálohu. Rozhodne stav po posledním tahu protivníka. Do té doby můžete opuštěná pole znovu obsadit.';
        old.briefing.hussites = 'Ohře chrání Žatec ze tří stran. Na západě se křižácká pěchota tlačí k hradbě. Střídejte oslabené oddíly a udržte obranu až do konce obléhání.';
        old.briefing.crusaders = 'Rozbijte žateckou hradbu děly a vezměte město. Erkinger vede útok. Padne-li Žatec, husitský severozápad je váš.';
        old.mapLabels = scenario.mapLabels.map(label => label.i18nKey === 'threatenedWall'
            ? { ...label, text: 'Západní hradba', i18nKey: 'westernWall' } : label);
        middle.description = 'Hlídejte západní přístup k Žatci.';
        middle.events[0].message = 'Hlídejte západní přístup k městu.';
        end.events[1].message = 'Poslední kolo. Po vašem tahu ještě hraje protivník. Nechte na západní hradbě dost obránců, aby dva vydrželi až do konce.';
        delete primary.description;
        primary.objectives = [{ ...objectives[0], labelKey: 'westernWall' }];
        primary.description = 'Po 12 celých kolech musí přežít alespoň 6 ze 13 původních oddílů a pěchota nebo střelci musí držet dvě z pěti označených polí západní hradby.';
        bonus.description = 'Vyřaďte Erkingera ze Seinsheim z bitvy';
    } else {
        old.aiDoctrine = { withdrawal: { fromTurn: 8, losses: 3, target: [2,5] } };
        old.specialMechanics = { noQuarterGiven: { ...scenario.specialMechanics.noQuarterGiven,
            description: 'Obě strany si před bojem slíbily nikoho nešetřit' } };
        old.tacticalAdvice = 'Zpoza vozů soustřeďte palbu na oslabené oddíly. Od 8. kola se protivník po ztrátě tří oddílů začne stahovat. Za samotný ústup se vyřazení nepočítá.';
        old.briefing.hussites = 'Z návrší Na Běhání kryjete obléhání Ústí. Odrazte nápor Sasů a Míšeňanů. Zasaďte jim rozhodující úder, dokud jsou na dostřel.';
        opening.events[0].message = 'Smírný list odmítnut! Němci pyšně vzkázali, že "nikoho neživit nebudou a všechny pobijí" - Češi se proto zavázali stejným slibem. Pardon nedá nikdo.';
        end.events[1].message = 'Historická poznámka: prameny zmiňují zabíjení zajatých pánů.';
        primary.type = 'destroy_percent';
        primary.description = 'Do konce 12. kola vyřaďte alespoň 8 z 15 nepřátelských oddílů.';
        bonus.description = 'Vyřaďte alespoň 75 % původních nepřátelských oddílů';
    }
    return old;
}

// Staré pozice a záznamy Kroniky používají původní úkol a časový limit.
// Obě verze sdílejí mapu, jednotky i chování nepřítele.
function originalDomazlice(scenario) {
    return {
        ...scenario,
        mapRevision: 1,
        legacyObjectives: true,
        tacticalAdvice: undefined,
        phases: scenario.phases.map(phase => phase.id === 3 ? { ...phase, turnRange: [7, 12] } : phase),
        victoryConditions: {
            primary: {"type":"destroy_or_rout","percent":60,"description":"Vyřaďte 60 % původní křižácké armády NEBO po zhroucení morálky obraťte na útěk většinu zbývajících oddílů."},
            secondary: [
                {
                    type: "capture_position",
                    id: "reach_domazlice",
                    mapMarker: true,
                    positions: [
                        [16,6],
                        [17,6]
                    ],
                    description: "Při vítězství mějte vlastní oddíl na obou označených polích u Domažlic"
                }
            ]
        },

        debriefing: {
            victory: "Zlomili jste odpor křižáckého polního vojska. Přístup k Domažlicím je samostatný volitelný cíl. Historická výprava se rozpadla ve zmatku a strachu z husitů; místy se přesto bojovalo.", victoryVariants: {"approachSecured":"Zlomili jste odpor křižáckého vojska a obsadili obě označená pole přístupu k Domažlicím. Volitelný cíl je splněn. Historický rozpad výpravy však nezpůsobila samotná píseň."},
            defeat: "Odpor křižáckého vojska se nepodařilo zlomit. Bitva končí porážkou."
        },

        maxTurns: 12
    };
}

// Revize 1 patří rozehraným partiím. Nepřepisujeme sdílené pozice ani
// události aktuální mise, které může hráč vzápětí otevřít v nové hře.
function originalTachov(scenario) {
    const army = scenario.forces.hussites;
    return {
        ...scenario,
        mapRevision: 1,
        legacyObjectives: true,
        legacyTachov: true,
        tacticalAdvice: undefined,
        description: "Výprava roku 1427 se rozpadá při husitském postupu k Tachovu. Pronásledujte ustupující oddíly.",
        briefing: { ...scenario.briefing, hussites: 'Křižáci neúspěšně obléhali Stříbro a nyní se stahují k Tachovu. Přibližte se rychle a využijte jejich demoralizace. Pronásledujte prchající a zajměte Tachov!' },
        mapLabels: [{ text: 'Tachov', hexes: scenario.mapLabels[0].hexes }, ...scenario.mapLabels.slice(1)],
        forces: { ...scenario.forces, hussites: { ...army, units: army.units.map(unit =>
            unit.type === 'HOUFNICE' ? { ...unit, col: 0, row: 5 } : unit) } },
        phases: [
            {
                id: 1,
                name: 'Husitský pochod',
                turnRange: [1, 2],
                description: 'Husité postupují od Stříbra. Křižáci vysílají jízdu, aby zpomalila postup.',
                events: [
                    { trigger: 'turn_1', message: 'Husitské vojsko se blíží od Stříbra! 16 000 pěších a 1500 jezdců pod Prokopem Holým.' },
                    // Zadní voj první kola kryje ústup. Hráč tak skutečně
                    // narazí na odpor, ne pouze na oddíly prchající od prvního tahu.
                    { id: 'tachov-rear-guard', trigger: 'turn_1', type: 'ai_stance', mode: 'defensive', untilTurn: 4 },
                    { trigger: 'turn_2', type: 'panic', faction: 'crusaders', level: 1, text: 'Harcovníci Jindřicha z Plavna odraženi husity na pochodu - ve zmatku se ženou zpět do ležení a šíří paniku!' }
                ]
            },
            {
                id: 2,
                name: 'Panika v táboře',
                turnRange: [3, 5],
                description: 'Strach se šíří křižáckým táborem. Jednotky začínají dezertovat.',
                events: [
                    { trigger: 'turn_3', type: 'panic', faction: 'crusaders', level: 2, text: 'Celé oddíly křižáků opouštějí tábor a prchají k hranicím!' },
                    { trigger: 'turn_4', message: 'Kardinál Beaufort se marně snaží zastavit prchající vojáky.' },
                    { trigger: 'turn_5', type: 'panic', faction: 'crusaders', level: 3, text: 'Beaufort v hněvu roztrhá říšské korouhve a hodí je knížatům k nohám!' }
                ]
            },
            {
                id: 3,
                name: 'Útěk k Bavorsku',
                turnRange: [6, 10],
                description: 'Křižácká armáda prchá. Husité pronásledují a dobývají opuštěný tábor.',
                events: [
                    { trigger: 'turn_6', type: 'rout', faction: 'crusaders', text: 'Při zaslechnutí chorálu „Ktož sú boží bojovníci", troubení a hluku válečných vozů se zbytky křižácké armády dávají na zběsilý útěk!' },
                    { trigger: 'turn_7', message: 'Husité nacházejí opuštěný křižácký tábor plný zásob a výzbroje.' }
                ]
            }
        ],
        victoryConditions: {
            primary: {
                type: 'destroy_or_rout',
                percent: 50,
                description: 'Zničte nebo rozprašte 50% křižácké armády'
            },
            secondary: [
                { type: 'capture_position', positions: [[16,5], [17,5]], description: 'Zajměte město Tachov', bonus: 'Historické vítězství' },
                { type: 'destroy_percent', percent: 75, description: 'Zničte 75% nepřátel před jejich útěkem' }
            ]
        },

        debriefing: {
            victory: "Nepřátelská obrana se v této bitvě zhroutila. Historicky se polní vojsko výpravy rozpadlo začátkem srpna; dobytí města Tachova 11. srpna a hradu 14. srpna byly až další události, nikoli jeden okamžitý triumf.",
            defeat: "Křižákům se podařilo překonat strach a zorganizovat obranu. Husitská pověst neporazitelnosti dostala trhlinu. Tachov zůstává v rukou nepřítele."
        }
    };
}

function originalNisa(scenario) {
    return {
        ...scenario,
        mapRevision: 1,
        legacyObjectives: true,
        tacticalAdvice: undefined,
        description: 'Spanilá jízda do Slezska. Husité drtivě poráží slezské vojsko před hradbami města Nisa.',
        briefing: { ...scenario.briefing, hussites: 'Po úspěšné rejse do Uher pokračujeme do Slezska. Před hradbami Nisy nás očekává vojsko vratislavského biskupa. Rozdrťte je a vypálte předměstí!' },
        phases: scenario.phases.map(phase => ({ ...phase,
            events: phase.events.filter(event => event.id !== 'nisa-defence')
        }))
    };
}

// Pozice před změnou obrany Žatce, Ústí a Lipan. Odstraníme jen nové
// příkazy z kopie dat, aby restart vždy začal s aktuálními pravidly.
function originalDefence(scenario) {
    const { objectivePositions, cavalryReserve, withdrawal, ...doctrine } = scenario.aiDoctrine;
    const { objectives, ...primary } = scenario.victoryConditions.primary;
    const original = {
        ...scenario, mapRevision: 1, legacyObjectives: true, legacyKey: 'legacy',
        tacticalAdvice: 'Vozová hradba chrání vaše oddíly, ale její udržení není samostatnou podmínkou vítězství. Do vyřazených se počítají zničené oddíly i ty, které z bojiště uprchly; pouhé prchání na mapě nestačí.',
        briefing: { ...scenario.briefing },
        victoryConditions: { ...scenario.victoryConditions, primary }
    };
    if (scenario.id === 'zatec_1421') {
        original.aiDoctrine = doctrine;
        original.tacticalAdvice = 'Využijte hradby k ochraně obránců. Pro vítězství se hodnotí přežití původních oddílů, nikoli obsazení jednotlivých polí hradeb.';
        original.briefing.hussites = 'Žatec - "pevnost Slunce" - obléhá obrovská křižácká výprava. Ohře vás chrání ze tří stran, útok jde jen na západní hradbu. Žádný slavný velitel zde není - drží celá obec, na šest tisíc obránců i lidu z okolí. Odrazte útoky, než výpravu zlomí hlad a spory knížat.';
        primary.description = 'Přežijte 12 celých kol s alespoň 40 % původních oddílů';
        original.debriefing = { ...scenario.debriefing, defeat: 'Obrana Žatce v této partii nesplnila podmínky přežití. Výsledek sám neprokazuje prolomení hradeb ani dobytí celého města.' };
        original.phases = scenario.phases.map(phase => ({ ...phase,
            events: phase.events.filter(event => event.id !== 'zatec-final')
        }));
    } else if (scenario.id === 'usti_1426') {
        delete original.aiDoctrine;
        original.briefing.hussites = 'Postavte dvojitou vozovou hradbu na návrší Na Běhání. Nechte nepřítele přijít k vám a zničte ho palbou. Před bojem si obě strany slíbily nikoho nešetřit.';
        primary.description = 'Vyřaďte alespoň 50 % původní křižácké armády do 12. kola';
    } else {
        original.aiDoctrine = doctrine;
        original.briefing.hussites = 'Jako velitel radikálů musíte odrazit útok umírněných. Pozor na jejich léčku - klamný útěk!';
        primary.description = 'Vyřaďte alespoň 50 % původní koaliční armády do 15. kola';
    }
    return original;
}

// V uložené partii zůstávají i původní fáze a pořadí jejich událostí.
// Číslo fáze a index události jsou součástí processedEvents.
function originalSudomer(scenario) {
    const [opening, attack, dusk] = scenario.phases;
    return {
        ...scenario, mapRevision: 1, legacyObjectives: true, tacticalAdvice: undefined,
        briefing: {
            hussites: 'Vaše malá skupina poutníků je pronásledována vojskem katolických pánů. Využijte hráz mezi rybníky a postavte vozovou hradbu. Musíte přežít do setmění.',
            crusaders: 'Dohoňte a zničte husitské kacíře dříve, než se opevní. Útočte rychle, než padne mlha.'
        },
        phases: [opening, attack, { ...dusk, name: 'Mlha a zmatek',
            description: 'Padá mlha, katolíci ztrácejí orientaci.',
            events: [{ trigger: 'turn_10', message: 'Padá hustá mlha! Viditelnost klesá.' }]
        }],
        victoryConditions: {
            primary: { type: 'survive', turns: 12, minUnitsPercent: 50, alternative: { type: 'eliminate_field_army' },
                description: 'Přežijte 12 celých kol s alespoň 50 % původních oddílů, nebo vyřaďte nepřátelské polní vojsko.' },
            secondary: [{ type: 'destroy_percent', percent: 50, description: 'Vyřaďte alespoň 50 % původních nepřátelských oddílů' }]
        },
        debriefing: {
            victory: 'Rybník a bahna se staly hrobem pro železné pány! Husité využili terénu a odrazili přesilu. Tato bitva ukázala, že správně zvolené bojiště může vyvážit i značnou početní nevýhodu. Žižkův génius se projevil naplno.',
            defeat: 'Obrana u Sudoměře neuspěla. Nesplnili jste podmínky přežití ani alternativního vítězství.',
            victoryVariants: {
                fieldArmyEliminated: 'Nepřátelskou polní armádu jste rozbili, ale za cenu většiny vlastních oddílů. Osamělý velitel už výsledek bitvy nemohl zvrátit. Je to vítězství — kronikář z něj však vaše ztráty nevymaže.'
            }
        }
    };
}

function originalHorice(scenario) {
    const { withdrawal, ...aiDoctrine } = scenario.aiDoctrine;
    const [opening, attack, fight, sortie, end] = scenario.phases;
    const commander = opening.events[0].unitStatus;
    const cavalry = attack.events[1].forceStatus;
    const leader = sortie.events[0].unitStatus;
    return {
        ...scenario, mapRevision: 1, legacyObjectives: true, tacticalAdvice: undefined, aiDoctrine,
        historicalSignificance: 'Rozhodující porážka panské jednoty v severovýchodních Čechách. Slepý Žižka ubránil kopec vozovou hradbou a ukořistil nepřátelské vozy a děla.',
        briefing: { ...scenario.briefing,
            hussites: 'Sražte vozovou hradbu na kopci Gothard a děla do ní. Panská jednota pod Čeňkem z Vartenberka se blíží s přesilou jízdy. Nechte rytíře vyjet do svahu, sesednout a unavit se - pak je rozbijte palbou a vyrazte jízdou dolů!'
        },
        phases: [{ ...opening, events: [
            { ...opening.events[0], message: 'Využijte kopec a zkontrolujte postavení střelců.',
                unitStatus: { ...commander, texts: { ...commander.texts, alive: 'Žižka zůstává v boji. Využijte Gothard a kryjte střelce vozy.' } } },
            opening.events[1]
        ] }, { ...attack, events: [
            attack.events[0],
            { trigger: 'turn_4', message: 'Přístupy ke kopci jsou pro jízdu obtížné. Sledujte její dojezd.',
                forceStatus: { ...cavalry, texts: { ...cavalry.texts, ready: 'Část nepřátelské jízdy stále drží. Hlídejte její dojezd.' } } },
            { trigger: 'turn_5', type: 'cavalry_charge_blocked', text: 'Nepřátelská jízda v této fázi ztrácí bonus nárazu.' }
        ] }, fight, { ...sortie, name: 'Příležitost k protiútoku', description: 'Před protiútokem zkontrolujte sílu obou stran.',
            events: [
                { trigger: 'turn_9', message: 'Zvažte protiútok, jen pokud pro něj máte bojeschopné oddíly.',
                    unitStatus: { ...leader, texts: { ...leader.texts, alive: 'Žižka zůstává v boji. Zvažte, zda máte sílu k protiútoku.' } } },
                sortie.events[1]
            ]
        }, { ...end, events: [
            { trigger: 'turn_12', message: 'Při pronásledování hlídejte i nepřátelské vozy a děla.' }, end.events[1]
        ] }],
        victoryConditions: {
            primary: { type: 'destroy_percent', percent: 60, description: 'Vyřaďte alespoň 60 % původního vojska panské jednoty do 14. kola' },
            secondary: [{ type: 'hold_position', id: 'hold_gothard', mapMarker: true, count: 2,
                positions: [[8,5], [9,5], [10,5], [11,5]],
                description: 'Při vítězství držte alespoň 2 ze 4 označených polí Gothardu' }]
        },
        debriefing: {
            victory: 'V této partii jste porazili panskou jednotu. Držení označených polí Gothardu se hodnotí zvlášť jako volitelný cíl. Historicky Žižkovo vítězství posílilo jeho postavení ve východních Čechách; přesné rozmístění a počty ztrát neznáme.',
            defeat: 'Panská jednota v této partii obstála. Žižkovo vítězství jste nezopakovali.'
        }
    };
}

// Pomocné funkce pro práci se scénáři
const ScenarioManager = {
    // Získání seznamu všech scénářů
    getScenarioList: function() {
        return Object.values(Scenarios).map(s => {
            // Aplikuj lokalizaci pokud je dostupná
            const localized = (typeof getLocalizedScenario === 'function')
                ? getLocalizedScenario(s.id, s)
                : s;

            return {
                id: localized.id,
                name: localized.name,
                date: localized.date,
                difficulty: localized.difficulty,
                description: localized.description
            };
        });
    },

    // Získání konkrétního scénáře
    getScenario: function(id, mapRevision) {
        let baseScenario = Scenarios[id] || (typeof StandaloneScenarios !== 'undefined' ? StandaloneScenarios[id] : null);
        if (!baseScenario) return null;
        if ((mapRevision === 1 && id === 'nekmir_1419') ||
            (mapRevision === 2 && id === 'vitkov_1420') ||
            ([1, 2].includes(mapRevision) && ['zatec_1421', 'usti_1426'].includes(id))) {
            baseScenario = previousDefence(baseScenario);
        }
        if (mapRevision === 1) {
            if (id === 'sudomere_1420') baseScenario = originalSudomer(baseScenario);
            if (id === 'horice_1423') baseScenario = originalHorice(baseScenario);
            if (id === 'domazlice_1431') baseScenario = originalDomazlice(baseScenario);
            if (id === 'tachov_1427') baseScenario = originalTachov(baseScenario);
            if (id === 'nisa_1428') baseScenario = originalNisa(baseScenario);
            if (['zatec_1421', 'usti_1426', 'lipany_1434'].includes(id)) baseScenario = originalDefence(baseScenario);
        }

        // Aplikuj lokalizaci pokud je dostupná
        if (typeof getLocalizedScenario === 'function') {
            return getLocalizedScenario(id, baseScenario);
        }

        return baseScenario;
    },

    // Vytvoření terénu pro scénář
    applyScenarioTerrain: function(hexGrid, scenario) {
        const terrain = scenario.terrain;

        // Projít všechny hexy a nastavit výchozí terén
        for (const [key, hex] of hexGrid.hexes) {
            hex.terrain = 'plains';
        }

        // Aplikovat specifické terény (s převodem souřadnic pro okrajové hexagony)
        for (const [terrainType, positions] of Object.entries(terrain)) {
            if (terrainType === 'plains' || !Array.isArray(positions)) continue;

            for (const [col, row] of positions) {
                // Převod souřadnic ze scénáře na skutečné souřadnice mapy
                const mapped = hexGrid.scenarioToMap(col, row);
                const hex = hexGrid.getHex(mapped.col, mapped.row);
                if (hex) {
                    hex.terrain = terrainType;
                }
            }
        }
    },

    // Vytvoření jednotek pro scénář
    createScenarioUnits: function(scenario, unitFactory, hexGrid) {
        const units = [];

        // Husitské jednotky
        for (const unitDef of scenario.forces.hussites.units) {
            try {
                // Převod souřadnic ze scénáře na skutečné souřadnice mapy
                const mapped = hexGrid.scenarioToMap(unitDef.col, unitDef.row);
                const unit = unitFactory.createUnit(unitDef.type, mapped.col, mapped.row);
                // Strana ve scénáři přebíjí frakci šablony (např. Diviš Bořek je
                // husitská šablona, ale u Lipan velí straně protivníka)
                unit.faction = 'hussites';
                // WP1: volitelný startovní stav hradby (default sepnuto; 'open' = rozpojeno)
                if (unit.isWagon() && unitDef.formation === 'open') unit.formationClosed = false;
                units.push(unit);
            } catch (e) {
                console.error(`Failed to create hussite unit: ${unitDef.type}`, e);
            }
        }

        // Křižácké jednotky
        for (const unitDef of scenario.forces.crusaders.units) {
            try {
                // Převod souřadnic ze scénáře na skutečné souřadnice mapy
                const mapped = hexGrid.scenarioToMap(unitDef.col, unitDef.row);
                const unit = unitFactory.createUnit(unitDef.type, mapped.col, mapped.row);
                unit.faction = 'crusaders';
                // WP1: volitelný startovní stav hradby (default sepnuto; 'open' = rozpojeno)
                if (unit.isWagon() && unitDef.formation === 'open') unit.formationClosed = false;
                units.push(unit);
            } catch (e) {
                console.error(`Failed to create crusader unit: ${unitDef.type}`, e);
            }
        }

        return units;
    },

    // Kontrola událostí fáze - vrací seznam eventů pro daný tah
    // game parametr je volitelný - potřebný pro podmíněné eventy
    checkPhaseEvents: function(scenario, turn, game) {
        const events = [];
        for (const phase of scenario.phases) {
            if (turn >= phase.turnRange[0] && turn <= phase.turnRange[1]) {
                for (let i = 0; i < phase.events.length; i++) {
                    const event = phase.events[i];
                    const eventId = event.id || `phase${phase.id}_evt${i}`;

                    // Podmíněný event: trigger je nejdřívější kolo, triggerBefore nejpozdější
                    if (event.condition) {
                        const triggerFrom = event.trigger ? parseInt(event.trigger.replace('turn_', '')) : phase.turnRange[0];
                        const triggerTo = event.triggerBefore ? parseInt(event.triggerBefore.replace('turn_', '')) : phase.turnRange[1];
                        if (turn < triggerFrom || turn > triggerTo) continue;

                        // Kontrola podmínky - potřebuje game objekt
                        if (!game || !this.checkEventCondition(game, event.condition)) continue;
                    } else {
                        // Standardní event - přesná shoda kola
                        if (event.trigger !== `turn_${turn}`) continue;
                    }

                    // Zachovej celý datový kontrakt eventu. Ruční výčet polí dříve
                    // zahazoval např. amount a vlastní title, takže se Malešov místo
                    // -15 morálky/+15 % útoku tiše přepočítal na defaultní hodnoty.
                    events.push({
                        ...event,
                        turn,
                        type: event.type || 'message',
                        id: eventId,
                        title: event.title || phase.name,
                        text: event.text || event.message,
                        area: event.area || event.condition?.area
                    });
                }
            }
        }
        return events;
    },

    // Kontrola podmínky eventu
    checkEventCondition: function(game, condition) {
        switch (condition.type) {
            case 'wagon_line':
                return game.victoryConditionsSystem.getWagonLineSize() >= game.currentScenario.victoryConditions.primary.objectives[0].count;
            case 'closed_wagons':
                return game.units.filter(unit => unit.faction === condition.faction &&
                    unit.health > 0 && unit.isWagon?.() && unit.formationClosed).length >= (condition.minCount || 1);
            case 'ready_units': {
                const area = condition.area;
                const ready = game.units.filter(u =>
                    u.faction === condition.faction && u.health > 0 && !u.isRouting && !u.escaped &&
                    (!area || (u.col >= area.minCol && u.col <= area.maxCol &&
                               u.row >= area.minRow && u.row <= area.maxRow))
                );
                return ready.length >= (condition.minCount ?? 1) &&
                    (!condition.requiredType || ready.some(u => u.type === condition.requiredType &&
                        (!condition.visible || game.fogOfWarSystem.isEnemyVisible(u))));
            }
            case 'units_in_area': {
                const area = condition.area;
                const count = game.units.filter(u =>
                    u.faction === condition.faction &&
                    u.health > 0 &&
                    u.col >= area.minCol && u.col <= area.maxCol &&
                    u.row >= area.minRow && u.row <= area.maxRow
                ).length;
                return count >= (condition.minCount || 1);
            }
            case 'no_units_in_area': {
                const area = condition.area;
                const count = game.units.filter(u =>
                    u.faction === condition.faction &&
                    u.health > 0 &&
                    u.col >= area.minCol && u.col <= area.maxCol &&
                    u.row >= area.minRow && u.row <= area.maxRow
                ).length;
                return count === 0;
            }
            case 'faction_losses_percent': {
                const initial = condition.faction === (game.currentScenario?.playerFaction || 'hussites')
                    ? game.initialPlayerUnits
                    : game.initialEnemyUnits;
                const current = game.units.filter(u => u.faction === condition.faction && u.health > 0).length;
                const lossPercent = ((initial - current) / initial) * 100;
                return lossPercent >= (condition.percent || 50);
            }
            case 'units_routing': {
                const area = condition.area;
                const routingCount = game.units.filter(u =>
                    u.faction === condition.faction &&
                    u.health > 0 &&
                    u.isRouting &&
                    (!area || (u.col >= area.minCol && u.col <= area.maxCol &&
                               u.row >= area.minRow && u.row <= area.maxRow))
                ).length;
                return routingCount >= (condition.minCount || 1);
            }
            default:
                return true;
        }
    },

    // Získání aktuální fáze
    getCurrentPhase: function(scenario, turn) {
        for (const phase of scenario.phases) {
            if (turn >= phase.turnRange[0] && turn <= phase.turnRange[1]) {
                return phase;
            }
        }
        return scenario.phases[scenario.phases.length - 1];
    },

    // Kontrola posil - vrací seznam posil pro daný tah a frakci
    checkReinforcements: function(scenario, turn, faction) {
        const forces = scenario.forces[faction];
        const reinforcements = [];

        if (forces.reinforcements && forces.reinforcements.turn === turn) {
            // Stará struktura - jednotlivé posily
            for (const unitDef of forces.reinforcements.units) {
                reinforcements.push({
                    turn: turn,
                    type: unitDef.type,
                    position: [unitDef.col, unitDef.row],
                    count: 1
                });
            }
        }

        return reinforcements;
    }
};
