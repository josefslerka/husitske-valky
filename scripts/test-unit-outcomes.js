#!/usr/bin/env node
const assert = require('node:assert/strict');
const crypto = require('node:crypto');
const fs = require('node:fs');
const vm = require('node:vm');
const { createLocalizedHarness } = require('./helpers/localized-harness');
const { menuHarness } = require('./helpers/menu-harness');
const { beforeTachovAndNisa, earlierIds, previousRevisions } = require('./helpers/campaign-compatibility');
const { scenarioGameplay } = require('./helpers/scenario-gameplay');
const tests = [], test = (name, run) => tests.push({ name, run });
const plain = value => JSON.parse(JSON.stringify(value));
const digest = value => crypto.createHash('sha256').update(JSON.stringify(value)).digest('hex');
const state = game => JSON.stringify({ units: game.units.map(u => u.serialize()), turn: game.turnNumber,
    faction: game.currentFaction, events: [...game.processedEvents], stats: game.stats,
    lost: game.unitsLost, killed: game.enemiesKilled, losses: game.lossesByFaction, fled: game.fledByFaction,
    escaped: game.escapedUnits, saved: game.evacuatedUnits, moraleBroken: game.moraleBroken });
const destroy = (game, unit) => { unit.health = 0; game.trackUnitDeath(unit, null); };
const flee = (game, unit) => {
    Object.assign(unit, { col: 0, row: 0, isRouting: true });
    game.moraleSystem.moveRoutingUnit(unit);
    assert.equal(unit.escaped, true); assert.equal(unit.health, 0);
};
async function presenter(language = 'cs') {
    const h = await createLocalizedHarness(language);
    vm.runInContext(fs.readFileSync('js/ui/main.js', 'utf8'), h.context);
    return h;
}
async function battleMenu(id, language = 'cs') {
    const h = await menuHarness(language, h => {
        h.CampaignProgressSystem.isActUnlocked = () => true;
        h.CampaignProgressSystem.isBattleUnlocked = () => true;
        h.HexGrid.prototype.render = () => {};
        h.BattleView.prototype.render = () => {};
        h.tabs = Array.from({ length: 4 }, (_, i) => {
            const tab = h.document.createElement('button'); tab.dataset.act = String(i + 1); return tab;
        });
        const query = h.document.querySelectorAll.bind(h.document);
        h.document.querySelectorAll = selector => selector === '.act-tab' ? h.tabs : query(selector);
    });
    const el = id => h.document.getElementById(id);
    el('btn-new-campaign').dispatchEvent(new Event('click'));
    const act = vm.runInContext('Campaign', h.context).acts.find(act => act.battles.some(battle => battle.id === id));
    el('mission-list').replaceChildren(); h.tabs[act.id - 1].dispatchEvent(new Event('click'));
    el('mission-list').children.find(card => card.dataset.scenarioId === id).dispatchEvent(new Event('click'));
    return { h, el, start() { el('btn-start-mission').dispatchEvent(new Event('click')); return h.context.window.game; } };
}

