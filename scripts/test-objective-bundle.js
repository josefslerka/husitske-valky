#!/usr/bin/env node
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const crypto = require('node:crypto');
const { createLocalizedHarness } = require('./helpers/localized-harness');
const { beforeTachovAndNisa } = require('./helpers/campaign-compatibility');
const { scenarioGameplay } = require('./helpers/scenario-gameplay');
const tests = [], test = (name, run) => tests.push({ name, run });
const plain = value => JSON.parse(JSON.stringify(value));
const digest = value => crypto.createHash('sha256').update(JSON.stringify(value)).digest('hex');
const own = game => game.units.filter(unit => unit.faction === 'hussites');
const wagons = game => own(game).filter(unit => unit.isWagon());
const zizka = game => own(game).find(unit => unit.type === 'JAN_ZIZKA');
const state = game => JSON.stringify({ units: game.units.map(unit => unit.serialize()),
    turn: game.turnNumber, events: [...game.processedEvents], stats: game.stats,
    lost: game.unitsLost, killed: game.enemiesKilled, evacuated: game.evacuatedUnits,
    escaped: game.escapedUnits, moraleBroken: game.moraleBroken });
function kill(game, units) {
    for (const unit of units) { unit.health = 0; game.trackUnitDeath(unit, null); }
}
function evacuate(game, unit) {
    const [col, row] = game.currentScenario.victoryConditions.primary.escapeZone[0];
    unit.col = col; unit.row = row;
    assert.equal(game.checkEscapeZone(unit), true);
}
async function fixture(language = 'cs', id = 'kutna_hora_1421', browserView = false) {
    const h = await createLocalizedHarness(language, { browserView });
    h.VictoryConditionsSystem = vm.runInContext('VictoryConditionsSystem', h.context);
    return { h, game: h.newGame(id) };
}

