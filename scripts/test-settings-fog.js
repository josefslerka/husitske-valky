#!/usr/bin/env node
const assert = require('node:assert/strict');
const crypto = require('node:crypto');
const fs = require('node:fs');
const path = require('node:path');
const { createHarness } = require('./helpers/game-harness');
const { menuHarness } = require('./helpers/menu-harness');
const read = file => fs.readFileSync(path.join(__dirname, '..', file), 'utf8');
const digest = value => crypto.createHash('sha256').update(JSON.stringify(value)).digest('hex');
const tests = [], test = (name, run) => tests.push({ name, run });

async function boot(language = 'cs', difficulty = 'advanced', storage) {
    const h = await menuHarness(language, h => {
        // Only Canvas drawing is stubbed. Menus, game startup, visibility,
        // preferences, saves and restart use their actual production code.
        h.originalRender = h.BattleView.prototype.render;
        h.BattleView.prototype.render = () => {};
        h.context.window.innerWidth = 320;
        h.context.window.innerHeight = 568;
        if (!h.storage.has('husitskeValky_settings')) {
            h.storage.set('husitskeValky_settings', JSON.stringify({ difficultyLevel: difficulty }));
        }
        h.CampaignProgressSystem.isActUnlocked = () => true;
        h.CampaignProgressSystem.isBattleUnlocked = () => true;
        h.tabs = Array.from({ length: 4 }, (_, i) => {
            const tab = h.document.createElement('button'); tab.dataset.act = String(i + 1); return tab;
        });
        const query = h.document.querySelectorAll.bind(h.document);
        h.document.querySelectorAll = selector => selector === '.act-tab' ? h.tabs : query(selector);
    }, storage ? { storage } : {});
    // The DOM double does not parse the initial HTML classes.
    for (const id of ['settings-modal', 'about-modal', 'help-modal', 'chronicle-modal', 'gameover-modal', 'pause-modal', 'confirm-modal']) {
        h.document.getElementById(id).classList.add('hidden');
    }
    h.el = id => h.document.getElementById(id);
    h.click = id => h.el(id).dispatchEvent(new Event('click'));
    h.start = (id, act) => {
        h.click('btn-new-campaign');
        h.el('mission-list').replaceChildren();
        h.tabs[act - 1].dispatchEvent(new Event('click'));
        const card = h.el('mission-list').children.find(item => item.dataset.scenarioId === id);
        assert.ok(card, id); card.dispatchEvent(new Event('click'));
        h.click('btn-start-mission');
        const game = h.context.window.game;
        assert.equal(game.currentScenario.id, id);
        return game;
    };
    return h;
}

test('nastavení odděluje posuvný formulář od stále dostupného záhlaví a potvrzení', () => {
    const html = read('index.html');
    const settings = html.slice(html.indexOf('<div id="settings-modal"'), html.indexOf('<!-- Game Over Modal -->'));
    assert.match(settings, /role="dialog"[^>]*aria-modal="true"[^>]*aria-hidden="true"[^>]*aria-labelledby="settings-title"/);
    assert.match(settings, /<h2 id="settings-title"[^>]*data-i18n="settings.title"/);
    const body = settings.match(/<div id="settings-scroll"[^>]*tabindex="0"[^>]*>([\s\S]+)<\/div>\s*<div class="settings-actions">/);
    assert.ok(body, 'footer must be outside the scroll area');
    assert.equal((body[1].match(/class="settings-section"/g) || []).length, 4);
    assert.doesNotMatch(body[1], /id="settings-close"|id="settings-title"|id="btn-settings-(?:save|cancel)"/);
    assert.match(settings.slice(settings.indexOf('<div class="settings-actions">')), /id="btn-settings-save"[\s\S]*id="btn-settings-cancel"/);
});

