#!/usr/bin/env node
const assert = require('node:assert/strict');
const { createLocalizedHarness } = require('./helpers/localized-harness');
const { menuHarness } = require('./helpers/menu-harness');
const tests = [], test = (name, run) => tests.push({ name, run });
async function fixture(reputation = 100) {
    const h = await createLocalizedHarness(), system = h.CampaignProgressSystem;
    const progress = system._emptyProgress(); progress.reputation = reputation; system.save(progress);
    const result = (outcome = 'victory', id = 'lipany_1434') => system.recordBattle({
        scenarioId: id, result: outcome, turns: 6, maxTurns: 14, lossRatio: 1 / 17 });
    return { h, system, result };
}

function refuseWrites(h, storageKey) {
    const storage = h.context.localStorage, write = storage.setItem;
    h.context.console = { ...console, warn() {} };
    storage.setItem = (key, value) => {
        if (key === h.GameStorage.keyFor(storageKey)) throw new Error('QuotaExceededError');
        write(key, value);
    };
    return () => { storage.setItem = write; };
}

for (const [language, victory] of [['cs', true], ['en', false]]) {
    test(language + ': po chybě zápisu nabídne výsledek nový pokus a nechá obě uložené pozice čitelné', async () => {
        const h = await menuHarness(language, h => { h.BattleView.prototype.render = () => {}; });
        const el = id => h.document.getElementById(id);
        const click = id => el(id).dispatchEvent(new Event('click'));
        click('btn-first-battle');
        click('btn-start-mission');
        const game = h.context.window.game, scenarioId = game.currentScenario.id;
        assert.equal(game.saveGame(), true);
        const auto = h.storage.get(h.SaveGameSystem.AUTO_KEY), manual = h.storage.get(h.SaveGameSystem.STORAGE_KEY);
        assert.ok(auto);
        const allow = refuseWrites(h, h.CampaignProgressSystem.STORAGE_KEY);
        game.showVictory(victory ? game.playerFaction : game.aiFaction);
        click('btn-retry-result-save');
        assert.equal(el('gameover-save-error').classList.contains('hidden'), false);
        assert.equal(el('gameover-act-summary').classList.contains('hidden'), true);
        assert.equal(game.campaignRecorded, false);
        assert.equal(h.CampaignProgressSystem.getBattleRecord(scenarioId), null);
        assert.equal(h.ChronicleSystem.getEntries().length, 0);
        assert.equal(h.storage.get(h.SaveGameSystem.AUTO_KEY), auto);
        assert.equal(h.SaveGameSystem.read({ automatic: true }).data.gameState, 'playing');
        assert.equal(h.SaveGameSystem.read().data.scenarioId, scenarioId);
        assert.ok(h.i18n.hasTranslation('gameover.saveFailure.message'));
        assert.ok(h.i18n.hasTranslation('gameover.saveFailure.retry'));

        allow();
        click('btn-retry-result-save');
        click('btn-retry-result-save');
        const record = h.CampaignProgressSystem.getBattleRecord(scenarioId);
        assert.equal(el('gameover-save-error').classList.contains('hidden'), true);
        assert.equal(el('gameover-act-summary').classList.contains('hidden'), false);
        assert.equal(record.lastResult, victory ? 'victory' : 'defeat');
        assert.equal(record.attempts, 1);
        assert.equal(h.ChronicleSystem.getEntries().length, 1);
        assert.equal(h.storage.has(h.SaveGameSystem.AUTO_KEY), false);
        assert.equal(h.storage.get(h.SaveGameSystem.STORAGE_KEY), manual);
        game.destroy();
    });
}