for (const language of ['cs', 'en']) {
    test(`${language}: zničení a skutečný útěk mají společný součet, pouhé prchání ne`, async () => {
        const h = await presenter(language), game = h.newGame('nisa_1428');
        const enemies = game.units.filter(u => u.faction === 'crusaders');
        enemies[0].isRouting = true;
        assert.equal(game.enemiesKilled, 0);
        destroy(game, enemies[1]); flee(game, enemies.find(u => u.type === 'TEZKOODENCI'));
        assert.equal(game.enemiesKilled, 2);
        assert.equal(game.lossesByFaction.crusaders, 1); assert.equal(game.fledByFaction.crusaders, 1);
        const before = state(game), result = h.context.getBattleUnitOutcomes(null, game);
        assert.deepEqual(plain(result.enemy), { lost: 2, total: 18, destroyed: 1, fled: 1 });
        h.context.renderBattleUnitOutcomes(result, 1);
        assert.equal(h.document.getElementById('rating-enemies-label').textContent, h.i18n.t('gameover.unitOutcomes.enemyLabel'));
        assert.equal(h.document.getElementById('rating-enemies-detail').textContent,
            h.i18n.t('gameover.unitOutcomes.breakdown', { destroyed: 1, fled: 1 }));
        assert.equal(state(game), before); game.destroy();
    });

    test(`${language}: skutečná dezerce je uprchlý oddíl, ne zničený`, async () => {
        const h = await presenter(language), game = h.newGame('nisa_1428');
        const unit = game.units.find(u => u.type === 'KOPINICI' && u.faction === 'crusaders');
        Object.assign(unit, { isRouting: true, rallyAttempts: 2, col: 10, row: 8 });
        game.currentFaction = 'crusaders'; game.moraleSystem.processRoutingUnits();
        assert.equal(unit.escaped, true); assert.equal(unit.health, 0);
        assert.equal(game.enemiesKilled, 1); assert.equal(game.fledByFaction.crusaders, 1);
        assert.equal(game.lossesByFaction.crusaders, 0); game.destroy();
    });

    test(`${language}: procentní výhra i porážka mluví o vyřazení, prahy se nemění`, async () => {
        for (const count of [10, 11]) {
            const h = await createLocalizedHarness(language), game = h.newGame('nisa_1428');
            const enemies = game.units.filter(u => u.faction === 'crusaders');
            const escaped = enemies.find(u => u.type === 'TEZKOODENCI');
            enemies.filter(u => u !== escaped).slice(0, count - 1).forEach(unit => destroy(game, unit)); flee(game, escaped);
            game.victoryConditionsSystem.checkMidGameVictory();
            if (count === 10) {
                assert.equal(game.gameState, 'playing'); game.turnNumber = 11;
                game.victoryConditionsSystem.checkScenarioVictoryConditions();
            }
            assert.equal(game.view.result.isVictory, count === 11);
            assert.equal(game.view.result.stats.reason, h.i18n.t(count === 11 ? 'gameLog.victoryOutOfAction' : 'gameLog.defeatOutOfAction',
                { percent: Math.round(count / 18 * 100), required: 60 }));
            game.destroy();
        }
    });

    test(`${language}: Původní Domažlice odlišují procento od skutečné většinové paniky`, async () => {
        for (const method of ['percent', 'routing']) {
            const h = await createLocalizedHarness(language), game = h.newGame('domazlice_1431', 1);
            const enemies = game.units.filter(u => u.faction === 'crusaders');
            assert.equal(enemies.length, 30); game.moraleBroken = true;
            if (method === 'percent') enemies.slice(0, 18).forEach(unit => destroy(game, unit));
            else enemies.slice(0, 16).forEach(unit => { unit.isRouting = true; });
            game.victoryConditionsSystem.checkMidGameVictory();
            assert.equal(game.view.result.isVictory, true);
            assert.equal(game.view.result.stats.reason, method === 'percent'
                ? h.i18n.t('gameLog.victoryOutOfAction', { percent: 60 })
                : h.i18n.t('gameLog.victoryMajorityRouting', { routing: 16, total: 30 }));
            game.destroy();
        }
    });

    test(`${language}: všechny neodložené procentní a velitelské cíle říkají vyřazení`, async () => {
        const h = await createLocalizedHarness(language);
        for (const raw of Object.values(h.Scenarios)) {
            const scenario = h.getLocalizedScenario(raw.id, raw), goals = scenario.victoryConditions;
            for (const objective of [goals.primary, ...goals.secondary]) {
                if (!['destroy_percent', 'destroy_or_rout', 'kill_commander', 'eliminate_commander'].includes(objective.type)) continue;
                assert.match(objective.description, language === 'cs' ? /vyřaďte/i : /out of action/i, raw.id);
                assert.doesNotMatch(objective.description, /2000|2,000|historický výsledek|historical result|zabijte|\bkill\b|\bdestroy\b/i);
            }
        }
    });

    test(`${language}: skutečný výsledkový modal a Kronika mají stejné rozdělení`, async () => {
        const f = await battleMenu('nisa_1428', language), game = f.start();
        const enemies = game.units.filter(u => u.faction === 'crusaders');
        const players = game.units.filter(u => u.faction === 'hussites');
        destroy(game, enemies[0]); flee(game, enemies.find(u => u.type === 'TEZKOODENCI'));
        destroy(game, players[0]); flee(game, players.find(u => u.type === 'CEPNICI'));
        const before = state(game); game.showVictory('hussites');
        assert.equal(f.el('rating-enemies').textContent, '2/18');
        assert.equal(f.el('rating-losses').textContent, '2');
        for (const id of ['rating-enemies-detail', 'rating-losses-detail']) {
            assert.equal(f.el(id).textContent, f.h.i18n.t('gameover.unitOutcomes.breakdown', { destroyed: 1, fled: 1 }));
            assert.equal(f.el(id).classList.contains('hidden'), false);
        }
        assert.equal(f.el('gameover-unit-outcomes-note').textContent, f.h.i18n.t('game.unitOutcomesNote'));
        const entry = f.h.ChronicleSystem.getEntries().find(e => e.scenarioId === 'nisa_1428');
        assert.equal(entry.enemyLosses, 1); assert.equal(entry.fled, 1);
        assert.equal(entry.playerLosses, 2); assert.equal(entry.playerFled, 1);
        const truth = f.h.ChronicleSystem.truthText(entry);
        assert.match(truth, language === 'cs' ? /vyřazeno: 2 z 18/ : /2 of 18 units out of action/);
        assert.ok(f.h.ChronicleView.exportDocument([entry]).includes(f.h.ChronicleView.escape(truth)));
        const stored = f.h.storage.get(f.h.ChronicleSystem.STORAGE_KEY);
        await f.h.i18n.setLanguage(language === 'cs' ? 'en' : 'cs');
        assert.equal(f.el('rating-enemies-detail').textContent, f.h.i18n.t('gameover.unitOutcomes.breakdown', { destroyed: 1, fled: 1 }));
        assert.equal(f.el('rating-enemies-label').textContent, f.h.i18n.t('gameover.unitOutcomes.enemyLabel'));
        assert.equal(f.h.storage.get(f.h.ChronicleSystem.STORAGE_KEY), stored);
        assert.equal(state(game), before, 'vykreslení, konec a překlad nemění jednotky ani bojové čítače');
        game.destroy();
    });

    test(`${language}: Vyšehrad vysvětluje prázdné pole před prvním tahem i v Cílech`, async () => {
        const f = await battleMenu('vysehrad_1420', language);
        assert.equal(f.el('mission-objectives-list').children[0].textContent,
            f.h.i18n.t('scenarios.vysehrad_1420.objectives.primary'));
        assert.equal(f.el('mission-tactical-advice-text').textContent, f.h.i18n.t('scenarios.vysehrad_1420.tacticalAdvice'));
        assert.match(f.el('mission-tactical-advice-text').textContent, language === 'cs' ? /prázdné/ : /empty/);
        const game = f.start();
        assert.equal(f.el('primary-objective').textContent, game.currentScenario.victoryConditions.primary.description);
        assert.equal(f.el('tactical-advice-text').textContent, game.currentScenario.tacticalAdvice);
        assert.match(f.el('turn-number').textContent, /1\/15$/);
        assert.equal(game.currentScenario.maxTurns, 17, 'mění se jen zobrazený čas cíle'); game.destroy();
    });

    test(`${language}: Tachov rozlišuje zničení a útěk ve výsledku i v Kronice`, async () => {
        const f = await battleMenu('tachov_1427', language);
        assert.equal(f.el('mission-unit-outcomes-note').classList.contains('hidden'), false);
        const game = f.start(), enemies = game.units.filter(u => u.faction === 'crusaders');
        destroy(game, enemies[0]); flee(game, enemies.find(u => u.type === 'TEZKOODENCI')); game.showVictory('hussites');
        assert.equal(f.el('rating-enemies').textContent, '2/28');
        assert.equal(f.el('rating-enemies-detail').textContent, f.h.i18n.t('gameover.unitOutcomes.breakdown', {destroyed:1,fled:1}));
        assert.equal(f.el('gameover-unit-outcomes-note').textContent, f.h.i18n.t('game.unitOutcomesNote'));
        const entry = f.h.ChronicleSystem.getEntries().find(e => e.scenarioId === 'tachov_1427');
        assert.equal(f.h.ChronicleSystem.truthText(entry), f.h.i18n.t('chronicle.unitOutcomes', {
            pLoss: 0, pKilled: 0, pFled: 0, pTotal: 17, eLoss: 1, eRemoved: 2, eTotal: 28, fled: 1
        }));
        game.destroy();
    });
}

