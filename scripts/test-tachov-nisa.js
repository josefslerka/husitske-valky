#!/usr/bin/env node
const assert = require('node:assert/strict');
const { test } = require('node:test');
const { createHash } = require('node:crypto');
const { createLocalizedHarness } = require('./helpers/localized-harness');
const { beforeTachovAndNisa } = require('./helpers/campaign-compatibility');
const { fieldOrders } = require('./helpers/tachov-nisa-orders');

const T = 'tachov_1427', N = 'nisa_1428';
const at = (u, col, row) => Object.assign(u, { col, row });
const saveCanvas = h => h.document.getElementById('game-canvas');
const plain = value => JSON.parse(JSON.stringify(value));

async function setup(language = 'cs', browserView = false) {
    const h = await createLocalizedHarness(language, { browserView });
    const g = h.newGame(T);
    const unit = type => g.units.find(u => u.type === type && u.faction === g.playerFaction);
    const gun = at(unit('TARASNICE'),13,6), heavy = unit('HOUFNICE');
    const guard = at(unit('PAVEZNICI'),14,5), archer = at(unit('RUCNICARI'),15,6);
    const horse = unit('JIZDA_HUSITI'), enemy = at(g.units.find(u => u.faction === g.aiFaction),20,4);
    g.units = [gun, heavy, guard, archer, horse, enemy];
    g.scheduleAI = () => {};
    h.context.window.game = g;
    const system = g.victoryConditionsSystem;
    return { h, g, gun, heavy, guard, archer, horse, enemy, system, progress: () => system.getSiegeProgress() };
}

test('původní verze obou bitev dávají s ostatními 16 scénáři přesný otisk před úpravou', () => {
    assert.equal(createHash('sha256').update(JSON.stringify(beforeTachovAndNisa())).digest('hex'),
        'db9b902b865feac57655a86b70b92f743685eab69f20b86d44f09f9538e1539f');
});

test('palebná postavení rozliší obě děla a přijmou každou dvojici polí krytí', async () => {
    const { g, gun, heavy, guard, archer, progress } = await setup();
    assert.deepEqual([heavy.col, heavy.row], [4,4]);
    const [battery, front] = progress().targets;
    assert.deepEqual(plain(battery.positions), [[13,5],[13,6],[13,7]]);
    assert.deepEqual(plain(battery.howitzerOnly), [[12,5],[12,6],[12,7]]);
    assert.deepEqual(plain(front.positions), [[14,5],[14,6],[14,7],[15,5],[15,6],[15,7]]);
    for (const piece of [gun,heavy]) {
        at(gun,0,7); at(heavy,4,4);
        for (const col of [11,12,13,14]) for (const row of [4,5,6,7,8]) {
            at(piece,col,row);
            assert.equal(progress().ready, row >= 5 && row <= 7 && (col===13 || (piece===heavy && col===12)));
        }
    }
    at(heavy,12,5);
    for (const a of front.positions) for (const b of front.positions) {
        if (a === b) continue;
        at(guard,...a); at(archer,...b);
        assert.equal(progress().ready,true);
    }
    g.destroy();
});

test('nepřítel, mrtvý, prchající ani uprchlý nemohou splnit úkol nebo průzkum', async () => {
    const { g, gun, guard, archer, horse, progress } = await setup();
    at(horse,11,7);
    for (const unit of [gun,guard,archer,horse]) {
        for (const [k,v] of [['health',0],['escaped',true],['isRouting',true],['faction',g.aiFaction]]) {
            const old = unit[k]; unit[k] = v;
            assert.equal(progress().ready,unit===horse);
            assert.equal(progress().scout.present,unit!==horse);
            unit[k] = old;
        }
    }
    at(guard,9,8);
    for (const type of ['JIZDA_HUSITI','VOZOVA_HRADBA','PROKOP_HOLY','HOUFNICE','CEPNICI','KUSINICI_HUSITI']) {
        g.units.push(g.unitFactory.createUnit(type,14,5));
        assert.equal(progress().ready,['CEPNICI','KUSINICI_HUSITI'].includes(type),type);
        g.units.pop();
    }
    g.destroy();
});