for (const language of ['cs', 'en']) {
    test(`${language}: skutečný únik Žižky a čtyř vozů má důvod, bonusy, přesné počty a Kroniku`, async () => {
        const { h, game } = await fixture(language), saved = wagons(game).slice(0, 4), leader = zizka(game);
        kill(game, wagons(game).slice(4));
        for (const unit of [leader, ...saved]) evacuate(game, unit);
        const result = game.view.result;
        assert.equal(result.isVictory, true);
        assert.equal(result.stats.reason, h.i18n.t('gameLog.victoryEscape', { escaped: 5 }));
        assert.deepEqual(Array.from(result.stats.secondaryObjectives, objective => objective.achieved), [true, true]);
        assert.equal(result.stats.evacuatedCount, 5);
        vm.runInContext(fs.readFileSync('js/ui/main.js', 'utf8'), h.context);
        const resultCounts = vm.runInContext('getBattleResultCounts', h.context)(result.stats, game);
        assert.deepEqual(plain(resultCounts.player), { lost: 4, total: 16 });
        assert.equal(game.checkEscapeZone(saved[3]), false, 'pátý únik nelze zapsat dvakrát');
        assert.equal(game.escapedUnits, 5);
        const entry = h.ChronicleSystem.getEntries()[0];
        assert.equal(entry.playerTotal, 16, 'bezpečně vyvedení nezmizí z celkového počtu');
        assert.deepEqual(plain(entry.narrative.evacuation), { total: 5, wagons: 4, unknown: 0, wagonsOnMap: 0, commander: 'evacuated' });
        assert.equal(h.ChronicleSystem.getPersonalEpilogue(entry), result.message);
        assert.ok(result.message.includes(h.i18n.t('gameover.evacuation.commander.evacuated')));
        assert.equal(h.ChronicleSystem.getEntries().filter(item => item.scenarioId === game.currentScenario.id).length, 1);
        game.showVictory('hussites'); assert.equal(h.ChronicleSystem.getEntries().length, 1);
        game.destroy();
    });

    test(`${language}: vozy živé na mapě a bezpečně vyvedené se sčítají, tři nestačí`, async () => {
        for (const [out, alive, expected] of [[0, 4, true], [2, 2, true], [3, 0, false]]) {
            const { game } = await fixture(language), units = wagons(game);
            for (const unit of units.slice(0, out)) evacuate(game, unit);
            kill(game, units.slice(out + alive));
            game.victoryConditionsSystem.evaluateSecondaryConditions('hussites');
            assert.equal(game.secondaryResults[1].achieved, expected);
            game.destroy();
        }
    });

    test(`${language}: bezpečný únik není smrt, dezerce ani připsání nepřátelského oddílu`, async () => {
        const { game } = await fixture(language), leader = zizka(game);
        const enemy = game.units.find(unit => unit.faction === 'crusaders');
        const exit = game.currentScenario.victoryConditions.primary.escapeZone[0];
        [enemy.col, enemy.row] = exit;
        assert.equal(game.checkEscapeZone(enemy), false);
        assert.equal(game.escapedUnits, 0);
        leader.health = 0; [leader.col, leader.row] = exit;
        assert.equal(game.checkEscapeZone(leader), false);
        leader.escaped = true;
        game.victoryConditionsSystem.evaluateSecondaryConditions('hussites');
        assert.equal(game.secondaryResults[0].achieved, false);
        assert.equal(game.evacuatedUnits.length, 0); game.destroy();
    });

    test(`${language}: čtvrtý únik neukončí hru, save/load zachová typy a pátý výhru dokončí`, async () => {
        const { h, game } = await fixture(language), units = [zizka(game), ...wagons(game).slice(0, 4)];
        units.slice(0, 4).forEach(unit => evacuate(game, unit));
        assert.equal(game.gameState, 'playing'); assert.equal(game.saveGame(), true);
        const records = plain(game.evacuatedUnits), id = units[4].id;
        const loaded = h.SaveGameSystem.load(h.document.getElementById('game-canvas'), game);
        assert.deepEqual(plain(loaded.evacuatedUnits), records);
        assert.equal(loaded.escapedUnits, 4);
        evacuate(loaded, loaded.units.find(unit => unit.id === id));
        assert.equal(loaded.view.result.isVictory, true);
        assert.equal(loaded.secondaryResults[0].achieved, true);
        assert.equal(loaded.secondaryResults[1].achieved, true);
        loaded.destroy();
    });

    test(`${language}: starý save neodhaduje chybějící vozy ani Žižkův osud`, async () => {
        const { h, game } = await fixture(language), units = wagons(game);
        [zizka(game), ...units.slice(0, 3)].forEach(unit => evacuate(game, unit));
        kill(game, units.slice(3)); assert.equal(game.saveGame(), true);
        const legacy = JSON.parse(h.storage.get(h.SaveGameSystem.STORAGE_KEY));
        delete legacy.evacuatedUnits;
        h.storage.set(h.SaveGameSystem.STORAGE_KEY, JSON.stringify(legacy));
        const loaded = h.SaveGameSystem.load(h.document.getElementById('game-canvas'), game);
        assert.equal(loaded.escapedUnits, 4); assert.equal(loaded.evacuatedUnits.length, 0);
        const fifth = own(loaded).find(unit => unit.health > 0);
        evacuate(loaded, fifth);
        // Chybějí jen tři vozy a ostatních pět je prokazatelně zničených:
        // bonus čtyř vozů je nesplněný, i když Žižkův osud zůstává neznámý.
        assert.deepEqual(Array.from(loaded.secondaryResults, objective => objective.achieved), [null, false]);
        const ending = loaded.view.result.message;
        assert.ok(ending.includes(h.i18n.t('gameover.evacuation.unknown', { unknown: 4 })));
        assert.ok(ending.includes(h.i18n.t('gameover.evacuation.commander.unknown')));
        assert.equal(h.ChronicleSystem.getEntries()[0].narrative.evacuation.unknown, 4);
        loaded.destroy();
    });

    test(`${language}: čtyři neidentifikované uniklé vozy nejsou falešně označeny za nesplněný bonus`, async () => {
        const { h, game } = await fixture(language), units = wagons(game);
        units.slice(0, 4).forEach(unit => evacuate(game, unit));
        kill(game, units.slice(4)); assert.equal(game.saveGame(), true);
        const legacy = JSON.parse(h.storage.get(h.SaveGameSystem.STORAGE_KEY)); delete legacy.evacuatedUnits;
        h.storage.set(h.SaveGameSystem.STORAGE_KEY, JSON.stringify(legacy));
        const loaded = h.SaveGameSystem.load(h.document.getElementById('game-canvas'), game);
        evacuate(loaded, zizka(loaded));
        assert.deepEqual(Array.from(loaded.secondaryResults, objective => objective.achieved), [true, null]);
        loaded.destroy();
    });

    test(`${language}: úplná eliminace bez úniku nevydává výhru za historický průlom`, async () => {
        const { h, game } = await fixture(language);
        kill(game, game.units.filter(unit => unit.faction === 'crusaders'));
        game.victoryConditionsSystem.checkVictory();
        assert.equal(game.view.result.isVictory, true);
        assert.ok(game.view.result.message.startsWith(game.currentScenario.debriefing.victoryVariants.enemyEliminated));
        assert.equal(game.escapedUnits, 0);
        const entry = h.ChronicleSystem.getEntries()[0];
        assert.equal(entry.narrative.victoryVariant, 'enemyEliminated');
        assert.equal(h.ChronicleSystem.getPersonalEpilogue(entry), game.view.result.message); game.destroy();
    });

    test(`${language}: skutečný pohyb pátého oddílu dokončí únik i rozpracovanou akci`, async () => {
        const { h, game } = await fixture(language), leader = zizka(game);
        wagons(game).slice(0, 4).forEach(unit => evacuate(game, unit));
        leader.col = 2; leader.row = 3;
        assert.equal(game.canMoveTo(leader, 2, 2), true);
        const pending = game.moveUnit(leader, 2, 2);
        await h.advance(1000); await pending;
        assert.equal(game.gameState, 'victory'); assert.equal(game.escapedUnits, 5);
        assert.equal(game.actions.busy, false);
        assert.equal(game.secondaryResults[0].achieved, true); game.destroy();
    });

    test(`${language}: porážka všech 18 misí zachová shrnutí před označenou kronikou`, async () => {
        const { h, game: first } = await fixture(language); first.destroy();
        for (const id of Object.keys(h.Scenarios)) {
            h.storage.clear(); const game = h.newGame(id);
            const summary = game.scenarioEventSystem.getDebriefing(false), before = state(game);
            game.victoryConditionsSystem.outcome('REASON'); game.showVictory('crusaders');
            assert.equal(state(game), before, id + ': narativ neřídí armády');
            assert.ok(game.view.result.message.startsWith(summary + '\n\n' + h.i18n.t('chronicle.enemyVoiceLabel')), id);
            assert.equal(game.view.result.stats.reason, 'REASON');
            const epilogue = h.ChronicleSystem.getPersonalEpilogue(h.ChronicleSystem.getEntries()[0]);
            const order = game.victoryConditionsSystem.getBattleProgress();
            if (order) {
                // Čísla na výsledkové kartě patří do důvodu ukončení. Kronika je uchová i bez karty.
                const missing = h.i18n.t('game.' + order.kind + '.missing');
                assert.ok(epilogue.startsWith(summary + '\n\n' + missing + ' '), id);
                assert.equal(epilogue.split(missing).length, 2, id);
                assert.ok(!game.view.result.message.includes(missing), id);
            } else assert.equal(epilogue, summary, id);
            game.destroy();
        }
    });

    test(`${language}: starý Tachov zachová dosavadní porážkový modal a cíle`, async () => {
        const { h, game: initial } = await fixture(language, 'tachov_1427');
        initial.destroy();
        const game = h.newGame('tachov_1427', 1);
        assert.equal(h.VictoryConditionsSystem.getDefeatObjectives(game.currentScenario).length, 0);
        const expected = h.ChronicleSystem.getEnemyChronicleText('tachov_1427', true);
        game.showVictory('crusaders'); assert.equal(game.view.result.message, expected); game.destroy();
    });

    test(`${language}: Plzeň má stejné povinné pravidlo v briefingu, Cílech i živém počítadle`, async () => {
        const { h, game } = await fixture(language, 'oblehani_plzne_1433', true);
        h.BattlePanels.renderDefeatBriefing(game.currentScenario);
        assert.equal(h.document.getElementById('mission-defeat-objectives').classList.contains('hidden'), false);
        assert.equal(h.document.getElementById('mission-defeat-list').children[0].textContent,
            h.i18n.t('game.defeat.lossRule', { percent: 60 }));
        kill(game, own(game).slice(0, 14));
        const before = state(game); game.updateArmyOverview(); assert.equal(state(game), before);
        assert.equal(h.document.getElementById('defeat-hud').textContent,
            h.i18n.t('game.defeat.lossProgress', { lost: 14, total: 24, limit: 15 }));
        assert.equal(h.document.getElementById('defeat-hud').classList.contains('defeat-at-risk'), true);
        game.victoryConditionsSystem.checkVictory(); assert.equal(game.gameState, 'playing');
        kill(game, own(game).filter(unit => unit.health > 0).slice(0, 1));
        game.victoryConditionsSystem.checkVictory(); assert.equal(game.gameState, 'victory');
        assert.ok(game.gameOverReason === null, 'důvod byl předán do výsledku'); game.destroy();
    });

    test(`${language}: Sion má přesné veřejné jádro, povinného velitele a neduplikuje jej mezi bonusy`, async () => {
        const { h, game } = await fixture(language, 'sion_1437', true);
        const goals = game.victoryConditionsSystem.getDefeatObjectiveProgress();
        assert.equal(goals[0].alive, 1);
        assert.deepEqual(plain(goals[1].positions), [[6, 8], [7, 8]]);
        assert.deepEqual(Array.from(game.hexGrid.defeatObjectiveHexes, point => [point.col, point.row]), [[6, 8], [7, 8]]);
        assert.ok(game.view.tooltip.contentForHex({ col: 6, row: 8 }).includes(h.i18n.t('game.defeat.positionsRule')));
        h.BattlePanels.renderDefeatBriefing(game.currentScenario);
        assert.equal(h.document.getElementById('mission-defeat-list').children.length, 2);
        const optional = h.VictoryConditionsSystem.getOptionalObjectives(game.currentScenario);
        assert.deepEqual(Array.from(optional, goal => goal.type), ['destroy_percent']);
        assert.equal(game.currentScenario.victoryConditions.secondary.length, 2, 'původní evaluator nebyl přepsán');
        const row = h.document.getElementById('defeat-objectives-list').children[1];
        row.children[2].focus(); game.view.panels.updateObjectiveProgress();
        assert.equal(h.document.activeElement, row.children[2], 'aktualizace stejného stavu neztratí fokus');
        const before = state(game); row.children[2].dispatchEvent(new Event('click'));
        assert.equal(state(game), before); assert.equal(h.document.activeElement, h.document.getElementById('btn-objectives'));
        game.destroy();
    });

    test(`${language}: Sion neprohraje ztrátou jednoho pole, ale obsazení obou jej ukončí`, async () => {
        const { h, game } = await fixture(language, 'sion_1437');
        const positions = game.currentScenario.defeatConditions.alternative.positions;
        for (const unit of game.units.filter(unit => positions.some(([col, row]) => col === unit.col && row === unit.row))) {
            const free = [...game.hexGrid.hexes.values()].find(hex => !game.getUnitAt(hex.col, hex.row) &&
                !positions.some(([col, row]) => col === hex.col && row === hex.row));
            unit.col = free.col; unit.row = free.row;
        }
        const enemies = game.units.filter(unit => unit.faction === 'crusaders');
        [enemies[0].col, enemies[0].row] = positions[0];
        game.victoryConditionsSystem.checkVictory(); assert.equal(game.gameState, 'playing');
        [enemies[1].col, enemies[1].row] = positions[1];
        game.victoryConditionsSystem.checkVictory();
        assert.equal(game.view.result.isVictory, false);
        assert.equal(game.view.result.stats.reason, h.i18n.t('gameLog.keyPositionsLost')); game.destroy();
    });
}