test('Původní Domažlice vyžadují zlom a striktní většinu; samotná polovina nestačí', async () => {
    const h = await createLocalizedHarness(), game = h.newGame('domazlice_1431', 1);
    const enemies = game.units.filter(u => u.faction === 'crusaders');
    enemies.slice(0, 16).forEach(unit => { unit.isRouting = true; });
    game.victoryConditionsSystem.checkMidGameVictory(); assert.equal(game.gameState, 'playing');
    game.moraleBroken = true; enemies[15].isRouting = false;
    game.victoryConditionsSystem.checkMidGameVictory(); assert.equal(game.gameState, 'playing');
    enemies[15].isRouting = true; game.victoryConditionsSystem.checkMidGameVictory();
    assert.equal(game.view.result.isVictory, true); game.destroy();
});

test('staré součty se nerozdělí odhadem a nepřijdou o chybějící ztráty', async () => {
    const h = await presenter();
    for (const buckets of [{}, { lossesByFaction: { hussites: 0, crusaders: 0 }, fledByFaction: { hussites: 0, crusaders: 0 } }]) {
        const stats = { ...buckets, unitsLost: 3, enemiesKilled: 5, aliveByFaction: { hussites: 4, crusaders: 6 }, evacuatedCount: 2 };
        const before = JSON.stringify(stats), model = h.context.getBattleUnitOutcomes(stats);
        assert.deepEqual(plain(model), { player: { lost: 3, total: 9, destroyed: null, fled: null },
            enemy: { lost: 5, total: 11, destroyed: null, fled: null } });
        h.context.renderBattleUnitOutcomes(model, 1);
        assert.equal(h.document.getElementById('rating-losses-detail').textContent, h.i18n.t('gameover.unitOutcomes.unknownBreakdown'));
        assert.equal(JSON.stringify(stats), before);
    }
});