test('úplný útěk nevítězí, jednotlivé části rozkazu se nesčítají přes více tahů', async () => {
    const { g, gun, archer, enemy, system } = await setup();
    g.turnNumber=8; enemy.health=0; enemy.escaped=true; g.moraleBroken=true; g.enemiesKilled=g.initialEnemyUnits;
    system.checkVictory(); system.checkMidGameVictory(); system.checkScenarioVictoryConditions();
    assert.equal(g.gameState,'playing');
    at(gun,11,5); g.endTurn(); g.endTurn();
    at(gun,13,5); at(archer,10,5); g.endTurn(); g.endTurn();
    assert.equal(g.gameState,'playing'); assert.equal(g.turnNumber,10);
    at(archer,15,7); g.endTurn();
    assert.equal(g.view.result.isVictory,true); assert.equal(g.view.result.stats.turns,10);
    g.destroy();
});

test('při nenávratné ztrátě obou děl nebo druhého krycího oddílu končí mise ihned', async () => {
    for (const key of ['noGuard','noGun']) {
        const { h, g, gun, heavy, guard, system } = await setup();
        gun.health=0; heavy.isRouting=true; guard.isRouting=true;
        system.checkVictory(); assert.equal(g.gameState,'playing');
        (key==='noGun' ? heavy : guard).escaped=true;
        system.checkVictory();
        assert.equal(g.view.result.isVictory,false);
        assert.equal(g.view.result.stats.reason,h.i18n.t('game.siege.'+key));
        g.destroy();
    }
});

test('hlídka musí ukončit tah na správném místě nejpozději ve čtvrtém tahu', async () => {
    for (const [turn,col,stay,expected] of [[4,11,true,true],[4,12,true,true],[4,11,false,false],[4,10,true,false],[5,11,true,false]]) {
        const { g, gun, horse, system, progress } = await setup();
        g.turnNumber=turn; at(gun,10,7); at(horse,col,6);
        system.checkScenarioVictoryConditions(); assert.equal(progress().scout.achieved,false);
        if (!stay) at(horse,8,7);
        g.endTurn(); assert.equal(progress().scout.achieved,expected);
        at(horse,11,6); at(gun,13,5);
        system.checkScenarioVictoryConditions(); assert.equal(g.gameState,'playing');
        g.endTurn(); at(horse,8,6); g.unitsLost=1; g.endTurn();
        assert.deepEqual(plain(g.secondaryResults.map(s => s.achieved)),[expected,false]);
        g.destroy();
    }
});

test('chybný čas průzkumu, kontrola z budoucnosti ani neznámá revize nepřepíšou pozici', async () => {
    const { g, h } = await setup();
    g.turnNumber=6; assert.equal(g.saveGame(),true);
    const { data,raw } = h.SaveGameSystem.read();
    for (const [scoutTurn,siegeCheckedTurn] of [[5,5],[3,2],[4,6],[1.5,4],[1,4.5],[1,-1]]) {
        assert.throws(() => h.SaveGameSystem.write({...data,objectiveHeldTurns:{scoutTurn,siegeCheckedTurn}}),/saveIncompatible/);
    }
    assert.throws(() => h.SaveGameSystem.write({...data,mapRevision:3}),/scenarioUpdated/);
    assert.equal(h.storage.get(h.SaveGameSystem.STORAGE_KEY),raw); g.destroy();
});

