#!/usr/bin/env node
const assert = require('node:assert/strict');
const { test } = require('node:test');
const { createHash } = require('node:crypto');
const { createHarness } = require('./helpers/game-harness');
const { createLocalizedHarness } = require('./helpers/localized-harness');
const { beforeOrderChanges, previousRevisions } = require('./helpers/campaign-compatibility');
const { defenceOrders } = require('./helpers/defence-orders');
const { maneuverOrders } = require('./helpers/maneuver-orders');

const N = 'nekmir_1419', V = 'vitkov_1420', Z = 'zatec_1421', U = 'usti_1426';
const own = g => g.units.filter(u => u.faction === g.playerFaction);
const progress = g => g.victoryConditionsSystem.getBattleProgress();
const canvas = h => h.document.getElementById('game-canvas');
function start(h, id, n, revision) {
    h.storage.clear();
    let seed = n <= 30 ? n : Math.imul(n, 0x9e3779b1) >>> 0;
    h.context.Math.random = () => {
        seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
        return seed / 4294967296;
    };
    const game = h.newGame(id, revision);
    game.fastForwardAI = true;
    return game;
}
async function act(h, run) {
    const result = run();
    await h.advance(4000);
    return await result;
}
async function end(h, g) {
    assert.equal(g.currentFaction, g.playerFaction);
    assert.ok(g.turnNumber <= g.currentScenario.maxTurns);
    g.endTurn();
    await h.advance(300000);
}
function restore(h, g) {
    const before = JSON.stringify([progress(g), g.units.map(u => u.serialize()), [...g.processedEvents]]);
    assert.equal(g.saveGame(), true);
    const restored = h.SaveGameSystem.load(canvas(h),g);
    assert.equal(JSON.stringify([progress(restored), restored.units.map(u => u.serialize()), [...restored.processedEvents]]),before);
    return restored;
}
// Vymezení okamžiku předání a odpovědi bez náhodných bojových ztrát.
// Samotné přesuny v těchto stavech doplňují úplné partie na konci souboru.
function handOver(g, t) {
    g.turnNumber = t;
    g.currentFaction = g.aiFaction;
    g.victoryConditionsSystem.checkScenarioVictoryConditions();
}
function reply(g) {
    g.turnNumber++;
    g.currentFaction = g.playerFaction;
    g.victoryConditionsSystem.checkScenarioVictoryConditions();
}
function place(g, unit, col, row) {
    const x = unit.col, y = unit.row;
    assert.ok(!g.getUnitAt(col,row));
    unit.col = col;
    unit.row = row;
    delete unit.objectiveOrder;
    g.victoryConditionsSystem.recordObjectiveMove(unit, x, y);
}

test('Předchozí revize všech 18 scénářů souhlasí s daty před změnou rozkazů', () => {
    assert.equal(createHash('sha256').update(JSON.stringify(beforeOrderChanges())).digest('hex'),
        '17b3361c0564c107c8429eb628fb13e0644d98246f777f6ad1fba2f416410aa0');
});