test('původní Sudoměř měří procentní cíl z úvodní sestavy, přehled zahrnuje posily', async () => {
    const h = await presenter(), game = h.newGame('sudomere_1420', 1);
    const original = game.units.filter(u => u.faction === 'crusaders');
    assert.equal(game.initialEnemyUnits, 15); game.turnNumber = 6; game.checkReinforcements();
    const reinforcements = game.units.filter(u => u.faction === 'crusaders' && u.isReinforcement);
    assert.equal(reinforcements.length, 3);
    [...original.slice(0, 4), ...reinforcements].forEach(u => destroy(game, u));
    game.victoryConditionsSystem.evaluateSecondaryConditions('hussites'); assert.equal(game.secondaryResults[0].achieved, false);
    destroy(game, original[4]); game.victoryConditionsSystem.evaluateSecondaryConditions('hussites');
    assert.equal(game.secondaryResults[0].achieved, true); assert.equal(game.initialEnemyUnits, 15);
    assert.deepEqual(plain(h.context.getBattleUnitOutcomes(null, game).enemy), { lost: 8, total: 18, destroyed: 8, fled: 0 });
    game.destroy();
});

test('prázdná data netvoří NaN; bezpečné vyvedení se nevydává za útěk nebo ztrátu', async () => {
    const h = await presenter();
    assert.deepEqual(plain(h.context.getBattleUnitOutcomes()), { player: { lost: 0, total: 0, destroyed: null, fled: null },
        enemy: { lost: 0, total: 0, destroyed: null, fled: null } });
    const game = h.newGame('kutna_hora_1421'), unit = game.units.find(u => u.type === 'JAN_ZIZKA');
    [unit.col, unit.row] = game.currentScenario.victoryConditions.primary.escapeZone[0];
    game.checkEscapeZone(unit);
    const counts = h.context.getBattleUnitOutcomes(null, game);
    assert.equal(counts.player.lost, 0); assert.equal(counts.player.total, 16); assert.equal(counts.player.fled, 0);
    assert.equal(game.escapedUnits, 1); game.destroy();
});

