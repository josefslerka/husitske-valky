#!/usr/bin/env node
const assert = require('node:assert/strict');
const { test } = require('node:test');
const { createHash } = require('node:crypto');
const { createLocalizedHarness } = require('./helpers/localized-harness');
const { beforeWagonChanges } = require('./helpers/campaign-compatibility');
const { wagonOrders } = require('./helpers/sudomer-horice-orders');

const S = 'sudomere_1420', H = 'horice_1423';
const canvas = h => h.document.getElementById('game-canvas');
const plain = value => JSON.parse(JSON.stringify(value));
const own = g => g.units.filter(u => u.faction === g.playerFaction);
const foes = g => g.units.filter(u => u.faction === g.aiFaction);
const assault = g => own(g).filter(u => u.unitClass === 'infantry' || u.isCavalry());
const survival = g => g.victoryConditionsSystem.getSurvivalProgress();
const counter = g => g.victoryConditionsSystem.getCounterattackProgress();
const place = (u, col, row) => Object.assign(u, { col, row });
const phase = (g, n) => {
    g.turnNumber = n;
    g.updatePhase();
    g.checkPhaseEvents();
};
function remove(g, u, escaped = false) {
    u.health = 0;
    u.escaped = escaped;
    g.trackUnitDeath(u, null);
}
function advanceReserve(g) {
    place(own(g).find(u => u.isCavalry()), 6, 8);
    place(own(g).find(u => u.unitClass === 'infantry'), 13, 8);
}

test('všechny scénáře před změnou Sudoměře a Hořic mají původní data', () => {
    assert.equal(createHash('sha256').update(JSON.stringify(beforeWagonChanges())).digest('hex'),
        '5cd322212e21a89b49f7998c95361853d46f2df84d25c18debf7857887af245c');
});

test('Sudoměř • tři vozy, dvě pole, uzavření, pochod a opětovné obsazení pěchotou', async () => {
    const h = await createLocalizedHarness(), g = h.newGame(S);
    const count = () => survival(g).causeway.captured;
    const target = survival(g).causeway;
    assert.deepEqual(plain(target.positions), [[9,5],[9,6],[10,5],[10,6]]);
    assert.equal(target.required, 1);
    assert.deepEqual([survival(g).alive, survival(g).minimum, count()], [13,7,0]);
    const lead = g.getUnitAt(9,5);
    assert.equal(g.toggleWagonFormationLine(lead), true);
    assert.equal(own(g).filter(u => u.isWagon() && u.formationClosed).length, 3);
    assert.equal(count(), 2);
    assert.equal(g.toggleWagonMarch(lead), true);
    assert.equal(count(), 0);
    assert.equal(g.toggleWagonMarch(lead), true);
    lead.isRouting = true;
    remove(g, g.getUnitAt(9,6));
    assert.equal(count(), 0);
    const infantry = place(g.getUnitAt(12,6), 9,6);
    assert.equal(count(), 1);
    infantry.isRouting = true;
    assert.equal(count(), 0);
    assert.equal(survival(g).alive, 12);
    infantry.isRouting = false;
    assert.equal(count(), 1);
    infantry.escaped = true;
    assert.equal(count(), 0);
    assert.equal(survival(g).alive, 11);
    g.getUnitAt(13,5).isReinforcement = true;
    assert.equal(survival(g).alive, 10);
    g.destroy();
});

for (const [alive, enemy, guarded, win] of [
    [7,'army',true,true], [6,'army',true,false], [7,'army',false,false],
    [6,'commander',true,true], [6,'none',true,true],
    [7,'commander',false,false], [7,'none',false,false]
]) {
    test(`Sudoměř • po soupeřově 12. tahu, přežilo ${alive}, protivník ${enemy}, úžina ${guarded}`, async () => {
        const h = await createLocalizedHarness(), g = h.newGame(S);
        const rules = g.victoryConditionsSystem;
        for (const u of own(g).slice(alive)) remove(g,u);
        for (const u of foes(g)) {
            if (enemy === 'none' || (enemy === 'commander' && !u.isCommander())) remove(g,u);
        }
        g.turnNumber = 12;
        rules.checkVictory();
        rules.checkScenarioVictoryConditions();
        assert.equal(g.gameState, 'playing');
        if (guarded) assert.equal(g.toggleWagonFormationLine(g.getUnitAt(9,5)), true);
        g.currentFaction = g.aiFaction;
        g.endTurn();
        assert.equal(g.view.result.isVictory, win);
        assert.equal(g.view.result.stats.turns, 12);
        const entry = h.ChronicleSystem.getEntries()[0];
        assert.equal(entry.narrative.causeway.guards, guarded ? 2 : 0);
        if (win && alive === 6) assert.equal(entry.narrative.victoryVariant, 'fieldArmyEliminated');
        g.destroy();
    });
}