for (const language of ['cs','en']) {
    const other = language==='cs' ? 'en' : 'cs';
    test(language+' • značka, panel i tooltip ukazují postup a pod mlhou neprozradí protivníka', async () => {
        const { h, g, gun, horse, enemy, progress } = await setup(language,true);
        const el = key => h.document.getElementById(key);
        const hud = () => el('objective-hud-text').textContent;
        const refresh = () => g.view.panels.updateObjectiveProgress();
        at(gun,12,5); at(horse,11,7); refresh();
        assert.equal(g.hexGrid.siegeHexes.length,12);
        assert.equal(g.hexGrid.secondaryObjectiveHexes.length,6);
        assert.equal(g.hexGrid.siegeHexes.filter(hex => hex.number==='1H').length,3);
        assert.equal(el('dual-objectives').children.length,2);
        assert.match(hud(),/0\/1.*2\/2/);
        assert.equal(el('secondary-objectives').children[0].children[1].children[1].textContent,h.i18n.t('game.siege.confirm'));
        at(gun,13,7); refresh(); assert.match(hud(),/1\/1.*2\/2/);
        g.fogOfWar=true; g.visibleHexes=new Set(); g.exploredHexes=new Set();
        const tooltip=()=>g.view.tooltip.contentForHex({col:12,row:6});
        at(enemy,12,6); assert.equal(tooltip(),'');
        g.exploredHexes.add('12,6');
        const text=tooltip(); assert.ok(text.includes('1H')); assert.ok(!text.includes(enemy.name));
        at(enemy,20,4); assert.equal(tooltip(),text);
        await h.i18n.setLanguage(other);refresh();
        assert.ok(hud().includes(h.i18n.t('mapLabels.siegeGun')));
        assert.ok(tooltip().includes(h.i18n.t('scenarios.tachov_1427.objectives.targets.battery')));
        assert.equal(progress().scout.achieved,false);
        g.initGameWithScenario(structuredClone(h.ScenarioManager.getScenario(N)));
        assert.equal(g.hexGrid.siegeHexes.length,0);
        assert.equal(el('dual-objectives').children.length,0);
        assert.equal(el('objective-hud').classList.contains('relief-summary'),false);
        g.destroy();
    });

    test(language+' • uložený průzkum přežije stažení jízdy, změnu jazyka i příští tah', async () => {
        for (const automatic of [false,true]) {
            const { g,h,horse,gun } = await setup(language);
            g.turnNumber=4; at(gun,10,5); at(horse,11,7);
            g.endTurn(); g.endTurn(); assert.equal(g.turnNumber,5);
            if (!automatic) assert.equal(g.saveGame(),true);
            const restored = h.SaveGameSystem.load(saveCanvas(h),g,{automatic});
            h.context.window.game=restored;
            await h.i18n.setLanguage(other);
            assert.equal(restored.objectiveHeldTurns.scoutTurn,4);
            assert.equal(restored.objectiveHeldTurns.siegeCheckedTurn,4);
            at(restored.units.find(u=>u.type==='JIZDA_HUSITI'),8,7);
            at(restored.units.find(u=>u.type==='TARASNICE'),13,7);
            restored.endTurn();
            const r=restored.view.result;
            assert.equal(r.isVictory,true); assert.equal(r.stats.saveFailed,false);
            assert.deepEqual(plain(r.stats.secondaryObjectives.map(x=>x.achieved)),[true,true]);
            assert.equal(r.message,h.i18n.t('scenarios.tachov_1427.debriefing.victory'));
            const entry=h.ChronicleSystem.getEntries()[0];
            assert.equal(h.ChronicleSystem.getPersonalEpilogue(entry),r.message);
            await h.i18n.setLanguage(language);
            assert.equal(h.ChronicleSystem.getPersonalEpilogue(entry),h.i18n.t('scenarios.tachov_1427.debriefing.victory'));
            restored.destroy();
        }
    });

    test(language+' • zprávy v šestém a sedmém tahu odrážejí skutečnou polohu děla a krytí', async () => {
        for (const missing of ['battery','screen']) {
            const { h,g,gun,guard } = await setup(language);
            at(missing==='battery'?gun:guard,9,5);
            g.turnNumber=6;g.updatePhase();g.checkPhaseEvents();
            const rout=g.view.notifications.at(-1).text;
            assert.equal(rout.includes(h.i18n.t('game.siege.need.battery')),missing==='battery');
            g.turnNumber=7;g.updatePhase();g.checkPhaseEvents();
            assert.ok(g.view.notifications.at(-1).text.includes(h.i18n.t('game.siege.need.'+missing)));
            g.turnNumber=10;g.endTurn();
            assert.equal(g.view.result.isVictory,false);
            assert.equal(g.view.result.stats.reason,h.i18n.t('game.siege.timeout',
                {guns:missing==='battery'?0:1,guards:missing==='screen'?1:2}));
            const entry=h.ChronicleSystem.getEntries()[0];
            assert.ok(entry.narrative.siege.routed);
            assert.ok(g.view.result.message.startsWith(h.i18n.t('game.siege.routedDefeat')));
            await h.i18n.setLanguage(other);
            assert.equal(h.ChronicleSystem.getPersonalEpilogue(entry),h.i18n.t('game.siege.routedDefeat'));
            g.destroy();
        }
    });

    test(language+' • uložení bez revize, staré záznamy a nové partie se vzájemně neovlivní', async () => {
        for (const id of [T,N]) {
            const h=await createLocalizedHarness(language);
            const original=h.newGame(id,1);
            assert.equal(original.saveGame(),true);
            const {data}=h.SaveGameSystem.read(); delete data.mapRevision;
            h.storage.set(h.SaveGameSystem.STORAGE_KEY,JSON.stringify(data));
            const g=h.SaveGameSystem.load(saveCanvas(h),original);
            h.context.window.game=g; await h.i18n.setLanguage(other);
            assert.equal(g.currentScenario.mapRevision,1);
            assert.equal(g.currentScenario.briefing.hussites,h.i18n.t('scenarios.'+id+'.legacy.briefing.hussites'));
            assert.equal(g.victoryConditionsSystem.getSiegeProgress(),null);
            assert.equal(g.saveGame(),true);assert.equal(h.SaveGameSystem.read().data.mapRevision,1);
            if (id===T) {
                assert.equal(g.units.find(u=>u.type==='HOUFNICE').col,0);
                assert.equal(g.currentScenario.victoryConditions.primary.type,'destroy_or_rout');
                assert.equal(g.currentScenario.phases[2].events[1].message,h.i18n.t('scenarios.tachov_1427.legacy.phases.2.events.1.message'));
                g.enemiesKilled=14;g.victoryConditionsSystem.checkMidGameVictory();
                const entry=h.ChronicleSystem.getEntries()[0];
                assert.equal(entry.result,'victory');assert.equal(entry.narrative.siege,undefined);
                assert.equal(h.ChronicleSystem.getPersonalEpilogue(entry),h.i18n.t('scenarios.tachov_1427.legacy.debriefing.victory'));
            } else {
                assert.equal(g.aiStance.mode,'default');
                assert.equal(g.currentScenario.victoryConditions.primary.description,h.i18n.t('scenarios.nisa_1428.objectives.primary'));
            }
            g.destroy();
            const fresh=h.newGame(id);
            assert.equal(fresh.currentScenario.mapRevision,2);
            assert.equal(fresh.aiStance.untilTurn,id===T?4:5);
            fresh.destroy();
        }
    });
}

