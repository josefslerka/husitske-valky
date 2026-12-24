#!/usr/bin/env node
const assert = require('node:assert/strict');
const crypto = require('node:crypto');
const fs = require('node:fs');
const vm = require('node:vm');
const { createLocalizedHarness } = require('./helpers/localized-harness');
const { menuHarness } = require('./helpers/menu-harness');
const { beforeTachovAndNisa } = require('./helpers/campaign-compatibility');
const { scenarioGameplay } = require('./helpers/scenario-gameplay');
const tests = [], test = (name, run) => tests.push({ name, run });
const plain = value => JSON.parse(JSON.stringify(value));
const digest = value => crypto.createHash('sha256').update(JSON.stringify(value)).digest('hex');
const targets = { zivohost_1419: [[13, 6], [14, 6], [15, 6]], nisa_1428: [[13, 5], [14, 5]] };
const adviceIds = ['nekmir_1419', 'vitkov_1420', 'sudomere_1420', 'zatec_1421', 'horice_1423', 'usti_1426', 'tachov_1427', 'nisa_1428', 'lipany_1434'];
const state = game => JSON.stringify({ units: game.units.map(unit => unit.serialize()),
    turn: game.turnNumber, faction: game.currentFaction, events: [...game.processedEvents],
    stats: game.stats, lost: game.unitsLost, killed: game.enemiesKilled, held: game.objectiveHeldTurns });

async function fixture(id, language = 'cs') {
    const h = await createLocalizedHarness(language, { browserView: true }), game = h.newGame(id);
    const players = Array.from({ length: 4 }, (_, i) => game.unitFactory.createUnit('CEPNICI', i + 1, 10));
    const enemy = game.unitFactory.createUnit('KOPINICI', 0, 0);
    game.units = [...players, enemy];
    const occupy = points => {
        players.forEach((unit, i) => Object.assign(unit, { col: i + 1, row: 10, health: unit.maxHealth,
            escaped: false, faction: 'hussites' }));
        points.forEach(([col, row], i) => Object.assign(players[i], { col, row }));
    };
    return { h, game, players, enemy, occupy, system: game.victoryConditionsSystem,
        el: id => h.document.getElementById(id) };
}

