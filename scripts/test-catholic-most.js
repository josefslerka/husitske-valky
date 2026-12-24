#!/usr/bin/env node
const assert = require('node:assert/strict');
const crypto = require('node:crypto');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const { createHarness } = require('./helpers/game-harness');
const { createLocalizedHarness } = require('./helpers/localized-harness');
const { menuHarness } = require('./helpers/menu-harness');
const { campaignCompatibility } = require('./helpers/campaign-compatibility');
const ID = 'catholic_most_1421';
const tests = [], test = (name, run) => tests.push({ name, run });
const plain = value => JSON.parse(JSON.stringify(value));
const digest = value => crypto.createHash('sha256').update(JSON.stringify(value)).digest('hex');
const read = file => fs.readFileSync(path.join(__dirname, '..', file), 'utf8');
const state = g => JSON.stringify({ units: g.units.map(u => u.serialize()), turn: g.turnNumber,
    faction: g.currentFaction, held: g.objectiveHeldTurns, events: [...g.processedEvents], stats: g.stats });
async function settle(h, action) { const result = action(); await h.advance(3000); return await result; }

async function boot(language = 'cs', storage = new Map(), difficulty = 'beginner') {
    const h = await menuHarness(language, h => {
        h.storage.set('husitskeValky_settings', JSON.stringify({ difficultyLevel: difficulty }));
        const render = h.BattleView.prototype.render;
        h.BattleView.prototype.render = function() {
            this.game.hexGrid.render = () => {}; this.minimap.render = () => {};
            return render.call(this);
        };
    }, { storage });
    h.el = id => h.document.getElementById(id);
    h.click = id => h.el(id).dispatchEvent(new Event('click'));
    for (const id of ['mission-modal', 'pause-modal', 'settings-modal', 'help-modal', 'about-modal', 'chronicle-modal', 'gameover-modal', 'confirm-modal']) h.el(id).classList.add('hidden');
    h.start = () => {
        h.click('btn-catholic-side'); h.click('btn-standalone-start');
        return h.context.window.game;
    };
    return h;
}

async function goalFixture(language = 'cs', browserView = false) {
    const h = await createLocalizedHarness(language, { browserView }), g = h.newGame(ID);
    const a = g.unitFactory.createUnit('KOPINICI', 9, 11);
    const b = g.unitFactory.createUnit('KOPINICI', 9, 12);
    const commander = g.unitFactory.createUnit('FRIDRICH_MISNENSKY', 9, 10);
    const enemy = g.unitFactory.createUnit('CEPNICI', 1, 14);
    g.units = [a, b, commander, enemy]; g.turnNumber = 4; g.scheduleAI = () => {};
    h.context.window.game = g;
    return { h, g, a, b, commander, enemy, system: g.victoryConditionsSystem,
        objective: g.currentScenario.victoryConditions.primary.objectives[0] };
}

test('samostatný registr nemění 18 scénářů, kampaň ani šablony oddílů', () => {
    const h = createHarness();
    assert.equal(Object.keys(h.Scenarios).length, 18);
    assert.equal(h.ScenarioManager.getScenarioList().length, 18);
    assert.equal(digest(h.Scenarios), '133d1652edade2c4a90713b42f84bba5795ebc76648ac2e6c7cb523fb936a2d3');
    assert.equal(digest(vm.runInContext('UnitTypes', h.context)), '7a36b938251ced2bc8c61a8e72b6740483ac016658f82704bb5f202b79bbc2d1');
    assert.equal(h.CampaignProgressSystem.getActForBattle(ID), null);
    assert.equal(h.CampaignProgressSystem.getNextBattle(ID), null);
    const independent = h.StandaloneScenarios[ID];
    assert.notEqual(independent.terrain, h.Scenarios.most_1421.terrain);
    assert.deepEqual(plain(independent.terrain), plain(h.Scenarios.most_1421.terrain));
    independent.terrain.town[0][0] = 999;
    assert.equal(digest(h.Scenarios), '133d1652edade2c4a90713b42f84bba5795ebc76648ac2e6c7cb523fb936a2d3');
});

test('první tři kola všech 18 misí v pěti postupných verzích kampaně', async () => {
    assert.deepEqual(await campaignCompatibility({ original: true }), { scenarios: 18,
        digest: 'a617faa0b9e304048b47ec555b17a22886876999a32a3080919fdbd7f206b139' });
    assert.deepEqual(await campaignCompatibility({ beforeDefence: true }), { scenarios: 18,
        digest: '846dbb3145d140d122147341e053de31534739b21a0262f4a75893a0393db503' });
    assert.deepEqual(await campaignCompatibility({ beforeWagons: true }), { scenarios: 18,
        digest: '24810c7f75ab46add32bacf42add5878dbfb2fba5974445ad8f9d136d49edaee' });
    assert.deepEqual(await campaignCompatibility({ beforeOrders: true }), { scenarios: 18,
        digest: 'd4f3dda3b4ea91d2f1a7ec11d5bd3b4bd910e46749c99b49edd3ff0508c91fdd' });
    assert.deepEqual(await campaignCompatibility(), { scenarios: 18, digest: '5457ef3193ab19e9cfdd27ec7b7c32aeb10faf641bdb43859fb9d2ebcbd80a50' });
});