test('starý save bez rozdělení ztrát zůstává čitelný a neodhaduje zničené', async () => {
    const h = await presenter(), game = h.newGame('nisa_1428');
    const enemies = game.units.filter(u => u.faction === 'crusaders');
    destroy(game, enemies[0]); flee(game, enemies.find(u => u.type === 'TEZKOODENCI')); assert.equal(game.saveGame(), true);
    const old = JSON.parse(h.storage.get(h.SaveGameSystem.STORAGE_KEY));
    delete old.lossesByFaction; delete old.fledByFaction;
    h.storage.set(h.SaveGameSystem.STORAGE_KEY, JSON.stringify(old));
    const restored = h.SaveGameSystem.load(h.document.getElementById('game-canvas'), game);
    const before = state(restored), model = h.context.getBattleUnitOutcomes(null, restored);
    assert.equal(model.enemy.lost, 2); assert.equal(model.enemy.total, 18); assert.equal(model.enemy.destroyed, null);
    assert.equal(restored.enemiesKilled, 2); assert.equal(state(restored), before);
    restored.showVictory('hussites');
    const entry = h.ChronicleSystem.getEntries().find(e => e.scenarioId === 'nisa_1428');
    assert.equal(entry.enemyOutOfAction, 2); assert.equal(entry.enemyTotal, 18);
    assert.match(h.ChronicleSystem.truthText(entry), /vyřazeno: 2 z 18/);
    assert.match(h.ChronicleSystem.truthText(entry), /není známé/); restored.destroy();
});

test('neúplné rozdělení vlastních ztrát se nepředstírá ani po dokončení uložené hry', async () => {
    const h = await createLocalizedHarness(), game = h.newGame('nisa_1428');
    const players = game.units.filter(u => u.faction === 'hussites');
    destroy(game, players[0]); flee(game, players.find(u => u.type === 'CEPNICI'));
    game.lossesByFaction.hussites = 0; game.fledByFaction.hussites = 0;
    game.showVictory('hussites'); const entry = h.ChronicleSystem.getEntries()[0];
    assert.equal(entry.playerLosses, 2); assert.equal(entry.playerFled, undefined);
    assert.match(h.ChronicleSystem.truthText(entry), /starší zápis je nerozlišuje/); game.destroy();
});

test('nové volitelné pole Kroniky odmítá nesmyslné součty bez přepsání archivu', async () => {
    const h = await createLocalizedHarness(), base = { scenarioId: 'nisa_1428', result: 'victory', ts: 1,
        playerLosses: 0, playerTotal: 17, enemyLosses: 1, fled: 1, enemyTotal: 18, turns: 1 };
    for (const value of [-1, 1, 19, 1.5, '2']) assert.equal(h.ChronicleSystem.normalizeEntry({ ...base, enemyOutOfAction: value }), null);
    assert.equal(h.ChronicleSystem.normalizeEntry({ ...base, enemyOutOfAction: 3 }).enemyOutOfAction, 3);
});

test('starší Kronika bez vlastního rozdělení přizná neznámé údaje a nezmění archiv', async () => {
    const h = await createLocalizedHarness(), entry = { scenarioId: 'nisa_1428', result: 'victory', ts: 1,
        playerLosses: 3, playerTotal: 17, enemyLosses: 2, fled: 4, enemyTotal: 18, turns: 6 };
    const raw = JSON.stringify([entry]); h.storage.set(h.ChronicleSystem.STORAGE_KEY, raw);
    const text = h.ChronicleSystem.truthText(h.ChronicleSystem.getEntries()[0]);
    assert.match(text, /vyřazeno: 3 z 17/); assert.match(text, /starší zápis je nerozlišuje/);
    assert.match(text, /vyřazeno: 6 z 18/); assert.equal(h.storage.get(h.ChronicleSystem.STORAGE_KEY), raw);
});

