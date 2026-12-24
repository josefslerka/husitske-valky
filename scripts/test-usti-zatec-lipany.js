#!/usr/bin/env node
const assert = require('node:assert/strict');
const { test } = require('node:test');
const { createHash } = require('node:crypto');
const { createLocalizedHarness } = require('./helpers/localized-harness');
const { beforeDefenceChanges } = require('./helpers/campaign-compatibility');
const { defenceOrders } = require('./helpers/defence-orders');

const U = 'usti_1426', Z = 'zatec_1421', L = 'lipany_1434';
const at = (u, col, row) => Object.assign(u, { col, row });
const canvas = h => h.document.getElementById('game-canvas');
const plain = value => JSON.parse(JSON.stringify(value));
const wall = [[8,3],[8,4],[8,5],[8,6],[8,7]];
const phase = (g, n) => {
    g.turnNumber = n;
    g.updatePhase();
    g.checkPhaseEvents();
};

test('před úpravou obrany odpovídají všechny scénáře původním datům', () => {
    assert.equal(createHash('sha256').update(JSON.stringify(beforeDefenceChanges())).digest('hex'),
        '347d87e376d212b29163cd5bbe6012f742888bfd0baee966487a0381459cd916');
});

for (const [id, total, required, limit] of [[U,15,8,12],[L,17,9,15]]) {
    test(id+' • polovina původní armády zaokrouhlená nahoru a stejné vedlejší cíle', async () => {
        const h = await createLocalizedHarness(), g = h.newGame(id, 2);
        const old = h.ScenarioManager.getScenario(id, 1);
        assert.equal(g.initialEnemyUnits, total);
        assert.equal(g.currentScenario.maxTurns, limit);
        assert.deepEqual(plain(g.currentScenario.victoryConditions.secondary), plain(old.victoryConditions.secondary));
        g.turnNumber = limit;
        g.enemiesKilled = required - 1;
        g.victoryConditionsSystem.checkMidGameVictory();
        assert.equal(g.gameState, 'playing');
        g.enemiesKilled++;
        g.victoryConditionsSystem.checkMidGameVictory();
        assert.equal(g.view.result.isVictory, true);
        g.destroy();
    });
}

test('Ústí • skutečný ústup vyžaduje čas i ztráty, hlášení přijde jen jednou', async () => {
    for (const turn of [8,10]) {
        const h = await createLocalizedHarness(), g = h.newGame(U);
        const check = (round, killed, mode) => {
            g.turnNumber = round;
            g.enemiesKilled = killed;
            h.AI.updateAiStance(g);
            assert.equal(g.aiStance.mode, mode);
            assert.equal(g.enemiesKilled, killed);
        };
        check(7, 3, 'default');
        check(8, 2, 'default');
        check(turn, 3, 'retreat');
        check(turn + 1, 4, 'retreat');
        assert.deepEqual(plain(g.aiStance.target), { col: 2, row: 5 });
        const order = h.i18n.t('game.enemyOrders.flank');
        assert.equal(g.view.notifications.filter(e => e.text === order).length, 1);
        g.destroy();
    }
});

test('Ústí • při ústupu může pěchota udeřit na dosah, jinak couvá k cíli', async () => {
    const h = await createLocalizedHarness(), g = h.newGame(U);
    const enemy = at(g.units.find(u => u.type === 'HALAPARTNICI'), 8, 5);
    const own = at(g.units.find(u => u.type === 'CEPNICI'), 9, 5);
    g.units = [enemy, own];
    g.turnNumber = 8;
    g.enemiesKilled = 3;
    h.AI.updateAiStance(g);
    const decide = () => h.AI.decideAction(g, enemy);
    assert.equal(decide().type, 'attack');
    assert.equal(decide().target, own);
    at(own, 15, 5);
    const move = decide();
    assert.equal(move.type, 'move');
    assert.ok(g.hexGrid.getDistance(move.col, move.row, 2, 5) < 6);
    g.destroy();
});