for (const language of ['cs', 'en']) {
    test(language + ': brána rozliší příjezd, obsazení, dosah, útěk a ztrátu Fridricha', async () => {
        const { h, g, commander, b, objective } = await goalFixture(language, true);
        function check(reason) {
            const before = state(g);
            g.updateUI();
            const { state: label, row } = g.view.panels.dualObjectiveRows.get('relief');
            const key = reason ? 'standalone.most.status.' + reason : 'game.objectiveOccupied';
            const message = h.i18n.t(key, objective);
            assert.notEqual(message, key);
            assert.doesNotMatch(message, /\{\w+\}/);
            assert.ok(label.textContent.includes(message), label.textContent);
            assert.equal(row.classList.contains('objective-held'), !reason);
            assert.equal(state(g), before);
            return message;
        }
        g.turnNumber = 3;
        assert.match(check('waiting'), /4/);
        g.turnNumber = 4;
        b.col--;
        check('positions');
        b.col++;
        commander.row = 1;
        assert.match(check('distance'), language === 'cs' ? /Fridrich.*2 pole/ : /Friedrich.*2 hex/);
        commander.row = 10;
        check(null);
        commander.isRouting = true;
        check('routing');
        commander.health = 0;
        check('absent');
        g.destroy();
    });

    test(language + ': ztráty v samostatném Mostě mají hranici čtyři, v kampani pět', async () => {
        const h = await createLocalizedHarness(language);
        for (const [id, limit] of [[ID, 4], ['most_1421', 5]]) {
            const g = h.newGame(id);
            for (let loss = 0; loss <= limit + 1; loss++) {
                g.unitsLost = loss;
                g.victoryConditionsSystem.evaluateSecondaryConditions(g.playerFaction);
                const objective = g.secondaryResults.find(obj => obj.type === 'max_losses');
                assert.ok(objective.description.includes(String(limit)));
                assert.equal(objective.achieved, loss <= limit, id + ' / ' + loss);
            }
            g.destroy();
        }
    });

    test(language + ': bez odemčené kampaně lze z menu otevřít vlastní briefing a zahájit katolickou misi', async () => {
        const h = await boot(language);
        h.click('btn-catholic-side');
        assert.equal(h.el('standalone-modal').getAttribute('aria-hidden'), 'false');
        assert.equal(h.el('btn-standalone-resume').disabled, true);
        assert.equal(h.el('btn-standalone-load').disabled, true);
        assert.equal(h.el('standalone-record').textContent, '');
        assert.equal(h.el('standalone-start-label').textContent, h.i18n.t('mission.startMission'));
        assert.ok(h.el('standalone-start-label').textContent.trim());
        assert.ok(h.el('btn-standalone-start').classList.contains('standalone-primary'));
        assert.match(h.el('standalone-story').textContent, /Hněvín.*4/);
        assert.match(h.el('standalone-limit').textContent, /14/);
        assert.match(h.el('standalone-relief').textContent, /4.*2/);
        assert.match(h.el('standalone-hold').textContent, /2.*14/);
        assert.equal(h.el('standalone-bonuses').children.length, 2);
        assert.ok(h.el('standalone-sources').innerHTML.includes(h.i18n.t('history.title')));
        const hint = h.i18n.t('standalone.selectHint');
        assert.match(hint, language === 'cs' ? /modrým štítem/ : /blue shield/);
        h.click('btn-standalone-start');
        assert.equal(h.el('standalone-modal').getAttribute('aria-hidden'), 'true');
        assert.equal(h.el('mission-modal').classList.contains('hidden'), true);
        const g = h.context.window.game;
        assert.equal(g.currentScenario.id, ID); assert.equal(g.currentFaction, 'crusaders');
        assert.equal(g.playerFaction, 'crusaders'); assert.equal(g.aiFaction, 'hussites');
        assert.equal(h.el('turn-guidance').textContent, hint);
        h.el('game-container').classList.add('compact-battle');
        g.view.panels.updateGuidance();
        assert.equal(h.el('turn-guidance').textContent, hint);
        await h.i18n.setLanguage(language === 'cs' ? 'en' : 'cs');
        assert.equal(h.el('turn-guidance').textContent, h.i18n.t('standalone.selectHint'));
        await h.i18n.setLanguage(language);
        assert.equal(h.el('game-container').classList.contains('catholic-battle'), true);
        assert.equal(h.el('btn-choral').classList.contains('hidden'), true);
        assert.equal(g.units.filter(u => u.faction === 'crusaders').length, 7);
        assert.equal(g.units.filter(u => u.faction === 'hussites').length, 13);
        assert.ok(h.storage.has('husitskeValky_standalone_autosave'));
        assert.equal(h.storage.has('husitskeValky_autosave'), false);
        h.context.window.returnToMainMenu();
        assert.equal(g.actions.destroyed, true);
        assert.equal(h.el('btn-first-battle').classList.contains('hidden'), true);
        h.click('btn-new-campaign');
        const first = h.el('mission-list').children[0];
        assert.equal(first.dataset.scenarioId, 'zivohost_1419');
        first.dispatchEvent(new Event('click'));
        assert.equal(h.el('mission-modal-title').textContent, h.i18n.t('campaign.title'));
        assert.equal(h.el('campaign-reputation').classList.contains('hidden'), false);
        assert.equal(h.el('mission-briefing').textContent, h.i18n.t('scenarios.zivohost_1419.briefing.hussites'));
        h.click('btn-start-mission'); const campaign = h.context.window.game;
        assert.equal(campaign.currentScenario.id, 'zivohost_1419');
        assert.equal(campaign.playerFaction, 'hussites');
        assert.equal(h.el('game-container').classList.contains('catholic-battle'), false);
        assert.equal(h.el('btn-choral').classList.contains('hidden'), false);
        h.context.window.returnToMainMenu(); h.click('btn-quick-battle');
        assert.equal(h.context.window.game.playerFaction, 'hussites');
        assert.equal(h.el('game-container').classList.contains('catholic-battle'), false);
        h.context.window.game.destroy();
    });

    test(language + ': mapa, cíle, skutečné dojezdy, rozkazy a přepnutí jazyka respektují katolického hráče', async () => {
        const h = await boot(language), g = h.start();
        const own = g.units.find(u => u.faction === 'crusaders'), enemy = g.units.find(u => u.type === 'CEPNICI');
        g.selectUnit(own); assert.equal(g.selectedUnit, own);
        assert.ok(g.hexGrid.highlightedHexes.length > 0);
        const before = state(g);
        g.view.showEnemyMoveRange(enemy);
        assert.equal(g.view.previewedEnemyUnit, enemy);
        assert.ok(g.hexGrid.enemyMoveHexes.length > 0);
        assert.equal(state(g), before);
        h.click('btn-defend'); assert.equal(own.isDefending, true);
        assert.equal(g.activateChoral(), false);
        const snapshot = state(g);
        await h.i18n.setLanguage(language === 'cs' ? 'en' : 'cs');
        assert.equal(state(g), snapshot);
        assert.equal(h.el('battle-name').textContent, h.i18n.t('scenarios.' + ID + '.name'));
        assert.equal(g.currentScenario.factionNames.crusaders, h.i18n.t('scenarios.' + ID + '.factionNames.crusaders'));
        g.view.panels.updateObjectiveProgress();
        assert.equal(h.el('dual-objectives').children[0].children[0].textContent, h.i18n.t('mapLabels.mostGate'));
        assert.equal(h.el('dual-objective-hint').textContent, h.i18n.t('standalone.most.goalHint'));
        assert.deepEqual(plain(g.hexGrid.escapeZoneHexes), [{ col: 9, row: 11 }, { col: 9, row: 12 }]);
        assert.deepEqual(plain(g.hexGrid.defeatObjectiveHexes), [{ col: 9, row: 0 }, { col: 9, row: 1 }]);
        g.destroy();
    });

    test(language + ': výhra i porážka mají vlastní správný výsledek bez další husitské mise', async () => {
        for (const victory of [false, true]) {
            const h = await boot(language), g = h.start();
            g.units.filter(u => u.faction === (victory ? 'hussites' : 'crusaders')).forEach(u => { u.health = 0; });
            g.victoryConditionsSystem.checkVictory();
            assert.equal(h.el('btn-next-mission').classList.contains('hidden'), true);
            assert.equal(h.el('btn-gameover-chronicle').classList.contains('hidden'), true);
            assert.ok(h.el('gameover-reason').textContent.includes(h.i18n.t(victory ? 'gameover.reasonEnemyDestroyed' : 'gameover.reasonAllUnitsLost')));
            assert.equal(h.StandaloneProgressSystem.getRecord(ID).completed, victory);
            assert.ok(h.el('gameover-sources').innerHTML.includes(h.i18n.t('standalone.defenders')));
            assert.ok(!h.el('gameover-sources').innerHTML.includes(h.i18n.t('mission.enemySide')));
            assert.equal(h.storage.has(h.CampaignProgressSystem.STORAGE_KEY), false);
            assert.deepEqual(plain(h.ChronicleSystem.getEntries()), []); g.destroy();
        }
    });
}

