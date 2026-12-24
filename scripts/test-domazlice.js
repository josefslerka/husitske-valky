#!/usr/bin/env node
const assert = require('node:assert/strict');
const { test } = require('node:test');
const { createLocalizedHarness } = require('./helpers/localized-harness');
const { reliefOrders } = require('./helpers/domazlice-orders');

const id = 'domazlice_1431';
const plain = value => JSON.parse(JSON.stringify(value));
const at = (u, col, row) => Object.assign(u, { col, row });
const saveCanvas = h => h.document.getElementById('game-canvas');

// Malá sestava pro hraniční stavy. Testy celých partií pod ní mají původní armády a skutečnou AI.
async function fixture(language = 'cs', browserView = false) {
    const h = await createLocalizedHarness(language, { browserView });
    const game = h.newGame(id);
    const unit = type => game.units.find(u => u.type === type);
    const guard = at(unit('SUDLICNICI'), 14,6), town = at(unit('JIZDA_HUSITI'), 16,7);
    const extra = at(unit('RUCNICARI'), 12,7), enemy = at(unit('KOPINICI'), 21,3);
    game.units = [guard, town, extra, enemy];
    game.turnNumber = 6;
    game.scheduleAI = () => {};
    h.context.window.game = game;
    const system = game.victoryConditionsSystem;
    const progress = () => system.getReliefProgress();
    const el = key => h.document.getElementById(key);
    return { h, game, system, guard, town, extra, enemy, progress, el };
}

test('na mapě sousedí průchod s oběma vozy i oběma vstupy, každý cíl má přesný význam', async () => {
    const { game, progress } = await fixture();
    const { targets, held, required, lastStart } = progress();
    assert.deepEqual([held,required,lastStart,game.currentScenario.maxTurns],[0,2,8,9]);
    assert.deepEqual(plain(targets.map(t => [t.id,t.positions])),[
        ['wagons',[[14,6],[14,7]]],['passage',[[15,6]]],['town',[[16,6],[16,7]]]
    ]);
    for (const point of [...targets[0].positions,...targets[2].positions]) {
        assert.equal(game.hexGrid.getDistance(...point,...targets[1].positions[0]),1);
    }
    assert.equal(progress().connected,true);
    game.destroy();
});

test('pěší i střelci drží vozy, ostatní třídy mohou do města, průjezd samotné jízdy nestačí', async () => {
    const { game, guard, town, extra, enemy, progress } = await fixture();
    for (const type of ['CEPNICI','PAVEZNICI','KUSINICI_HUSITI','RUCNICARI','JIZDA_HUSITI','HOUFNICE','VOZOVA_HRADBA']) {
        const unit = game.unitFactory.createUnit(type,14,7);
        game.units = [unit,town,extra,enemy];
        assert.equal(progress().connected,['CEPNICI','PAVEZNICI','KUSINICI_HUSITI','RUCNICARI'].includes(type),type);
        at(unit,16,6); game.units = [guard,unit,extra,enemy];
        assert.equal(progress().connected,true,type);
    }
    at(guard,13,6); assert.equal(progress().connected,false);
    at(guard,14,7); at(game.units[1],17,6);
    assert.equal(progress().connected,false,'staré bonusové pole mimo vstup');
    game.destroy();
});

test('prchající, mrtví a uprchlí nepřinesou ani hlavní cíl, ani zásoby', async () => {
    const { game, guard, town, extra, system, progress } = await fixture();
    at(extra,18,6);
    for (const unit of [guard,town,extra]) {
        for (const changes of [{ isRouting:true }, { health:0 }, { escaped:true }, { faction:'crusaders' }]) {
            const saved = Object.fromEntries(Object.keys(changes).map(k => [k,unit[k]]));
            Object.assign(unit, changes);
            system.evaluateSecondaryConditions(game.playerFaction);
            assert.equal(progress().connected,unit === extra);
            assert.equal(game.secondaryResults[0].achieved,unit !== extra);
            Object.assign(unit,saved);
        }
    }
    game.destroy();
});

test('prchající nepřítel blokuje průchod, vlastní oddíl nebo volné pole dovolují spojení', async () => {
    const { game, enemy, extra, progress } = await fixture();
    at(enemy,15,6); assert.equal(progress().connected,false);
    enemy.isRouting = true; assert.equal(progress().connected,false);
    enemy.escaped = true; assert.equal(progress().connected,true);
    enemy.health = 0; at(extra,15,6); assert.equal(progress().connected,true);
    game.destroy();
});