for (const id of [N,V,Z,U]) {
    test(id+' • uložení starší verze, změna jazyka a nová hra', async () => {
        const h = await createLocalizedHarness();
        const revision = previousRevisions[id];
        const old = h.newGame(id, revision);
        const g = restore(h,old);
        assert.equal(progress(g),null);
        h.context.window.game = g;
        await h.i18n.setLanguage('en');
        const s = g.currentScenario;
        assert.equal(s.mapRevision,revision);
        const t = key => h.i18n.t('scenarios.'+id+'.previous.'+key);
        assert.equal(s.victoryConditions.primary.description,t('objectives.primary'));
        assert.equal(s.victoryConditions.secondary[0].description,t('objectives.secondary.0'));
        assert.equal(s.briefing.hussites,t('briefing.hussites'));
        assert.equal(s.phases[0].events[0].message,t('phases.0.events.0.message'));
        if (id === V) {
            assert.equal(s.forces.hussites.reinforcements.message,t('reinforcements.hussites'));
            assert.equal(s.forces.hussites.reinforcements.units[3].type,'SUDLICNICI');
            assert.equal(s.aiDoctrine.aggressiveCommanders,undefined);
        }
        if (id === N) assert.equal(s.victoryConditions.secondary[0].minWagons,5);
        if (id === Z) assert.equal(s.mapLabels[1].i18nKey,'westernWall');
        if (id === U) assert.equal(s.victoryConditions.primary.type,'destroy_percent');
        g.showVictory(g.aiFaction);
        const entry = h.ChronicleSystem.getEntries()[0];
        assert.equal(entry.narrative.maneuver,undefined);
        assert.equal(h.ChronicleSystem.getPersonalEpilogue(entry),t('debriefing.defeat'));
        g.destroy();
        const fresh = h.newGame(id);
        assert.equal(fresh.currentScenario.mapRevision,revision+1);
        assert.ok(progress(fresh));
        for (const enemy of fresh.getEnemyUnits(fresh.playerFaction)) enemy.health = 0;
        fresh.victoryConditionsSystem.checkVictory();
        assert.equal(fresh.gameState,'playing');
        fresh.destroy();
    });
}

test('Nekmíř • příklad na mapě není povinný, rozhoduje spojení a oba konce stejného kola', () => {
    const h = createHarness(), g = h.newGame(N), r = g.victoryConditionsSystem;
    const wagons = own(g).filter(u => u.isWagon());
    const set = cells => {
        wagons.forEach(w => { w.formationClosed = false; });
        cells.forEach(([x,y]) => { g.getUnitAt(x,y).formationClosed = true; });
    };
    set([[10,6],[10,8],[11,9]]);
    assert.ok(r.getWagonLineSize()<3);
    set([[11,5],[11,6],[10,6]]);
    assert.equal(r.getWagonLineSize(),3);
    const top = g.getUnitAt(11,5);
    for (const key of ['marching','escaped','isRouting']) {
        top[key] = true;
        assert.ok(r.getWagonLineSize()<3);
        top[key] = false;
    }
    handOver(g,1); reply(g);
    assert.equal(progress(g).turn,0);
    handOver(g,2); top.isRouting = true; reply(g);
    assert.equal(progress(g).turn,0);
    handOver(g,3); top.isRouting = false; reply(g);
    assert.equal(progress(g).turn,0);
    handOver(g,4); reply(g);
    assert.equal(progress(g).turn,4);
    set([]);
    const hynek = g.units.find(u => u.type === 'HYNEK_NEKMIRE');
    hynek.isRouting = true;
    assert.equal(progress(g).ready,false);
    hynek.escaped = true;
    assert.equal(progress(g).ready,true);
    g.turnNumber = 10;
    r.checkScenarioVictoryConditions();
    assert.equal(g.gameState,'playing');
    reply(g);
    assert.equal(g.view.result.isVictory,true);
    assert.equal(g.view.result.stats.turns,10);
    g.destroy();
});

test('Nekmíř • po promarněné lhůtě ukazuje i překreslená mapa čtvrté kolo', async () => {
    const h = await createLocalizedHarness('cs',{ browserView:true });
    const g = h.newGame(N);
    handOver(g,4); reply(g);
    const entry = h.ChronicleSystem.getEntries()[0];
    assert.equal(entry.turns,4);
    assert.ok(h.ChronicleSystem.getPersonalEpilogue(entry).includes(h.i18n.t('game.line.missing')));
    g.updateUI();
    assert.match(h.document.getElementById('turn-number').textContent,/4\/10$/);
    g.destroy();
});