test('CSS omezuje dialog na dostupný viewport a nesmršťuje potvrzovací řádek', () => {
    // This is a layout contract, not a claim of a rendered mobile-browser test.
    const css = read('styles/menu-and-results.css');
    const rule = selector => {
        const escaped = selector.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
        const match = css.match(new RegExp(escaped + '\\s*\\{([^}]+)\\}'));
        assert.ok(match, selector); return match[1];
    };
    assert.match(rule('#settings-modal'), /height:\s*100vh;[\s\S]*height:\s*100dvh/);
    assert.match(rule('#settings-modal'), /safe-area-inset-bottom[\s\S]*--browser-bottom-clearance/);
    assert.match(rule('#settings-modal .settings-modal-content'), /max-height:\s*100%/);
    assert.match(rule('#settings-modal .settings-modal-content'), /display:\s*flex/);
    assert.match(rule('#settings-modal .settings-modal-content'), /flex-direction:\s*column/);
    assert.match(rule('#settings-modal .settings-modal-content'), /overflow:\s*hidden/);
    assert.match(rule('#settings-scroll'), /min-height:\s*0/);
    assert.match(rule('#settings-scroll'), /overflow-y:\s*auto/);
    assert.match(rule('#settings-scroll'), /overscroll-behavior:\s*contain/);
    assert.match(rule('#settings-modal .settings-actions'), /flex-shrink:\s*0/);
    assert.match(rule('#settings-modal .settings-actions'), /flex-wrap:\s*wrap/);
    assert.match(rule('#settings-modal .settings-actions > button'), /min-height:\s*44px/);
    assert.match(rule('#settings-scroll .setting-item'), /flex-wrap:\s*wrap/);
    assert.match(rule('#settings-scroll select'), /max-width:\s*100%/);
});

for (const language of ['cs', 'en']) {
    test(language + ': nastavení lze uložit, zrušit a znovu otevřít nahoře', async () => {
        const h = await boot(language, 'beginner');
        h.el('btn-settings').focus(); h.click('btn-settings');
        assert.equal(h.el('settings-modal').getAttribute('aria-hidden'), 'false');
        assert.equal(h.document.activeElement, h.el('settings-close'));
        assert.equal(h.el('difficulty-level').value, 'beginner');
        h.el('settings-scroll').scrollTop = 800;
        h.el('difficulty-level').value = 'advanced'; h.click('btn-settings-cancel');
        assert.equal(h.context.window.gameSettings.difficultyLevel, 'beginner');
        assert.equal(h.el('settings-modal').getAttribute('aria-hidden'), 'true');
        assert.equal(h.document.activeElement, h.el('btn-settings'));
        h.click('btn-settings');
        assert.equal(h.el('settings-scroll').scrollTop, 0);
        assert.equal(h.el('difficulty-level').value, 'beginner');
        h.el('difficulty-level').value = 'advanced'; h.click('btn-settings-save'); await h.flush();
        assert.equal(h.el('settings-modal').classList.contains('hidden'), true);
        assert.equal(JSON.parse(h.storage.get('husitskeValky_settings')).difficultyLevel, 'advanced');
        assert.equal(h.i18n.getCurrentLanguage(), language);
    });

    for (const difficulty of ['beginner', 'advanced']) {
        test(language + ': nová Nisa respektuje uloženou volbu ' + difficulty, async () => {
            const h = await boot(language, difficulty), game = h.start('nisa_1428', 3);
            const fog = difficulty === 'advanced';
            assert.equal(game.fogOfWar, fog);
            assert.equal(h.SaveGameSystem.read({ automatic: true }).data.fogOfWar, fog);
            const enemies = game.units.filter(u => u.faction !== 'hussites' && u.health > 0);
            const hidden = enemies.filter(u => !game.fogOfWarSystem.isEnemyVisible(u));
            if (fog) assert.ok(hidden.length > 0, 'fog must actually hide enemies, not just set a flag');
            else assert.equal(hidden.length, 0);
            let drawn, minimap;
            game.hexGrid.render = units => { drawn = units; };
            game.view.minimap.render = units => { minimap = units; };
            game.view.render = h.originalRender; game.render();
            assert.ok(drawn && minimap);
            assert.deepEqual(drawn, minimap);
            assert.equal(drawn.filter(u => u.faction !== 'hussites').length, enemies.length - hidden.length);
            for (const unit of hidden) assert.ok(!drawn.includes(unit));
            game.destroy();
        });
    }

    test(language + ': zapnutí mlhy v rozehrané Nise a restart ji znovu nevypnou', async () => {
        const h = await boot(language, 'beginner'), original = h.start('nisa_1428', 3);
        h.click('btn-settings'); h.el('difficulty-level').value = 'advanced';
        h.click('btn-settings-save'); await h.flush();
        assert.equal(original.fogOfWar, true);
        assert.ok(original.units.some(u => u.faction !== 'hussites' && !original.fogOfWarSystem.isEnemyVisible(u)));
        h.click('btn-retry-battle'); h.click('confirm-ok'); await h.flush();
        const restarted = h.context.window.game;
        assert.notEqual(restarted, original);
        assert.equal(restarted.currentScenario.id, 'nisa_1428');
        assert.equal(restarted.fogOfWar, true);
        assert.equal(h.SaveGameSystem.read({ automatic: true }).data.fogOfWar, true);
        restarted.destroy();
    });

    test(language + ': po návratu z nastavení přes pauzu se fokus vrátí do dostupného herního menu', async () => {
        const h = await boot(language), game = h.start('nisa_1428', 3);
        game.setPaused(true); h.el('pause-modal').classList.remove('hidden');
        h.el('btn-pause-settings').focus(); h.click('btn-pause-settings');
        assert.equal(h.el('settings-modal').classList.contains('hidden'), false);
        assert.equal(h.el('pause-modal').classList.contains('hidden'), true);
        assert.equal(h.document.activeElement, h.el('settings-close'));
        h.click('btn-settings-cancel');
        assert.equal(h.document.activeElement, h.el('btn-menu'));
        assert.equal(game.fogOfWar, true); game.destroy();
    });
}