test('dvě kontroly v jednom tahu se nesčítají, další tah dovoluje vystřídat stráž i změnit pole', async () => {
    const { game, guard, town, extra, system, progress } = await fixture();
    system.checkScenarioVictoryConditions(); assert.equal(progress().held,0);
    game.endTurn();
    for (let i=0; i<3; i++) {
        system.checkVictory(); system.checkMidGameVictory(); system.checkScenarioVictoryConditions();
        assert.equal(progress().held,1);
        assert.equal(game.gameState,'playing');
    }
    game.endTurn(); assert.equal(game.currentFaction,game.playerFaction);
    at(guard,11,7); assert.equal(progress().connected,false); assert.equal(progress().held,1);
    at(extra,14,7); at(town,16,6); game.endTurn();
    assert.equal(game.view.result.isVictory,true); assert.equal(progress().held,2);
    assert.equal(game.view.result.stats.turns,7);
    // Sedmý tah je poslední s bodem za rychlost při limitu 9.
    assert.equal(game.view.result.stats.campaignProgress.reputationDelta,11);
    assert.equal(game.view.result.stats.secondaryObjectives[0].achieved,false);
    game.destroy();
});

test('přerušení při kontrole ruší sérii, po obnovení lze uspět přesně v 9. tahu', async () => {
    const { game, guard, progress } = await fixture();
    for (const [turn,col,held] of [[6,14,1],[7,13,0],[8,14,1],[9,14,2]]) {
        assert.equal(game.turnNumber,turn);
        at(guard,col,6);game.endTurn();
        assert.equal(progress().held,held);
        if (turn < 9) game.endTurn();
    }
    assert.equal(game.view.result.isVictory,true);
    assert.equal(game.view.result.stats.turns,9);
    game.destroy();
});

test('jediný konec tahu na cíli v 9. kole nestačí, ani když protivník zmizel', async () => {
    const { game, enemy, system, h } = await fixture();
    enemy.health = 0;game.enemiesKilled = game.initialEnemyUnits;game.moraleBroken = true;
    system.checkVictory(); system.checkMidGameVictory(); assert.equal(game.gameState,'playing');
    game.turnNumber = 9;game.endTurn();
    assert.equal(game.view.result.isVictory,false);
    assert.equal(game.view.result.stats.reason,h.i18n.t('game.relief.timeout',{held:1,required:2}));
    assert.ok(game.view.result.message.includes(h.i18n.t('game.relief.routedDefeat')));
    assert.equal(game.view.result.stats.turns,9);
    assert.deepEqual(plain(game.view.result.stats.secondaryObjectives),[]);
    game.destroy();
});

test('nenávratná ztráta stráže nebo druhé jednotky ukončí misi, dočasný útěk ji neukončí', async () => {
    for (const reason of ['noGuard','tooFew']) {
        const { h, game, guard, town, extra, system } = await fixture();
        extra.health = 0; guard.isRouting = true;
        system.checkVictory(); assert.equal(game.gameState,'playing');
        if (reason === 'noGuard') {
            game.units.push(game.unitFactory.createUnit('JIZDA_HUSITI',6,5));
            guard.health = 0;
        } else town.health = 0;
        system.checkVictory();
        assert.equal(game.view.result.isVictory,false);
        assert.equal(game.view.result.stats.reason,h.i18n.t('game.relief.'+reason));
        game.destroy();
    }
});