test('skutečná husitská AI má svůj tah, kolo se zvýší jednou a míšeňská pomoc dorazí právě ve 4. kole', async () => {
    const h = createHarness(), g = h.newGame(ID); g.fastForwardAI = true;
    const initialEnemies = state(g);
    g.endTurn(); assert.equal(g.currentFaction, 'hussites'); assert.equal(g.turnNumber, 1);
    assert.equal(g.saveGame(), false);
    await h.advance(300000);
    assert.equal(g.currentFaction, 'crusaders'); assert.equal(g.turnNumber, 2);
    assert.notEqual(state(g), initialEnemies);
    assert.equal(g.units.some(u => u.type === 'FRIDRICH_MISNENSKY'), false);
    g.endTurn(); await h.advance(300000);
    assert.equal(g.turnNumber, 3); assert.equal(g.units.some(u => u.type === 'FRIDRICH_MISNENSKY'), false);
    g.endTurn(); await h.advance(300000);
    assert.equal(g.turnNumber, 4);
    const reinforcements = g.units.filter(u => u.isReinforcement);
    assert.equal(reinforcements.length, 8); assert.ok(reinforcements.every(u => u.faction === 'crusaders'));
    assert.equal(reinforcements.filter(u => u.type === 'FRIDRICH_MISNENSKY').length, 1);
    assert.equal(new Set(g.units.filter(u => u.health > 0).map(u => u.col + ',' + u.row)).size, g.units.filter(u => u.health > 0).length);
    const commander = reinforcements.find(u => u.isCommander()); g.selectUnit(commander); assert.equal(g.selectedUnit, commander);
    g.checkReinforcements(); assert.equal(g.units.filter(u => u.isReinforcement).length, 8); g.destroy();
});