test('Sudoměř • po ztrátě posledního vozu může pěchota ještě zastoupit obranu, varování jen jednou', async () => {
    const h = await createLocalizedHarness(), g = h.newGame(S);
    const warn = () => g.scenarioEventSystem.checkCausewayGap();
    const warnings = () => g.view.notifications.filter(e => e.text === h.i18n.t('game.causeway.warning')).length;
    warn();
    assert.equal(warnings(), 0);
    g.toggleWagonFormationLine(g.getUnitAt(9,5));
    remove(g,g.getUnitAt(9,6));
    warn();
    assert.equal(warnings(), 0);
    for (const u of own(g).filter(u => u.isWagon() && u.health > 0)) remove(g,u);
    g.victoryConditionsSystem.checkVictory();
    assert.equal(g.gameState, 'playing');
    warn();
    warn();
    assert.equal(warnings(), 1);
    assert.equal(g.saveGame(), true);
    const loaded = h.SaveGameSystem.load(canvas(h),g);
    assert.ok(loaded.processedEvents.has('causeway-gap'));
    loaded.scenarioEventSystem.checkCausewayGap();
    assert.ok(!loaded.view.notifications.some(e => e.text === h.i18n.t('game.causeway.warning')));
    for (const u of own(loaded).filter(u => u.unitClass === 'infantry')) remove(loaded,u);
    loaded.victoryConditionsSystem.checkVictory();
    assert.equal(loaded.view.result.isVictory, false);
    loaded.destroy();
});

test('Hořice • přesné okraje obou oblastí, druh jednotky, útěk, návrat a velitel na vrcholu', async () => {
    const h = await createLocalizedHarness(), g = h.newGame(H);
    const [top, band] = counter(g).targets;
    assert.deepEqual(plain(top.positions), [8,9,10,11].map(x => [x,5]));
    assert.deepEqual(plain(band.positions), [8,9].flatMap(y => [6,7,8,9,10,11,12,13].map(x => [x,y])));
    assert.deepEqual([g.initialEnemyUnits, counter(g).required, top.captured, band.captured], [41,25,4,0]);
    assert.equal(own(g).filter(u => u.isWagon() && u.formationClosed).length, 6);
    const counts = () => plain(counter(g).targets.map(o => o.captured));
    const rider = own(g).find(u => u.isCavalry()), foot = assault(g).find(u => !u.isCavalry());
    const commander = g.getUnitAt(9,5);
    place(commander,9,8);
    place(g.getUnitAt(8,5),8,8);
    place(g.getUnitAt(9,6),10,8);
    place(g.getUnitAt(8,7),11,8);
    assert.deepEqual(counts(), [2,0]);
    place(foot,5,8);
    place(rider,14,8);
    assert.deepEqual(counts(), [2,0]);
    place(foot,6,8);
    remove(g,g.getUnitAt(13,9));
    place(rider,13,9);
    assert.deepEqual(counts(), [2,2]);
    rider.isRouting = true;
    commander.isRouting = true;
    place(commander,9,5);
    assert.deepEqual(counts(), [2,1]);
    commander.isRouting = rider.isRouting = false;
    assert.deepEqual(counts(), [3,2]);
    g.destroy();
});

test('Hořice • 24 ztrát a jeden prchající nestačí, po útěku 25. oddílu lze vyhrát i před signálem', async () => {
    const h = await createLocalizedHarness(), g = h.newGame(H), rules = g.victoryConditionsSystem;
    g.scheduleAI = () => {};
    advanceReserve(g);
    const enemy = foes(g);
    for (const u of enemy.slice(0,24)) remove(g,u);
    enemy[24].isRouting = true;
    assert.equal(counter(g).removed, 24);
    g.endTurn();
    assert.equal(g.gameState, 'playing');
    remove(g,enemy[24],true);
    g.endTurn();
    assert.equal(g.currentFaction,g.playerFaction);
    assert.equal(counter(g).ready,true);
    rules.checkVictory();
    rules.checkMidGameVictory();
    assert.equal(g.gameState,'playing');
    assert.notEqual(g.aiStance.mode,'retreat');
    g.endTurn();
    assert.equal(g.view.result.isVictory,true);
    assert.equal(g.view.result.stats.turns,2);
    assert.equal(g.view.result.stats.secondaryObjectives[0].achieved,true);
    g.destroy();
});