test('Uložení odmítne předčasné potvrzení, neodehrané kolo i posilu před příchodem', () => {
    const h = createHarness();
    for (const [id,turn,bad] of [[N,6,[1,5,6]], [V,5,[3,5]], [Z,4,[0,4]], [U,4,[1]]]) {
        const g = h.newGame(id);
        g.turnNumber = turn;
        if (id === N) g.objectiveHeldTurns.maneuverTurn = 4;
        if (id === V) {
            g.turnNumber = 4;
            g.checkReinforcements();
            place(g,g.getUnitAt(11,6),7,5);
            g.turnNumber = turn;
        }
        assert.ok(g.saveGame());
        for (const value of bad) {
            const { data } = h.SaveGameSystem.read();
            data.objectiveHeldTurns.maneuverTurn = value;
            assert.throws(() => h.SaveGameSystem.write(data), /saveIncompatible/);
        }
        if (id === V) {
            const { data } = h.SaveGameSystem.read();
            data.units.find(u => u.objectiveOrder).objectiveOrder.turn = 3;
            assert.throws(() => h.SaveGameSystem.write(data), /saveIncompatible/);
        }
        g.destroy();
    }
});

test('Nekmíř • poslední výzva jen při chybějící obraně, skrytý ani mrtvý Hynek není cílem výzvy', async () => {
    const h = await createLocalizedHarness('cs',{ browserView:true });
    const g = h.newGame(N), hynek = g.units.find(u => u.type === 'HYNEK_NEKMIRE');
    g.fogOfWar = true;
    g.visibleHexes.clear();
    g.turnNumber = 4;
    g.scenarioEventSystem.checkManeuverHint();
    assert.ok(g.processedEvents.has('line-last'));
    g.turnNumber = 9;
    g.updatePhase(); g.checkPhaseEvents();
    assert.ok(!g.processedEvents.has('phase5_evt0'));
    g.view.panels.updateObjectiveProgress();
    assert.ok(h.document.getElementById('dual-objective-hint').textContent.includes(h.i18n.t('game.line.unknown')));
    hynek.health = 0;
    g.fogOfWar = false; g.checkPhaseEvents();
    assert.ok(!g.processedEvents.has('phase5_evt0'));
    g.destroy();
});

test('Vítkov • Isenburg se sám vydá vpřed až v šestém kole a jen v nové verzi', () => {
    const h = createHarness();
    for (const revision of [2,3]) {
        const g = h.newGame(V,revision);
        g.currentFaction = g.aiFaction;
        const commander = g.units.find(u => u.type === 'HEINRICH_ISENBURG');
        g.turnNumber = 5;
        assert.equal(h.AI.decideAction(g,commander).type,'defend');
        g.turnNumber = 6;
        assert.equal(h.AI.decideAction(g,commander).type,revision === 3 ? 'move' : 'defend');
        g.destroy();
    }
});

test('Vítkov • svah vyžaduje rozkaz pražské pěchotě nebo střelcům, po konci tahu smí odejít', () => {
    const h = createHarness(), g = h.newGame(V);
    g.turnNumber = 4; g.checkReinforcements();
    const [priest, flail,, bow] = own(g).filter(u => u.isReinforcement);
    assert.equal(bow.type,'KUSINICI_HUSITI');
    assert.equal(g.currentScenario.aiDoctrine.aggressiveFromTurn,6);
    place(g,priest,7,5); place(g,g.getUnitAt(8,3),7,6);
    assert.equal(progress(g).pending,false);
    place(g,flail,8,5);
    assert.equal(progress(g).pending,false);
    place(g,priest,10,5); place(g,bow,7,5);
    assert.equal(progress(g).pending,true);
    bow.isRouting = true;
    handOver(g,4); reply(g);
    assert.equal(progress(g).turn,0);
    bow.isRouting = false;
    assert.equal(progress(g).pending,false);
    place(g,flail,8,6);
    bow.health = 0;
    place(g,flail,7,5);
    handOver(g,5);
    assert.equal(progress(g).turn,5);
    flail.health = 0;
    for (const u of own(g).filter(u => u.type === 'POLNI_OPEVNENI')) u.health = 0;
    reply(g);
    assert.equal(progress(g).guards,1);
    assert.equal(progress(g).alive,5);
    assert.equal(progress(g).ready,true);
    g.getUnitAt(8,4).isRouting = true;
    assert.equal(progress(g).ready,false);
    g.destroy();
});