test('Lipany • pět jízdních oddílů kryje pozice i během klamného ústupu', async () => {
    const h = await createLocalizedHarness(), g = h.newGame(L);
    const horses = g.units.filter(u => u.faction === g.aiFaction && u.isCavalry());
    assert.equal(horses.length, 5);
    for (const [round, mode] of [[1,'default'],[6,'lure'],[7,'lure'],[8,'hold'],[11,'hold']]) {
        phase(g, round);
        h.AI.updateAiStance(g);
        assert.equal(g.aiStance.mode, mode);
        for (const horse of horses) assert.equal(h.AI.decideAction(g, horse).type, 'defend');
    }
    const rider = horses[0];
    at(g.units.find(u => u.type === 'CEPNICI'), rider.col - 1, rider.row);
    assert.equal(h.AI.decideAction(g, rider).type, 'attack');
    g.destroy();
});

test('Lipany • léčku spustí bojeschopný hráčův oddíl od šestého kola, i při pozdním postupu', async () => {
    for (const turn of [6,7,8,11]) {
        const h = await createLocalizedHarness(), g = h.newGame(L);
        const scout = at(g.units.find(u => u.type === 'JIZDA_HUSITI'), 10, 2);
        const check = mode => {
            h.AI.updateAiStance(g);
            assert.equal(g.aiStance.mode, mode);
        };
        phase(g, 5);
        check('default');
        phase(g, 6);
        if (turn > 6) phase(g, turn);
        const waiting = turn < 8 ? 'lure' : 'hold';
        scout.col = 11;
        check(waiting);
        scout.col = 10;
        for (const [key, value] of [['health',0],['escaped',true],['isRouting',true],['faction',g.aiFaction]]) {
            const previous = scout[key];
            scout[key] = value;
            check(waiting);
            scout[key] = previous;
        }
        check('aggressive');
        scout.col = 13;
        phase(g, 12);
        check('aggressive');
        const orders = g.view.notifications.map(n => n.text);
        assert.equal(orders.filter(t => t === h.i18n.t('game.enemyOrders.ambush')).length, 1);
        assert.ok(!orders.includes(h.i18n.t('game.enemyOrders.advance')));
        g.destroy();
    }
});

test('Lipany • bez pronásledování vyráží záloha právě ve dvanáctém kole', async () => {
    const h = await createLocalizedHarness('en'), g = h.newGame(L);
    for (let round = 6; round <= 15; round++) {
        phase(g, round);
        h.AI.updateAiStance(g);
        assert.equal(g.aiStance.mode, round < 8 ? 'lure' : round < 12 ? 'hold' : 'aggressive');
    }
    assert.equal(g.view.notifications.filter(e => e.text === h.i18n.t('game.enemyOrders.advance')).length, 1);
    g.destroy();
});

test('Žatec • každá dvojice polí hradby stačí, soupeř míří doprostřed', async () => {
    const h = await createLocalizedHarness(), g = h.newGame(Z);
    const progress = () => g.victoryConditionsSystem.getSurvivalProgress();
    const p = progress();
    assert.deepEqual([p.alive,p.total,p.minimum,p.turns,p.wall.required,p.wall.captured], [13,13,6,12,2,5]);
    assert.deepEqual(plain(p.wall.positions), wall);
    assert.deepEqual(plain(g.currentScenario.aiDoctrine.objectivePositions), wall.slice(1,4));
    const a = g.getUnitAt(8,3), b = g.getUnitAt(8,5);
    g.units = [a,b];
    for (let i = 0; i < wall.length; i++) {
        at(a, ...wall[i]);
        at(b, 8, 8);
        assert.equal(progress().wall.achieved, false);
        for (const other of wall.slice(i+1)) {
            at(b, ...other);
            assert.equal(progress().wall.achieved, true);
        }
    }
    g.destroy();
});

test('Žatec • přežití původní posádky a bojeschopná stráž mají různá pravidla', async () => {
    const h = await createLocalizedHarness(), g = h.newGame(Z);
    const foot = g.getUnitAt(8,3), archer = g.getUnitAt(8,5);
    const commander = at(g.getUnitAt(11,5), 8, 4), gun = at(g.getUnitAt(9,4), 8, 6);
    const foreign = at(g.getUnitAt(2,5), 8, 7);
    g.units = [foot, archer, commander, gun, foreign];
    const check = (alive, guards) => {
        const progress = g.victoryConditionsSystem.getSurvivalProgress();
        assert.deepEqual([progress.alive, progress.wall.captured], [alive, guards]);
    };
    check(4, 2);
    foot.isRouting = true;
    check(4, 1);
    archer.isReinforcement = true;
    check(3, 1);
    archer.escaped = true;
    foot.isRouting = false;
    check(3, 1);
    foot.escaped = true;
    check(2, 0);
    foot.escaped = false;
    foot.health = 0;
    check(2, 0);
    g.destroy();
});