test('Vyšehrad dovolí prázdný kostel až po 15 celých kolech', async () => {
    const h = await createLocalizedHarness(), game = h.newGame('vysehrad_1420');
    const primary = game.currentScenario.victoryConditions.primary;
    assert.deepEqual(plain(primary.positions), [[15, 13]]); assert.equal(primary.turns, 15);
    const garrison = game.getUnitAt(15, 13); Object.assign(garrison, { col: 0, row: 0 });
    assert.equal(game.getUnitAt(15, 13), undefined);
    game.turnNumber = 15; game.victoryConditionsSystem.checkScenarioVictoryConditions();
    assert.equal(game.gameState, 'playing');
    game.turnNumber = 16; game.victoryConditionsSystem.checkScenarioVictoryConditions();
    assert.equal(game.view.result.isVictory, true); game.destroy();
});

test('Vyšehrad prohraje při kontrolovaném nepřátelském obsazení, nikoli po dřívějším opuštění vlastní posádky', async () => {
    for (const enemyOnTarget of [false, true]) {
        const h = await createLocalizedHarness(), game = h.newGame('vysehrad_1420');
        Object.assign(game.getUnitAt(15, 13), { col: 0, row: 0 });
        const unit = game.units.find(u => u.faction === (enemyOnTarget ? 'crusaders' : 'hussites'));
        [unit.col, unit.row] = [15, 13];
        if (!enemyOnTarget) { unit.col = 14; unit.row = 14; }
        game.victoryConditionsSystem.checkScenarioVictoryConditions();
        assert.equal(game.gameState, enemyOnTarget ? 'victory' : 'playing');
        if (enemyOnTarget) assert.equal(game.view.result.isVictory, false);
        game.destroy();
    }
});

test('aktuální save, přepnutí jazyka a čtecí UI zachovají rozdělení i RNG', async () => {
    const h = await presenter(), game = h.newGame('nisa_1428');
    vm.runInContext('randomCalls=0; Math.random=()=>{randomCalls++;return .5;}', h.context);
    const enemies = game.units.filter(u => u.faction === 'crusaders');
    destroy(game, enemies[0]); flee(game, enemies.find(u => u.type === 'TEZKOODENCI'));
    const calls = h.context.randomCalls; assert.equal(game.saveGame(), true);
    const restored = h.SaveGameSystem.load(h.document.getElementById('game-canvas'), game);
    h.context.window.game = restored; const before = state(restored);
    await h.i18n.setLanguage('en');
    const model = h.context.getBattleUnitOutcomes(null, restored); h.context.renderBattleUnitOutcomes(model, 2);
    assert.equal(model.enemy.destroyed, 1); assert.equal(model.enemy.fled, 1);
    assert.equal(state(restored), before); assert.equal(h.context.randomCalls, calls); restored.destroy();
});

test('Původní Tachov má nezměněné texty, společné výsledkové klíče mají ověřené znění', async () => {
    for (const [language, scenarioHash, copyHash] of [
        ['cs', 'fa5c7af3dbb2a082ecb620536ebfbaddebb047271cf1bc0ee1fd53b0ff187fbc', 'e289e87d694c4c5cb663005eb9ab2faff0d56fee215d61b3eebbae10250e8af8'],
        ['en', '13ffb2d0f9cffe2f230c7b41cd17ad423d8af88408d074191d3a04c3f834b748', '3c754064bb7b5993099e828bc75c0743c94b911638b4a3a24aa7af127c010afd']
    ]) {
        const h = await createLocalizedHarness(language), t = h.i18n.translations[language];
        assert.equal(digest(t.scenarios.tachov_1427.legacy), scenarioHash);
        assert.equal(digest(beforeTachovAndNisa().tachov_1427), '78968c74ffb39a765c972342c870874a04014595da6836668fdb526032f64f82');
        const pick = (o, keys) => Object.fromEntries(keys.map(k => [k, o[k]]));
        assert.equal(digest({ gameover: pick(t.gameover, ['enemies', 'enemiesKilled', 'unitsLost', 'yourLosses', 'kills', 'chronicleNote']),
            gameLog: pick(t.gameLog, ['victoryDestruction', 'defeatDestruction', 'victoryDestroyArmy', 'armyRouting', 'defeatDestroyOrRout', 'victoryHoldPosition']),
            truth: pick(t.chronicle, ['truth', 'truthDetailed', 'unitScaleNote']), victory: t.victory }), copyHash);
        for (const [broken, killed, routing, expected] of [[false, 14, 0, 'gameLog.victoryDestroyArmy'],
            [true, 14, 0, 'gameLog.armyRouting'], [true, 0, 15, 'gameLog.armyRouting']]) {
            const game = h.newGame('tachov_1427', 1), enemies = game.units.filter(u => u.faction === 'crusaders');
            game.moraleBroken = broken; enemies.slice(0, killed).forEach(u => destroy(game, u));
            enemies.slice(killed, killed + routing).forEach(u => { u.isRouting = true; });
            game.victoryConditionsSystem.checkMidGameVictory();
            assert.equal(game.view.result.stats.reason, h.i18n.t(expected)); game.destroy();
        }
    }
});

