#!/usr/bin/env node
const assert = require('node:assert/strict');
const crypto = require('node:crypto');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const { createHarness } = require('./helpers/game-harness');
const { createLocalizedHarness } = require('./helpers/localized-harness');
const { menuHarness } = require('./helpers/menu-harness');
const read = file => fs.readFileSync(path.join(__dirname, '..', file), 'utf8');
const digest = value => crypto.createHash('sha256').update(JSON.stringify(value)).digest('hex');
const plain = value => JSON.parse(JSON.stringify(value));
const tests = [], test = (name, run) => tests.push({ name, run });
const affected = ['tachov_1427', 'domazlice_1431'];
const reputations = [0, 20, 50, 75, 100];
const copyKeys = ['scope', 'rulesTitle', 'startingMorale', 'otherEffects', 'lowImpact', 'mediumImpact', 'highImpact'];

function fixture(id = 'tachov_1427', reputation = 100) {
    const h = createHarness(), system = h.CampaignProgressSystem;
    const progress = system._emptyProgress(); progress.reputation = reputation; system.save(progress);
    const rawProgress = h.storage.get(system.STORAGE_KEY);
    const game = h.newGame(id);
    const enemies = () => game.units.filter(u => u.faction === 'crusaders' && u.health > 0);
    return { h, game, system, rawProgress, enemies };
}

test('počáteční modifikátor je postupný, omezený na ±5 a neutrální při 50', () => {
    const system = createHarness().CampaignProgressSystem;
    for (const id of affected) {
        for (const [reputation, expected] of [[0, 5], [20, 3], [35, 2], [50, 0], [70, -2], [75, -2], [80, -3], [100, -5]]) {
            assert.equal(system.getStartingMoraleModifier(id, reputation), expected, id + ':' + reputation);
        }
        let previous = 5;
        for (let reputation = 0; reputation <= 100; reputation++) {
            const modifier = system.getStartingMoraleModifier(id, reputation);
            assert.ok(Number.isInteger(modifier) && modifier >= -5 && modifier <= 5);
            assert.ok(modifier <= previous); previous = modifier;
        }
    }
});

test('pověst už nenásobí morální náraz chorálu ani jiné předané základní hodnoty', () => {
    const system = createHarness().CampaignProgressSystem;
    for (const id of affected) for (const reputation of reputations) for (const base of [4, 8, 11]) {
        assert.equal(system.getChoralMoraleDamage(id, base, reputation), base);
    }
});

test('úroveň scénářové paniky se při žádné pověsti nezvyšuje ani nesnižuje', () => {
    const system = createHarness().CampaignProgressSystem;
    for (const id of affected) for (const reputation of reputations) for (const level of [1, 2, 3]) {
        assert.equal(system.adjustPanicLevel(level, id, reputation), level);
    }
});

test('skriptovaný útěk má u obou misí vždy 75 %, mimo ně původních 100 %', () => {
    const h = createHarness(), system = h.CampaignProgressSystem;
    for (const id of Object.keys(h.Scenarios)) for (const reputation of reputations) {
        assert.equal(system.getRoutFraction(id, reputation), affected.includes(id) ? 0.75 : 1);
    }
    assert.equal(system.getRoutFraction(undefined, 100), 1);
});

test('výchozí hodnoty, výpočet odměn a odemykání mají původní implementaci', () => {
    const h = createHarness(), allowed = new Set([
        'getStartingMoraleModifier', 'adjustPanicLevel', 'getRoutFraction', 'getChoralMoraleDamage',
        'load', 'recordBattle'
    ]);
    const stable = Object.fromEntries(Object.entries(h.CampaignProgressSystem).filter(([key]) => !allowed.has(key))
        .map(([key, value]) => [key, typeof value === 'function' ? value.toString()
            : value instanceof h.context.Set ? [...value] : value]));
    // Otisk původní verze bez modifikátorů a metod zápisu, jejichž selhání a obnovu ověřuje test-campaign-results.
    assert.equal(digest(stable), '1441b2da45c6d9db226047fc2a235122759a6fcc4b92b3046982870af32ed593');
});