test('Žatec • vrácení přesunu, návrat původní stráže, uložení před odpovědí a poslední střídání', async () => {
    const h = await createLocalizedHarness('cs',{ browserView:true });
    let g = h.newGame(Z);
    const unit = g.getUnitAt(8,3);
    assert.ok(await act(h,() => g.moveUnit(unit,9,3)));
    assert.ok(g.processedEvents.has('rotation-gap'));
    unit.resetTurn(); g.turnNumber = 12;
    assert.ok(await act(h,() => g.moveUnit(unit,8,3)));
    assert.ok(progress(g).pending);
    assert.ok(g.undoLastMove());
    assert.equal(progress(g).pending,false);
    assert.ok(await act(h,() => g.moveUnit(unit,8,3)));
    g = restore(h,g);
    assert.equal(progress(g).pending,true);
    h.context.window.game = g;
    await h.i18n.setLanguage('en');
    assert.ok(h.document.getElementById('objective-hud-text').textContent.includes(h.i18n.t('game.rotation.pending')));
    const { data } = h.SaveGameSystem.read();
    data.units.find(u => u.objectiveOrder).objectiveOrder.fromCol = 8;
    assert.throws(() => h.SaveGameSystem.write(data), /saveIncompatible/);
    handOver(g,12);
    assert.equal(progress(g).turn,0);
    reply(g);
    assert.equal(progress(g).turn,12);
    assert.equal(h.ChronicleSystem.getEntries()[0].result,'victory');
    g.destroy();
});

test('Žatec • přesun podél hradby, velitel a dělo nestačí. Nová stráž musí vydržet sama', () => {
    const h = createHarness(), g = h.newGame(Z);
    const old = g.getUnitAt(8,3), next = g.getUnitAt(8,4);
    place(g,old,9,3);
    place(g,next,8,3);
    assert.equal(progress(g).pending,false);
    const captain = g.getUnitAt(11,5), gun = g.getUnitAt(9,4);
    place(g,captain,8,4);
    place(g,captain,11,5);
    place(g,gun,8,4);
    place(g,gun,9,4);
    assert.equal(progress(g).pending,false);
    place(g,old,8,4);
    handOver(g,1);
    old.isRouting = true;
    reply(g);
    assert.equal(progress(g).turn,0);
    old.isRouting = false;
    handOver(g,2); reply(g);
    assert.equal(progress(g).turn,0);
    place(g,old,9,3); place(g,old,8,4);
    handOver(g,3); reply(g);
    old.health = 0;
    assert.equal(progress(g).turn,3);
    assert.equal(progress(g).ready,true);
    g.destroy();
});

test('Ústí • po osmé ztrátě ukáže nápověda u mapy chybějící oddíl i křídlo', async () => {
    const h = await createLocalizedHarness('cs',{ browserView:true });
    const g = h.newGame(U);
    place(g,g.getUnitAt(13,8),10,8);
    g.enemiesKilled = 8;
    g.updateUI();
    const hint = h.document.getElementById('turn-guidance');
    assert.equal(hint.textContent,h.i18n.t('game.flank.southFoot'));
    place(g,g.getUnitAt(15,6),10,9);
    g.updateUI();
    assert.equal(hint.textContent,h.i18n.t('game.flank.ready'));
    g.destroy();
});

test('Ústí • stejná strana, oba druhy vojska a osm vyřazených právě při kontrole', () => {
    const h = createHarness(), g = h.newGame(U);
    const r = g.victoryConditionsSystem, horse = g.getUnitAt(13,8), foot = g.getUnitAt(15,6);
    const bow = g.getUnitAt(17,4);
    place(g,horse,10,8);
    place(g,foot,10,1);
    place(g,bow,10,9);
    g.enemiesKilled = 8;
    assert.equal(progress(g).ready,false);
    place(g,foot,9,9);
    assert.equal(progress(g).wing,'south');
    r.checkMidGameVictory();
    assert.equal(g.gameState,'playing');
    g.currentFaction = g.aiFaction;
    foot.isRouting = true;
    r.checkMidGameVictory();
    assert.equal(g.gameState,'playing');
    foot.isRouting = false;
    g.enemiesKilled = 7;
    r.checkMidGameVictory();
    assert.equal(g.gameState,'playing');
    g.enemiesKilled = 8;
    r.checkMidGameVictory();
    assert.equal(g.view.result.isVictory,true);
    assert.equal(g.view.result.stats.turns,1);
    g.destroy();
});