test('mlha sleduje modré vlastní oddíly, nikoli husitského protivníka, a respektuje nastavení', async () => {
    for (const difficulty of ['beginner', 'advanced']) {
        const h = await boot('en', new Map(), difficulty), g = h.start();
        assert.equal(g.fogOfWar, difficulty === 'advanced');
        const a = g.unitFactory.createUnit('KOPINICI', 1, 1), enemy = g.unitFactory.createUnit('CEPNICI', 16, 14);
        g.units = [a, enemy]; g.fogOfWarSystem.updateVisibility();
        assert.equal(g.fogOfWarSystem.isEnemyVisible(a), true);
        assert.equal(g.fogOfWarSystem.isEnemyVisible(enemy), difficulty !== 'advanced');
        if (g.fogOfWar) assert.equal(g.visibleHexes.has('16,14'), false);
        g.destroy();
    }
});

test('dotykové podržení prozkoumá husitského nepřítele a skutečný katolický přesun lze potvrdit', async () => {
    const h = await boot(), g = h.start(), input = g.view.mapInput;
    const enemy = g.units.find(u => u.type === 'CEPNICI'), p = g.hexGrid.hexToPixel(enemy.col, enemy.row);
    const before = state(g);
    const event = { pointerId: 1, pointerType: 'touch', clientX: p.x, clientY: p.y, preventDefault() {} };
    input.down(event); await h.advance(500);
    assert.deepEqual(plain(g.view.orders.inspectedHex), { col: enemy.col, row: enemy.row });
    assert.equal(state(g), before); input.up(event);
    const own = g.units.find(u => u.faction === g.playerFaction);
    g.view.orders.tap({ col: own.col, row: own.row }); assert.equal(g.selectedUnit, own);
    const move = g.getValidMoves(own)[0];
    const action = g.handleHexClick(move); await h.advance(3000); await action;
    assert.equal(own.hasMoved, true); g.destroy();
});

test('husitská AI umí obsadit obě opuštěná pole Hněvína a skutečně ukončit misi', async () => {
    const h = createHarness(), g = h.newGame(ID); g.fastForwardAI = true;
    g.units = [g.unitFactory.createUnit('KOPINICI', 17, 14),
        g.unitFactory.createUnit('CEPNICI', 9, 2), g.unitFactory.createUnit('CEPNICI', 10, 2)];
    g.currentFaction = 'hussites';
    const action = h.AI.takeTurn(g); await h.advance(300000); await action;
    assert.equal(g.view.result?.isVictory, false);
    assert.match(g.view.result.stats.reason, /keyPositionsLost/); g.destroy();
});

test('dokončení smaže jen vlastní checkpoint a rozpracovaný pohyb nelze uložit', async () => {
    const h = createHarness(), g = h.newGame(ID); g.saveGame({ automatic: true });
    const own = h.storage.get('husitskeValky_standalone_autosave');
    h.storage.set('husitskeValky_autosave', 'campaign-checkpoint');
    h.storage.set('husitskeValky_standalone_autosave', own + ' ');
    g.showVictory('crusaders');
    assert.equal(h.storage.get('husitskeValky_standalone_autosave'), own + ' ');
    assert.equal(h.storage.get('husitskeValky_autosave'), 'campaign-checkpoint'); g.destroy();
    const other = h.newGame(ID), unit = other.units.find(u => u.faction === other.playerFaction);
    const move = other.getValidMoves(unit)[0], action = other.moveUnit(unit, move.col, move.row);
    assert.equal(other.saveGame(), false); await h.advance(3000); await action; other.destroy();
});

test('podmínka spojení vyžaduje obě přesná pole, 4. kolo a živého neprchajícího Fridricha v dosahu 2', async () => {
    const f = await goalFixture(), { g, system, objective, a, commander } = f;
    assert.equal(system.isObjectiveOccupied(objective), true);
    g.turnNumber = 3; assert.equal(system.isObjectiveOccupied(objective), false); g.turnNumber = 4;
    for (const change of [() => { a.col--; }, () => { a.health = 0; }, () => { a.faction = 'hussites'; },
        () => { a.escaped = true; }, () => { commander.isRouting = true; }, () => { commander.health = 0; },
        () => { commander.type = 'JAN_ZELIVSKY'; }, () => { commander.faction = 'hussites'; }, () => { commander.escaped = true; }]) {
        const savedA = { col: a.col, health: a.health, faction: a.faction, escaped: a.escaped };
        const savedC = { type: commander.type, health: commander.health, faction: commander.faction, isRouting: commander.isRouting, escaped: commander.escaped };
        change(); assert.equal(system.isObjectiveOccupied(objective), false);
        Object.assign(a, savedA); Object.assign(commander, savedC);
    }
    const candidates = g.hexGrid.getAllHexes ? g.hexGrid.getAllHexes() : Array.from({ length: 18 * 16 }, (_, i) => ({ col: i % 18, row: Math.floor(i / 18) }));
    for (const radius of [2, 3]) {
        const point = candidates.find(p => Math.min(...objective.positions.map(([col, row]) => g.hexGrid.getDistance(p.col, p.row, col, row))) === radius);
        Object.assign(commander, point); assert.equal(system.isObjectiveOccupied(objective), radius === 2);
    }
    g.destroy();
});

test('držení počítá dva vlastní konce tahu, ztráta pole nebo Fridricha počítadlo vynuluje', async () => {
    const f = await goalFixture(), { g, b, commander, system } = f;
    g.endTurn(); assert.equal(g.objectiveHeldTurns.relief, 1); assert.equal(g.currentFaction, 'hussites');
    g.endTurn(); assert.equal(g.objectiveHeldTurns.relief, 1);
    b.col--; g.endTurn(); assert.equal(g.objectiveHeldTurns.relief, 0); g.endTurn(); b.col++;
    commander.isRouting = true; g.endTurn(); assert.equal(g.objectiveHeldTurns.relief, 0);
    g.endTurn(); commander.isRouting = false;
    system.checkDualObjectiveProgress(); assert.equal(g.gameState, 'playing');
    g.endTurn(); assert.equal(g.view.result.isVictory, true); assert.equal(g.objectiveHeldTurns.relief, 2); g.destroy();
});