for (const language of ['cs', 'en']) {
    for (const [id, positions] of Object.entries(targets)) {
        test(`${language}: ${id} sdílí přesná pole a hranici 2 mezi mapou, panelem, tooltipem a výsledkem`, async () => {
            const f = await fixture(id, language), { game, system, h } = f;
            const objective = game.currentScenario.victoryConditions.secondary[0];
            assert.deepEqual(plain(objective.positions), positions);
            assert.deepEqual(Array.from(game.hexGrid.secondaryObjectiveHexes, p => [p.col, p.row]), positions);
            assert.equal(system.getSecondaryPositionProgress()[0].required, 2);
            assert.equal(Object.hasOwn(objective, 'count'), false, 'neměníme ani implicitní počet v pravidlech');
            for (let count = 0; count <= positions.length; count++) {
                f.occupy(positions.slice(0, count));
                const before = state(game);
                game.view.panels.updateObjectiveProgress();
                const detail = f.el('secondary-objectives').children[0].children[1];
                const progress = h.i18n.t('game.optionalPositionProgress', { captured: count, total: positions.length, required: 2 });
                assert.equal(detail.children[0].textContent, objective.description);
                assert.equal(detail.children[1].textContent, progress);
                assert.equal(detail.children[2].textContent, h.i18n.t('game.optionalPositionHint'));
                assert.ok(game.view.tooltip.contentForHex({ col: positions[0][0], row: positions[0][1] }).includes(progress));
                assert.equal(state(game), before);
                system.evaluateSecondaryConditions('hussites');
                assert.equal(game.secondaryResults[0].achieved, count >= 2);
            }
            f.occupy(positions.slice(0, 2));
            let result; h.context.window.showGameOver = (isVictory, message, stats) => { result = { isVictory, stats }; };
            game.showVictory('hussites');
            assert.equal(result.isVictory, true);
            assert.equal(result.stats.secondaryObjectives[0].achieved, true);
            assert.equal(result.stats.secondaryObjectives[0].description, objective.description);
            assert.match(objective.description, language === 'cs' ? /Při vítězství/ : /when you win/);
            game.destroy();
        });
    }

    test(`${language}: Most dovolí právě 5 ztrát, šestou ne; popis odpovídá pravidlu`, async () => {
        const h = await createLocalizedHarness(language), game = h.newGame('most_1421');
        const objective = game.currentScenario.victoryConditions.secondary[3];
        assert.equal(objective.maxLosses, 5);
        assert.equal(objective.description, language === 'cs' ? 'Nejvýše 5 ztracených oddílů' : 'At most 5 lost units');
        for (const lost of [4, 5, 6]) {
            game.unitsLost = lost; game.victoryConditionsSystem.evaluateSecondaryConditions('hussites');
            assert.equal(game.secondaryResults[3].achieved, lost <= 5);
        }
        game.destroy();
    });

    test(`${language}: Nisa nehlásí ústup všech ani dobytí města; závěr přetrvá v Kronice`, async () => {
        const h = await createLocalizedHarness(language), game = h.newGame('nisa_1428');
        const enemies = game.units.filter(unit => unit.faction === 'crusaders');
        assert.equal(enemies.length, 18);
        for (const unit of enemies.slice(0, 11)) { unit.health = 0; game.trackUnitDeath(unit, null); }
        assert.equal(enemies.filter(unit => unit.health > 0 && !unit.isRouting).length, 7);
        game.victoryConditionsSystem.checkMidGameVictory();
        assert.equal(game.view.result.isVictory, true);
        assert.equal(game.view.result.message, h.i18n.t('scenarios.nisa_1428.debriefing.victory'));
        assert.match(game.view.result.message, language === 'cs' ? /^V této partii jste porazili/ : /^You defeated the Silesian/);
        assert.doesNotMatch(game.view.result.message, /Polní protivník ustoupil|The opposing field force withdrew|Vypálili jste|You burned/);
        const entry = h.ChronicleSystem.getEntries()[0];
        assert.equal(h.ChronicleSystem.getPersonalEpilogue(entry), game.view.result.message);
        await h.i18n.setLanguage(language === 'cs' ? 'en' : 'cs');
        assert.equal(h.ChronicleSystem.getPersonalEpilogue(entry), h.i18n.t('scenarios.nisa_1428.debriefing.victory'));
        game.destroy();
    });

    test(`${language}: taktické rady jsou oddělené od cíle a nezanechají text v jiné misi`, async () => {
        const h = await createLocalizedHarness(language, { browserView: true }), el = id => h.document.getElementById(id);
        assert.equal(h.i18n.t('game.tacticalAdvice'), language === 'cs' ? 'Taktická rada' : 'Tactical advice');
        for (const id of adviceIds) {
            const game = h.newGame(id), before = state(game);
            game.view.panels.updateObjectiveProgress();
            assert.equal(el('tactical-advice').classList.contains('hidden'), false);
            assert.equal(el('tactical-advice-text').textContent, h.i18n.t(`scenarios.${id}.tacticalAdvice`));
            assert.equal(el('primary-objective').textContent, h.i18n.t(`scenarios.${id}.objectives.primary`));
            if (id === 'tachov_1427') assert.match(el('objective-hud-text').textContent, /0\/1.*0\/2/);
            else if (id === 'sudomere_1420') assert.equal(el('objective-hud-text').textContent,
                h.i18n.t('game.causeway.summary', { alive: 13, minimum: 7, guards: 0, required: 1 }));
            else if (id === 'horice_1423') assert.equal(el('objective-hud-text').textContent,
                h.i18n.t('game.counterattack.summary', { removed: 0, required: 25, summit: 4, sortie: 0 }));
            else if (id === 'zatec_1421') assert.equal(el('objective-hud-text').textContent,
                h.i18n.t('game.rotation.summary', { alive: 13, minimum: 6, guards: 5, minGuards: 2, status: h.i18n.t('game.rotation.todo') }));
            else if (id === 'nekmir_1419') assert.equal(el('objective-hud-text').textContent,
                h.i18n.t('game.line.summary', { alive: 15, minimum: 8, wagons: 7, minWagons: 5, status: h.i18n.t('game.line.todo') }));
            else if (id === 'vitkov_1420') assert.equal(el('objective-hud-text').textContent,
                h.i18n.t('game.slope.summary', { alive: 7, minimum: 3, guards: 4, minGuards: 1, status: h.i18n.t('game.slope.todo') }));
            else if (id === 'usti_1426') assert.equal(el('objective-hud-text').textContent,
                h.i18n.t('game.flank.summary', { removed: 0, required: 8, status: '— / —' }));
            else assert.equal(el('objective-hud-text').textContent, el('primary-objective').textContent);
            assert.doesNotMatch(el('primary-objective').textContent, /Udržte|Hold the walls|Hold wagon fort/);
            assert.equal(state(game), before);
            game.destroy();
        }
        const next = h.newGame('tachov_1427', 1);
        assert.equal(el('tactical-advice').classList.contains('hidden'), true);
        assert.equal(el('tactical-advice-text').textContent, '');
        assert.equal(next.hexGrid.secondaryObjectiveHexes.length, 0); next.destroy();
    });

    test(`${language}: skutečný výběr misí zobrazí radu v briefingu a při změně ji skryje`, async () => {
        const h = await menuHarness(language, h => {
            h.CampaignProgressSystem.isActUnlocked = () => true;
            h.CampaignProgressSystem.isBattleUnlocked = () => true;
            h.tabs = Array.from({ length: 4 }, (_, i) => {
                const tab = h.document.createElement('button'); tab.dataset.act = String(i + 1); return tab;
            });
            const query = h.document.querySelectorAll.bind(h.document);
            h.document.querySelectorAll = selector => selector === '.act-tab' ? h.tabs : query(selector);
        });
        const el = id => h.document.getElementById(id);
        el('btn-new-campaign').dispatchEvent(new Event('click'));
        for (const [id, act] of [['sudomere_1420', 1], ['horice_1423', 2], ['zatec_1421', 2], ['usti_1426', 3], ['lipany_1434', 4],
            ['tachov_1427', 3], ['nisa_1428', 3], ['sion_1437', 4]]) {
            // DOM double neparsuje innerHTML=''; v prohlížeči tím main.js
            // odstraní staré uzly. Zde stejný efekt připravíme explicitně.
            el('mission-list').replaceChildren();
            h.tabs[act - 1].dispatchEvent(new Event('click'));
            const card = el('mission-list').children.find(item => item.dataset.scenarioId === id);
            el('mission-objectives-list').replaceChildren();
            assert.ok(card); card.dispatchEvent(new Event('click'));
            assert.equal(el('mission-objectives-list').children[0].textContent, h.i18n.t(`scenarios.${id}.objectives.primary`));
            const hasAdvice = adviceIds.includes(id);
            assert.equal(el('mission-tactical-advice').classList.contains('hidden'), !hasAdvice);
            assert.equal(el('mission-tactical-advice-text').textContent, hasAdvice ? h.i18n.t(`scenarios.${id}.tacticalAdvice`) : '');
        }
    });
}