test('Ústí • vrácení skutečného pohybu, vynucený ústup a uložení před příchodem pěších', async () => {
    const h = createHarness();
    let g = h.newGame(U);
    const horse = g.getUnitAt(13,8);
    assert.equal(await act(h,() => g.moveUnit(horse,8,1)),false);
    assert.equal(horse.objectiveOrder,undefined);
    assert.ok(await act(h,() => g.moveUnit(horse,10,8)));
    assert.equal(progress(g).targets[1].cavalry,true);
    assert.ok(g.undoLastMove());
    assert.equal(progress(g).targets[1].cavalry,false);
    assert.ok(await act(h,() => g.moveUnit(horse,10,8)));
    g = restore(h,g);
    const rider = g.getUnitAt(10,8);
    rider.resetTurn();
    assert.ok(await act(h,() => g.moveUnit(rider,11,8)));
    assert.equal(progress(g).targets[1].cavalry,false);
    assert.ok(g.undoLastMove());
    assert.equal(progress(g).targets[1].cavalry,true);
    rider.isRouting = true;
    g.moraleSystem.moveRoutingUnit(rider);
    assert.equal(rider.objectiveOrder,undefined);
    rider.isRouting = false;
    assert.equal(progress(g).targets[1].cavalry,false);
    g.destroy();
});

for (const missing of ['noCavalry','noInfantry','noRelief','noWagons']) {
    test('Konec jen po nevratné ztrátě • '+missing, async () => {
        const h = await createLocalizedHarness('en');
        const g = h.newGame(missing === 'noRelief' ? V : missing === 'noWagons' ? N : U);
        const r = g.victoryConditionsSystem;
        if (missing === 'noRelief') {
            r.checkVictory();
            assert.equal(g.gameState,'playing');
            g.turnNumber = 4;
            g.checkReinforcements();
        }
        const units = own(g).filter(u => missing === 'noRelief' ? u.isReinforcement && r.canGuard(u)
            : missing === 'noWagons' ? u.isWagon() : missing === 'noCavalry' ? u.isCavalry() : u.unitClass === 'infantry');
        for (const u of units) u.isRouting = true;
        r.checkVictory();
        assert.equal(g.gameState,'playing');
        for (const u of units) u.health = 0;
        r.checkVictory();
        assert.equal(g.view.result.isVictory,false);
        assert.ok(g.view.result.stats.reason.includes(h.i18n.t('game.maneuver.'+missing)));
        g.destroy();
    });
}

for (const success of [true,false]) {
    test('Ústí • po posledním tahu AI je osmý oddíl vyřazen, společné křídlo '+(success ? 'drží' : 'chybí'), () => {
        const g = createHarness().newGame(U);
        const horse = g.getUnitAt(13,5);
        place(g,horse,9,1);
        place(g,g.getUnitAt(15,4),9,2);
        g.enemiesKilled = 7;
        g.turnNumber = 12;
        g.currentFaction = g.aiFaction;
        g.victoryConditionsSystem.checkMidGameVictory();
        assert.equal(g.gameState,'playing');
        horse.isRouting = !success;
        g.enemiesKilled++;
        reply(g);
        assert.equal(g.view.result.isVictory,success);
        assert.equal(g.view.result.stats.turns,12);
        g.destroy();
    });
}

