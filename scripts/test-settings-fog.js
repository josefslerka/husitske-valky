#!/usr/bin/env node
const assert = require('node:assert/strict');
const crypto = require('node:crypto');
const fs = require('node:fs');
const path = require('node:path');
const { createHarness } = require('./helpers/game-harness');
const { createLocalizedHarness } = require('./helpers/localized-harness');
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

test('Nisa ukáže jen spatřené nepřátele a pohyb mimo dohled se nedostane do deníku', async () => {
    const h = await boot('cs', 'advanced');
    const count = h.document.createElement('span');
    h.el('crusader-section').querySelector = selector => selector === '.faction-count' ? count : null;
    const game = h.start('nisa_1428', 3);
    const enemies = game.getEnemyUnits(game.playerFaction);
    const visible = enemies.filter(unit => game.fogOfWarSystem.isEnemyVisible(unit));
    const list = h.el('crusader-units');
    assert.ok(visible.length > 0 && visible.length < enemies.length);
    assert.equal(list.children.length, visible.length);
    assert.equal(count.textContent, h.i18n.t('fogReports.visible', { count: visible.length }));
    assert.equal(h.el('crusader-morale').style.display, 'none');
    assert.equal(h.el('hussite-units').children.length, game.getUnitsOfFaction(game.playerFaction).length);

    const hidden = game.getUnitAt(11, 5);
    hidden.name = 'Skrytí kopiníci';
    assert.equal(game.fogOfWarSystem.isEnemyVisible(hidden), false);
    assert.equal(game.fogOfWarSystem.isHexVisible(11, 4), false);
    game.exploredHexes.add('11,4');
    game.currentFaction = game.aiFaction;
    game.clearLog();
    const action = h.AI.executeAction(game, hidden, { type: 'move', col: 11, row: 4 });
    await h.advance(1000); await action;
    assert.equal(game.getUnitAt(11, 4), hidden);
    assert.equal(game.log.length, 0);
    assert.equal(h.el('game-log').children.length, 0);
    assert.ok(list.children.every(row => !row.innerHTML.includes(hidden.name)));

    game.fogOfWar = false; game.render();
    assert.equal(list.children.length, enemies.length);
    assert.equal(count.textContent, enemies.length + '/' + enemies.length);
    assert.ok(list.children.some(row => row.innerHTML.includes(hidden.name)));
    assert.equal(h.el('crusader-morale').style.display, '');
    hidden.resetTurn();
    const returning = h.AI.executeAction(game, hidden, { type: 'move', col: 11, row: 5 });
    await h.advance(1000); await returning;
    const message = h.i18n.t('gameLog.moved', { unit: hidden.name, oldCol: 11, oldRow: 4, col: 11, row: 5 });
    assert.ok(game.log.some(entry => entry.message === message));
    game.destroy();
});

test('u katolického Mostu mlha filtruje husitskou stranu přehledu', () => {
    const h = createHarness({ browserView: true }), game = h.newGame('catholic_most_1421');
    game.fogOfWar = true; game.render();
    const besiegers = game.getUnitsOfFaction('hussites');
    const inSight = besiegers.filter(unit => game.fogOfWarSystem.isEnemyVisible(unit));
    assert.ok(inSight.length > 0 && inSight.length < besiegers.length);
    assert.equal(h.document.getElementById('hussite-units').children.length, inSight.length);
    assert.equal(h.document.getElementById('crusader-units').children.length, game.getUnitsOfFaction('crusaders').length);
    assert.equal(h.document.getElementById('hussite-morale').style.display, 'none');
    assert.equal(h.document.getElementById('crusader-morale').style.display, '');
    game.destroy();
});

for (const language of ['cs', 'en']) {
    test(language + ': překročení hranice dohledu zveřejní jen viditelný konec přesunu', async () => {
        const h = await createLocalizedHarness(language, { browserView: true }), game = h.newGame();
        for (const hex of game.hexGrid.hexes.values()) hex.terrain = 'plains';
        const observer = game.unitFactory.createUnit('CEPNICI', 3, 4);
        const enemy = game.unitFactory.createUnit('KOPINICI', 7, 4);
        game.units = [observer, enemy];
        game.fogOfWar = true; game.currentFaction = game.aiFaction; game.render();
        const roster = h.document.getElementById('crusader-units');
        const move = async (unit, col) => {
            const action = game.moveUnit(unit, col, 4);
            await h.advance(1000); assert.equal(await action, true);
        };
        for (const [col, key, count] of [[6, 'spotted', 1], [7, 'lastSeen', 0]]) {
            game.clearLog(); enemy.resetTurn();
            await move(enemy, col);
            assert.equal(roster.children.length, count);
            assert.deepEqual(Array.from(game.log, line => line.message),
                [h.i18n.t('fogReports.' + key, { unit: enemy.name, col: 6, row: 4 })]);
        }
        game.currentFaction = game.playerFaction;
        await move(observer, 4);
        assert.equal(roster.children.length, 1);
        game.undoLastMove();
        assert.equal(roster.children.length, 0);
        game.destroy();
    });
}

test('skrytý zvěd na viditelném kopci ani střelec v lese se neprozradí svou akcí', async () => {
    const h = await createLocalizedHarness('cs', { browserView: true }), game = h.newGame();
    for (const hex of game.hexGrid.hexes.values()) hex.terrain = 'plains';
    const player = game.unitFactory.createUnit('CEPNICI', 3, 4);
    const scout = game.unitFactory.createUnit('ZVED_KRIZACI', 6, 4);
    const shooter = game.unitFactory.createUnit('KUSNICI', 3, 7);
    game.hexGrid.setTerrain(6, 4, 'hills'); game.hexGrid.setTerrain(3, 7, 'forest');
    game.units = [player, scout, shooter];
    game.fogOfWar = true; game.currentFaction = game.aiFaction; game.render(); game.clearLog();
    assert.ok(game.fogOfWarSystem.isHexVisible(scout.col, scout.row));
    assert.equal(game.fogOfWarSystem.isEnemyVisible(scout), false);
    assert.equal(game.fogOfWarSystem.isEnemyVisible(shooter), false);
    await h.AI.executeAction(game, scout, { type: 'defend' });
    assert.equal(h.document.getElementById('crusader-units').children.length, 0);
    assert.equal(game.log.length, 0);
    const health = player.health;
    const attack = h.AI.executeAction(game, shooter, { type: 'attack', target: player });
    await h.advance(1000); await attack;
    assert.ok(player.health < health);
    const reports = Array.from(game.log, entry => entry.message);
    assert.ok(reports.includes(h.i18n.t('fogReports.hit', { unit: player.name, damage: health - player.health, health: player.health })));
    assert.ok(reports.every(text => !text.includes(shooter.name) && !text.includes(scout.name)));
    game.destroy();
});

test('kontrola scénářů po úpravě čtyř dalších bitev a neutrální pověsti u Nisy', () => {
    const h = createHarness();
    assert.equal(h.Scenarios.nisa_1428.specialMechanics?.noFogOfWar, undefined);
    assert.equal(digest(h.Scenarios), '133d1652edade2c4a90713b42f84bba5795ebc76648ac2e6c7cb523fb936a2d3');
    for (const reputation of [0, 50, 100]) {
        assert.equal(h.CampaignProgressSystem.getStartingMoraleModifier('nisa_1428', reputation), 0);
    }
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