for (const [alive, guards, wins] of [[6,2,true],[5,2,false],[6,1,false],[7,0,false]]) {
    test('Žatec v revizi 2 • po posledním tahu protivníka zbývá '+alive+' oddílů a '+guards+' stráží', async () => {
        const h = await createLocalizedHarness(), g = h.newGame(Z, 2);
        g.scheduleAI = () => {};
        const defenders = wall.map(([x,y]) => g.getUnitAt(x,y));
        const rear = g.units.filter(u => u.faction === g.playerFaction && u.col > 8);
        g.units = [...defenders.slice(0,2), ...rear.slice(0,alive - 2), g.getUnitAt(2,5)];
        phase(g, 12);
        g.victoryConditionsSystem.checkScenarioVictoryConditions();
        assert.equal(g.gameState, 'playing');
        g.endTurn();
        assert.equal(g.currentFaction, g.aiFaction);
        assert.equal(g.gameState, 'playing');
        for (const unit of defenders.slice(guards,2)) unit.isRouting = true;
        g.endTurn();
        const { isVictory, stats } = g.view.result;
        assert.equal(isVictory, wins);
        assert.equal(stats.turns, 12);
        assert.equal(stats.reason, h.i18n.t(wins ? 'game.wall.victory' : 'game.wall.defeat',
            { alive, guards, minimum:6, required:2 }));
        assert.equal(h.ChronicleSystem.getEntries()[0].narrative.wall.guards, guards);
        g.destroy();
    });
}

test('Žatec • vyřazení všech nepřátel neukončuje obranu, ztráta celé posádky ano', async () => {
    const h = await createLocalizedHarness(), g = h.newGame(Z);
    for (const u of g.units) if (u.faction === g.aiFaction) u.health = 0;
    g.victoryConditionsSystem.checkVictory();
    assert.equal(g.gameState, 'playing');
    g.fastForwardAI = true;
    g.endTurn();
    await h.advance(300000);
    assert.equal(g.turnNumber, 2);
    for (const u of g.units) u.health = 0;
    g.victoryConditionsSystem.checkVictory();
    assert.equal(g.view.result.isVictory, false);
    g.destroy();
});