// Párové série z předchozí revize, výchozí pověst 50, bez mlhy.
const waitingWins = {
    [N]: [810,924,41,281,453,643,841,20957,20134,20398,20554,20010,20550,20736,20204,42317,42352,
        42442,42632,42754,42849,43194,42563,43638,43768,44493,44873,44998],
    [V]: [42498,43533],
    [Z]: [20260,42687,42626],
    [U]: [615,20679,20399,20314,43917,44367,43489,43499,43574,43714,42793,42150]
};
for (const [id,seeds] of Object.entries(waitingWins)) {
    test(id+' • '+seeds.length+' dřívějších výher čekáním, porovnání staré a nové revize proti AI', async () => {
        const h = createHarness();
        for (const n of seeds) for (const revision of [previousRevisions[id], undefined]) {
            const g = start(h,id,n,revision);
            for (let t = 1; g.gameState === 'playing'; t++) {
                assert.equal(g.turnNumber,t);
                assert.equal(g.selectedUnit,null);
                await end(h,g);
            }
            assert.equal(g.view.result.isVictory,revision !== undefined,id+' • '+n);
            assert.equal(g.view.result.stats.saveFailed,false);
            if (id === N && !revision) {
                assert.equal(g.view.result.stats.turns,4);
                assert.ok(g.view.result.stats.reason.includes('game.maneuver.tooLate'));
                assert.ok(!g.view.result.stats.reason.includes('game.line.missing'));
            }
            g.destroy();
        }
    });
}

for (const [id,plan,n,win,turns,lost,bonus,mark] of [
    [N,'line',71001,true,10,2,true,2], [N,'only3',189,false,7,4,false,3],
    [V,'slope',71005,true,8,4,true,6], [Z,'guard',71001,true,12,7,false,8],
    [Z,'erkinger',1608,true,12,0,true,6], [U,'flank',1082,true,11,4,true,'south']
]) {
    test(id+' • celá hra, ukládání a překlad Kroniky • '+plan+' / '+n, async () => {
        const h = await createLocalizedHarness();
        let g = start(h,id,n);
        const run = fn => act(h,fn);
        for (let t = 1; g.gameState === 'playing'; t++) {
            assert.equal(g.turnNumber,t);
            if ([1,4,7,9].includes(t)) g = restore(h,g);
            if (plan === 'only3') {
                if (t === 3) g.toggleWagonFormationLine(g.getUnitAt(10,6));
            } else if (id === Z) {
                if (plan === 'erkinger' && t === 6) g.activateChoral();
                await defenceOrders(g,plan,run);
            } else await maneuverOrders(g,run);
            if (g.gameState !== 'playing') break;
            if (progress(g).pending || (id === U && t >= 9)) g = restore(h,g);
            await end(h,g);
        }
        const { isVictory, stats, message } = g.view.result;
        assert.deepEqual([isVictory,stats.turns,stats.unitsLost,stats.saveFailed],[win,turns,lost,false]);
        if (win) assert.equal(stats.secondaryObjectives[0].achieved,bonus);
        else assert.equal(stats.secondaryObjectives.length,0);
        assert.doesNotMatch(stats.reason,/undefined|game\.|\{\w+\}/);
        const entry = h.ChronicleSystem.getEntries()[0];
        assert.equal(entry.result,win ? 'victory' : 'defeat');
        assert.equal(entry.turns,turns);
        assert.equal(entry.narrative.maneuver[id === U ? 'wing' : 'turn'],mark);
        const epilogue = h.ChronicleSystem.getPersonalEpilogue(entry);
        assert.ok(epilogue.includes(g.currentScenario.debriefing[entry.result]));
        if (id === U) assert.equal(stats.enemiesKilled,14);
        if (id === V) assert.equal(own(g).filter(u => u.type === 'POLNI_OPEVNENI' && u.health > 0).length,0);
        if (id === N && win) assert.ok(!g.processedEvents.has('line-last'));
        if (id === N && !win) assert.equal(progress(g).wagons,4);
        const sentence = id === U ? h.i18n.t('game.flank.south') : h.i18n.t('game.'+progress(g).kind+'.confirmed',{ turn:mark });
        assert.ok(stats.reason.includes(sentence) && !message.includes(sentence) && epilogue.includes(sentence));
        await h.i18n.setLanguage('en');
        const english = h.ChronicleSystem.getPersonalEpilogue(entry);
        assert.notEqual(english,epilogue);
        assert.doesNotMatch(english,/undefined|game\.|\{\w+\}/);
        assert.ok(english.includes(id === U ? 'southern flank' : 'round '+mark));
        g.destroy();
    });
}