for (const missing of ['summit','sortie','loss','none']) {
    test('Hořice • poslední tah protivníka a stav na konci 14. kola / '+missing, async () => {
        const h = await createLocalizedHarness(), g = h.newGame(H), enemy = foes(g);
        g.turnNumber = 14;
        for (const u of enemy.slice(0,24)) remove(g,u);
        if (missing !== 'sortie') advanceReserve(g);
        if (missing === 'summit') for (const x of [8,9,11]) remove(g,g.getUnitAt(x,5));
        g.scheduleAI = () => {};
        g.endTurn();
        assert.equal(g.gameState,'playing');
        if (missing !== 'loss') for (const u of enemy.slice(24)) remove(g,u);
        g.victoryConditionsSystem.checkVictory();
        assert.equal(g.gameState,'playing');
        g.endTurn();
        assert.equal(g.view.result.isVictory,missing === 'none');
        assert.equal(g.view.result.stats.turns,14);
        const detail = missing === 'loss' ? h.i18n.t('game.counterattack.missingLosses', { removed:24, required:25 })
            : counter(g).targets.find(t => t.id === missing);
        if (detail) assert.ok(g.view.result.stats.reason.includes(typeof detail === 'string' ? detail
            : h.i18n.t('game.counterattack.missing.' + missing, detail)));
        const entry = h.ChronicleSystem.getEntries()[0];
        assert.deepEqual(plain(entry.narrative.counterattack), { summit:missing === 'summit' ? 1 : 4, sortie:missing === 'sortie' ? 0 : 2 });
        g.destroy();
    });
}

for (const tooFew of [true,false]) {
    test('Hořice • předčasná porážka teprve při nedostatku '+(tooFew ? 'oddílů' : 'záloh'), async () => {
        const h = await createLocalizedHarness(), g = h.newGame(H);
        const [a,b] = assault(g);
        const keep = [a,b,...own(g).filter(u => u.isCommander())];
        for (const u of own(g)) if (!keep.includes(u) && (tooFew || assault(g).includes(u))) remove(g,u);
        a.isRouting = true;
        g.victoryConditionsSystem.checkVictory();
        assert.equal(g.gameState,'playing');
        remove(g,tooFew ? keep[2] : a,true);
        g.victoryConditionsSystem.checkVictory();
        assert.equal(g.view.result.isVictory,false);
        g.destroy();
    });
}

test('Hořice • náraz jen do třetího kola, ústup od 15 ztrát jednou i po načtení', async () => {
    const h = await createLocalizedHarness();
    let g = h.newGame(H);
    const horses = () => foes(g).filter(u => u.isCavalry());
    const pursuits = () => horses().filter(u => u.special === 'pursuit').length;
    const pursuitCount = pursuits();
    const order = h.i18n.t('game.enemyOrders.gothard');
    const notices = () => g.view.notifications.filter(e => e.text === order).length;
    phase(g,3);
    assert.ok(horses().some(u => u.special === 'charge'));
    g.enemiesKilled = 15;
    h.AI.updateAiStance(g);
    assert.notEqual(g.aiStance.mode,'retreat');
    g.enemiesKilled = 14;
    const before = g.view.notifications.length;
    phase(g,4);
    assert.equal(g.view.notifications.length, before + 1);
    assert.equal(pursuits(),pursuitCount);
    assert.ok(horses().every(u => u.special !== 'charge'));
    h.AI.updateAiStance(g);
    assert.notEqual(g.aiStance.mode,'retreat');
    g.enemiesKilled++;
    h.AI.updateAiStance(g);
    h.AI.updateAiStance(g);
    assert.equal(g.aiStance.mode,'retreat');
    assert.deepEqual(plain(g.aiStance.target), { col:9, row:12 });
    assert.equal(notices(),1);
    assert.equal(g.saveGame(),true);
    g = h.SaveGameSystem.load(canvas(h),g);
    assert.equal(g.aiStance.mode,'retreat');
    assert.equal(pursuits(),pursuitCount);
    assert.ok(horses().every(u => u.special !== 'charge'));
    h.AI.updateAiStance(g);
    assert.equal(notices(),0);
    g.destroy();
});