test('Tab zůstane v nastavení a Escape ho zavře bez uložení nebo zásahu do bitvy', async () => {
    const h = await boot(), game = h.start('nisa_1428', 3);
    h.click('btn-settings');
    const controls = ['settings-close', 'settings-scroll', 'difficulty-level', 'btn-settings-save', 'btn-settings-cancel'].map(h.el);
    h.el('settings-modal').querySelectorAll = () => controls;
    const key = (value, shiftKey = false) => {
        const event = new Event('keydown', { cancelable: true }); Object.assign(event, { key: value, shiftKey });
        h.document.dispatchEvent(event); return event;
    };
    controls.at(-1).focus(); assert.equal(key('Tab').defaultPrevented, true);
    assert.equal(h.document.activeElement, controls[0]);
    assert.equal(key('Tab', true).defaultPrevented, true);
    assert.equal(h.document.activeElement, controls.at(-1));
    h.el('difficulty-level').value = 'beginner';
    const snapshot = () => JSON.stringify({ units: game.units.map(u => u.serialize()), turn: game.turnNumber,
        faction: game.currentFaction, fog: game.fogOfWar, events: [...game.processedEvents], stats: game.stats });
    const before = snapshot();
    key('Escape');
    assert.equal(h.el('settings-modal').classList.contains('hidden'), true);
    assert.equal(h.el('settings-modal').getAttribute('aria-hidden'), 'true');
    assert.equal(h.context.window.gameSettings.difficultyLevel, 'advanced');
    assert.equal(snapshot(), before); game.destroy();
});