test('obě pozice lze opustit a vrátit se; jiný kopec či městské pole nestačí', async () => {
    for (const id of Object.keys(targets)) {
        const f = await fixture(id);
        for (const [points, expected] of [[targets[id].slice(0, 2), true], [[], false],
            [[[13, 7], [14, 7]], false], [targets[id].slice(-2), true]]) {
            f.occupy(points); f.system.evaluateSecondaryConditions('hussites');
            assert.equal(f.game.secondaryResults[0].achieved, expected);
        }
        f.game.destroy();
    }
});

test('mrtvý, uprchlý ani nepřátelský oddíl nezapočítá cílové pole', async () => {
    for (const id of Object.keys(targets)) for (const change of [unit => { unit.health = 0; },
        unit => { unit.escaped = true; }, unit => { unit.faction = 'crusaders'; }]) {
        const f = await fixture(id); f.occupy(targets[id].slice(0, 2)); change(f.players[0]);
        assert.equal(f.system.getSecondaryPositionProgress()[0].captured, 1);
        f.system.evaluateSecondaryConditions('hussites'); assert.equal(f.game.secondaryResults[0].achieved, false);
        f.game.destroy();
    }
});

test('zaměření mění pouze kameru; nová stejná bitva nepoužije staré tlačítko', async () => {
    const f = await fixture('nisa_1428'), { game, h } = f;
    f.occupy([]); game.view.panels.updateObjectiveProgress();
    const row = f.el('secondary-objectives').children[0], button = row.children[1].children[3];
    button.focus(); const before = state(game); let centered;
    game.view.mapInput.centerOnWorld = (x, y) => { centered = { x, y }; };
    game.view.panels.updateObjectiveProgress(); assert.equal(f.el('secondary-objectives').children[0], row);
    button.dispatchEvent(new Event('click'));
    const points = targets.nisa_1428.map(([col, row]) => game.hexGrid.hexToPixel(col, row));
    assert.deepEqual(centered, { x: (points[0].x + points[1].x) / 2, y: (points[0].y + points[1].y) / 2 });
    assert.equal(state(game), before); assert.equal(h.document.activeElement, f.el('btn-objectives'));
    game.destroy(); const next = h.newGame('nisa_1428');
    assert.notEqual(f.el('secondary-objectives').children[0], row); next.destroy();
});