for (const language of ['cs','en']) {
    const other = language === 'cs' ? 'en' : 'cs';
    for (const id of [S,H]) {
        test(language+' • '+id+' • staré uložení bez revize, překlad, události a Kronika', async () => {
            const h = await createLocalizedHarness(language), original = h.newGame(id,1);
            assert.equal(original.saveGame(),true);
            const { data } = h.SaveGameSystem.read();
            delete data.mapRevision;
            h.storage.set(h.SaveGameSystem.STORAGE_KEY,JSON.stringify(data));
            const g = h.SaveGameSystem.load(canvas(h),original);
            h.context.window.game = g;
            await h.i18n.setLanguage(other);
            const scenario = g.currentScenario, key = 'scenarios.'+id+'.legacy.';
            assert.equal(scenario.mapRevision,1);
            assert.equal(scenario.briefing.hussites,h.i18n.t(key+'briefing.hussites'));
            assert.equal(scenario.victoryConditions.primary.description,h.i18n.t(key+'objectives.primary'));
            assert.equal(scenario.debriefing.victory,h.i18n.t(key+'debriefing.victory'));
            for (const phaseIndex of id === S ? [2] : [0,1,3,4]) {
                assert.equal(scenario.phases[phaseIndex].events[0].message,h.i18n.t(key+'phases.'+phaseIndex+'.events.0.message'));
            }
            assert.equal(g.saveGame(),true);
            assert.equal(h.SaveGameSystem.read().data.mapRevision,1);
            if (id === S) {
                assert.equal(survival(g).causeway,undefined);
                g.turnNumber = 13;
                g.victoryConditionsSystem.checkScenarioVictoryConditions();
            } else {
                assert.equal(counter(g),null);
                phase(g,4);
                assert.ok(foes(g).some(u => u.special === 'charge'));
                phase(g,5);
                assert.ok(!foes(g).some(u => u.special === 'charge'));
                for (const u of foes(g).slice(0,25)) remove(g,u);
                h.AI.updateAiStance(g);
                assert.notEqual(g.aiStance.mode,'retreat');
                g.victoryConditionsSystem.checkMidGameVictory();
            }
            const entry = h.ChronicleSystem.getEntries()[0];
            assert.equal(entry.result,'victory');
            assert.equal(entry.narrative[id === S ? 'causeway' : 'counterattack'],undefined);
            assert.equal(h.ChronicleSystem.getPersonalEpilogue(entry),scenario.debriefing.victory);
            g.destroy();
        });
    }

    test(language+' • mapa, obsazení, mlha, změna jazyka a výměna bitev', async () => {
        const h = await createLocalizedHarness(language, { browserView:true });
        const g = h.newGame(S);
        h.context.window.game = g;
        const el = key => h.document.getElementById(key);
        const refresh = () => g.view.panels.updateObjectiveProgress();
        const hud = () => el('objective-hud-text').textContent;
        const rows = () => el('dual-objectives').children.length;
        const tip = (col,row) => g.view.tooltip.contentForHex({col,row});
        refresh();
        assert.equal(rows(),1);
        assert.equal(g.hexGrid.wallHexes.length,4);
        assert.ok(tip(9,5).includes(h.i18n.t('mapLabels.narrows')));
        const wagon = g.getUnitAt(9,5);
        g.selectUnit(wagon);
        assert.ok(g.toggleWagonFormationLine(wagon));
        assert.equal(hud(),h.i18n.t('game.causeway.summary',{ alive:13, minimum:7, guards:2, required:1 }));
        g.toggleWagonMarch(wagon);
        assert.equal(hud(),h.i18n.t('game.causeway.summary',{ alive:13, minimum:7, guards:0, required:1 }));
        const initial = hud();
        for (const u of foes(g)) remove(g,u);
        refresh();
        assert.equal(hud(),initial);
        g.turnNumber = 6;
        g.checkReinforcements();
        for (const u of foes(g).filter(u => u.health > 0)) remove(g,u);
        refresh();
        assert.equal(hud(),h.i18n.t('game.causeway.cleared',{alive:13,guards:0,required:1}));
        g.fogOfWar = true;
        refresh();
        assert.equal(hud(),initial);
        g.initGameWithScenario(structuredClone(h.ScenarioManager.getScenario(H)));
        await h.i18n.setLanguage(other);
        refresh();
        const opening = g.currentScenario.phases[0].events[0].unitStatus.texts.alive;
        assert.match(opening,other === 'cs' ? /šesti sepnutými vozy.*záloze/ : /six chained wagons.*reserve/);
        assert.equal(g.hexGrid.wallHexes.length,0);
        assert.equal(g.hexGrid.counterattackHexes.length,20);
        assert.equal(rows(),2);
        assert.equal(hud(),h.i18n.t('game.counterattack.summary',{ removed:0, required:25, summit:4, sortie:0 }));
        g.fogOfWar = true;
        g.visibleHexes = new Set();
        g.exploredHexes = new Set();
        const enemy = g.getUnitAt(6,9);
        assert.equal(tip(6,9),'');
        g.exploredHexes.add('6,9');
        const text = tip(6,9);
        assert.ok(text.includes(h.i18n.t('mapLabels.sortie')));
        assert.ok(!text.includes(enemy.name));
        place(enemy,3,9);
        assert.equal(tip(6,9),text);
        g.initGameWithScenario(structuredClone(h.ScenarioManager.getScenario(S)));
        assert.equal(g.hexGrid.counterattackHexes.length,0);
        assert.equal(rows(),1);
        g.destroy();
    });
}