test('Nisa ponechává oba termíny paniky, obě odměny a hranici jedenácti protivníků', async () => {
    const h=await createLocalizedHarness(),g=h.newGame(N), old=h.ScenarioManager.getScenario(N,1);
    assert.deepEqual(plain(g.currentScenario.victoryConditions),plain(old.victoryConditions));
    assert.deepEqual(plain(g.currentScenario.phases.flatMap(p=>p.events.filter(e=>e.type==='panic').map(e=>[e.trigger,e.level]))),
        [['turn_4',1],['turn_7',2]]);
    assert.equal(g.currentScenario.maxTurns,10); assert.equal(g.initialEnemyUnits,18);
    g.enemiesKilled=10;g.victoryConditionsSystem.checkMidGameVictory();assert.equal(g.gameState,'playing');
    g.enemiesKilled++;g.victoryConditionsSystem.checkMidGameVictory();assert.equal(g.view.result.isVictory,true);
    g.destroy();
});

// Obě odměny Nisy byly dosaženy odlišnými postupy v simulacích 1008 a 1326.
const games = [
    [T,'wait'], [T,'hymn'], [T,'patrol'], [T,'howitzer'],
    [N,'wait'], [N,'hymn'], [N,'formation'],
    [N,'suburbs',4201588976], [N,'advance',2203603662]
];
for (const [id,plan,start = 1] of games) {
    test('celá bitva proti AI se znovunačtením v pátém tahu • '+id+' / '+plan,async () => {
        const h=await createLocalizedHarness();
        let seed=start;
        h.context.Math.random=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
        let g=h.newGame(id); g.fastForwardAI=true;
        const active=!['wait','hymn'].includes(plan);
        const act=async run=>{const task=run();await h.advance(3000);return await task;};
        for(let i=1;i<=10 && g.gameState==='playing';i++){
            assert.equal(g.turnNumber,i);assert.equal(g.currentFaction,g.playerFaction);
            if (i===5) g=h.SaveGameSystem.load(saveCanvas(h),g,{automatic:true});
            if (plan==='hymn' && i===1) assert.equal(g.activateChoral(),true);
            if (active) await fieldOrders(g,plan,act);
            if (g.gameState==='playing') { g.endTurn();await h.advance(300000); }
            if (id===N && i<=6) assert.equal(g.aiStance.mode,i<=5?'defensive':'default');
        }
        const {isVictory,stats}=g.view.result;
        assert.equal(isVictory,active);
        assert.equal(stats.saveFailed,false);
        assert.equal(h.CampaignProgressSystem.getBattleRecord(id).result,active?'victory':'defeat');
        if (!active) assert.equal(stats.turns,10);
        if (id===T && active) {
            assert.equal(g.victoryConditionsSystem.getSiegeProgress().ready,true);
            assert.deepEqual(plain(stats.secondaryObjectives.map(s=>s.achieved)),[plan==='patrol',true]);
        }
        if (id===N && active) {
            assert.ok(stats.enemiesKilled>=11);
            assert.deepEqual(plain(stats.secondaryObjectives.map(s=>s.achieved)),[plan==='suburbs',plan==='advance']);
        }
        g.destroy();
    });
}