test('ztráta obou polí Hněvína, zánik posádky a časový limit jsou skutečné porážky', async () => {
    for (const mode of ['castle', 'army', 'deadline']) {
        const h = createHarness(), g = h.newGame(ID); g.scheduleAI = () => {};
        if (mode === 'castle') {
            g.units = [g.unitFactory.createUnit('KOPINICI', 9, 13), g.unitFactory.createUnit('CEPNICI', 9, 0), g.unitFactory.createUnit('CEPNICI', 8, 1)];
            g.victoryConditionsSystem.checkVictory(); assert.equal(g.gameState, 'playing');
            Object.assign(g.units[2], { col: 9, row: 1 }); g.victoryConditionsSystem.checkVictory();
        } else if (mode === 'army') {
            g.units.filter(u => u.faction === g.playerFaction).forEach(u => { u.health = 0; }); g.victoryConditionsSystem.checkVictory();
        } else {
            g.turnNumber = 14; g.currentFaction = 'hussites'; g.endTurn();
            assert.equal(g.view.result.stats.turns, 14);
        }
        assert.equal(g.view.result.isVictory, false); assert.ok(g.view.result.stats.reason);
        assert.equal(h.StandaloneProgressSystem.getRecord(ID).completed, false); g.destroy();
    }
});

test('savování má vlastní ruční i automatický slot, zachová držení a neduplikuje posily při načtení', async () => {
    const f = await goalFixture(), { h, g, system } = f;
    const original = h.newGame('most_1421'); original.saveGame(); original.saveGame({ automatic: true });
    const before = [h.storage.get('husitskeValky_save'), h.storage.get('husitskeValky_autosave')];
    system.checkDualObjectiveProgress(); assert.equal(g.objectiveHeldTurns.relief, 1);
    g.checkReinforcements();
    assert.equal(g.saveGame(), true); assert.equal(g.saveGame({ automatic: true }), true);
    assert.deepEqual([h.storage.get('husitskeValky_save'), h.storage.get('husitskeValky_autosave')], before);
    const count = g.units.length;
    const restored = h.SaveGameSystem.load(h.document.getElementById('game-canvas'), g);
    assert.equal(g.actions.destroyed, true); assert.equal(restored.playerFaction, 'crusaders');
    assert.equal(restored.objectiveHeldTurns.relief, 1); assert.equal(restored.units.length, count);
    restored.checkReinforcements(); assert.equal(restored.units.length, count);
    restored.saveGame({ automatic: true }); // Stejný bezpečný checkpoint jako po načtení z menu.
    restored.victoryConditionsSystem.checkDualObjectiveProgress();
    assert.equal(restored.view.result.isVictory, true);
    assert.equal(h.storage.has('husitskeValky_standalone_autosave'), false);
    assert.deepEqual([h.storage.get('husitskeValky_save'), h.storage.get('husitskeValky_autosave')], before);
    assert.equal(h.SaveGameSystem.read().scenario.id, 'most_1421'); restored.destroy(); original.destroy();
});

test('poškozený či cizí save nezruší rozehranou misi a nepřepíše jiný slot', async () => {
    const h = createHarness(), g = h.newGame(ID); g.saveGame();
    const raw = h.storage.get('husitskeValky_standalone_save');
    h.storage.set('husitskeValky_standalone_save', '{bad');
    assert.throws(() => h.SaveGameSystem.load(h.document.getElementById('game-canvas'), g), /saveIncompatible/);
    assert.equal(g.actions.destroyed, false);
    h.storage.set('husitskeValky_save', raw);
    assert.throws(() => h.SaveGameSystem.read(), /saveIncompatible/);
    h.storage.set('husitskeValky_standalone_save', raw);
    assert.equal(h.SaveGameSystem.read({ standalone: true }).scenario.id, ID); g.destroy();
});

test('výsledky, pověst, postup, kronika a staré savy Hussitů zůstanou při obou výsledcích beze změny', async () => {
    for (const victory of [false, true]) {
        const h = await createLocalizedHarness(), p = h.CampaignProgressSystem._emptyProgress();
        p.reputation = 100; h.CampaignProgressSystem.save(p);
        const old = h.newGame('most_1421'); old.saveGame(); old.saveGame({ automatic: true });
        const before = new Map(h.storage), g = h.newGame(ID);
        g.showVictory(victory ? 'crusaders' : 'hussites');
        for (const [key, value] of before) assert.equal(h.storage.get(key), value, key);
        assert.equal(h.ChronicleSystem.getEntries().length, 0);
        assert.equal(h.CampaignProgressSystem.getBattleRecord(ID), null);
        assert.equal(h.StandaloneProgressSystem.getRecord(ID).completed, victory);
        assert.equal(g.view.result.stats.campaignProgress, undefined);
        g.destroy(); old.destroy();
    }
});