test('nová bitva nedědí tlačítko kamery z předchozího Sionu', async () => {
    const { h, game } = await fixture('cs', 'sion_1437', true);
    const previous = h.document.getElementById('defeat-objectives-list').children[1].children[2];
    game.destroy(); const next = h.newGame('sion_1437');
    const current = h.document.getElementById('defeat-objectives-list').children[1].children[2];
    assert.notEqual(current, previous);
    const before = state(next); current.dispatchEvent(new Event('click'));
    assert.equal(state(next), before); next.destroy();
});

test('neplatná evidence úniku se odmítne před zrušením současné hry', async () => {
    const { h, game } = await fixture();
    evacuate(game, zizka(game)); assert.equal(game.saveGame(), true);
    const original = JSON.parse(h.storage.get(h.SaveGameSystem.STORAGE_KEY));
    for (const corrupt of [
        data => { data.evacuatedUnits.push({ ...data.evacuatedUnits[0] }); },
        data => { data.evacuatedUnits[0].id = data.units[0].id; },
        data => { data.evacuatedUnits[0].type = 'UNKNOWN'; },
        data => { data.evacuatedUnits[0].faction = 'crusaders'; },
        data => { data.escapedUnits = 0; },
        data => { data.evacuatedUnits = {}; }
    ]) {
        const data = structuredClone(original); corrupt(data);
        h.storage.set(h.SaveGameSystem.STORAGE_KEY, JSON.stringify(data));
        assert.throws(() => h.SaveGameSystem.load(h.document.getElementById('game-canvas'), game));
        assert.equal(game.gameState, 'playing');
    }
    game.destroy();
});