for (const difficulty of ['beginner', 'advanced']) {
    test('Nisa po obnovení stránky a načtení zachová uložený režim ' + difficulty, async () => {
        const h = await boot('cs', difficulty), game = h.start('nisa_1428', 3);
        game.turnNumber = 2; game.saveGame({ automatic: true }); game.destroy();
        const next = await boot('cs', difficulty, new Map(h.storage));
        next.click('btn-resume-auto');
        const resumed = next.context.window.game;
        assert.equal(resumed.currentScenario.id, 'nisa_1428');
        assert.equal(resumed.turnNumber, 2);
        assert.equal(resumed.fogOfWar, difficulty === 'advanced'); resumed.destroy();
    });
}

test('změna nastavení se uchová po obnovení stránky i pro následující misi', async () => {
    const h = await boot('en', 'beginner');
    h.click('btn-settings'); h.el('difficulty-level').value = 'advanced';
    h.click('btn-settings-save'); await h.flush();
    const next = await boot('en', 'advanced', new Map(h.storage));
    const game = next.start('nisa_1428', 3);
    assert.equal(game.fogOfWar, true); game.destroy();
});

for (const difficulty of ['beginner', 'advanced']) {
    test('potvrzení režimu ' + difficulty + ' v rozehrané Nise aktualizuje bezpečný checkpoint', async () => {
        const opposite = difficulty === 'advanced' ? 'beginner' : 'advanced';
        const h = await boot('cs', opposite), game = h.start('nisa_1428', 3);
        const units = JSON.stringify(game.units.map(u => u.serialize()));
        h.click('btn-settings'); h.el('difficulty-level').value = difficulty;
        h.click('btn-settings-save'); await h.flush();
        assert.equal(game.fogOfWar, difficulty === 'advanced');
        assert.equal(JSON.stringify(game.units.map(u => u.serialize())), units);
        assert.equal(h.SaveGameSystem.read({ automatic: true }).data.fogOfWar, difficulty === 'advanced');
        const storage = new Map(h.storage); game.destroy();
        const next = await boot('cs', difficulty, storage);
        next.click('btn-resume-auto');
        assert.equal(next.context.window.game.fogOfWar, difficulty === 'advanced');
        next.context.window.game.destroy();
    });
}

test('potvrzení mlhy během animace nepřepíše poslední bezpečný checkpoint', async () => {
    const h = await boot('cs', 'beginner'), game = h.start('nisa_1428', 3);
    const checkpoint = h.storage.get(h.SaveGameSystem.AUTO_KEY);
    game.actions.busy = true;
    h.click('btn-settings'); h.el('difficulty-level').value = 'advanced';
    h.click('btn-settings-save'); await h.flush();
    assert.equal(game.fogOfWar, true);
    assert.equal(h.context.window.gameSettings.difficultyLevel, 'advanced');
    assert.equal(h.storage.get(h.SaveGameSystem.AUTO_KEY), checkpoint);
    game.actions.busy = false; game.destroy();
});

test('data misí zůstávají původní; pověst navazuje schváleným bojovým modelem', () => {
    // Captured before implementation, with only the approved legacy flag removed.
    const h = createHarness();
    assert.equal(h.Scenarios.nisa_1428.specialMechanics?.noFogOfWar, undefined);
    assert.equal(digest(h.Scenarios), 'ca838466919a409389273077736e48b1eb224e9830e7d6ae9fa03dd1507322c8');
    // Pozdější změna pouze čtyř bojových modifikátorů je schválená a samostatně
    // ověřená v test-reputation-balance.js, včetně nezměněného získávání/uložení.
    assert.equal(digest(read('js/systems/CampaignProgressSystem.js')), 'a3346487e2792e94f9a2b9421ffade891869e03292219fc6bb2be9ebc73e590d');
});

(async () => {
    let failures = 0;
    for (const { name, run } of tests) {
        try { await run(); console.log('✓ ' + name); }
        catch (error) { failures++; console.error('✗ ' + name); console.error(error); }
    }
    console.log(`${tests.length - failures}/${tests.length} nastavení a mlha války`);
    if (failures) process.exitCode = 1;
})();