test('opakovaná porážka nepřepíše dosažené vítězství a cizí ID nemůže založit výsledek', () => {
    const h = createHarness(), system = h.StandaloneProgressSystem;
    assert.equal(system.record('most_1421', true, { turns: 2 }), false);
    system.record(ID, true, { turns: 10 }); system.record(ID, false, { turns: 12 });
    assert.deepEqual(plain(system.getRecord(ID)), { completed: true, lastResult: 'defeat', turns: 12, ts: 0 });
    h.storage.set(system.STORAGE_KEY, '{bad'); assert.equal(system.getRecord(ID), null);
    assert.equal(h.storage.get(system.STORAGE_KEY), '{bad');
});

test('výsledek po načtení započítá vlastní zničené i uprchlé oddíly a při páté ztrátě bonus odebere', async () => {
    for (const losses of [4, 5]) {
        const storage = new Map(), first = await boot('cs', storage), g = first.start();
        function remove(game, unit, fled = false) {
            unit.health = 0;
            unit.escaped = fled;
            game.trackUnitDeath(unit, null);
        }
        const own = g.getUnitsOfFaction(g.playerFaction);
        for (const unit of own.slice(0, 4)) remove(g, unit, unit === own[0]);
        assert.equal(g.saveGame(), true);
        g.destroy();
        const next = await boot('en', storage);
        next.click('btn-catholic-side');
        next.click('btn-standalone-load');
        const restored = next.context.window.game;
        assert.equal(restored.unitsLost, 4);
        assert.equal(restored.fledByFaction.crusaders, 1);
        if (losses === 5) remove(restored, restored.getUnitsOfFaction(restored.playerFaction)[0]);
        for (const unit of restored.getUnitsOfFaction(restored.aiFaction)) remove(restored, unit);
        restored.victoryConditionsSystem.checkVictory();
        const result = next.el('gameover-secondary-objectives').innerHTML;
        const description = next.i18n.t('scenarios.' + ID + '.objectives.secondary.1');
        assert.ok(result.includes((losses === 4 ? '✓ ' : '✗ ') + description), result);
        assert.equal(restored.unitsLost, losses);
        restored.destroy();
    }
});

test('vlastní automatické i ruční pokračování je dostupné po novém otevření menu', async () => {
    const storage = new Map(), first = await boot('en', storage), g = first.start();
    g.saveGame(); const saved = state(g); g.destroy();
    const next = await boot('cs', storage); next.click('btn-catholic-side');
    assert.equal(next.el('btn-standalone-load').disabled, false);
    assert.equal(next.el('btn-standalone-resume').disabled, false);
    next.click('btn-standalone-load'); const restored = next.context.window.game;
    assert.equal(restored.currentScenario.id, ID); assert.equal(state(restored), saved);
    restored.destroy();
});

for (const language of ['cs', 'en']) {
    test(language + ': prameny jmenují obránce i obléhatele bez záměny stran', async () => {
        const h = await boot(language);
        h.click('btn-catholic-side');
        for (const lang of [language, language === 'cs' ? 'en' : 'cs']) {
            await h.i18n.setLanguage(lang);
            const html = h.el('standalone-sources').innerHTML;
            const defenders = h.i18n.t('standalone.defenders');
            const besiegers = h.i18n.t('standalone.besiegers');
            assert.ok(html.includes(defenders) && html.includes(besiegers));
            assert.match(html.slice(html.indexOf(defenders), html.indexOf(besiegers)), /Fridrich IV|Frederick IV/);
            assert.match(html.slice(html.indexOf(besiegers)), /Jan Želivský/);
            assert.ok(!html.includes(h.i18n.t('mission.enemySide')));
            assert.equal(h.el('standalone-bonuses').children.length, 2);
            assert.ok(h.el('standalone-bonuses').children[1].textContent.includes('4'));
            assert.equal(h.el('standalone-start-label').textContent, h.i18n.t('mission.startMission'));
            assert.ok(!h.storage.has('husitskeValky_standalone_autosave'));
        }
    });

    test(language + ': pouze rozehraný Most obnoví hlavní tlačítko přímo do správného kola', async () => {
        const storage = new Map(), first = await boot(language, storage), g = first.start();
        g.turnNumber = 3;
        assert.ok(g.saveGame({ automatic: true }));
        const saved = state(g);
        g.destroy();
        const raw = storage.get('husitskeValky_standalone_autosave');
        const h = await boot(language, storage);
        assert.ok(h.el('main-menu').classList.contains('has-autosave'));
        assert.ok(h.el('btn-first-battle').classList.contains('hidden'));
        assert.ok(!h.el('btn-resume-auto').classList.contains('hidden'));
        assert.ok(!h.el('btn-new-campaign').classList.contains('menu-featured'));
        assert.equal(h.el('autosave-label').textContent, h.i18n.t('standalone.resumeTitle'));
        await h.i18n.setLanguage(language === 'cs' ? 'en' : 'cs');
        assert.equal(h.el('autosave-summary').textContent, h.i18n.t('standalone.resumeNote', { turn: 3 }));
        assert.equal(storage.get('husitskeValky_standalone_autosave'), raw);
        h.click('btn-resume-auto');
        const restored = h.context.window.game;
        assert.equal(restored.currentScenario.id, ID);
        assert.equal(state(restored), saved);
        assert.equal(storage.has(h.SaveGameSystem.AUTO_KEY), false);
        restored.destroy();
    });

    test(language + ': souběh kampaně i rychlé bitvy s Mostem zachová obě pokračování', async () => {
        for (const quick of [false, true]) {
            const h = await boot(language);
            if (quick) h.click('btn-quick-battle');
            else { h.click('btn-first-battle'); h.click('btn-start-mission'); }
            h.context.window.returnToMainMenu();
            const auto = h.SaveGameSystem.AUTO_KEY;
            const campaignSave = h.storage.get(auto);
            const g = h.start();
            g.turnNumber = 2;
            h.context.window.returnToMainMenu();
            assert.equal(h.el('autosave-label').textContent, h.i18n.t('touch.resumeAuto'));
            assert.equal(h.el('standalone-menu-note').textContent, h.i18n.t('standalone.turn', { turn: 2 }));
            assert.equal(h.storage.get(auto), campaignSave);
            h.click('btn-catholic-side');
            assert.ok(!h.el('btn-standalone-resume').disabled);
            assert.equal(h.el('standalone-resume-label').textContent, h.i18n.t('standalone.resume', { turn: 2 }));
            h.click('btn-standalone-resume');
            assert.equal(h.context.window.game.currentScenario.id, ID);
            assert.equal(h.context.window.game.turnNumber, 2);
            assert.equal(h.storage.get(auto), campaignSave);
            h.context.window.returnToMainMenu();
            const mostSave = h.storage.get('husitskeValky_standalone_autosave');
            h.click('btn-resume-auto');
            assert.equal(h.context.window.game.currentScenario?.id, quick ? undefined : 'zivohost_1419');
            assert.equal(h.storage.get('husitskeValky_standalone_autosave'), mostSave);
            h.context.window.game.destroy();
        }
    });
}