test('neznámé evakuované oddíly nedělají z prokazatelně padlého Žižky přeživšího', async () => {
    const { game } = await fixture();
    kill(game, [zizka(game)]); game.escapedUnits = 3;
    game.victoryConditionsSystem.evaluateSecondaryConditions('hussites');
    assert.equal(game.secondaryResults[0].achieved, false); game.destroy();
});

test('Kronika přepne jazyk bez přepsání evakuovaných a nečte osud z další partie', async () => {
    const { h, game } = await fixture();
    [zizka(game), ...wagons(game).slice(0, 4)].forEach(unit => evacuate(game, unit));
    const raw = h.storage.get(h.ChronicleSystem.STORAGE_KEY), entry = h.ChronicleSystem.getEntries()[0];
    game.destroy(); const other = h.newGame('kutna_hora_1421'); kill(other, [zizka(other)]);
    await h.i18n.setLanguage('en');
    assert.ok(h.ChronicleSystem.getPersonalEpilogue(entry).includes(h.i18n.t('gameover.evacuation.commander.evacuated')));
    assert.equal(h.storage.get(h.ChronicleSystem.STORAGE_KEY), raw); other.destroy();
});

test('podmínky jádra nečtou skryté nepřátelské obsazení ani nemění herní stav', async () => {
    const { game } = await fixture('cs', 'sion_1437', true);
    game.fogOfWar = true; game.visibleHexes = new Set();
    const before = state(game);
    game.getUnitAt = () => { throw new Error('Skryté obsazení se nesmí číst'); };
    assert.equal(game.victoryConditionsSystem.getDefeatObjectiveProgress().length, 2);
    assert.equal(state(game), before); game.destroy();
});