test('nové značky neodhalují nepřítele v mlze války', async () => {
    for (const id of Object.keys(targets)) {
        const f = await fixture(id), [col, row] = targets[id][0]; f.occupy([]);
        Object.assign(f.enemy, { col, row }); f.game.fogOfWar = true;
        f.game.visibleHexes = new Set(); f.game.exploredHexes = new Set();
        assert.equal(f.game.view.tooltip.contentForHex({ col, row }), '');
        f.game.exploredHexes.add(`${col},${row}`);
        const text = f.game.view.tooltip.contentForHex({ col, row });
        assert.ok(text.includes(f.game.currentScenario.victoryConditions.secondary[0].description));
        assert.ok(!text.includes(f.enemy.name));
        Object.assign(f.enemy, { col: 0, row: 0 });
        assert.equal(f.game.view.tooltip.contentForHex({ col, row }), text); f.game.destroy();
    }
});

test('starý save dostane nové značky, CS/EN zachová obsazení a pravidla', async () => {
    for (const id of Object.keys(targets)) {
        const f = await fixture(id); f.occupy(targets[id].slice(0, 2));
        delete f.game.currentScenario.victoryConditions.secondary[0].id;
        delete f.game.currentScenario.victoryConditions.secondary[0].mapMarker;
        assert.equal(f.game.saveGame(), true);
        const loaded = f.h.SaveGameSystem.load(f.el('game-canvas'), f.game);
        assert.deepEqual(plain(loaded.currentScenario.victoryConditions.secondary[0].positions), targets[id]);
        assert.equal(loaded.hexGrid.secondaryObjectiveHexes.length, targets[id].length);
        f.h.context.window.game = loaded; const before = state(loaded);
        for (const language of ['en', 'cs']) {
            await f.h.i18n.setLanguage(language);
            assert.equal(loaded.victoryConditionsSystem.getSecondaryPositionProgress()[0].captured, 2);
            assert.equal(f.el('secondary-objectives').children[0].children[1].children[0].textContent,
                f.h.i18n.t(`scenarios.${id}.objectives.secondary.0`));
            assert.equal(state(loaded), before);
        }
        loaded.destroy();
    }
});

test('taktická rada se přeloží v rozehrané i uložené bitvě bez změny stavu', async () => {
    for (const id of adviceIds) {
        const h = await createLocalizedHarness('cs', { browserView: true }), game = h.newGame(id);
        h.context.window.game = game; const before = state(game);
        await h.i18n.setLanguage('en');
        assert.equal(h.document.getElementById('tactical-advice-text').textContent, h.i18n.t(`scenarios.${id}.tacticalAdvice`));
        assert.equal(state(game), before); assert.equal(game.saveGame(), true);
        const restored = h.SaveGameSystem.load(h.document.getElementById('game-canvas'), game);
        assert.equal(restored.currentScenario.tacticalAdvice, h.i18n.t(`scenarios.${id}.tacticalAdvice`));
        assert.equal(state(restored), before); restored.destroy();
    }
});