test('216 rozhodovacích stavů původních 18 misí zachová výsledek, oddíly, bonusy a pověst', async () => {
    const rows = [], ids = Object.keys((await createLocalizedHarness()).Scenarios);
    for (const id of ids) for (const ratio of [0, .49, .5, .6, .75, 1]) for (const deadline of [false, true]) {
        const h = await createLocalizedHarness(); h.context.console = { log() {}, warn() {}, error() {} };
        const game = h.newGame(id, id === 'domazlice_1431' || earlierIds.includes(id) ? 1 : previousRevisions[id]);
        const enemies = game.units.filter(u => u.faction === 'crusaders');
        enemies.slice(0, Math.floor(enemies.length * ratio)).forEach(u => destroy(game, u));
        if (deadline) game.turnNumber = game.currentScenario.maxTurns + 1;
        game.victoryConditionsSystem.checkVictory(); game.victoryConditionsSystem.checkMidGameVictory();
        if (game.gameState === 'playing' && deadline) game.victoryConditionsSystem.checkScenarioVictoryConditions();
        rows.push({ id, ratio, deadline, state: game.gameState, victory: game.view.result?.isVictory ?? null,
            units: game.units.map(u => u.serialize()), lost: game.unitsLost, killed: game.enemiesKilled,
            destroyed: game.lossesByFaction, fled: game.fledByFaction, secondary: game.secondaryResults?.map(o => o.achieved) ?? [],
            events: [...game.processedEvents], turn: game.turnNumber, phase: game.currentPhase?.id,
            campaign: game.view.result?.stats.campaignProgress ?? null }); game.destroy();
    }
    // Otisk zachycený před tímto balíčkem, nikoli nově schválené chování.
    assert.equal(rows.length, 216);
    assert.equal(digest(rows), '527674c8648ec981bc3244d5505fa9ddb7b01da92d438f1145934555e8a78667');
    const h = await createLocalizedHarness();
    // Schválené odstranění noFogOfWar u Nisy má vlastní úplný datový
    // otisk v test-settings-fog.js; rozhodovací otisk výše se nemění.
    assert.equal(digest(scenarioGameplay(h.Scenarios)), 'b5ea7e1be1518136a92ac7f6e6fbf99d033ae463c4fe7159973c4c6abe681f1e');
    // Prose changed in the commander editorial pass, not combat values or IDs.
    // Their independent frozen guards remain in the two editorial test suites.
    assert.equal(digest(vm.runInContext('UnitTypes', h.context)), '7a36b938251ced2bc8c61a8e72b6740483ac016658f82704bb5f202b79bbc2d1');
});

(async () => {
    let failed = 0;
    for (const { name, run } of tests) {
        try { await run(); console.log(`✓ ${name}`); }
        catch (error) { failed++; console.error(`✗ ${name}\n${error.stack}`); }
    }
    console.log(`\n${tests.length - failed}/${tests.length} testů označení vyřazených oddílů a Vyšehradu.`);
    if (failed) process.exitCode = 1;
})().catch(error => { console.error(error); process.exitCode = 1; });