test('po selhání Kroniky lze načíst checkpoint a dokončit akt bez druhého pokusu či změny pověsti', async () => {
    const storage = new Map(), h = await createLocalizedHarness('cs', { storage });
    const scenarioId = 'vysehrad_1420', system = h.CampaignProgressSystem;
    const progress = system.load();
    for (const battle of system.getActForBattle(scenarioId).battles) {
        if (battle.id !== scenarioId) progress.battles[battle.id] = { result: 'victory' };
    }
    system.save(progress);
    const game = h.newGame(scenarioId);
    assert.equal(game.saveGame({ automatic: true }), true);
    assert.equal(game.saveGame(), true);
    const checkpoint = storage.get(h.SaveGameSystem.AUTO_KEY);
    refuseWrites(h, h.ChronicleSystem.STORAGE_KEY);
    game.showVictory(game.playerFaction);
    assert.equal(game.view.result.stats.saveFailed, true);
    const confirmed = storage.get(system.STORAGE_KEY);
    assert.equal(system.getBattleRecord(scenarioId).attempts, 1);
    assert.equal(game.saveBattleResult(), false);
    assert.equal(storage.get(system.STORAGE_KEY), confirmed);
    assert.equal(storage.get(h.SaveGameSystem.AUTO_KEY), checkpoint);
    assert.equal(h.ChronicleSystem.getEntries().length, 0);
    game.destroy();

    const next = await createLocalizedHarness('cs', { storage });
    const restored = next.SaveGameSystem.load(next.document.getElementById('game-canvas'), null,
        { automatic: true, viewFactory: next.viewFactory });
    assert.equal(restored.gameState, 'playing');
    restored.showVictory(restored.playerFaction);
    assert.equal(restored.view.result.stats.saveFailed, false);
    assert.equal(restored.view.result.stats.campaignProgress.actCompleted, 1);
    assert.equal(storage.get(system.STORAGE_KEY), confirmed);
    assert.equal(storage.has(next.SaveGameSystem.AUTO_KEY), false);
    assert.equal(next.ChronicleSystem.getEntries().filter(entry => entry.type === 'actSummary').length, 1);
    assert.equal(next.ChronicleSystem.getEntries().filter(entry => entry.scenarioId === scenarioId).length, 1);

    // Výslovné hraní z ruční pozice po úspěšném zápisu je další pokus.
    const replay = next.SaveGameSystem.load(next.document.getElementById('game-canvas'), restored);
    replay.showVictory(replay.playerFaction);
    assert.equal(system.getBattleRecord(scenarioId).attempts, 2);
    assert.equal(next.ChronicleSystem.getEntries().filter(entry => entry.type === 'actSummary').length, 1);
    replay.destroy();
});

test('katolický Most po chybě zachová vlastní checkpoint a při opakování nesmaže novější bitvu', async () => {
    const h = await createLocalizedHarness(), game = h.newGame('catholic_most_1421');
    const key = h.SaveGameSystem.storageKey({ automatic: true, standalone: true });
    assert.equal(game.saveGame({ automatic: true }), true);
    const raw = h.storage.get(key);
    const allow = refuseWrites(h, h.StandaloneProgressSystem.STORAGE_KEY);
    game.showVictory(game.playerFaction);
    assert.equal(game.view.result.stats.saveFailed, true);
    assert.equal(h.StandaloneProgressSystem.getRecord(game.currentScenario.id), null);
    assert.equal(h.storage.get(key), raw);
    assert.equal(h.SaveGameSystem.read({ automatic: true, standalone: true }).data.gameState, 'playing');
    const other = h.newGame('catholic_most_1421');
    other.turnNumber++;
    assert.equal(other.saveGame({ automatic: true }), true);
    const newer = h.storage.get(key);
    allow();
    assert.equal(game.saveBattleResult(), true);
    assert.equal(h.StandaloneProgressSystem.getRecord(game.currentScenario.id).completed, true);
    assert.equal(h.storage.get(key), newer);
    assert.equal(h.storage.has(h.CampaignProgressSystem.STORAGE_KEY), false);
    assert.equal(h.ChronicleSystem.getEntries().length, 0);
    game.destroy(); other.destroy();
});

