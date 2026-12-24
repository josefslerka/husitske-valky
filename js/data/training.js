// Samostatné cvičiště. Není součástí 18 historických misí ani postupu kampaní.
// Jednotky používají nezměněné šablony UnitTypes a skutečné herní rozkazy.
const TrainingScenarios = {
    lessons: [
        {
            id: 'attackMove',
            units: [
                { role: 'fighter', faction: 'hussites', type: 'CEPNICI', col: 4, row: 4 },
                { role: 'target', faction: 'crusaders', type: 'KOPINICI', col: 5, row: 4 }
            ],
            steps: [
                { id: 'attack', action: 'attack', actor: 'fighter', target: 'target', mark: 'target' },
                { id: 'move', action: 'move', actor: 'fighter' }
            ]
        },
        {
            id: 'wagons',
            units: [
                { role: 'left', faction: 'hussites', type: 'VOZOVA_HRADBA', col: 4, row: 4 },
                { role: 'middle', faction: 'hussites', type: 'VOZOVA_HRADBA', col: 5, row: 4 },
                { role: 'right', faction: 'hussites', type: 'VOZOVA_HRADBA', col: 6, row: 4 },
                { role: 'target', faction: 'crusaders', type: 'KOPINICI', col: 10, row: 1 }
            ],
            steps: [
                { id: 'openOne', action: 'formation', closed: true },
                { id: 'openLine', action: 'formationLine', closed: true },
                { id: 'openTurn', action: 'endTurn' },
                { id: 'closeLine', action: 'formationLine', closed: false },
                { id: 'closedTurn', action: 'endTurn' },
                { id: 'marchOn', action: 'marchMode', marching: false },
                { id: 'marchMove', action: 'marchMove', marching: true },
                { id: 'marchOff', action: 'marchMode', marching: true }
            ]
        },
        {
            id: 'cover',
            units: [
                { role: 'shooter', faction: 'hussites', type: 'KUSINICI_HUSITI', col: 4, row: 4 },
                { role: 'target', faction: 'crusaders', type: 'KOPINICI', col: 7, row: 4 }
            ],
            steps: [
                { id: 'coverFire', action: 'endTurn', opponentMove: [6, 4], mark: 'shooter' },
                { id: 'takeCover', action: 'defend', actor: 'shooter', mark: 'shooter' },
                { id: 'coveredTurn', action: 'endTurn', opponentMove: [5, 4], opponentAttack: true },
                { id: 'aimedShot', action: 'attack', actor: 'shooter', target: 'target', mark: 'target' }
            ]
        }
    ],

    getLesson(id) { return this.lessons.find(lesson => lesson.id === id) || null; },

    createScenario(id) {
        const lesson = this.getLesson(id);
        if (!lesson) return null;
        const key = `training.lessons.${id}`;
        return {
            id: `practice_${id}`, type: 'practice', practiceLesson: id,
            name: i18n.t(key + '.title'), date: i18n.t('training.ground'),
            description: i18n.t(key + '.summary'),
            briefing: { hussites: i18n.t(key + '.summary') },
            mapSize: { width: 12, height: 8 }, terrain: { plains: 'default' },
            forces: Object.fromEntries(['hussites', 'crusaders'].map(faction => [faction, {
                units: lesson.units.filter(unit => unit.faction === faction).map(unit => ({ ...unit }))
            }])),
            phases: [],
            victoryConditions: { primary: { type: 'tutorial_complete', description: i18n.t(key + '.summary') }, secondary: [] }
        };
    }
};