for (const language of ['cs','en']) {
    const other = language === 'cs' ? 'en' : 'cs';

    test(language+' • hradba na mapě, stav, mlha, varování a přepnutí jazyka', async () => {
        const h = await createLocalizedHarness(language, { browserView:true });
        const g = h.newGame(Z, 2);
        h.context.window.game = g;
        const el = key => h.document.getElementById(key);
        const refresh = () => g.view.panels.updateObjectiveProgress();
        const hud = () => el('objective-hud-text').textContent;
        const hint = () => el('dual-objective-hint').textContent;
        assert.deepEqual(plain(g.hexGrid.wallHexes.map(p => [p.col,p.row])), wall);
        refresh();
        assert.equal(el('dual-objectives').children.length, 1);
        assert.equal(hud(), h.i18n.t('game.wall.summary', { alive:13, minimum:6, guards:5, required:2 }));
        const counts = { alive:13, total:13, minimum:6 };
        assert.equal(hint(), h.i18n.t('game.wall.hint', counts));
        at(g.getUnitAt(8,3), 9, 3);
        const enemy = at(g.getUnitAt(2,5), 8, 3);
        g.fogOfWar = true;
        g.visibleHexes = new Set();
        g.exploredHexes = new Set();
        const tooltip = () => g.view.tooltip.contentForHex({col:8,row:3});
        assert.equal(tooltip(), '');
        g.exploredHexes.add('8,3');
        const text = tooltip();
        assert.ok(text.includes(h.i18n.t('mapLabels.westernWall')));
        assert.ok(!text.includes(enemy.name));
        at(enemy, 2, 5);
        assert.equal(tooltip(), text);
        phase(g, 12);
        refresh();
        assert.equal(hint(), h.i18n.t('game.wall.last', counts));
        await h.i18n.setLanguage(other);
        refresh();
        assert.equal(hint(), h.i18n.t('game.wall.last', counts));
        assert.equal(hud(), h.i18n.t('game.wall.summary', { alive:13, minimum:6, guards:4, required:2 }));
        assert.ok(tooltip().includes(h.i18n.t('scenarios.zatec_1421.objectives.targets.wall')));
        const target = g.victoryConditionsSystem.getSurvivalProgress().wall;
        let center;
        g.view.mapInput.centerOnWorld = (x,y) => { center = { x,y }; };
        g.view.panels.locateObjective(target);
        const middle = g.hexGrid.hexToPixel(8,5);
        assert.ok(Math.hypot(center.x - middle.x, center.y - middle.y) < 1e-8);
        g.initGameWithScenario(structuredClone(h.ScenarioManager.getScenario(U, 2)));
        assert.equal(g.hexGrid.wallHexes.length, 0);
        assert.equal(el('dual-objectives').children.length, 0);
        assert.equal(el('objective-hud').classList.contains('relief-summary'), false);
        g.destroy();
    });

    test(language+' • fronta zpráv přeloží rozkaz i po změně jazyka', async () => {
        const h = await createLocalizedHarness(language, { browserView:true });
        const g = h.newGame(U);
        h.context.window.game = g;
        g.view.clearEventNotifications();
        g.showEventNotification('1', '2');
        g.turnNumber = 8;
        g.enemiesKilled = 3;
        h.AI.updateAiStance(g);
        await h.i18n.setLanguage(other);
        g.view.activeEventNotificationElements.button.dispatchEvent(new Event('click'));
        assert.equal(g.view.activeEventNotificationElements.body.textContent, h.i18n.t('game.enemyOrders.flank'));
        g.destroy();
    });

    test(language+' • staré pozice bez čísla revize si ponechají své cíle, AI a závěr', async () => {
        for (const id of [U,Z,L]) {
            const h = await createLocalizedHarness(language);
            const original = h.newGame(id, 1);
            assert.equal(original.saveGame(), true);
            const { data } = h.SaveGameSystem.read();
            assert.throws(() => h.SaveGameSystem.write({ ...data, mapRevision:4 }), /scenarioUpdated/);
            delete data.mapRevision;
            h.storage.set(h.SaveGameSystem.STORAGE_KEY, JSON.stringify(data));
            const g = h.SaveGameSystem.load(canvas(h), original);
            h.context.window.game = g;
            await h.i18n.setLanguage(other);
            const scenario = g.currentScenario;
            assert.equal(scenario.mapRevision, 1);
            const key = 'scenarios.'+id+'.legacy.';
            assert.equal(scenario.briefing.hussites, h.i18n.t(key+'briefing.hussites'));
            assert.equal(scenario.tacticalAdvice, h.i18n.t(key+'tacticalAdvice'));
            assert.equal(scenario.victoryConditions.primary.description, h.i18n.t(key+'objectives.primary'));
            const ending = id === Z ? key : 'scenarios.'+id+'.';
            for (const result of ['victory','defeat']) {
                assert.equal(scenario.debriefing[result], h.i18n.t(ending+'debriefing.'+result));
            }
            if (id === L) {
                assert.deepEqual(plain(scenario.debriefing.unitStatus),
                    plain(h.ScenarioManager.getScenario(id).debriefing.unitStatus));
            }
            assert.equal(g.saveGame(), true);
            assert.equal(h.SaveGameSystem.read().data.mapRevision, 1);
            if (id === Z) {
                assert.equal(scenario.aiDoctrine.objectivePositions, undefined);
                assert.equal(g.victoryConditionsSystem.getSurvivalProgress().wall, undefined);
                assert.ok(!scenario.phases.some(p => p.events.some(e => e.id === 'zatec-final')));
                for (const [x,y] of wall) g.getUnitAt(x,y).health = 0;
                g.turnNumber = 13;
                g.victoryConditionsSystem.checkScenarioVictoryConditions();
                const entry = h.ChronicleSystem.getEntries()[0];
                assert.equal(entry.result, 'victory');
                assert.equal(entry.narrative.wall, undefined);
                assert.equal(h.ChronicleSystem.getPersonalEpilogue(entry), scenario.debriefing.victory);
            } else if (id === L) {
                phase(g, 6);
                phase(g, 8);
                h.AI.updateAiStance(g);
                assert.equal(g.aiStance.mode, 'aggressive');
            } else {
                g.enemiesKilled = 4;
                g.turnNumber = 8;
                h.AI.updateAiStance(g);
                assert.equal(g.aiStance.mode, 'default');
            }
            g.destroy();
            const fresh = h.newGame(id);
            assert.equal(fresh.currentScenario.mapRevision, id === L ? 2 : 3);
            assert.equal(fresh.currentScenario.tacticalAdvice, h.i18n.t('scenarios.'+id+'.tacticalAdvice'));
            fresh.destroy();
        }
    });
}

