const crypto = require('node:crypto');
const { createHarness } = require('./game-harness');
const previousRevisions = { nekmir_1419: 1, vitkov_1420: 2, zatec_1421: 2, usti_1426: 2 };
const wagonIds = ['sudomere_1420', 'horice_1423'];
const defenceIds = [...wagonIds, 'usti_1426', 'zatec_1421', 'lipany_1434'];
const earlierIds = [...defenceIds, 'tachov_1427', 'nisa_1428'];

// Legální rozkazy a skutečná AI v prvních třech kolech každé původní mise.
// Golden otisk zachycen před podporou katolického hráče; bez textů a času.
async function campaignCompatibility({ original = false, beforeDefence = false, beforeWagons = false, beforeOrders = false } = {}) {
    const rows = [];
    for (const id of Object.keys(createHarness().Scenarios)) {
        const revision = (original && earlierIds.includes(id)) || (beforeDefence && defenceIds.includes(id)) ||
            (beforeWagons && wagonIds.includes(id)) ? 1 :
            (original || beforeDefence || beforeWagons || beforeOrders) ? previousRevisions[id] : undefined;
        const h = createHarness(), game = h.newGame(id, revision);
        game.fastForwardAI = true;
        for (let round = 0; round < 3 && game.gameState === 'playing'; round++) {
            for (const unit of game.units.filter(u => u.faction === 'hussites' && u.health > 0)) {
                const target = game.combatSystem.getValidAttackTargets(unit)[0];
                if (target) {
                    const action = game.combatSystem.performAttack(unit, game.getUnitAt(target.col, target.row));
                    await h.advance(3000); await action;
                } else {
                    const move = game.getValidMoves(unit)[0];
                    if (move) {
                        const action = game.moveUnit(unit, move.col, move.row);
                        await h.advance(3000); await action;
                    }
                }
                if (game.gameState !== 'playing') break;
            }
            if (game.gameState === 'playing') { game.endTurn(); await h.advance(300000); }
        }
        rows.push([id, { turn: game.turnNumber, faction: game.currentFaction, state: game.gameState,
            units: game.units.map(unit => unit.serialize()), lost: game.unitsLost, killed: game.enemiesKilled,
            losses: game.lossesByFaction, fled: game.fledByFaction, stats: game.stats,
            events: [...game.processedEvents] }]);
        game.destroy();
    }
    return { scenarios: rows.length, digest: crypto.createHash('sha256').update(JSON.stringify(rows)).digest('hex') };
}
// Bez lokalizační vrstvy, aby šlo ověřit i přesné původní znění dat.
function previousScenarios(ids) {
    const h = createHarness();
    const scenarios = { ...h.Scenarios };
    for (const id of new Set([...Object.keys(previousRevisions), ...ids])) {
        const revision = ids.includes(id) ? 1 : previousRevisions[id];
        const { legacyKey, legacyObjectives, legacyTachov, ...original } = h.ScenarioManager.getScenario(id, revision);
        if (revision === 1) delete original.mapRevision;
        scenarios[id] = original;
    }
    return scenarios;
}

const beforeWagonChanges = () => previousScenarios(wagonIds);
const beforeTachovAndNisa = () => previousScenarios(earlierIds);
const beforeDefenceChanges = () => previousScenarios(defenceIds);
const beforeOrderChanges = () => previousScenarios([]);
module.exports = { previousRevisions, beforeOrderChanges, campaignCompatibility, beforeTachovAndNisa, beforeDefenceChanges, beforeWagonChanges, earlierIds };