test('576 kombinací výsledků zachovává původní příspěvek k pověsti', () => {
    const h = createHarness(), system = h.CampaignProgressSystem;
    const matrix = Object.keys(h.Scenarios).flatMap(scenarioId => ['victory', 'defeat'].flatMap(result =>
        [0, .2, .21, .8].flatMap(lossRatio => [1, 7, 8, 10].map(turns => [scenarioId, result, lossRatio, turns,
            system._resultContribution({ scenarioId, result, lossRatio, turns, maxTurns: 10 })]))));
    assert.equal(matrix.length, 576);
    assert.equal(digest(matrix), '7fcec85f4ec0da52cb82b0598b643243af8a39d0bc56ee84b7a8f8a7fe56d262');
});

for (const id of affected) {
    test(id + ': skutečný start mění jen počáteční morálku nepřítele, ne uloženou pověst', () => {
        for (const reputation of reputations) {
            const f = fixture(id, reputation), base = id === 'tachov_1427' ? 40 : 65;
            const modifier = f.system.getStartingMoraleModifier(id, reputation);
            assert.ok(f.enemies().length > 0);
            assert.ok(f.enemies().every(u => u.morale === Math.min(u.maxMorale, base + modifier)));
            assert.equal(f.game.campaignReputation, reputation);
            assert.equal(f.h.storage.get(f.system.STORAGE_KEY), f.rawProgress);
            assert.equal(f.system.getReputation(), reputation); f.game.destroy();
        }
    });

    test(id + ': skutečný chorál má při všech pověstech stejný náraz 8 bodů', () => {
        for (const reputation of reputations) {
            const f = fixture(id, reputation);
            f.enemies().forEach(u => { u.morale = 60; });
            const attack = f.enemies().map(u => u.attack);
            assert.equal(f.game.applyChoralShock(), 0);
            assert.ok(f.enemies().every(u => u.morale === 52));
            assert.deepEqual(f.enemies().map(u => u.attack), attack);
            assert.equal(f.h.storage.get(f.system.STORAGE_KEY), f.rawProgress); f.game.destroy();
        }
    });

    test(id + ': skutečné události paniky zachovají scénářovou úroveň a spotřebu RNG', () => {
        for (const reputation of reputations) for (const level of [1, 2, 3]) {
            const f = fixture(id, reputation), before = f.enemies().map(u => u.attack);
            let calls = 0; f.h.context.Math.random = () => { calls++; return 0; };
            f.game.processEvent({ type: 'panic', faction: 'crusaders', level });
            assert.deepEqual(f.enemies().map(u => u.attack), before.map(attack => Math.max(1, attack - level * 5)));
            assert.equal(calls, level === 3 ? f.enemies().length : 0);
            assert.ok(f.enemies().every(u => u.isRouting === (level === 3)));
            f.game.destroy();
        }
    });

    test(id + ': skutečný hromadný útěk zaokrouhluje 75 % nahoru a nespotřebuje RNG', () => {
        for (const reputation of reputations) for (const count of [1, 2, 4, 5, 28]) {
            const f = fixture(id, reputation), enemies = f.enemies().slice(0, count);
            assert.equal(enemies.length, count);
            f.game.units = [...f.game.units.filter(u => u.faction === 'hussites'), ...enemies];
            f.h.context.Math.random = () => { throw new Error('rout does not roll dice'); };
            f.game.processEvent({ type: 'rout', faction: 'crusaders' });
            assert.equal(enemies.filter(u => u.isRouting).length, Math.ceil(count * 0.75));
            assert.equal(f.game.moraleBroken, true); f.game.destroy();
        }
    });

    test(id + ': staré savy v1–v4 nepřepočítají pověst, dosavadní morálku, útok ani prchání', () => {
        for (const reputation of [0, 50, 100]) for (const version of [1, 2, 3, 4]) {
            const f = fixture(id, reputation), enemy = f.enemies()[0];
            // Deliberately old combat values: loading must not rebuild them from new modifiers.
            enemy.morale = 12; enemy.attack = 5; enemy.isRouting = true;
            f.game.turnNumber = 4; assert.equal(f.game.saveGame(), true);
            const data = JSON.parse(f.h.storage.get(f.h.SaveGameSystem.STORAGE_KEY)); data.version = version;
            const raw = JSON.stringify(data); f.h.storage.set(f.h.SaveGameSystem.STORAGE_KEY, raw);
            const restored = f.h.SaveGameSystem.load(f.h.document.getElementById('game-canvas'), f.game);
            assert.equal(restored.campaignReputation, reputation);
            assert.equal(restored.turnNumber, 4);
            assert.deepEqual(plain(restored.units.map(u => u.serialize())), data.units);
            assert.equal(f.h.storage.get(f.system.STORAGE_KEY), f.rawProgress);
            assert.equal(f.h.storage.get(f.h.SaveGameSystem.STORAGE_KEY), raw); restored.destroy();
        }
    });
}

