// Systém jednotek - definice typů jednotek a jejich vlastností

// Typy jednotek podle armada.md
const UnitTypes = {
    // ==========================================
    // HUSITSKÉ JEDNOTKY
    // ==========================================

    // Pěchota
    CEPNICI: {
        id: 'cepnici',
        name: 'Cepníci',
        faction: 'hussites',
        symbol: '⚔',
        maxHealth: 80,
        attack: 35,
        defense: 20,
        range: 1,
        movement: 2,
        cost: 40,
        description: 'Husitská pěchota s bojovými cepy. Drtivý úder proti obrněným.',
        special: 'armorPiercing', // +30% poškození proti obrněným (jízda)
        unitClass: 'infantry',
        lore: {
            description: "Pěšáci s bojovými cepy upravenými ze zemědělského nářadí. Ve hře se hodí proti obrněným protivníkům, ale potřebují ochranu před střelbou.",
            equipment: "Okovaný cep, přilba a lehká ochranná výstroj; krátká záložní zbraň.",
            origin: "Husitské pěší houfy.",
            historicalNote: "Bojový cep je doloženou zbraní husitské pěchoty. Bonus proti obrněným je herní zjednodušení, ne údaj z kroniky."
        },
        tactics: {
            terrain: {
                forest: 10,
                hill: 0,
                water: -20,
                road: 0,
                village: 10
            },
            attackTerrain: {
                forest: 15,
                hill: 10,
                water: -30,
                road: 0,
                village: 5
            },
            weaknesses: ['ranged', 'cavalry_charge'],
            zoc: true,
            canRetreat: true
        }
    },
    SUDLICNICI: {
        id: 'sudlicnici',
        name: 'Sudličníci',
        faction: 'hussites',
        symbol: '⚔',
        maxHealth: 75,
        attack: 30,
        defense: 20,
        range: 1,
        movement: 2,
        cost: 40,
        description: 'Pěchota s tyčovými zbraněmi. Na vzdálenějšího nepřítele dosáhne jen přes spojence.',
        special: 'reach', // Může útočit přes sousední jednotku
        unitClass: 'infantry',
        lore: {
            description: "Pěšáci s dlouhými tyčovými zbraněmi. Herní schopnost Dosah jim umožňuje za určitých podmínek útočit přes spolubojovníka.",
            equipment: "Sudlice či jiná tyčová zbraň, přilba, krátká záložní zbraň.",
            origin: "Husitské pěší houfy a městská domobrana.",
            historicalNote: "Podoby tyčových zbraní i jejich označení se lišily. Herní typ nezastupuje jednotně vyzbrojený pluk."
        },
        tactics: {
            terrain: {
                forest: -10,
                hill: 10,
                water: -15,
                road: 0,
                village: -5
            },
            attackTerrain: {
                forest: -15,
                hill: 20,
                water: -25,
                road: 0,
                village: 0
            },
            weaknesses: ['close_combat', 'flanking'],
            zoc: true,
            canRetreat: true
        }
    },
    PAVEZNICI: {
        id: 'paveznici',
        name: 'Pavézníci',
        faction: 'hussites',
        symbol: '🛡',
        maxHealth: 70,
        attack: 15,
        defense: 35,
        range: 1,
        movement: 2,
        cost: 30,
        description: 'Obránci s velkými pavézami. Chrání sousední střelce.',
        special: 'shieldWall', // +20% obrana sousedním střelcům
        unitClass: 'infantry',
        lore: {
            description: "Pěšáci s velkými štíty. Ve hře chrání sousední střelce, kteří jsou jinak zranitelní v boji zblízka.",
            equipment: "Pavéza, přilba a krátká zbraň pro osobní obranu.",
            origin: "Pěší oddíly husitských vojsk.",
            historicalNote: "Ochrana sousedních střelců je způsob, jak hra modeluje spolupráci štítonošů a střelců. Nejde o přesný dobový organizační předpis."
        },
        tactics: {
            terrain: {
                forest: -10,
                hill: 5,
                water: -20,
                road: 0,
                village: 15
            },
            weaknesses: ['artillery', 'flanking'],
            zoc: true,
            canRetreat: true
        }
    },
    KOPINICI_HUSITI: {
        id: 'kopinici_husiti',
        name: 'Kopiníci',
        faction: 'hussites',
        symbol: '⚑',
        maxHealth: 75,
        attack: 28,
        defense: 25,
        range: 1,
        movement: 2,
        cost: 40,
        description: 'Pěchota s dlouhými kopími. Efektivní proti jízdě.',
        special: 'antiCavalry', // +50% poškození proti jízdě
        unitClass: 'infantry',
        lore: {
            description: "Pěchota s dlouhými kopími. Ve hře pomáhá držet linii proti jízdě a chránit zranitelnější oddíly.",
            equipment: "Dlouhé kopí, přilba, ochranný oděv a krátká záložní zbraň.",
            origin: "Pěší oddíly husitských vojsk.",
            historicalNote: "Účinek proti jízdě závisel i na soudržnosti šiku a terénu. Číselný bonus je herní pravidlo, nikoli doložený Žižkův výrok."
        },
        tactics: {
            terrain: {
                forest: -20,
                hill: 15,
                water: -10,
                road: 0,
                village: 0
            },
            weaknesses: ['ranged', 'flanking', 'infantry_close'],
            zoc: true,
            canRetreat: false
        }
    },

    // Střelci
    KUSINICI_HUSITI: {
        id: 'kusinici_husiti',
        name: 'Kušiníci',
        faction: 'hussites',
        symbol: '➶',
        maxHealth: 50,
        attack: 30,
        defense: 12,
        range: 3,
        movement: 2,
        cost: 50,
        description: 'Střelci s kušemi. Průbojné šipky.',
        special: 'armorPiercing', // Ignoruje část obrany
        unitClass: 'ranged',
        lore: {
            description: "Střelci s kušemi. Potřebují čas a kryt k nabíjení; ve hře je chrání vozy nebo pavézníci.",
            equipment: "Kuše, šipky, napínací pomůcka a krátká záložní zbraň.",
            origin: "Střelecké oddíly husitských vojsk.",
            historicalNote: "Archeologické nálezy ze Sionu dokládají také pomůcky k napínání kuší. Průbojnost nelze převést na jeden univerzální údaj pro každou kuši a zbroj."
        },
        tactics: {
            terrain: {
                forest: 10,
                hill: 15,
                water: -20,
                road: 0,
                village: 10
            },
            attackTerrain: {
                forest: 5,
                hill: 25,
                water: -30,
                road: 0,
                village: 10
            },
            weaknesses: ['cavalry', 'close_combat'],
            zoc: false,
            canRetreat: true
        }
    },
    RUCNICARI: {
        id: 'rucnicari',
        name: 'Střelci z ručnic',
        faction: 'hussites',
        symbol: '💥',
        maxHealth: 45,
        attack: 35,
        defense: 8,
        range: 2,
        movement: 2,
        cost: 60,
        description: 'Střelci s palnými zbraněmi. Děsí nepřítele.',
        special: 'terror', // -10% útok nepříteli v příštím tahu
        unitClass: 'ranged',
        lore: {
            description: "Střelci s ranými ručními palnými zbraněmi. Ve hře jejich zásah oslabuje útok protivníka.",
            equipment: "Ručnice či píšťala, střelný prach, střely a potřeby k zapálení nálože.",
            origin: "Střelecké oddíly husitských vojsk.",
            historicalNote: "Ručnice i jejich střely jsou doložené nálezy ze Sionu. To samo nepotvrzuje jejich přítomnost v každé dřívější bitvě; rozmístění herních oddílů je rekonstrukce."
        },
        tactics: {
            terrain: {
                forest: -10,
                hill: 10,
                water: -30,
                road: 0,
                village: 5
            },
            weaknesses: ['rain', 'close_combat', 'cavalry'],
            zoc: false,
            canRetreat: true
        }
    },

    // Dělostřelectvo
    HOUFNICE: {
        id: 'houfnice',
        name: 'Houfnice',
        faction: 'hussites',
        symbol: '💣',
        maxHealth: 40,
        attack: 50,
        defense: 5,
        range: 4,
        movement: 1,
        cost: 100,
        description: 'Polní dělo. Devastující plošný útok.',
        special: 'areaAttack', // Zásah sousedních jednotek (50% poškození)
        unitClass: 'artillery',
        lore: {
            description: "Polní dělo s krátkou hlavní. Ve hře zasahuje více oddílů v cílové oblasti, ale po přesunu už v témže tahu nevystřelí.",
            equipment: "Dělová hlaveň na lafetě, střelný prach, střely a vybavení obsluhy.",
            origin: "Dělostřelecké oddíly husitských vojsk.",
            historicalNote: "Kamenné střely ze Sionu dokládají dobové dělostřelectvo. Herní plošný účinek a pořadí akcí nejsou přesným přepočtem historické rychlosti palby."
        },
        tactics: {
            terrain: {
                forest: -30,
                hill: 20,
                water: null,
                road: 10,
                village: 0
            },
            weaknesses: ['cavalry', 'flanking', 'close_combat', 'capture'],
            zoc: false,
            canRetreat: false
        }
    },
    TARASNICE: {
        id: 'tarasnice',
        name: 'Tarasnice',
        faction: 'hussites',
        symbol: '🔫',
        maxHealth: 45,
        attack: 40,
        defense: 8,
        range: 3,
        movement: 2,
        cost: 70,
        description: 'Mobilní dělo. Může střílet po pohybu.',
        special: 'mobile', // Může střílet po pohybu
        unitClass: 'artillery',
        lore: {
            description: "Dělo menší ráže pro přímou palbu. Herní oddíl je pohyblivější než houfnice a může se v jednom tahu přesunout i vystřelit.",
            equipment: "Menší dělová hlaveň na podstavci či lafetě, střelný prach a střely.",
            origin: "Dělostřelecké oddíly.",
            historicalNote: "Mobilita je vlastností tohoto herního typu. Neznamená to, že všechny historické tarasnice střílely za jízdy nebo měly stejné provedení."
        },
        tactics: {
            terrain: {
                forest: -20,
                hill: 10,
                water: null,
                road: 15,
                village: 5
            },
            weaknesses: ['cavalry', 'close_combat'],
            zoc: false,
            canRetreat: true
        }
    },

    // Pevné opevnění s posádkou. Není vůz: nelze je rozpojit ani přesouvat.
    POLNI_OPEVNENI: {
        id: 'polni_opevneni',
        name: 'Posádka srubu',
        faction: 'hussites',
        symbol: '▥',
        maxHealth: 100,
        attack: 25,
        defense: 40,
        range: 2,
        movement: 0,
        cost: 120,
        description: 'Obránci pevného srubu a zídky. Střílejí z krytu, ale nemohou se přesouvat.',
        special: 'fieldwork',
        unitClass: 'fortification',
        lore: {
            description: 'Na Vítkově bránili husité pevná opevnění, nikoli pojízdnou vozovou hradbu. Herní oddíl představuje jejich posádku a kryt společně.',
            equipment: 'Dřevěný srub, zídka, kuše a tyčové zbraně obránců',
            origin: 'Obrana Vítkova, 1420',
            historicalNote: 'Rozmístění posádek je herní rekonstrukce. Historický rámec a odkazy uvádí poznámka ke scénáři.'
        },
        tactics: { terrain: {}, weaknesses: ['artillery'], zoc: true, canRetreat: false }
    },

    // Speciální jednotky
    VOZOVA_HRADBA: {
        id: 'vozova_hradba',
        name: 'Bojový vůz',
        faction: 'hussites',
        symbol: '▣',
        maxHealth: 100,
        attack: 25,
        defense: 40,
        range: 2,
        movement: 1,
        cost: 120,
        description: 'Opevněný vůz. Tvoří vozovou hradbu s dalšími vozy.',
        special: 'wagenburg', // Bonus když jsou vozy vedle sebe
        unitClass: 'wagon',
        lore: {
            description: "Bojový vůz poskytuje kryt pěchotě a střelcům. Ve hře jej lze spojovat se sousedními vozy do hradby nebo s celou linií pochodovat.",
            equipment: "Upravený vůz, ochranné desky, spojovací prostředky a zbraně posádky.",
            origin: "Vozové oddíly husitských vojsk.",
            historicalNote: "Vůz ve hře zastupuje vozidlo i posádku. Počet životů, kryt sousedních polí a skupinové rozkazy jsou zjednodušení; nejde o citaci Žižkova řádu."
        },
        tactics: {
            terrain: {
                forest: null,
                hill: -10,
                water: null,
                road: 20,
                village: 10
            },
            weaknesses: ['artillery', 'fire'],
            zoc: true,
            canRetreat: false
        }
    },
    JIZDA_HUSITI: {
        id: 'jizda_husiti',
        name: 'Lehká jízda',
        faction: 'hussites',
        symbol: '🐴',
        maxHealth: 60,
        attack: 28,
        defense: 15,
        range: 1,
        movement: 4,
        cost: 80,
        description: 'Rychlá jízda pro průzkum a pronásledování.',
        special: 'pursuit', // +30% poškození proti prchajícím/oslabeným
        unitClass: 'cavalry',
        lore: {
            description: "Lehčeji vystrojení jezdci pro průzkum, obchvaty a pronásledování. Ve hře dávají přednost volnému prostoru před lesem či bažinou.",
            equipment: "Kopí nebo meč, přilba a lehčí ochranná výstroj.",
            origin: "Jízdní oddíly husitských vojsk.",
            historicalNote: "Husitské vojsko zahrnovalo i jezdectvo. Rozdělení na lehkou a šlechtickou jízdu pomáhá hře odlišit role, ne všechny dobové formy výstroje."
        },
        tactics: {
            terrain: {
                forest: -15,
                hill: -5,
                water: -10,
                road: 20,
                village: 0
            },
            attackTerrain: {
                forest: -20,
                hill: 0,
                water: -20,
                road: 25,
                village: 5
            },
            weaknesses: ['heavy_cavalry', 'spears'],
            zoc: true,
            canRetreat: true
        }
    },

    // U Ústí tvořila významnou část husitské jízdy ozbrojená šlechta.
    // Samostatný typ ji odlišuje od lehkých průzkumných a stíhacích oddílů.
    SLECHTICKA_JIZDA_HUSITI: {
        id: 'slechticka_jizda_husiti',
        name: 'Šlechtická jízda',
        faction: 'hussites',
        symbol: '♞',
        maxHealth: 95,
        attack: 42,
        defense: 25,
        range: 1,
        movement: 3,
        cost: 130,
        description: 'Těžší husitská jízda šlechticů a jejich družin.',
        special: 'charge',
        unitClass: 'heavyCavalry',
        baseMorale: 85,
        lore: {
            description: "Obrnění jezdci husitské šlechty a jejích družin. Ve hře doplňují pěchotu a vozové oddíly údernou jízdou.",
            equipment: "Kopí, meč, přilba a plátové či kroužkové části zbroje.",
            origin: "Husitská šlechta a její ozbrojené družiny.",
            historicalNote: "Vojska husitské strany nebyla složena jen z pěchoty. Přesné zastoupení jednotlivých druhů vojska závisí na bitvě a na nejistých odhadech pramenů."
        },
        tactics: {
            terrain: {
                forest: -20,
                hill: -5,
                water: -15,
                road: 15,
                village: -10
            },
            attackTerrain: {
                forest: -25,
                hill: -10,
                water: -25,
                road: 20,
                village: -10
            },
            weaknesses: ['spears', 'wagenburg', 'firearms'],
            zoc: true,
            canRetreat: true
        }
    },

    // Zvěd - průzkumná jednotka
    POUTNICI: {
        id: 'poutnici',
        name: 'Poutníci',
        faction: 'hussites',
        symbol: '🚶',
        maxHealth: 35,
        attack: 8,       // chabě ozbrojený houf (hole, cepy) - skoro civilisté
        defense: 10,
        range: 1,
        movement: 2,
        vision: 3,
        cost: 0,
        description: 'Bezbranní poutníci — muži, ženy i děti s holemi. Chraň je: jsou to civilisté, ne vojáci.',
        special: null,
        unitClass: 'infantry',
        abilities: {},
        lore: {
            description: "Účastníci husitských náboženských poutí. Ve hře zastupují zranitelnou část houfu, kterou mají ozbrojené oddíly chránit.",
            equipment: "Cestovní hole a dostupné nářadí; ochranná výstroj je omezená.",
            origin: "Poutnické houfy z jihozápadních Čech.",
            historicalNote: "Oddíl není pravidelná bojová jednotka. Jeho síla a výzbroj slouží hernímu modelu ochrany poutníků, nikoli přesnému soupisu účastníků."
        },
        tactics: {
            terrain: { forest: 5, hill: 10, water: 0, road: 0, village: 5 },
            weaknesses: ['cavalry', 'any_combat'],
            zoc: false,
            canRetreat: true
        }
    },

    ZVED: {
        id: 'zved',
        name: 'Zvěd',
        faction: 'hussites',
        symbol: '🏇',
        maxHealth: 30,
        attack: 10,
        defense: 15,
        range: 1,
        movement: 5,
        vision: 6, // Speciální viditelnost - 6 hexů
        cost: 50,
        description: 'Lehký jezdec pro průzkum. Vidí na 6 hexů, může rychle ustoupit.',
        special: 'scout', // Speciální schopnosti zvěda
        unitClass: 'cavalry',
        abilities: {
            quickEscape: true,    // Rychlý únik - po přežití útoku se může přesunout o 2 hexy
            hiddenMovement: true, // Skrytý pohyb - v lese/kopcích ho nepřítel vidí jen na 2 hexy
            revealHidden: true    // Odhalení - vidí skryté nepřátelské jednotky
        },
        lore: {
            description: "Jezdecký průzkumník. Ve hře vidí dál než většina ostatních oddílů a dokáže rychle přenášet pozornost na jiné křídlo.",
            equipment: "Kůň, lehká výstroj a osobní zbraň.",
            origin: "Průzkumníci a poslové husitského vojska.",
            historicalNote: "Zvěd je samostatný typ kvůli průzkumu v mlze války. Herní dosah vidění není historicky měřená vlastnost vojáků."
        },
        tactics: {
            terrain: {
                forest: 20,
                hill: 15,
                water: 5,
                road: 10,
                village: 10
            },
            weaknesses: ['any_combat'],
            zoc: false,
            canRetreat: true
        }
    },

    // ==========================================
    // KŘIŽÁCKÉ JEDNOTKY
    // ==========================================

    // Jízda
    TEZKY_RYTIR: {
        id: 'tezky_rytir',
        name: 'Rytířská jízda',
        faction: 'crusaders',
        symbol: '♞',
        maxHealth: 110,
        attack: 50,
        defense: 30,
        range: 1,
        movement: 3,
        cost: 150,
        description: 'Elitní obrněná jízda. Devastující náraz.',
        special: 'charge', // +50% útok při útoku z pohybu
        unitClass: 'heavyCavalry',
        lore: {
            description: "Obrněná jízda s kopími. Ve hře je nebezpečná při nárazu na volném prostranství, méně se jí daří v těžkém terénu.",
            equipment: "Kopí, meč, přilba a zbroj; ochrana koně se mohla lišit.",
            origin: "Šlechtické družiny a další obrnění jezdci.",
            historicalNote: "Rytíř označuje také společenské postavení, ne přesný stupeň zbroje. Herní typ Rytířská jízda vyjadřuje bojovou roli."
        },
        tactics: {
            terrain: {
                forest: null,
                hill: -10,
                water: -15,
                road: 15,
                village: -10
            },
            attackTerrain: {
                forest: null,
                hill: -20,
                water: -30,
                road: 20,
                village: -15
            },
            weaknesses: ['spears', 'wagenburg', 'firearms', 'terrain'],
            zoc: true,
            canRetreat: false
        }
    },
    TEZKOODENCI: {
        id: 'tezkoodenci',
        name: 'Těžkooděnci',
        faction: 'crusaders',
        symbol: '♘',
        maxHealth: 90,
        attack: 38,
        defense: 28,
        range: 1,
        movement: 3,
        cost: 100,
        description: 'Obrněná jízda. Náraz při útoku z pohybu.',
        special: 'charge', // +30% útok při útoku z pohybu
        unitClass: 'heavyCavalry',
        lore: {
            description: "Obrnění jezdci, ve hře odlišení od údernější rytířské jízdy. Mohou chránit křídlo nebo navázat na útok jiného oddílu.",
            equipment: "Kopí, meč, přilba a kroužkové či plátové části zbroje.",
            origin: "Šlechtické družiny a placení ozbrojenci.",
            historicalNote: "Rozhraní mezi druhy jízdní výstroje nebylo pevné. Dvě herní kategorie nejsou dobovým předpisem pro rozdělení vojska."
        },
        tactics: {
            terrain: {
                forest: -20,
                hill: -5,
                water: -10,
                road: 10,
                village: -5
            },
            weaknesses: ['spears', 'wagenburg', 'firearms'],
            zoc: true,
            canRetreat: true
        }
    },
    LEHKA_JIZDA: {
        id: 'lehka_jizda',
        name: 'Lehká jízda',
        faction: 'crusaders',
        symbol: '🐎',
        maxHealth: 55,
        attack: 25,
        defense: 12,
        range: 1,
        movement: 5,
        cost: 70,
        description: 'Rychlá jízda pro průzkum a obchvaty.',
        special: 'pursuit', // +30% poškození proti oslabeným
        unitClass: 'cavalry',
        lore: {
            description: "Rychlí jezdci pro průzkum, obchvaty a pronásledování. Ve hře využívají volné cesty a mezery mezi nepřátelskými oddíly.",
            equipment: "Kopí či meč, přilba a lehčí ochranná výstroj.",
            origin: "Jízdní oddíly protivníka.",
            historicalNote: "Označení lehká jízda shrnuje různé podoby výstroje. Nelze je automaticky ztotožnit s pozdějšími rejtary nebo jednotným národním typem."
        },
        tactics: {
            terrain: {
                forest: -10,
                hill: 0,
                water: -5,
                road: 20,
                village: 0
            },
            weaknesses: ['heavy_cavalry', 'spears'],
            zoc: true,
            canRetreat: true
        }
    },

    // Zvěd - průzkumná jednotka křižáků
    ZVED_KRIZACI: {
        id: 'zved_krizaci',
        name: 'Zvěd',
        faction: 'crusaders',
        symbol: '🏇',
        maxHealth: 30,
        attack: 10,
        defense: 15,
        range: 1,
        movement: 5,
        vision: 6, // Speciální viditelnost - 6 hexů
        cost: 50,
        description: 'Lehký jezdec pro průzkum. Vidí na 6 hexů, může rychle ustoupit.',
        special: 'scout', // Speciální schopnosti zvěda
        unitClass: 'cavalry',
        abilities: {
            quickEscape: true,    // Rychlý únik
            hiddenMovement: true, // Skrytý pohyb
            revealHidden: true    // Odhalení
        },
        lore: {
            description: "Jezdecký průzkumník protivníka. Ve hře hledá přístupy a pomáhá odhalovat rozestavení vašich oddílů.",
            equipment: "Kůň, lehká výstroj a osobní zbraň.",
            origin: "Průzkumníci a poslové protivníkova vojska.",
            historicalNote: "Samostatný žeton zvěda slouží pravidlům viditelnosti. Neznamená jednotnou výstroj všech dobových průzkumníků."
        },
        tactics: {
            terrain: {
                forest: 20,
                hill: 15,
                water: 5,
                road: 10,
                village: 10
            },
            weaknesses: ['any_combat'],
            zoc: false,
            canRetreat: true
        }
    },

    // Pěchota
    KOPINICI: {
        id: 'kopinici',
        name: 'Kopiníci',
        faction: 'crusaders',
        symbol: '⚑',
        maxHealth: 80,
        attack: 25,
        defense: 28,
        range: 1,
        movement: 2,
        cost: 40,
        description: 'Pěchota s dlouhými kopími. Obranný ježek proti jízdě.',
        special: 'antiCavalry', // +50% obrana proti jízdě
        unitClass: 'infantry',
        lore: {
            description: "Pěchota s dlouhými kopími. Ve hře drží linii proti jízdě a kryje střelce nebo děla.",
            equipment: "Dlouhé kopí, přilba, ochranný oděv a krátká záložní zbraň.",
            origin: "Městská domobrana a placené pěší oddíly.",
            historicalNote: "Stejná zbraň neznamenala stejný výcvik ani odhodlání. Herní statistiky tyto rozdíly shrnují do jednoho typu."
        },
        tactics: {
            terrain: {
                forest: -20,
                hill: 10,
                water: -10,
                road: 0,
                village: 0
            },
            weaknesses: ['ranged', 'artillery', 'flanking'],
            zoc: true,
            canRetreat: false
        }
    },
    HALAPARTNICI: {
        id: 'halapartnici',
        name: 'Halapartníci',
        faction: 'crusaders',
        symbol: '⚔',
        maxHealth: 75,
        attack: 35,
        defense: 20,
        range: 1,
        movement: 2,
        cost: 50,
        description: 'Pěchota s halapardami. Strhává jezdce z koní.',
        special: 'dismount', // Šance sesadit jezdce (zpomalení)
        unitClass: 'infantry',
        lore: {
            description: "Pěšáci s halapartnami či příbuznými tyčovými zbraněmi. Ve hře představují silnější oddíl pro boj zblízka.",
            equipment: "Halapartna, přilba, krátká záložní zbraň a různá ochranná výstroj.",
            origin: "Městští a najatí pěší ozbrojenci.",
            historicalNote: "VHÚ představuje halapartníky kolem roku 1421 jako možnou rekonstrukci. To nedokládá jejich přesnou četnost v každé bitvě; herní počty nejsou historický soupis."
        },
        tactics: {
            terrain: {
                forest: -10,
                hill: 5,
                water: -10,
                road: 0,
                village: 5
            },
            weaknesses: ['ranged', 'flanking'],
            zoc: true,
            canRetreat: true
        }
    },
    PAVEZNICI_KRIZACI: {
        id: 'paveznici_krizaci',
        name: 'Pavézníci',
        faction: 'crusaders',
        symbol: '🛡',
        maxHealth: 70,
        attack: 12,
        defense: 32,
        range: 1,
        movement: 2,
        cost: 30,
        description: 'Obránci s velkými štíty. Chrání střelce.',
        special: 'shieldWall',
        unitClass: 'infantry',
        lore: {
            description: "Pěšáci s velkými štíty. Ve hře chrání sousední střelce stejně jako pavézníci na husitské straně.",
            equipment: "Pavéza, přilba a krátká zbraň pro osobní obranu.",
            origin: "Pěší oddíly protivníka.",
            historicalNote: "Barevnost štítu na žetonu označuje herní stranu. Není přesným vyobrazením konkrétního dochovaného štítu."
        },
        tactics: {
            terrain: {
                forest: -10,
                hill: 5,
                water: -20,
                road: 0,
                village: 15
            },
            weaknesses: ['artillery', 'flanking'],
            zoc: true,
            canRetreat: true
        }
    },

    // Střelci
    KUSNICI_JANOV: {
        id: 'kusnici_janov',
        name: 'Janovští kušiníci',
        faction: 'crusaders',
        symbol: '➶',
        maxHealth: 55,
        attack: 38,
        defense: 12,
        range: 3,
        movement: 2,
        cost: 60,
        description: 'Elitní žoldnéřští střelci z Janova.',
        special: 'elite', // +10% přesnost
        unitClass: 'ranged',
        lore: {
            description: "Ve hře zkušenější žoldnéřský oddíl s kušemi. Je silný při palbě z bezpečné pozice, ale potřebuje ochranu před přímým útokem.",
            equipment: "Kuše, šipky, napínací pomůcka a osobní zbraň.",
            origin: "Herní oddíl označený jako janovští kušiníci.",
            historicalNote: "Vyšší statistiky jsou herním rozlišením zkušenosti. Neprokazují univerzální průbojnost kuší ani přítomnost konkrétní žoldnéřské roty na každém bojišti."
        },
        tactics: {
            terrain: {
                forest: 5,
                hill: 15,
                water: -15,
                road: 0,
                village: 10
            },
            weaknesses: ['cavalry', 'close_combat', 'slow_reload'],
            zoc: false,
            canRetreat: true
        }
    },
    KUSNICI: {
        id: 'kusnici',
        name: 'Kušiníci',
        faction: 'crusaders',
        symbol: '➶',
        maxHealth: 50,
        attack: 32,
        defense: 10,
        range: 3,
        movement: 2,
        cost: 50,
        description: 'Střelci vyzbrojení kušemi.',
        special: null,
        unitClass: 'ranged',
        lore: {
            description: "Střelci s kušemi poskytující palebnou podporu. Ve hře potřebují odstup od nepřítele a chráněnou pozici.",
            equipment: "Kuše, šipky, napínací pomůcka a osobní zbraň.",
            origin: "Městské nebo placené střelecké oddíly.",
            historicalNote: "Kuše vyžadovala opětovné napnutí po výstřelu. Archeologické nálezy ukazují různé napínací pomůcky; herní tah není přesný časový přepočet nabíjení."
        },
        tactics: {
            terrain: {
                forest: 10,
                hill: 15,
                water: -20,
                road: 0,
                village: 10
            },
            weaknesses: ['cavalry', 'close_combat'],
            zoc: false,
            canRetreat: true
        }
    },
    LUCISTNICI: {
        id: 'lucistnici',
        name: 'Lučištníci',
        faction: 'crusaders',
        symbol: '🏹',
        maxHealth: 45,
        attack: 25,
        defense: 8,
        range: 4,
        movement: 2,
        cost: 40,
        description: 'Střelci s dlouhými luky. Rychlostřelba (2 útoky/tah).',
        special: 'rapidFire', // 2 útoky za tah (slabší)
        unitClass: 'ranged',
        lore: {
            description: "Střelci s luky. Ve hře mohou díky schopnosti Rychlá palba útočit dvakrát za tah, ale zůstávají zranitelní zblízka.",
            equipment: "Luk, toulec se šípy a krátká osobní zbraň.",
            origin: "Střelecké oddíly protivníka.",
            historicalNote: "Dva útoky za tah jsou herní rozlišení luku a kuše, ne doložený poměr jejich rychlosti. Konkrétní počty a původ střelců jsou rekonstrukce scénáře."
        },
        tactics: {
            terrain: {
                forest: 10,
                hill: 10,
                water: -10,
                road: 0,
                village: 5
            },
            weaknesses: ['cavalry', 'close_combat', 'armored_targets'],
            zoc: false,
            canRetreat: true
        }
    },

    // Dělostřelectvo
    BOMBARDA: {
        id: 'bombarda',
        name: 'Bombarda',
        faction: 'hussites',  // Husité byli mistry dělostřelectva
        symbol: '💣',
        maxHealth: 35,
        attack: 60,
        defense: 3,
        range: 5,
        movement: 0,
        cost: 140,
        description: 'Těžké obléhací dělo. Ničí opevnění.',
        special: 'siege', // +100% poškození budovám/vozům
        unitClass: 'artillery',
        lore: {
            description: "Těžké dělo určené pro palbu z připraveného postavení. Ve hře se nepohybuje; jeho baterii je třeba chránit jinými oddíly.",
            equipment: "Těžká hlaveň na lafetě, střely, střelný prach a vybavení obsluhy.",
            origin: "Obléhací dělostřelectvo.",
            historicalNote: "Nulový pohyb je zjednodušení práce s těžkou baterií během bitvy. Dostřel a účinek určují pravidla hry, ne jeden známý historický kus."
        },
        tactics: {
            terrain: {
                forest: null,
                hill: 15,
                water: null,
                road: 5,
                village: 0
            },
            weaknesses: ['cavalry', 'close_combat', 'flanking'],
            zoc: false,
            canRetreat: false
        }
    },
    POLNI_DELO: {
        id: 'polni_delo',
        name: 'Polní dělo',
        faction: 'crusaders',
        symbol: '🔫',
        maxHealth: 40,
        attack: 38,
        defense: 5,
        range: 3,
        movement: 1,
        cost: 80,
        description: 'Lehčí polní dělo.',
        special: null,
        unitClass: 'artillery',
        lore: {
            description: "Dělostřelecký oddíl protivníka. Ve hře potřebuje palebný prostor a ochranu před útokem na baterii.",
            equipment: "Dělo na lafetě, střelný prach, střely a vybavení obsluhy.",
            origin: "Dělostřelectvo královských a křižáckých vojsk.",
            historicalNote: "Herní kategorie zjednodušuje různorodé kusy a jejich obsluhu. Neznamená, že všechna děla jedné strany byla stejná nebo horší než děla druhé."
        },
        tactics: {
            terrain: {
                forest: null,
                hill: 15,
                water: null,
                road: 5,
                village: 0
            },
            weaknesses: ['cavalry', 'close_combat'],
            zoc: false,
            canRetreat: true
        }
    },

    // Žoldnéři
    ZOLDNERI: {
        id: 'zoldneri',
        name: 'Žoldnéři',
        faction: 'crusaders',
        symbol: '⚔',
        maxHealth: 75,
        attack: 32,
        defense: 22,
        range: 1,
        movement: 2,
        cost: 80,
        description: 'Zkušení profesionální vojáci.',
        special: 'veteran', // +10% ke všemu
        unitClass: 'infantry',
        lore: {
            description: "Placený pěší oddíl. Ve hře představuje zkušenější bojovníky s různou výzbrojí, ne samostatný druh zbraně.",
            equipment: "Meče, kopí či jiné dostupné zbraně, přilby a ochranná výstroj.",
            origin: "Najatí ozbrojenci.",
            historicalNote: "Žoldnéř označuje způsob služby, nikoli jednotnou národnost, výzbroj nebo morálku. Herní typ tyto rozdíly zjednodušuje."
        },
        tactics: {
            terrain: {
                forest: 0,
                hill: 5,
                water: -5,
                road: 5,
                village: 10
            },
            weaknesses: ['cavalry_charge'],
            zoc: true,
            canRetreat: true
        }
    },

    // ==========================================
    // GENERÁLOVÉ / VELITELÉ
    // ==========================================

    // Jan Žižka z Trocnova - husitský hejtman
    JAN_ZIZKA: {
        id: 'jan_zizka',
        name: 'Jan Žižka',
        faction: 'hussites',
        symbol: '👁',  // Žižka ztratil oko
        maxHealth: 100,
        attack: 40,
        defense: 35,
        range: 1,
        movement: 3,
        cost: 500,
        description: 'Jan Žižka z Trocnova. Husitský hejtman, který velel polnímu vojsku i po ztrátě zraku.',
        special: 'commander',
        unitClass: 'commander',
        baseMorale: 100,
        lore: {
            description: "Jan Žižka z Trocnova patřil k hlavním husitským hejtmanům. Po ztrátě zraku dál vedl polní vojsko; zemřel během tažení roku 1424.",
            equipment: "Zbroj a osobní zbraň; velitelský palcát je známým dobovým symbolem pravomoci.",
            origin: "Trocnov v jižních Čechách.",
            historicalNote: "Jeho velitelská aura je herní způsob znázornění velení. Nedoložené výroky ani pověst o bubnu z jeho kůže zde nepoužíváme jako historický důkaz."
        },
        // Speciální schopnosti velitele
        commanderAbilities: {
            auraRange: 3,           // Dosah velitelské aury
            moraleBonus: 15,        // Bonus k morálce blízkých jednotek
            attackBonus: 5,         // Bonus k útoku
            defenseBonus: 5,        // Bonus k obraně
            wagonBonus: 10,         // Extra bonus pro vozovou hradbu
            rallyBonus: 30,         // Bonus na rally prchajících
            fearRange: 5,           // Dosah efektu strachu na nepřátele
            fearPenalty: 5          // Postih morálky nepřátel
        }
    },

    // Prokop Holý - pro pozdější bitvy
    PROKOP_HOLY: {
        id: 'prokop_holy',
        name: 'Prokop Holý',
        faction: 'hussites',
        symbol: '✝',  // Byl kněz
        maxHealth: 80,
        attack: 25,
        defense: 25,
        range: 1,
        movement: 3,
        cost: 400,
        description: "Kněz, táborský vůdce a vyjednavač. Ve hře posiluje soudržnost vojska.",
        special: 'commander',
        unitClass: 'commander',
        baseMorale: 95,
        lore: {
            description: "Prokop Holý, zvaný také Veliký, patřil k hlavním vůdcům táborského svazu. Vedl vojenská tažení i jednání s králem Zikmundem a basilejským koncilem.",
            equipment: "Kněžský oděv a osobní zbraň jsou herním ztvárněním; přesnou výstroj neznáme.",
            origin: "Táborský svaz; místo narození není bezpečně určeno.",
            historicalNote: "Padl u Lipan 30. května 1434. Porážka táborských a sirotčích polních vojsk neznamenala okamžitý zánik všech husitských obcí ani jejich ozbrojených sil."
        },
        commanderAbilities: {
            auraRange: 4,           // Větší dosah - diplomat
            moraleBonus: 20,        // Lepší morálka - charismatický
            attackBonus: 3,
            defenseBonus: 3,
            rallyBonus: 35,         // Výborný v rally
            fearRange: 3,
            fearPenalty: 3
        }
    },

    // Jan Želivský - radikální kněz, SLABÝ velitel
    JAN_ZELIVSKY: {
        id: 'jan_zelivsky',
        name: 'Jan Želivský',
        faction: 'hussites',
        symbol: '✟',  // Kněz
        maxHealth: 60,
        attack: 15,
        defense: 15,
        range: 1,
        movement: 2,
        cost: 200,
        description: "Radikální pražský kazatel a politický vůdce. Ve hře zastupuje duchovní vedení pražského houfu.",
        special: 'commander',
        unitClass: 'commander',
        baseMorale: 85,
        lore: {
            description: "Jan Želivský byl původně premonstrátem v Želivi. V Praze se stal výrazným představitelem radikálního husitství a 30. července 1419 vedl procesí, během něhož došlo k novoměstské defenestraci.",
            equipment: "Kněžský oděv a kniha vyjadřují jeho kazatelskou roli, ne doložený soupis osobních věcí.",
            origin: "Klášter v Želivi, později Praha; Želiv není doloženým rodištěm.",
            historicalNote: "Dne 9. března 1422 byl zajat a popraven na Staroměstské radnici z podnětu konzervativní měšťanské strany. Herní velitelské hodnoty nejsou hodnocením jeho historických vojenských schopností."
        },
        commanderAbilities: {
            auraRange: 2,           // Malý dosah - není voják
            moraleBonus: 10,        // Charismatický kazatel
            attackBonus: 0,         // Žádný vojenský bonus
            defenseBonus: 0,
            rallyBonus: 15,         // Slabé rally
            fearRange: 0,           // Nepůsobí strach
            fearPenalty: 0
        }
    },

    // Václav Koranda starší - radikální táborský kazatel (Živohošť 1419)
    VACLAV_KORANDA: {
        id: 'vaclav_koranda',
        name: 'Václav Koranda',
        faction: 'hussites',
        symbol: '☩',  // Kněz
        maxHealth: 60,
        attack: 12,
        defense: 15,
        range: 1,
        movement: 2,
        cost: 180,
        description: "Václav Koranda starší, plzeňský a táborský kazatel. Ve hře povzbuzuje poutnický houf.",
        special: 'commander',
        unitClass: 'commander',
        baseMorale: 95,
        lore: {
            description: "Václav Koranda starší patřil k radikálním husitským kazatelům. Působil v Plzni, účastnil se náboženských shromáždění roku 1419 a později se spojil s Táborem.",
            equipment: "Kněžský oděv a kalich jsou herním vyjádřením jeho duchovní role.",
            origin: "Plzeňská husitská obec, později Tábor.",
            historicalNote: "Nezaměňovat s Václavem Korandou mladším, pozdějším utrakvistickým mistrem. U Živohoště zastupuje duchovní vedení poutníků; jeho osobní přítomnost ani spoluvélení zde nepokládáme za prokázané."
        },
        commanderAbilities: {
            auraRange: 2,           // Malý dosah - kazatel, ne vojevůdce
            moraleBonus: 12,        // Žhavý kazatel drží zástup pohromadě
            attackBonus: 0,         // Žádný vojenský bonus
            defenseBonus: 0,
            rallyBonus: 20,         // Fanatická víra brání útěku
            fearRange: 0,
            fearPenalty: 0
        }
    },

    // Žatecký hejtman - obecný velitel obrany Žatce (jméno se nedochovalo)
    ZATECKY_HEJTMAN: {
        id: 'zatecky_hejtman',
        name: 'Žatecký hejtman',
        faction: 'hussites',
        symbol: '⚑',
        maxHealth: 90,
        attack: 28,
        defense: 30,
        range: 1,
        movement: 3,
        cost: 300,
        description: "Nejmenovaný herní zástupce velení žatecké obrany roku 1421.",
        special: 'commander',
        unitClass: 'commander',
        baseMorale: 95,
        lore: {
            description: "Žatecký hejtman je herní postava zastupující velení městské obrany, nikoli životopis konkrétního doloženého člověka. Žatec roku 1421 odolal vojsku druhé křížové výpravy.",
            equipment: "Městská zbroj a osobní zbraň; výstroj této postavy je smyšlená pro hru.",
            origin: "Obrana husitského města Žatce.",
            historicalNote: "Úspěch města nelze připsat jedinému bezejmennému hrdinovi. Hra zjednodušuje spolupráci posádky, měšťanů a městské správy do jedné velitelské jednotky."
        },
        commanderAbilities: {
            auraRange: 3,
            moraleBonus: 14,
            attackBonus: 3,
            defenseBonus: 6,        // Velitel obrany - bonus k obraně hradeb
            rallyBonus: 25,
            fearRange: 0,
            fearPenalty: 0
        }
    },

    // Jan Roháč z Dubé - poslední husitský odbojník
    JAN_ROHAC: {
        id: 'jan_rohac',
        name: 'Jan Roháč z Dubé',
        faction: 'hussites',
        symbol: '⚔',  // Válečník do posledního dechu
        maxHealth: 90,
        attack: 35,
        defense: 30,
        range: 1,
        movement: 3,
        cost: 450,
        description: "Husitský hejtman a odpůrce Zikmunda. Po Lipanech pokračoval v odporu na Sionu.",
        special: 'commander',
        unitClass: 'commander',
        baseMorale: 100,  // Nezlomná vůle
        lore: {
            description: "Jan Roháč z Dubé se narodil asi roku 1380 a patřil k husitským hejtmanům. Po Lipanech se nepodřídil Zikmundovi a jeho hrad Sion se stal místem dalšího ozbrojeného odporu.",
            equipment: "Zbroj, meč a štít jsou rekonstrukcí, nikoli doloženou osobní výbavou.",
            origin: "Rod Benešoviců; nikoli Berkové z Dubé.",
            historicalNote: "Po dobytí Sionu byl zajat a 9. září 1437 popraven v Praze. Společný přídomek z Dubé neznamená příslušnost ke stejnému rodu; Roháče nelze označit za posledního bojovníka všech husitských válek."
        },
        commanderAbilities: {
            auraRange: 3,
            moraleBonus: 20,        // Inspiruje věrné k odporu
            attackBonus: 5,
            defenseBonus: 5,
            lastStandBonus: 15,     // Extra obrana při obraně hradu
            rallyBonus: 35,         // Výborný v rally - veterán
            fearRange: 2,
            fearPenalty: 3
        }
    },

    // Fridrich IV. Bojovný - míšeňský markrabě
    FRIDRICH_MISNENSKY: {
        id: 'fridrich_misnensky',
        name: 'Fridrich IV. Bojovný',
        faction: 'crusaders',
        symbol: '🦅',  // Saský orel
        maxHealth: 85,
        attack: 30,
        defense: 28,
        range: 1,
        movement: 4,
        cost: 400,
        description: "Míšeňský markrabě Fridrich Bojovný. Roku 1421 přivedl pomoc k Mostu.",
        special: 'commander',
        unitClass: 'commander',
        baseMorale: 85,
        lore: {
            description: "Fridrich Bojovný z rodu Wettinů vystupuje jako Fridrich IV. míšeňský a Fridrich I. saský. Jeho vojsko roku 1421 porazilo husity u Mostu.",
            equipment: "Zbroj, meč a korouhev jsou herní rekonstrukcí knížecího doprovodu.",
            origin: "Wettinové, míšeňské markrabství.",
            historicalNote: "Saské kurfiřtství získal od Zikmunda roku 1423 v rámci širší politické dohody, ne jako automatickou odměnu za jedinou bitvu. Karta Fridrich Saský představuje téhož člověka v pozdější roli."
        },
        commanderAbilities: {
            auraRange: 3,
            moraleBonus: 10,
            attackBonus: 4,
            defenseBonus: 3,
            cavalryBonus: true,
            rallyBonus: 20,
            fearRange: 3,
            fearPenalty: 4
        }
    },

    // Bohuslav ze Švamberka - katolický hejtman
    BOHUSLAV_SVAMBERK: {
        id: 'bohuslav_svamberk',
        name: 'Bohuslav ze Švamberka',
        faction: 'crusaders',
        symbol: '🦁',  // Šlechtický erb
        maxHealth: 90,
        attack: 35,
        defense: 30,
        range: 1,
        movement: 3,
        cost: 400,
        description: 'Bohuslav ze Švamberka. Katolický hejtman, ve hře velitel části vojska u Sudoměře.',
        special: 'commander',
        unitClass: 'commander',
        baseMorale: 90,
        lore: {
            description: "Bohuslav ze Švamberka byl katolický šlechtic a protivník raných husitských houfů. Ve hře vystupuje v čele části katolického vojska u Sudoměře.",
            equipment: "Zbroj, kopí, meč a štít; přesná osobní výstroj je herní rekonstrukce.",
            origin: "Rod pánů ze Švamberka, západní Čechy.",
            historicalNote: "Počet jezdců u Sudoměře je nejistý. Herní síly a velitelské role představují rekonstrukci, nikoli přesné rozdělení každého historického oddílu."
        },
        commanderAbilities: {
            auraRange: 3,
            moraleBonus: 10,
            attackBonus: 5,
            defenseBonus: 5,
            cavalryBonus: 10,       // Bonus pro jízdu
            rallyBonus: 20,
            fearRange: 3,
            fearPenalty: 3
        }
    },

    // Zikmund Lucemburský - pro pozdější bitvy
    ZIKMUND: {
        id: 'zikmund',
        name: 'Zikmund Lucemburský',
        faction: 'crusaders',
        symbol: '👑',  // Král/císař
        maxHealth: 70,
        attack: 20,
        defense: 25,
        range: 1,
        movement: 3,
        cost: 600,
        description: "Uherský, římský a český král, od roku 1433 císař. Protivník husitů i jejich vyjednávací partner.",
        special: 'commander',
        unitClass: 'commander',
        baseMorale: 85,
        lore: {
            description: "Zikmund Lucemburský (1368–1437), syn Karla IV., spojoval vládu v Uhrách s římským a českým královským titulem. Proti husitům postupoval vojensky i diplomaticky.",
            equipment: "Panovnická zbroj a korouhev jsou stylizací; císařská koruna nepatří ke každému období jeho vlády.",
            origin: "Lucemburská dynastie; narodil se v Norimberku.",
            historicalNote: "Za českého krále byl korunován už roku 1420, ale dohodu o přijetí husitskými stavy prosadil až roku 1436. Císařem se stal roku 1433. Korunovace a pozdější přijetí stavy jsou různé události."
        },
        commanderAbilities: {
            auraRange: 5,           // Velký dosah - císař
            moraleBonus: 15,
            attackBonus: 2,
            defenseBonus: 2,
            goldBonus: true,        // Může najímat žoldnéře
            rallyBonus: 15,
            fearRange: 4,
            fearPenalty: 2
        }
    },

    // Filippo Scolari (Pipo Spano) - italský kondotiér ve službách Zikmunda
    FILIPPO_SCOLARI: {
        id: 'filippo_scolari',
        name: 'Filippo Scolari',
        faction: 'crusaders',
        symbol: '🏛️',
        maxHealth: 85,
        attack: 35,
        defense: 28,
        range: 1,
        movement: 4,
        cost: 400,
        description: "Pippo Spano, vojevůdce a královský úředník florentského původu v Zikmundových službách.",
        special: 'commander',
        unitClass: 'commander',
        baseMorale: 80,
        lore: {
            description: "Filippo Scolari (1369–1426), známý jako Pippo Spano či Pipo z Ozory, přišel z okolí Florencie do Uher. V Zikmundových službách spojoval správní úřady s vojenským velením.",
            equipment: "Zbroj, kopí a meč jsou herním ztvárněním jezdce, ne soupisem Scolariho výstroje.",
            origin: "Tizzano u Florencie, později Uherské království.",
            historicalNote: "Spravoval sedmihradskou solnou komoru. Účastnil se tažení proti husitům roku 1420 i v letech 1421–1422 a utrpěl porážky u Kutné Hory a Německého Brodu."
        },
        commanderAbilities: {
            auraRange: 3,
            moraleBonus: 10,
            attackBonus: 3,
            defenseBonus: 1,
            rallyBonus: 10,
            cavalryBonus: true    // Bonus pro jízdu
        }
    },

    // Heinrich z Isenburgu - velitel míšeňských rytířů u Vítkova
    HEINRICH_ISENBURG: {
        id: 'heinrich_isenburg',
        name: 'Heinrich z Isenburgu',
        faction: 'crusaders',
        symbol: '🏇',  // Jízdní rytíř
        maxHealth: 95,
        attack: 38,
        defense: 32,
        range: 1,
        movement: 4,
        cost: 450,
        description: "Hejtman míšeňského markraběte, uváděný mezi padlými při útoku na Vítkov roku 1420.",
        special: 'commander',
        unitClass: 'commander',
        baseMorale: 88,
        lore: {
            description: "Heinrich z Isenburgu vystupuje ve zprávách o Vítkově jako hejtman míšeňského markraběte. Patřil k velitelům útočících oddílů a 14. července 1420 v boji zahynul.",
            equipment: "Zbroj, kopí a meč jsou rekonstrukcí výstroje velitele; konkrétní rodový erb zde nedokládáme.",
            origin: "Služba míšeňskému markraběti; přesné rodiště neurčujeme.",
            historicalNote: "Zpráva o jeho smrti není úplným životopisem. Ze služby v míšeňském vojsku nelze vyvozovat míšeňské rodiště ani bezpečné zařazení do konkrétní větve Isenburgů."
        },
        commanderAbilities: {
            auraRange: 3,
            moraleBonus: 12,
            attackBonus: 6,         // Agresivní velitel
            defenseBonus: 3,
            cavalryBonus: 15,       // Velký bonus pro jízdu
            rallyBonus: 18,
            fearRange: 3,
            fearPenalty: 4
        }
    },

    // Erkinger ze Seinsheim - Zikmundův polní velitel u Žatce (1421)
    ERKINGER_SEINSHEIM: {
        id: 'erkinger_seinsheim',
        name: 'Erkinger ze Seinsheim',
        faction: 'crusaders',
        symbol: '🛡',
        maxHealth: 95,
        attack: 36,
        defense: 34,
        range: 1,
        movement: 3,
        cost: 450,
        description: "Franský šlechtic a Zikmundův rádce i vojevůdce. Ve hře vede obléhatele Žatce.",
        special: 'commander',
        unitClass: 'commander',
        baseMorale: 85,
        lore: {
            description: "Erkinger ze Seinsheimu působil v Zikmundových službách jako vojevůdce, rádce a věřitel. Získáním hradu Schwarzenberg položil základ stejnojmenné rodové linii.",
            equipment: "Zbroj a osobní zbraně jsou herní rekonstrukcí; obléhací prostředky patří k vojsku, ne k osobnímu inventáři.",
            origin: "Seinsheimové ve Frankách, pozdější schwarzenberská linie.",
            historicalNote: "Biografický slovník mu při obléhání Žatce roku 1421 připisuje pojízdný kryt s dělem. Přesný počet jeho mužů ani osobní velení šesti útokům zde za doložené nepovažujeme."
        },
        commanderAbilities: {
            auraRange: 3,
            moraleBonus: 10,
            attackBonus: 5,
            defenseBonus: 4,
            rallyBonus: 15,
            fearRange: 2,
            fearPenalty: 3
        }
    },

    // Fridrich IV. Saský (Bojovný) - velitel u Ústí nad Labem
    FRIDRICH_SASKY: {
        id: 'fridrich_sasky',
        name: 'Fridrich Saský',
        faction: 'crusaders',
        symbol: '🦅',  // Saský orel
        maxHealth: 100,
        attack: 35,
        defense: 30,
        range: 1,
        movement: 4,
        cost: 500,
        description: "Fridrich I. Saský, dříve Fridrich IV. Míšeňský. Stejný Wettin, jiný titul a pozdější fáze války.",
        special: 'commander',
        unitClass: 'commander',
        baseMorale: 90,
        lore: {
            description: "Tato karta představuje téhož Fridricha Bojovného jako míšeňský medailonek, nyní jako saského kurfiřta. Vojsko z jeho zemí utrpělo roku 1426 porážku u Ústí nad Labem.",
            equipment: "Knížecí zbroj a korouhev jsou stylizací, ne dokladem osobní účasti v každé bitvě.",
            origin: "Wettinové; Míšeň a saské kurfiřtství.",
            historicalNote: "Fridrich se bitvy u Ústí osobně neúčastnil. Je třeba odlišovat politické zázemí výpravy od velení přímo na bojišti; karta panovníka sama jeho účast v konkrétním střetu nedokládá."
        },
        commanderAbilities: {
            auraRange: 4,
            moraleBonus: 15,
            attackBonus: 5,
            defenseBonus: 4,
            cavalryBonus: 12,       // Bonus pro jízdu
            rallyBonus: 20,
            fearRange: 3,
            fearPenalty: 5
        }
    },

    // Boso z Vitzthumu (v čes. pramenech „Boso z Fictuma") - kondotiér, vrchní polní velitel křižáků u Ústí 1426 (padl)
    BOSO_VITZTHUM: {
        id: 'boso_vitzthum',
        name: 'Boso z Vitzthumu',
        faction: 'crusaders',
        symbol: '🦅',  // Saská/míšeňská korouhev
        maxHealth: 100,
        attack: 36,
        defense: 30,
        range: 1,
        movement: 4,
        cost: 500,
        description: "Boso z Vitzthumu, ve starší literatuře velitel pomocného vojska u Ústí roku 1426.",
        special: 'commander',
        unitClass: 'commander',
        baseMorale: 90,
        lore: {
            description: "Jméno Boso z Vitzthumu, též Boso Fictum či Busso Vitzthum, je spojováno s míšeňským vojskem u Ústí nad Labem. Hra mu svěřuje polní velení protivníka.",
            equipment: "Zbroj, meč a korouhev jsou herní rekonstrukcí; přesné složení jeho osobního doprovodu neznáme.",
            origin: "Míšeňsko-saské vojsko; osobní původ zde blíže neurčujeme.",
            historicalNote: "Jeho smrt v bitvě zde bezpečně nedokládáme. Starší vyprávění i posměšná píseň vzniklá po porážce vyžadují kritické čtení; líčení pobitých zajatců nelze zaměnit za doložený Bosův osud."
        },
        commanderAbilities: {
            auraRange: 4,
            moraleBonus: 15,
            attackBonus: 5,
            defenseBonus: 4,
            cavalryBonus: 12,
            rallyBonus: 20,
            fearRange: 3,
            fearPenalty: 5
        }
    },

    // Petr Konopišťský ze Šternberka - velitel katolíků u Živohoště
    PETR_STERNBERK: {
        id: 'petr_sternberk',
        name: 'Petr ze Šternberka',
        faction: 'crusaders',
        symbol: '⭐',  // Hvězda na erbu Šternberků
        maxHealth: 95,
        attack: 35,
        defense: 28,
        range: 1,
        movement: 4,
        cost: 400,
        description: 'Petr Konopišťský ze Šternberka. Vedl útok na jihočeské husitské poutníky u Živohoště.',
        special: 'commander',
        unitClass: 'commander',
        baseMorale: 85,
        lore: {
            description: "Petr Konopišťský ze Šternberka vedl roku 1419 útok na husitské poutníky u Živohoště. Ve hře představuje velitele útočící jízdy.",
            equipment: "Zbroj, kopí, meč a štít; přesná osobní výstroj je herní rekonstrukce.",
            origin: "Rod pánů ze Šternberka.",
            historicalNote: "Příchod posil u Živohoště pomohl části poutníků pokračovat v cestě. Herní vítězství není dokladem přesných historických ztrát ani úplného zničení útočníků."
        },
        commanderAbilities: {
            auraRange: 3,
            moraleBonus: 10,
            attackBonus: 6,
            defenseBonus: 4,
            cavalryBonus: 12,
            rallyBonus: 18,
            fearRange: 3,
            fearPenalty: 4
        }
    },

    // Vilém Švihovský z Rýzmberka - velitel obrany Plzně 1433-34
    VILEM_SVIHOVSKY: {
        id: 'vilem_svihovsky',
        name: 'Vilém Švihovský',
        faction: 'crusaders',
        symbol: '🏰',  // Obránce města
        maxHealth: 90,
        attack: 28,
        defense: 32,
        range: 1,
        movement: 3,
        cost: 380,
        description: "Vilém Švihovský z Rýzmberka. Katolický hejtman spojovaný s obranou Plzně v letech 1433–1434.",
        special: 'commander',
        unitClass: 'commander',
        baseMorale: 90,
        lore: {
            description: "Vilém Švihovský z Rýzmberka patřil ke katolické šlechtě na Plzeňsku a k velitelům obrany Plzně při husitském obléhání v letech 1433–1434.",
            equipment: "Zbroj, meč a štít jsou rekonstrukcí; osobní výstroj se zde nevydává za doložený inventář.",
            origin: "Švihovští z Rýzmberka, západní Čechy.",
            historicalNote: "Ukořistěný velbloud se dostal do plzeňského znaku z rozhodnutí města; nešlo o Zikmundovo udělení této figury. Změnu později potvrdila papežská listina roku 1466."
        },
        commanderAbilities: {
            auraRange: 3,
            moraleBonus: 12,
            attackBonus: 4,
            defenseBonus: 6,
            rallyBonus: 22,         // Zkušený obránce - drží morálku posádky
            fearRange: 2,
            fearPenalty: 2
        }
    },

    // Břeněk Švihovský z Rýzmburka - husitský velitel posil u Živohoště
    BRENEK_SVIHOVSKY: {
        id: 'brenek_svihovsky',
        name: 'Břeněk Švihovský',
        faction: 'hussites',
        symbol: '🛡️',  // Obránce
        maxHealth: 85,
        attack: 30,
        defense: 25,
        range: 1,
        movement: 3,
        cost: 350,
        description: 'Břeněk Švihovský z Rýzmburka. Jeden z velitelů husitského houfu u Sudoměře.',
        special: 'commander',
        unitClass: 'commander',
        baseMorale: 85,
        lore: {
            description: "Břeněk Švihovský patřil k velitelům husitského houfu táhnoucího od Plzně. Padl u Sudoměře v březnu 1420.",
            equipment: "Zbroj, meč a štít; přesná osobní výstroj je herní rekonstrukce.",
            origin: "Česká šlechta na husitské straně.",
            historicalNote: "V raných bitvách není bezpečné připsat všechny posily a rozhodnutí jednomu veliteli. U Sudoměře bojovali v čele houfu Břeněk i Jan Žižka."
        },
        commanderAbilities: {
            auraRange: 3,
            moraleBonus: 12,
            attackBonus: 4,
            defenseBonus: 5,
            rallyBonus: 25,         // Výborný v posílení morálky
            fearRange: 2,
            fearPenalty: 2
        }
    },

    // Hynek z Nekmíře - majitel tvrze, zahyne v boji
    HYNEK_NEKMIRE: {
        id: 'hynek_nekmire',
        name: 'Hynek z Nekmíře',
        faction: 'crusaders',
        symbol: '🏰',  // Majitel tvrze
        maxHealth: 75,
        attack: 32,
        defense: 25,
        range: 1,
        movement: 4,
        cost: 300,
        description: "Šlechtic spojený s Nekmíří na Plzeňsku. V raném střetu proti Žižkovu houfu přišel o život.",
        special: 'commander',
        unitClass: 'commander',
        baseMorale: 80,
        lore: {
            description: "Hynek z Nekmíře patřil k místní šlechtě na Plzeňsku. Obecní historický přehled ho uvádí mezi padlými při střetu u Nekmíře proti husitům vedeným Janem Žižkou.",
            equipment: "Zbroj, kopí a meč jsou obecnou rekonstrukcí, nikoli doloženou Hynkovou výstrojí.",
            origin: "Nekmíř na Plzeňsku.",
            historicalNote: "Nekmíř nelze v době střetu jednoduše označit za jeho výlučné panství: obecní přehled popisuje více držitelů a prodej většiny statku roku 1414. Přesnou velitelskou roli hra zjednodušuje."
        },
        commanderAbilities: {
            auraRange: 2,
            moraleBonus: 8,
            attackBonus: 5,
            defenseBonus: 3,
            cavalryBonus: 8,
            rallyBonus: 15,
            fearRange: 2,
            fearPenalty: 3
        }
    },

    // Hynek Krušina z Lichtenburka - velitel husitů u Vyšehradu
    HYNEK_KRUSINA: {
        id: 'hynek_krusina',
        name: 'Hynek Krušina',
        faction: 'hussites',
        symbol: '🦅',  // Orel
        maxHealth: 90,
        attack: 32,
        defense: 28,
        range: 1,
        movement: 3,
        cost: 400,
        description: "Hynek Krušina z Lichtenburka, orebský hejtman a jeden z vůdců husitů pod Vyšehradem.",
        special: 'commander',
        unitClass: 'commander',
        baseMorale: 90,
        lore: {
            description: "Hynek Krušina z Lichtenburka patřil k vůdcům východočeských orebitů. Roku 1420 velel husitským silám v bitvě pod Vyšehradem, kde Zikmundovo vojsko utrpělo porážku.",
            equipment: "Zbroj, meč a korouhev vyjadřují postavení šlechtického velitele; přesnou výstroj nedokládáme.",
            origin: "Lichtenburkové, východní Čechy.",
            historicalNote: "Jeho pozdější politika se od radikálních husitů vzdálila. Svatohavelská dohoda roku 1423 jej přesto uvádí mezi utrakvistickými správci země; nelze jeho dráhu shrnout jako jediné prosté přeběhnutí."
        },
        commanderAbilities: {
            auraRange: 4,
            moraleBonus: 15,
            attackBonus: 5,
            defenseBonus: 5,
            rallyBonus: 25,
            fearRange: 3,
            fearPenalty: 3
        }
    },

    // Jindřich z Plumlova - moravský hejtman, varoval před útokem
    JINDRICH_PLUMOV: {
        id: 'jindrich_plumov',
        name: 'Jindřich z Plumlova',
        faction: 'crusaders',
        symbol: '🏇',  // Jezdec
        maxHealth: 85,
        attack: 30,
        defense: 26,
        range: 1,
        movement: 4,
        cost: 350,
        description: "Jindřich z Kravař a Plumlova, moravský zemský hejtman v Zikmundově vojsku u Vyšehradu.",
        special: 'commander',
        unitClass: 'commander',
        baseMorale: 75,
        lore: {
            description: "Jindřich z Kravař a Plumlova vedl moravské pány na Zikmundově straně. V bitvě pod Vyšehradem 1. listopadu 1420 byl smrtelně raněn.",
            equipment: "Zbroj, kopí a meč jsou rekonstrukcí. Zemský úřad sám nedokládá podobu jeho štítu.",
            origin: "Moravský rod pánů z Kravař, plumlovská větev.",
            historicalNote: "Vavřinec z Březové líčí jeho varování před útokem a královu výtku zbabělosti před bojem. Jde o kronikářské podání, nikoli záznam rozhovoru. Jindřich sám smrtelné zranění z bitvy nepřežil."
        },
        commanderAbilities: {
            auraRange: 3,
            moraleBonus: 8,
            attackBonus: 4,
            defenseBonus: 4,
            cavalryBonus: 10,
            rallyBonus: 15,
            fearRange: 2,
            fearPenalty: 2
        }
    },

    // Diviš Bořek z Miletínka - husitský hejtman orebité
    DIVIS_BOREK: {
        id: 'divis_borek',
        name: 'Diviš Bořek',
        faction: 'hussites',
        symbol: '🔱',  // Tři kopí na erbu
        maxHealth: 85,
        attack: 30,
        defense: 28,
        range: 1,
        movement: 3,
        cost: 380,
        description: 'Diviš Bořek z Miletínka, hejtman orebských husitů. Spolubojovník Žižky u Hořic.',
        special: 'commander',
        unitClass: 'commander',
        baseMorale: 85,
        lore: {
            description: "Diviš Bořek z Miletínka byl východočeský husitský hejtman. S Žižkou spolupracoval, ale později se jejich vojska střetla proti sobě.",
            equipment: "Zbroj, meč a štít; přesná osobní výstroj je herní rekonstrukce.",
            origin: "Miletínek ve východních Čechách.",
            historicalNote: "Spolupráce u Hořic roku 1423 neznamenala trvalé spojenectví. Téhož roku došlo ke střetu u Strauchova dvora; nelze jej popisovat jako celoživotně věrného Žižkova druha."
        },
        commanderAbilities: {
            auraRange: 3,
            moraleBonus: 12,
            attackBonus: 4,
            defenseBonus: 5,
            rallyBonus: 22,
            fearRange: 2,
            fearPenalty: 3
        }
    },

    // Čeněk z Vartenberka - katolický velitel u Hořic
    CENEK_VARTENBERK: {
        id: 'cenek_vartenberk',
        name: 'Čeněk z Vartenberka',
        faction: 'crusaders',
        symbol: '🦁',  // Lev na erbu
        maxHealth: 80,
        attack: 28,
        defense: 25,
        range: 1,
        movement: 4,
        cost: 400,
        description: "Někdejší nejvyšší purkrabí pražský. Roku 1423 vedl Žižkovy protivníky u Hořic.",
        special: 'commander',
        unitClass: 'commander',
        baseMorale: 80,
        lore: {
            description: "Čeněk z Vartenberka zastával v letech 1414–1420 úřad nejvyššího purkrabího pražského. Podporoval Husovu reformu, ale za válek opakovaně měnil spojenectví a postavil se také na Zikmundovu stranu.",
            equipment: "Zbroj, meč a korouhev jsou herní rekonstrukcí šlechtického velitele.",
            origin: "Veselská větev pánů z Vartenberka.",
            historicalNote: "U Hořic roku 1423 utrpěl porážku od Žižky. Téhož roku patřil mezi katolické správce svatohavelské dohody, uzavřené s utrakvisty. Dobová spojenectví nekopírují dvě neměnné herní strany."
        },
        commanderAbilities: {
            auraRange: 4,
            moraleBonus: 10,
            attackBonus: 3,
            defenseBonus: 3,
            cavalryBonus: 10,
            rallyBonus: 15,
            fearRange: 3,
            fearPenalty: 3
        }
    },

    // Arnošt Flaška z Pardubic - katolický velitel, padl u Hořic
    ARNOST_FLASKA: {
        id: 'arnost_flaska',
        name: 'Arnošt Flaška',
        faction: 'crusaders',
        symbol: '🏇',  // Rytíř na koni
        maxHealth: 85,
        attack: 32,
        defense: 26,
        range: 1,
        movement: 4,
        cost: 350,
        description: "Arnošt Flaška z Pardubic a Rychmburka, šlechtic na Zikmundově straně.",
        special: 'commander',
        unitClass: 'commander',
        baseMorale: 82,
        lore: {
            description: "Arnošt Flaška byl synem Smila Flašky z Pardubic. Za husitských válek podporoval Zikmunda a roku 1421 se účastnil bojů u Přelouče.",
            equipment: "Zbroj, kopí a meč jsou herním ztvárněním; osobní výstroj zde není doložena.",
            origin: "Páni z Pardubic a Rychmburka, východní Čechy.",
            historicalNote: "Životopisný přehled klade jeho úmrtí do roku 1439, ne do bitvy u Hořic roku 1423. Nezaměňovat s arcibiskupem Arnoštem z Pardubic ani s jeho otcem, spisovatelem Smilem Flaškou."
        },
        commanderAbilities: {
            auraRange: 3,
            moraleBonus: 10,
            attackBonus: 5,
            defenseBonus: 3,
            cavalryBonus: 12,
            rallyBonus: 18,
            fearRange: 2,
            fearPenalty: 3
        }
    },

    // Jindřich Berka z Dubé - katolický velitel u Hořic
    JINDRICH_BERKA: {
        id: 'jindrich_berka',
        name: 'Jindřich Berka z Dubé',
        faction: 'crusaders',
        symbol: '🏰',  // Hrad
        maxHealth: 80,
        attack: 28,
        defense: 27,
        range: 1,
        movement: 4,
        cost: 350,
        description: "Jindřich Berka z Dubé. Ve hře zastupuje berkovský oddíl koalice proti Žižkovi.",
        special: 'commander',
        unitClass: 'commander',
        baseMorale: 78,
        lore: {
            description: "Berkové z Dubé měli několik současně žijících Jindřichů. Tato herní postava představuje velitele berkovského oddílu; její úplné ztotožnění s konkrétním členem rodu není uzavřené.",
            equipment: "Zbroj, kopí a meč jsou herní rekonstrukcí; konkrétní osobní erb nepřiřazujeme.",
            origin: "Rod Berků z Dubé, severní Čechy; konkrétní rodová větev nejistá.",
            historicalNote: "Listina z roku 1423 jmenuje Jindřicha Berku na Housce, ale sama nedokládá jeho velení u Hořic. Údaje o Housce a jiných jmenovcích proto neskládáme do jednoho jistého životopisu."
        },
        commanderAbilities: {
            auraRange: 3,
            moraleBonus: 8,
            attackBonus: 4,
            defenseBonus: 4,
            cavalryBonus: 8,
            rallyBonus: 15,
            fearRange: 2,
            fearPenalty: 2
        }
    },

    // ==========================================
    // VELITELÉ PRO BITVU U MALEŠOVA 1424
    // ==========================================

    // Poznámka: Pro Malešov použijeme hlavní definici JAN_ROHAC výše

    // Jan Hvězda z Vícemilic (Bzdinka) - husitský hejtman
    JAN_HVEZDA: {
        id: 'jan_hvezda',
        name: 'Jan Hvězda z Vícemilic',
        faction: 'hussites',
        symbol: '⭐',  // Hvězda - podle jména
        maxHealth: 85,
        attack: 30,
        defense: 26,
        range: 1,
        movement: 3,
        cost: 370,
        description: "Jan Hvězda z Vícemilic, zvaný Bzdinka. Husitský hejtman spojený s Žižkou a Táborem.",
        special: 'commander',
        unitClass: 'commander',
        baseMorale: 85,
        lore: {
            description: "Jan Hvězda z Vícemilic patřil k Žižkovým spolupracovníkům a po jeho smrti k vůdcům táborského vojska. Roku 1425 působil po boku Jana Roháče z Dubé a Bohuslava ze Švamberka.",
            equipment: "Zbroj, meč a štít jsou herní rekonstrukcí, ne dochovanou osobní výbavou.",
            origin: "Pražské a táborské husitské prostředí; jeho mládí je málo známé.",
            historicalNote: "Roku 1425 zemřel na následky zranění z obléhání Mladé Vožice. Jeho postavení u Žižky samo nedokládá, že právě on vedl slepého hejtmana terénem u Malešova; tuto konkrétní roli zde netvrdíme."
        },
        commanderAbilities: {
            auraRange: 3,
            moraleBonus: 10,
            attackBonus: 4,
            defenseBonus: 4,
            rallyBonus: 18,
            fearRange: 2,
            fearPenalty: 3
        }
    },

    // Hynek z Poděbrad - spojenec husitů u Malešova
    HYNEK_PODEBRADY: {
        id: 'hynek_podebrady',
        name: 'Hynek z Poděbrad',
        faction: 'hussites',
        symbol: '🛡',  // Štít
        maxHealth: 85,
        attack: 28,
        defense: 30,
        range: 1,
        movement: 3,
        cost: 380,
        description: 'Hynek z Poděbrad a Kunštátu. Husitský šlechtic z východních Čech.',
        special: 'commander',
        unitClass: 'commander',
        baseMorale: 82,
        lore: {
            description: "Hynek z Poděbrad a Kunštátu byl husitský šlechtic. Ve hře vystupuje mezi veliteli východočeských oddílů.",
            equipment: "Zbroj, meč a štít; přesná osobní výstroj je herní rekonstrukce.",
            origin: "Rod pánů z Kunštátu a Poděbrad.",
            historicalNote: "Otcem budoucího krále Jiřího byl Viktorín Boček, nikoli tento Hynek. Při čtení o Poděbradech je třeba rozlišovat opakující se rodová jména."
        },
        commanderAbilities: {
            auraRange: 3,
            moraleBonus: 10,
            attackBonus: 3,
            defenseBonus: 5,
            rallyBonus: 18,
            fearRange: 2,
            fearPenalty: 3
        }
    },

    // Viktorin Boček z Poděbrad - další z Poděbradů
    VIKTORIN_BOCEK: {
        id: 'viktorin_bocek',
        name: 'Viktorín Boček',
        faction: 'hussites',
        symbol: '⚔',  // Meč
        maxHealth: 80,
        attack: 30,
        defense: 25,
        range: 1,
        movement: 4,
        cost: 350,
        description: 'Viktorín Boček z Kunštátu a Poděbrad. Husitský šlechtic a otec budoucího krále Jiřího.',
        special: 'commander',
        unitClass: 'commander',
        baseMorale: 80,
        lore: {
            description: "Viktorín Boček z Kunštátu a Poděbrad byl husitský šlechtic a otec pozdějšího krále Jiřího z Poděbrad.",
            equipment: "Zbroj, kopí, meč a štít; přesná osobní výstroj je herní rekonstrukce.",
            origin: "Rod pánů z Kunštátu a Poděbrad.",
            historicalNote: "Nezaměňovat s Hynkem z Poděbrad. Studie o Liticích připomíná Viktorínovy stavební úpravy hradu před pozdější přestavbou za vlády jeho syna Jiřího."
        },
        commanderAbilities: {
            auraRange: 3,
            moraleBonus: 8,
            attackBonus: 5,
            defenseBonus: 3,
            cavalryBonus: 10,
            rallyBonus: 16,
            fearRange: 2,
            fearPenalty: 3
        }
    },

    // ==========================================
    // UMÍRNĚNÍ HUSITÉ (pro Lipany) - modré jednotky
    // Kopie husitských jednotek s faction='crusaders'
    // ==========================================

    VOZOVA_HRADBA_PRASKY: {
        id: 'vozova_hradba_prasky',
        name: 'Pražské vozy',
        faction: 'crusaders',  // Modré pro umírněné
        symbol: '⚐',
        maxHealth: 120,
        attack: 15,
        defense: 40,
        range: 1,
        movement: 1,
        cost: 80,
        description: 'Vozová hradba umírněných kališníků z Prahy.',
        special: 'wagon',
        unitClass: 'wagon',
        baseMorale: 90,
        tactics: {
            terrain: { forest: -30, hill: -10, water: -50, road: 10, village: 5 },
            attackTerrain: { forest: -30, hill: -10, water: -50, road: 0, village: 0 },
            weaknesses: ['artillery', 'flanking'],
            zoc: true,
            canRetreat: false
        }
    },

    CEPNICI_PRASKY: {
        id: 'cepnici_prasky',
        name: 'Pražští cepníci',
        faction: 'crusaders',
        symbol: '⚔',
        maxHealth: 80,
        attack: 35,
        defense: 20,
        range: 1,
        movement: 2,
        cost: 40,
        description: 'Cepníci umírněných kališníků.',
        special: 'armorPiercing',
        unitClass: 'infantry',
        baseMorale: 85,
        tactics: {
            terrain: { forest: 10, hill: 0, water: -20, road: 0, village: 10 },
            attackTerrain: { forest: 15, hill: 10, water: -30, road: 0, village: 5 },
            weaknesses: ['ranged', 'cavalry_charge'],
            zoc: true,
            canRetreat: true
        }
    },

    KUSINICI_PRASKY: {
        id: 'kusinici_prasky',
        name: 'Pražští kušiníci',
        faction: 'crusaders',
        symbol: '➶',
        maxHealth: 60,
        attack: 30,
        defense: 12,
        range: 3,
        movement: 2,
        cost: 50,
        description: 'Kušiníci umírněných kališníků.',
        unitClass: 'ranged',
        baseMorale: 80,
        tactics: {
            terrain: { forest: 10, hill: 15, water: -15, road: 0, village: 10 },
            attackTerrain: { forest: 5, hill: 15, water: -20, road: 0, village: 10 },
            weaknesses: ['cavalry', 'close_combat'],
            zoc: false,
            canRetreat: true
        }
    },

    HOUFNICE_PRASKY: {
        id: 'houfnice_prasky',
        name: 'Pražské houfnice',
        faction: 'crusaders',
        symbol: '⚑',
        maxHealth: 40,
        attack: 50,
        defense: 8,
        range: 4,
        movement: 1,
        cost: 100,
        description: 'Děla umírněných kališníků.',
        special: 'siege',
        unitClass: 'artillery',
        baseMorale: 75,
        tactics: {
            terrain: { forest: -20, hill: 10, water: -40, road: 10, village: 0 },
            attackTerrain: { forest: -30, hill: 15, water: -50, road: 0, village: 0 },
            weaknesses: ['cavalry', 'close_combat', 'slow_reload'],
            zoc: false,
            canRetreat: false
        }
    },

    JIZDA_PRASKY: {
        id: 'jizda_prasky',
        name: 'Pražská jízda',
        faction: 'crusaders',
        symbol: '♞',
        maxHealth: 70,
        attack: 30,
        defense: 18,
        range: 1,
        movement: 4,
        cost: 70,
        description: 'Lehká jízda umírněných kališníků.',
        unitClass: 'cavalry',
        baseMorale: 85,
        tactics: {
            terrain: { forest: -20, hill: -10, water: -30, road: 20, village: -15 },
            attackTerrain: { forest: -30, hill: -20, water: -40, road: 30, village: -20 },
            weaknesses: ['spears', 'wagenburg'],
            zoc: true,
            canRetreat: true
        }
    }
};

// Třída jednotky