for (const language of ['cs','en']) {
    test(language+' • panel, mapa a tooltip používají stejný postup a mlha nesděluje polohu nepřítele', async () => {
        const { h, game, enemy, el, progress } = await fixture(language,true);
        const hud = () => el('objective-hud-text').textContent;
        const row = () => el('dual-objectives').children[1];
        const tooltip = () => game.view.tooltip.contentForHex({col:15,row:6});
        game.turnNumber = 8; game.view.panels.updateObjectiveProgress();
        assert.equal(game.hexGrid.reliefHexes.length,7);
        assert.equal(game.hexGrid.reliefHexes.filter(hex => hex.wagon).length,4);
        assert.deepEqual(plain(game.hexGrid.secondaryObjectiveHexes),[{col:18,row:6},{col:18,row:7}]);
        assert.equal(el('dual-objectives').children.length,3);
        assert.ok(el('objective-hud').classList.contains('relief-summary'));
        assert.ok(hud().includes(h.i18n.t('game.relief.now')));
        assert.ok(hud().includes(h.i18n.t('game.relief.open')));
        const button = row().children[3]; button.focus();
        game.view.panels.updateObjectiveProgress(); assert.equal(button,row().children[3]);
        let centered;
        game.view.mapInput.centerOnWorld = (x,y) => { centered = {x,y}; };
        button.dispatchEvent(new Event('click'));
        assert.deepEqual(centered, plain(game.hexGrid.hexToPixel(15,6)));
        assert.equal(el('objectives-panel').classList.contains('hidden'),true);
        game.fogOfWar = true; game.visibleHexes.clear(); game.exploredHexes.clear();
        game.view.panels.updateObjectiveProgress(); assert.equal(tooltip(),'');
        const unknown = h.i18n.t('game.relief.unknown');
        assert.ok(hud().includes(unknown)); assert.equal(row().children[2].textContent,unknown);
        game.exploredHexes.add('15,6');
        const before = [hud(),tooltip(),row().classList.contains('objective-held')];
        at(enemy,15,6);game.view.panels.updateObjectiveProgress();
        assert.deepEqual([hud(),tooltip(),row().classList.contains('objective-held')],before);
        assert.ok(tooltip().includes(unknown));assert.ok(!tooltip().includes(enemy.name));
        game.visibleHexes.add('15,6');game.view.panels.updateObjectiveProgress();
        assert.ok(tooltip().includes(h.i18n.t('game.relief.blocked')));
        assert.equal(progress().held,0);
        const next = language === 'cs' ? 'en' : 'cs';
        await h.i18n.setLanguage(next); game.view.panels.updateObjectiveProgress();
        assert.ok(hud().includes(h.i18n.t('game.relief.blocked')));
        assert.equal(row().children[1].textContent,h.i18n.t('scenarios.domazlice_1431.objectives.targets.passage'));
        assert.equal(progress().held,0);
        game.initGameWithScenario(structuredClone(h.ScenarioManager.getScenario('tachov_1427', 1)));
        assert.equal(game.hexGrid.reliefHexes.length,0); assert.equal(el('dual-objectives').children.length,0);
        assert.equal(el('objective-hud').classList.contains('relief-summary'),false);
        game.destroy();
    });

    test(language+' • ruční i automatické uložení po 1/2 přežije změnu jazyka a dá správný bonus i Kroniku', async () => {
        for (const automatic of [false,true]) {
            const { game, h, extra, enemy } = await fixture(language);
            game.turnNumber = 8; at(extra,18,7); enemy.health = 0;
            game.endTurn(); game.endTurn(); assert.equal(game.turnNumber,9);
            assert.equal(game.objectiveHeldTurns.relief,1);
            if (!automatic) assert.equal(game.saveGame(),true);
            const restored = h.SaveGameSystem.load(saveCanvas(h),game,{automatic});
            h.context.window.game = restored;
            await h.i18n.setLanguage(language === 'cs' ? 'en' : 'cs');
            const system = restored.victoryConditionsSystem;
            assert.equal(system.getReliefProgress().held,1);
            assert.equal(restored.objectiveHeldTurns.reliefCheckedTurn,8);
            system.checkScenarioVictoryConditions(); assert.equal(system.getReliefProgress().held,1);
            restored.endTurn();
            const result = restored.view.result;
            assert.equal(result.isVictory,true);assert.equal(result.stats.turns,9);
            assert.equal(result.stats.secondaryObjectives[0].achieved,true);
            assert.equal(result.message,h.i18n.t('scenarios.domazlice_1431.debriefing.victoryVariants.suppliesSecured'));
            const entry = h.ChronicleSystem.getEntries()[0];
            assert.equal(h.ChronicleSystem.getPersonalEpilogue(entry),result.message);
            assert.equal(entry.narrative.victoryVariant,'suppliesSecured');
            assert.equal(h.CampaignProgressSystem.getBattleRecord(id).result,'victory');
            if (automatic) assert.equal(h.storage.has(h.SaveGameSystem.AUTO_KEY),false);
            restored.destroy();
        }
    });

    test(language+' • stará pozice i stará Kronika zachovají původní pravidla také po přepnutí jazyka', async () => {
        const h = await createLocalizedHarness(language);
        const original = h.newGame(id,1);
        assert.equal(original.saveGame(),true);
        const data = h.SaveGameSystem.read().data; delete data.mapRevision;
        h.storage.set(h.SaveGameSystem.STORAGE_KEY,JSON.stringify(data));
        const game = h.SaveGameSystem.load(saveCanvas(h),original);
        h.context.window.game = game;
        for (const lang of ['en','cs']) {
            await h.i18n.setLanguage(lang);
            assert.equal(game.currentScenario.maxTurns,12);
            assert.equal(game.currentScenario.victoryConditions.primary.type,'destroy_or_rout');
            assert.match(game.currentScenario.victoryConditions.primary.description,/60/);
            assert.equal(game.currentScenario.victoryConditions.secondary[0].id,'reach_domazlice');
            assert.equal(game.victoryConditionsSystem.getReliefProgress(),null);
            assert.equal(game.saveGame(),true);
            assert.equal(h.SaveGameSystem.read().data.mapRevision,1);
        }
        game.enemiesKilled = 18; game.victoryConditionsSystem.checkMidGameVictory();
        assert.equal(game.view.result.isVictory,true);
        const entry = h.ChronicleSystem.getEntries()[0];
        assert.equal(h.ChronicleSystem.getPersonalEpilogue(entry),h.i18n.t('scenarios.domazlice_1431.legacy.debriefing.victory'));
        game.destroy();
        const fresh = h.newGame(id); assert.equal(fresh.currentScenario.maxTurns,9);
        assert.equal(fresh.currentScenario.victoryConditions.primary.type,'relieve_town');
        fresh.destroy();
    });
}