test('chorál na začátku Tachova při pověsti 100 už sám nevyvolá okamžitý útěk', () => {
    const f = fixture('tachov_1427', 100);
    assert.ok(f.enemies().every(u => u.morale === 35));
    let calls = 0; f.h.context.Math.random = () => { calls++; return 0; };
    assert.equal(f.game.applyChoralShock(), 0);
    assert.ok(f.enemies().every(u => u.morale === 27 && !u.isRouting));
    assert.equal(calls, 0); f.game.destroy();
});

test('ostatních 16 misí a rychlá bitva nemají žádný nový reputační modifikátor', () => {
    const h = createHarness(), system = h.CampaignProgressSystem;
    for (const id of [...Object.keys(h.Scenarios).filter(id => !affected.includes(id)), undefined]) {
        for (const reputation of reputations) {
            assert.equal(system.getStartingMoraleModifier(id, reputation), 0);
            assert.equal(system.adjustPanicLevel(2, id, reputation), 2);
            assert.equal(system.getChoralMoraleDamage(id, 8, reputation), 8);
            assert.equal(system.getRoutFraction(id, reputation), 1);
        }
    }
});

test('otisk 18 misí po úpravě čtyř dalších bitev, pravidla pověsti beze změny', () => {
    assert.equal(digest(createHarness().Scenarios), '133d1652edade2c4a90713b42f84bba5795ebc76648ac2e6c7cb523fb936a2d3');
    const files = ['js/data/campaign.js', 'js/entities/Unit.js', 'js/entities/UnitFactory.js', 'js/systems/CombatSystem.js'];
    // Výchozí chování nově zobecněných systémů chrání skutečné tahy všech
    // 18 misí v test-catholic-most.js. Otisk zahrnuje filtrování bojových hlášení podle dohledu.
    assert.equal(digest(Object.fromEntries(files.map(file => [file, read(file)]))),
        '53fac328853495e0ba6dd1f889e0f7ba325509b7aa33981c49e4bc69b168073b');
});