test('dohraný, cizí nebo vadný checkpoint Mostu neblokuje nováčka ani ruční pozici', async () => {
    const h = await boot(), g = h.start();
    assert.ok(g.saveGame());
    h.context.window.returnToMainMenu();
    const key = 'husitskeValky_standalone_autosave';
    const raw = h.storage.get(key);
    for (const invalid of ['{', JSON.stringify({ ...JSON.parse(raw), gameState: 'victory' }),
        JSON.stringify({ ...JSON.parse(raw), scenarioId: 'most_1421' })]) {
        h.storage.set(key, invalid);
        h.document.dispatchEvent(new Event('languageChanged'));
        assert.ok(h.el('btn-resume-auto').classList.contains('hidden'));
        assert.ok(!h.el('btn-first-battle').classList.contains('hidden'));
        h.click('btn-catholic-side');
        assert.ok(h.el('btn-standalone-resume').disabled);
        assert.ok(!h.el('btn-standalone-load').disabled);
        h.click('standalone-close');
        assert.equal(h.storage.get(key), invalid);
    }
    h.storage.set(key, raw);
    h.storage.set(h.SaveGameSystem.AUTO_KEY, '{');
    h.document.dispatchEvent(new Event('languageChanged'));
    assert.ok(h.el('btn-resume-auto').classList.contains('resume-most'));
    h.click('btn-resume-auto');
    assert.equal(h.context.window.game.currentScenario.id, ID);
    assert.equal(h.storage.get(h.SaveGameSystem.AUTO_KEY), '{');
    h.context.window.game.destroy();
});

test('nový pokus o Most lze odvolat, potvrzení zachová ruční pozici', async () => {
    const h = await boot(), g = h.start();
    g.turnNumber = 2;
    assert.ok(g.saveGame());
    h.context.window.returnToMainMenu();
    const manual = h.storage.get('husitskeValky_standalone_save');
    const before = h.storage.get('husitskeValky_standalone_autosave');
    h.click('btn-catholic-side');
    assert.equal(h.el('standalone-start-label').textContent, h.i18n.t('standalone.restart'));
    h.click('btn-standalone-start');
    assert.ok(!h.el('confirm-modal').classList.contains('hidden'));
    h.click('confirm-cancel'); await h.flush();
    assert.equal(h.storage.get('husitskeValky_standalone_autosave'), before);
    assert.equal(h.context.window.game, null);
    h.click('btn-standalone-start'); h.click('confirm-ok'); await h.flush();
    assert.equal(h.context.window.game.currentScenario.id, ID);
    assert.equal(h.context.window.game.turnNumber, 1);
    assert.equal(h.storage.get('husitskeValky_standalone_save'), manual);
    h.context.window.game.destroy();
});