test('save/load a přepnutí jazyka zachovají počítadla podmínek bez nových rozkazů', async () => {
    const { h, game } = await fixture('cs', 'oblehani_plzne_1433', true);
    kill(game, own(game).slice(0, 2)); assert.equal(game.saveGame(), true);
    const loaded = h.SaveGameSystem.load(h.document.getElementById('game-canvas'), game);
    h.context.window.game = loaded;
    const before = state(loaded); await h.i18n.setLanguage('en'); loaded.view.panels.updateObjectiveProgress();
    assert.equal(state(loaded), before);
    assert.equal(h.document.getElementById('defeat-hud').textContent,
        h.i18n.t('game.defeat.lossProgress', { lost: 2, total: 24, limit: 15 }));
    loaded.destroy(); const clean = h.newGame('zivohost_1419');
    assert.equal(h.document.getElementById('defeat-hud').classList.contains('hidden'), true);
    assert.equal(clean.hexGrid.defeatObjectiveHexes.length, 0); clean.destroy();
});

test('aktuální pravidla, počty kol a kompatibilita první revize Tachova', async () => {
    const { h, game } = await fixture();
    // Červenka a Nisa nově mají ID a mapMarker; test-objective-clarity.js
    // po odstranění právě těchto metadat navíc hlídá původní otisk pravidel.
    // Úplný otisk ostatních dat samostatně hlídá test-settings-fog.js.
    assert.equal(digest(scenarioGameplay(h.Scenarios)), 'b5ea7e1be1518136a92ac7f6e6fbf99d033ae463c4fe7159973c4c6abe681f1e');
    assert.equal(digest(beforeTachovAndNisa().tachov_1427), '78968c74ffb39a765c972342c870874a04014595da6836668fdb526032f64f82');
    const limits = Object.values(h.Scenarios).map(s => [s.id, s.maxTurns]);
    assert.deepEqual(plain(limits), [
        ['zivohost_1419',10],['nekmir_1419',10],['sudomere_1420',12],['vitkov_1420',8],['vysehrad_1420',17],
        ['zatec_1421',12],['kutna_hora_1421',8],['nemecky_brod_1422',12],['most_1421',10],['usti_1426',12],
        ['tachov_1427',10],['nisa_1428',10],['domazlice_1431',9],['oblehani_plzne_1433',14],['lipany_1434',15],
        ['sion_1437',12],['horice_1423',14],['malesov_1424',15]
    ]);
    for (const [language, expected] of [['cs','fa5c7af3dbb2a082ecb620536ebfbaddebb047271cf1bc0ee1fd53b0ff187fbc'],
        ['en','13ffb2d0f9cffe2f230c7b41cd17ad423d8af88408d074191d3a04c3f834b748']]) {
        assert.equal(digest(JSON.parse(fs.readFileSync(`js/i18n/locales/${language}.json`,'utf8')).scenarios.tachov_1427.legacy), expected);
    }
    game.destroy();
});

(async () => {
    let failed = 0;
    for (const { name, run } of tests) {
        try { await run(); console.log(`✓ ${name}`); }
        catch (error) { failed++; console.error(`✗ ${name}\n${error.stack}`); }
    }
    console.log(`\n${tests.length - failed}/${tests.length} testů prvního balíčku cílů.`);
    if (failed) process.exitCode = 1;
})().catch(error => { console.error(error); process.exitCode = 1; });