// Párové partie č. 1001, pasivní výhra č. 615 a bonusy č. 1082, 1608 a 1308.
// Nahráváme uprostřed léčky i po změně postoje, u Žatce také před posledním tahem.
const games = [
    [U,'wait',false,12], [U,'hymn',false,12], [U,'fire',true,9,3],
    [U,'wait',true,12,4,615], [U,'fire',true,10,4,1082],
    [Z,'wait',false,12,6], [Z,'hymn',false,12], [Z,'guard',true,12,7],
    [Z,'erkinger',true,12,0,1608], [L,'divis',true,15,14,1308],
    [L,'wait',false,15,4], [L,'hymn',false,15], [L,'line',true,15,5],
    [L,'pursuit',true,10,5], [L,'counter',true,13,1]
];
for (const [id, plan, wins, turns, lost, number = 1001] of games) {
    test('revize 2 • celá bitva proti AI se znovunačtením • '+id+' / '+plan+' / '+number, async () => {
        const h = await createLocalizedHarness();
        let seed = Math.imul(number, 0x9e3779b1) >>> 0;
        h.context.Math.random = () => {
            seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
            return seed / 4294967296;
        };
        let g = h.newGame(id, 2);
        g.fastForwardAI = true;
        const act = async run => {
            const task = run();
            await h.advance(3000);
            return await task;
        };
        for (let i = 1; i <= g.currentScenario.maxTurns && g.gameState === 'playing'; i++) {
            assert.equal(g.turnNumber, i);
            assert.equal(g.currentFaction, g.playerFaction);
            if (i === 9 || (id === L && i === 7) || (id === Z && i === 12)) {
                const stance = plain(g.aiStance);
                const before = plain(g.victoryConditionsSystem.getSurvivalProgress());
                g = h.SaveGameSystem.load(canvas(h), g, { automatic:true });
                assert.equal(g.currentScenario.mapRevision, 2);
                assert.deepEqual(plain(g.aiStance), stance);
                assert.deepEqual(plain(g.victoryConditionsSystem.getSurvivalProgress()), before);
            }
            if (i === ({ hymn:1, erkinger:6, divis:4 })[plan]) assert.equal(g.activateChoral(), true);
            if (!['wait','hymn'].includes(plan)) await defenceOrders(g, plan, act);
            if (g.gameState === 'playing') {
                g.endTurn();
                await h.advance(300000);
            }
            if (id === L && i >= 6) {
                const release = plan === 'divis' ? 6 : plan === 'pursuit' ? 7 : 12;
                assert.equal(g.aiStance.mode, i >= release ? 'aggressive' : i < 8 ? 'lure' : 'hold');
            }
            if (id === U && i === 8) assert.equal(g.aiStance.mode, 'retreat');
        }
        const { isVictory, stats } = g.view.result;
        assert.equal(isVictory, wins);
        assert.equal(stats.saveFailed, false);
        assert.equal(stats.turns, turns);
        if (lost !== undefined) assert.equal(stats.unitsLost, lost);
        const result = wins ? 'victory' : 'defeat';
        assert.equal(h.CampaignProgressSystem.getBattleRecord(id).result, result);
        const entry = h.ChronicleSystem.getEntries()[0];
        assert.equal(entry.result, result);
        assert.equal(entry.turns, turns);
        if (id === Z && plan !== 'hymn') assert.equal(entry.narrative.wall.guards, plan === 'erkinger' ? 4 : wins ? 2 : 1);
        if (id === U && wins) assert.equal(stats.enemiesKilled, number === 1082 ? 12 : 8);
        if (wins) assert.equal(stats.secondaryObjectives[0].achieved, [1082,1608,1308].includes(number));
        g.destroy();
    });
}