test('dialog lze ovládat klávesnicí a CSS dovoluje posun i na malém displeji', async () => {
    const h = await boot(); h.el('btn-catholic-side').focus(); h.click('btn-catholic-side');
    const key = (value, shiftKey = false) => { const e = new Event('keydown', { cancelable: true }); Object.assign(e, { key: value, shiftKey }); h.document.dispatchEvent(e); };
    assert.equal(h.document.activeElement, h.el('standalone-close'));
    const orders = h.el('orders-summary'), history = h.el('history-summary'), source = h.el('source-link');
    h.el('standalone-modal').querySelectorAll = selector => {
        assert.match(selector, /summary/);
        const links = selector.includes('details[open] a[href]') && !history.open ? [] : [source];
        return [h.el('standalone-close'), orders, history, ...links, h.el('btn-standalone-start')];
    };
    key('Tab'); assert.equal(h.document.activeElement, orders);
    key('Tab'); assert.equal(h.document.activeElement, history);
    history.open = true;
    key('Tab'); assert.equal(h.document.activeElement, source);
    key('Tab', true); assert.equal(h.document.activeElement, history);
    history.open = false;
    key('Tab'); assert.equal(h.document.activeElement, h.el('btn-standalone-start'));
    key('Tab'); assert.equal(h.document.activeElement, h.el('standalone-close'));
    key('Escape'); assert.equal(h.el('standalone-modal').getAttribute('aria-hidden'), 'true');
    assert.equal(h.document.activeElement, h.el('btn-catholic-side'));
    h.el('standalone-sheet').scrollTop = 188;
    h.el('standalone-orders').open = true;
    h.click('btn-catholic-side');
    assert.equal(h.el('standalone-sheet').scrollTop, 0);
    assert.equal(h.el('standalone-orders').open, false);
    key('Tab', true); assert.equal(h.document.activeElement, h.el('btn-standalone-start'));
    const css = read('styles/standalone.css'); assert.match(css, /max-height:\s*calc\(100dvh/);
    assert.match(css, /\.standalone-actions button:disabled\s*\{\s*display:\s*none/);
    assert.match(css, /overflow-y:\s*auto/); assert.match(css, /min-height:\s*44px/);
});

test('CS/EN mají všechny nové texty i prameny, vojenský plán je přiznaná rekonstrukce', async () => {
    const flatten = (value, prefix = '') => Object.entries(value).flatMap(([key, v]) => v && typeof v === 'object'
        ? flatten(v, prefix + key + '.') : [[prefix + key, v]]);
    const copies = [];
    for (const language of ['cs', 'en']) {
        const h = await createLocalizedHarness(language);
        const locale = h.i18n.translations[language];
        const values = flatten({ ui: locale.standalone, scenario: locale.scenarios[ID], history: locale.history.scenarios[ID] });
        values.forEach(([, text]) => assert.ok(typeof text === 'string' && text.trim()));
        copies.push(values.map(([key]) => key));
        const notes = vm.runInContext('HistoricalNotesView', h.context).render(ID);
        for (const source of ['Josef Dolejší', 'Leonid Křížek', 'dvojka.rozhlas.cz/219-', 'muzeummost.cz/detail/bitva-u-mostu']) assert.ok(notes.includes(source), source);
        assert.match(locale.history.scenarios[ID].reconstruction, /[Rr]ekonstruk|reconstruction/);
        assert.ok(!h.StandaloneScenarios[ID].phases.some(p => p.events.length));
    }
    assert.deepEqual(copies[0], copies[1]);
});

// Celá mise pouze legálními rozkazy a skutečnou AI, bez změn jednotek,
// událostí, mapy nebo vítězných pravidel. Neútočit na Želivského udržuje
// cestu vítězství přes spojení města oddělenou od úplné eliminace armády.
async function playthrough(active) {
    const h = createHarness(), g = h.newGame(ID); g.fastForwardAI = true;
    const distance = (a, b) => g.hexGrid.getDistance(a.col, a.row, b.col, b.row);
    while (g.gameState === 'playing' && g.turnNumber <= 14) {
        if (active) for (const unit of g.getUnitsOfFaction(g.playerFaction).slice().sort((a, b) => a.isCommander() - b.isCommander())) {
            if (!unit.canAct()) continue;
            const attack = async () => {
                if (!unit.canAttack()) return;
                const target = g.combatSystem.getValidAttackTargets(unit).map(p => g.getUnitAt(p.col, p.row))
                    .filter(enemy => !enemy.isCommander()).sort((a, b) => a.health - b.health)[0];
                if (target) assert.equal(await settle(h, () => g.combatSystem.performAttack(unit, target)), true);
            };
            await attack(); if (g.gameState !== 'playing') break;
            if (!(unit.row < 3 && g.turnNumber < 4) && unit.canMove()) {
                const goals = [{ col: 9, row: 11 }, { col: 9, row: 12 }];
                const available = goals.filter(p => !g.getUnitAt(p.col, p.row) || g.getUnitAt(p.col, p.row) === unit);
                const target = (available.length ? available : goals).sort((a, b) => distance(unit, a) - distance(unit, b))[0];
                const move = [{ col: unit.col, row: unit.row }, ...g.getValidMoves(unit)].sort((a, b) => distance(a, target) - distance(b, target))[0];
                if (distance(unit, move)) {
                    await settle(h, () => g.moveUnit(unit, move.col, move.row));
                    // Legální přesun může skončit zničením při reakční palbě.
                    assert.equal(unit.hasMoved, true);
                }
            }
            await attack(); if (g.gameState !== 'playing') break;
        }
        if (g.gameState === 'playing') { g.endTurn(); await h.advance(300000); }
    }
    const result = g.view.result;
    if (active) {
        assert.equal(g.objectiveHeldTurns.relief, 2);
        assert.ok(g.units.some(u => u.faction === 'hussites' && u.health > 0));
        assert.ok(g.units.some(u => u.type === 'FRIDRICH_MISNENSKY' && u.health > 0));
    }
    g.destroy(); return result;
}
test('legální útok posádky a míšeňské pomoci dokončí hlavní úkol v limitu', async () => {
    const result = await playthrough(true); assert.equal(result.isVictory, true);
    assert.ok(result.stats.turns <= 14); assert.match(result.stats.reason, /victoryObjectiveHeld/);
});
test('pasivní čekání ve skutečné misi nemůže přinést vítězství', async () => {
    const result = await playthrough(false); assert.equal(result.isVictory, false);
    assert.ok(result.stats.turns <= 14);
});

(async () => {
    let failures = 0;
    for (const { name, run } of tests) {
        try { await run(); console.log('✓ ' + name); }
        catch (error) { failures++; console.error('✗ ' + name + '\n' + error.stack); }
    }
    console.log(`\nKatolický Most: ${tests.length - failures}/${tests.length} testů prošlo.`);
    if (failures) process.exitCode = 1;
})();