// Stejná semena jako v porovnání obou revizí. Včetně dvou původních výher
// bez rozkazů, situace s velitelem jako posledním protivníkem a ztráty vozů.
for (const [id,plan,n,win,turns,lost,bonus,revision = 2] of [
    [S,'wait',25,true,12,5,undefined,1], [S,'wait',25,false,12,5], [S,'wait',171,false,12,2],
    [H,'wait',43,true,10,19,undefined,1], [H,'wait',43,false,14,18],
    [S,'flank',58001,true,12,3,true], [S,'flank',58007,true,12,3,false], [S,'flank',58008,false,12,4],
    [H,'signal',58001,true,6,3,true], [H,'signal',58003,true,6,10,false], [H,'signal',58005,false,14,14],
    [H,'immediate',58002,false,7,20]
]) {
    test(`Celá bitva • ${id} r${revision}, ${plan}, ${n} s načítáním`, async () => {
        const h = await createLocalizedHarness();
        let seed = n <= 30 ? n : Math.imul(n,0x9e3779b1) >>> 0;
        h.context.Math.random = () => {
            seed = (Math.imul(seed,1664525) + 1013904223) >>> 0;
            return seed / 4294967296;
        };
        let g = h.newGame(id,revision);
        g.fastForwardAI = true;
        const act = async run => {
            const task = run();
            await h.advance(4000);
            return await task;
        };
        for (let i = 1; i <= g.currentScenario.maxTurns && g.gameState === 'playing'; i++) {
            assert.equal(g.turnNumber,i);
            assert.equal(g.currentFaction,g.playerFaction);
            if ([4,5,6,12].includes(i)) {
                const snapshot = () => plain([g.aiStance, survival(g), counter(g), [...g.processedEvents]]);
                const before = snapshot();
                g = h.SaveGameSystem.load(canvas(h),g,{ automatic:true });
                assert.equal(g.currentScenario.mapRevision,revision);
                assert.deepEqual(snapshot(),before);
                g.fastForwardAI = true;
            }
            await wagonOrders(g,plan,act);
            if (g.gameState === 'playing') {
                g.endTurn();
                await h.advance(300000);
            }
            if (plan === 'signal' && n === 58001) assert.equal(g.aiStance.mode === 'retreat',i >= 4);
        }
        const { isVictory, stats } = g.view.result;
        assert.deepEqual([isVictory,stats.turns,stats.unitsLost,stats.saveFailed],[win,turns,lost,false]);
        if (bonus !== undefined) assert.equal(stats.secondaryObjectives[0].achieved,bonus);
        if (n === 58007) assert.equal(g.getUnitAt(9,5).type,'CEPNICI');
        if (n === 171) assert.ok(foes(g).filter(u => u.health > 0).every(u => u.isCommander()));
        const result = win ? 'victory' : 'defeat';
        assert.equal(h.CampaignProgressSystem.getBattleRecord(id).result,result);
        const entry = h.ChronicleSystem.getEntries()[0];
        assert.equal(entry.result,result);
        assert.equal(entry.turns,turns);
        const marker = entry.narrative[id === S ? 'causeway' : 'counterattack'];
        assert.equal(Boolean(marker),revision === 2);
        await h.i18n.setLanguage('en');
        assert.equal(h.ChronicleSystem.getPersonalEpilogue(entry),h.ScenarioManager.getScenario(id,revision).debriefing[result]);
        g.destroy();
    });
}