test('Ústí a Lipany v revizi 2 vyžadují 50 procent, nikoli vozovou formaci', async () => {
    for (const id of ['usti_1426', 'lipany_1434']) {
        const h = await createLocalizedHarness(), game = h.newGame(id, 2);
        game.units = game.units.filter(unit => unit.unitClass !== 'wagon');
        const required = Math.ceil(game.initialEnemyUnits / 2);
        game.enemiesKilled = required - 1; game.victoryConditionsSystem.checkMidGameVictory();
        assert.equal(game.gameState, 'playing');
        game.enemiesKilled = required; game.victoryConditionsSystem.checkMidGameVictory();
        assert.equal(game.view.result.isVictory, true); game.destroy();
    }
});

test('Žatec v revizi 1 měří původní oddíly po 12 celých kolech bez podmínky obsazení hradeb', async () => {
    for (const alive of [5, 6]) {
        const h = await createLocalizedHarness(), game = h.newGame('zatec_1421', 1);
        const units = game.units.filter(unit => unit.faction === 'hussites');
        assert.equal(game.initialPlayerUnits, 13);
        units.forEach((unit, i) => Object.assign(unit, { health: i < alive ? unit.maxHealth : 0,
            col: i, row: 0, isReinforcement: false }));
        assert.ok(units.slice(0, alive).every(unit => game.hexGrid.getTerrain(unit.col, unit.row) !== 'walls'));
        game.turnNumber = 12; game.victoryConditionsSystem.checkScenarioVictoryConditions();
        assert.equal(game.gameState, 'playing');
        game.turnNumber = 13; game.victoryConditionsSystem.checkScenarioVictoryConditions();
        assert.equal(game.view.result.isVictory, alive === 6); game.destroy();
    }
});

test('značky, pravidla a původní pozice po úpravě čtyř dalších bitev', async () => {
    const h = await createLocalizedHarness(), scenarios = plain(h.Scenarios);
    // Odstraníme výhradně dvě nová prezentační metadata, nikoli obecně všechna ID.
    for (const id of Object.keys(targets)) {
        const objective = scenarios[id].victoryConditions.secondary[0];
        assert.equal(objective.mapMarker, true);
        delete objective.id; delete objective.mapMarker;
    }
    // Otisk zahrnuje i nový cíl Žatce.
    // test-settings-fog.js chrání úplná data.
    assert.equal(digest(scenarioGameplay(scenarios)), 'f3756f3f0083719342a4e9edd23c0aa000a0a4885247c852c08d916d6249e30d');
    // Full-data fingerprint includes revised commander prose; unchanged gameplay
    // is independently frozen in test-unit-editorial and test-commander-editorial.
    assert.equal(digest(vm.runInContext('UnitTypes', h.context)), 'ace64b69f7e0cce52af95d169b250c215a79a30a11af1c2a1781f92c5354a933');
    assert.equal(digest(Object.values(scenarios).map(s => [s.id, s.aiDoctrine, s.maxTurns, s.difficulty])),
        'c1697f62964823adfd715e4a6cd7306aa6d15781acd7a4b77e7bc5a187729392');
    assert.equal(digest(beforeTachovAndNisa().tachov_1427), '78968c74ffb39a765c972342c870874a04014595da6836668fdb526032f64f82');
    for (const [language, expected] of [['cs', 'fa5c7af3dbb2a082ecb620536ebfbaddebb047271cf1bc0ee1fd53b0ff187fbc'],
        ['en', '13ffb2d0f9cffe2f230c7b41cd17ad423d8af88408d074191d3a04c3f834b748']]) {
        assert.equal(digest(h.i18n.translations[language].scenarios.tachov_1427.legacy), expected);
    }
    const html = fs.readFileSync('index.html', 'utf8');
    for (const prefix of ['', 'mission-']) {
        assert.ok(html.includes(`id="${prefix}tactical-advice"`));
        assert.ok(html.includes(`aria-labelledby="${prefix}tactical-advice-title"`));
    }
});

(async () => {
    let failed = 0;
    for (const { name, run } of tests) {
        try { await run(); console.log(`✓ ${name}`); }
        catch (error) { failed++; console.error(`✗ ${name}\n${error.stack}`); }
    }
    console.log(`\n${tests.length - failed}/${tests.length} testů druhého balíčku čitelnosti cílů.`);
    if (failed) process.exitCode = 1;
})().catch(error => { console.error(error); process.exitCode = 1; });