for (const language of ['cs', 'en']) {
    test(language + ': popis je vidět u pověsti i v pravidlech, změna jazyka nepřepíše postup', async () => {
        const h = await menuHarness(language, h => {
            const progress = h.CampaignProgressSystem._emptyProgress(); progress.reputation = 100;
            h.CampaignProgressSystem.save(progress); h.originalProgress = h.storage.get(h.CampaignProgressSystem.STORAGE_KEY);
            const scope = h.document.getElementById('campaign-reputation-scope');
            scope.setAttribute('data-i18n', 'campaign.reputation.scope');
            const query = h.document.querySelectorAll.bind(h.document);
            h.document.querySelectorAll = selector => selector === '[data-i18n]' ? [scope] : query(selector);
        });
        vm.runInContext(read('js/i18n/encyclopediaRenderer.js'), h.context);
        h.document.getElementById('btn-new-campaign').dispatchEvent(new Event('click'));
        for (const current of [language, language === 'cs' ? 'en' : 'cs']) {
            await h.i18n.setLanguage(current); h.context.renderRulesTab();
            assert.equal(h.document.getElementById('campaign-reputation-value').textContent, 100);
            assert.equal(h.document.getElementById('campaign-reputation-scope').textContent, h.i18n.t('campaign.reputation.scope'));
            const html = h.document.getElementById('tab-rules').innerHTML;
            for (const key of ['rulesTitle', 'startingMorale', 'otherEffects']) {
                const text = h.i18n.t('campaign.reputation.' + key);
                assert.ok(h.i18n.hasTranslation('campaign.reputation.' + key));
                assert.ok(html.includes(text)); assert.doesNotMatch(text, /\{\w+\}/);
            }
            const starting = h.i18n.t('campaign.reputation.startingMorale');
            for (const number of ['0', '5', '50', '100']) assert.ok(starting.includes(number));
            assert.match(starting, /Tachov/); assert.match(starting, /Domažlic/);
            assert.match(h.i18n.t('campaign.reputation.otherEffects'), /8/);
            assert.match(h.i18n.t('campaign.reputation.otherEffects'), /75\s*%/);
            assert.doesNotMatch(h.i18n.t('campaign.reputation.highImpact'), /lámou už při přiblížení|begin to break at your approach/);
            assert.equal(h.storage.get(h.CampaignProgressSystem.STORAGE_KEY), h.originalProgress);
        }
    });

    test(language + ': otisk textů mimo pověst po jazykové úpravě pokynů a pravidel', () => {
        const expected = { cs: '176af09849e662d5a8b07a2f980a400e5a0416641483364afb768ec497dc17b5', en: 'd2112e89378670596a841df148c5d61927d7702ae2b9bcd754e0547712643974' };
        const locale = JSON.parse(read('js/i18n/locales/' + language + '.json'));
        // Samostatný výcvik přidal pouze vlastní prostor lokalizačních klíčů.
        delete locale.training;
        // Číslo a datum vydání kontroluje test-first-experience.js napříč oběma jazyky.
        delete locale.menu.version;
        delete locale.standalone;
        delete locale.gameover.saveFailure;
        delete locale.fogReports;
        delete locale.scenarios.catholic_most_1421;
        delete locale.history.scenarios.catholic_most_1421;
        for (const key of copyKeys) delete locale.campaign.reputation[key];
        assert.equal(digest(locale), expected[language]);
    });
}

test('stručná vysvětlivka má vlastní řádek a pravidla používají stejný CS/EN zdroj', () => {
    const html = read('index.html'), css = read('styles/campaign.css');
    assert.match(html, /id="campaign-reputation-scope"[^>]*data-i18n="campaign.reputation.scope"/);
    for (const key of ['rulesTitle', 'startingMorale', 'otherEffects']) {
        assert.ok(html.includes('data-i18n="campaign.reputation.' + key + '"'));
    }
    assert.match(css, /#mission-modal #campaign-reputation-scope\s*\{[^}]*grid-column:\s*1\s*\/\s*-1/s);
    assert.match(css, /#mission-modal #campaign-reputation-scope\s*\{[^}]*overflow-wrap:\s*anywhere/s);
});

test('upravené texty, pravidla, reputační systém a styly mají nové klíče cache', () => {
    const html = read('index.html');
    assert.match(html, /CampaignProgressSystem\.js\?v=8\.13/);
    assert.match(html, /encyclopediaRenderer\.js\?v=8\.36/);
    assert.match(html, /i18n\.js\?v=8\.74/);
    assert.match(read('js/i18n/i18n.js'), /locales\/\$\{lang\}\.json\?v=8\.73/);
    assert.match(read('style.css'), /campaign\.css\?v=8\.22/);
});

(async () => {
    let failures = 0;
    for (const { name, run } of tests) {
        try { await run(); console.log('✓ ' + name); }
        catch (error) { failures++; console.error('✗ ' + name + '\n' + error.stack); }
    }
    console.log(`${tests.length - failures}/${tests.length} testů omezeného vlivu pověsti`);
    if (failures) process.exitCode = 1;
})();