test('vítězné Lipany nesrazí pověst a nespustí příznak porážkového zlomu', async () => {
    for (const reputation of [0, 30, 80, 95, 100]) {
        const f = await fixture(reputation), value = f.result();
        assert.equal(value.reputation, Math.min(100, reputation + 9));
        assert.equal(value.reputationDelta, value.reputation - reputation);
        assert.equal(f.system.load().lipanyBreakApplied, false);
    }
});
test('skutečná porážka Lipan zachová jednorázový zlom a ukáže skutečný rozdíl', async () => {
    const f = await fixture(), loss = f.result('defeat');
    assert.equal(loss.reputation, 35); assert.equal(loss.reputationDelta, -65);
    assert.equal(f.system.load().lipanyBreakApplied, true);
    const repeated = f.result('defeat'); assert.equal(repeated.reputation, 35); assert.equal(repeated.reputationDelta, 0);
});
test('opakovaná prohra nevezme dosažené vítězství; opakovaná výhra nefarmí pověst', async () => {
    const f = await fixture(80), first = f.result();
    assert.equal(first.reputation, 89);
    assert.equal(f.result('defeat').reputation, 89);
    assert.equal(f.system.load().lipanyBreakApplied, false);
    assert.equal(f.result().reputationDelta, 0);
    assert.equal(f.system.getBattleRecord('lipany_1434').result, 'victory');
});
test('výhra po skutečné porážce přidá zlepšení, ale nevrací smyšlenou historickou pověst', async () => {
    const f = await fixture(); f.result('defeat'); const improved = f.result();
    assert.equal(improved.reputation, 49); assert.equal(improved.reputationDelta, 14);
    assert.equal(f.result().reputationDelta, 0);
});
test('horní a dolní hranice pověsti se projeví i ve zobrazované změně ostatních bitev', async () => {
    for (const [before, outcome, after] of [[100, 'victory', 100], [95, 'victory', 100], [0, 'defeat', 0], [3, 'defeat', 0]]) {
        const f = await fixture(before), value = f.result(outcome, 'horice_1423');
        assert.equal(value.reputation, after); assert.equal(value.reputationDelta, after - before);
    }
});
test('starý postup a zápisy se zpětně nepřepisují; nový výsledek už zlom neopakuje', async () => {
    const f = await fixture(35), old = f.system.load();
    old.lipanyBreakApplied = true;
    old.battles.lipany_1434 = { result: 'victory', reputationContribution: 9, attempts: 1, bestTurns: 6, lowestLossRatio: 1 / 17 };
    f.system.save(old); const raw = f.h.storage.get(f.system.STORAGE_KEY);
    f.system.load(); assert.equal(f.h.storage.get(f.system.STORAGE_KEY), raw);
    const value = f.result(); assert.equal(value.reputation, 35); assert.equal(value.reputationDelta, 0);
});
for (const language of ['cs', 'en']) {
    test(`${language}: skutečný konec Lipan uloží výhru i správnou pověst právě jednou`, async () => {
        const f = await fixture(); await f.h.i18n.setLanguage(language);
        const game = f.h.newGame('lipany_1434'); game.turnNumber = 6;
        game.showVictory('hussites');
        const result = game.view.result;
        assert.equal(result.isVictory, true);
        assert.equal(result.stats.campaignProgress.reputation, 100);
        assert.equal(result.stats.campaignProgress.reputationDelta, 0);
        const before = JSON.stringify(f.system.load()); game.showVictory('hussites');
        assert.equal(JSON.stringify(f.system.load()), before);
        assert.equal(f.h.ChronicleSystem.getEntries()[0].result, 'victory'); game.destroy();
    });
}
(async () => {
    let failed = 0;
    for (const { name, run } of tests) {
        try { await run(); console.log(`✓ ${name}`); }
        catch (error) { failed++; console.error(`✗ ${name}\n${error.stack}`); }
    }
    console.log(`\n${tests.length - failed}/${tests.length} testů výsledků a pověsti.`);
    process.exitCode = failed ? 1 : 0;
})();