test('vadný čítač ani cizí verze nepřepíšou zdravé uložení', async () => {
    const { h, game } = await fixture();
    assert.equal(game.saveGame(),true);
    const { data,raw } = h.SaveGameSystem.read();
    for (const [relief,reliefCheckedTurn] of [[2,5],[1,6],[1,4],[1.5,5],[1,0],[0,3.5]]) {
        assert.throws(() => h.SaveGameSystem.write({...data,objectiveHeldTurns:{relief,reliefCheckedTurn}}),/saveIncompatible/);
    }
    assert.throws(() => h.SaveGameSystem.write({...data,mapRevision:3}),/scenarioUpdated/);
    assert.equal(h.storage.get(h.SaveGameSystem.STORAGE_KEY),raw);game.destroy();
});

test('pohyb a Zpět mění okamžité krytí, ale nezapočítají konec tahu', async () => {
    const { h,game,guard,progress,el } = await fixture('cs',true);
    at(guard,13,6); game.selectUnit(guard); assert.equal(progress().connected,false);
    const action = game.moveUnit(guard,14,6); await h.advance(3000); assert.equal(await action,true);
    assert.equal(progress().connected,true); assert.match(el('objective-hud-text').textContent,/Vozy 1\/1/);
    assert.equal(game.undoLastMove(),true);
    assert.equal(progress().connected,false); assert.equal(progress().held,0);
    assert.match(el('objective-hud-text').textContent,/Vozy 0\/1/);game.destroy();
});

for (const plan of ['wait','hymn','ride','foot','reserve','supplies']) {
    test('celá bitva proti AI se skutečnými rozkazy • '+plan,async () => {
        const h = await createLocalizedHarness('cs');
        let seed=1;
        h.context.Math.random = () => {seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
        const game = h.newGame(id); game.fastForwardAI = true;
        const act = async run => { const task = run(); await h.advance(3000); return await task; };
        for (let i=1;i<=9 && game.gameState==='playing';i++) {
            assert.equal(game.turnNumber,i);assert.equal(game.currentFaction,game.playerFaction);
            if (plan==='hymn' && i===1) assert.equal(game.activateChoral(),true);
            if (!['wait','hymn'].includes(plan)) await reliefOrders(game,plan,act);
            if (game.gameState==='playing') { game.endTurn();await h.advance(300000); }
            if (i===3) { assert.equal(game.choralUsed,true);assert.equal(game.aiStance.mode,'retreat'); }
            if (i===6) {
                assert.equal(game.moraleBroken,true);
                assert.equal(game.gameState,'playing');
                if (plan==='wait') assert.ok(game.view.notifications.some(n=>n.text.includes(h.i18n.t('game.relief.missingGuard'))));
            }
        }
        const win = ['foot','reserve','supplies'].includes(plan);
        assert.equal(game.view.result.isVictory,win);
        assert.equal(game.view.result.stats.turns,win && plan!=='foot' ? 8 : 9);
        if (win) {
            assert.equal(game.secondaryResults[0].achieved,plan==='supplies');
            assert.equal(game.unitsLost,0);
            assert.equal(game.view.result.stats.campaignProgress.reputationDelta,10);
        }
        assert.equal(h.ChronicleSystem.getEntries().length,1);
        if (!win) assert.equal(h.ChronicleSystem.getPersonalEpilogue(h.ChronicleSystem.getEntries()[0]),h.i18n.t('game.relief.routedDefeat'));
        game.destroy();
    });
}
