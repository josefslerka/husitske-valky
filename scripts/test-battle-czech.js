#!/usr/bin/env node
const assert = require('node:assert/strict');
const { test } = require('node:test');
const vm = require('node:vm');
const { createLocalizedHarness } = require('./helpers/localized-harness');

const broken = /\{\w+[^{}]*\}|\[object Object\]|undefined|\.\.|\b(?:gameLog|chronicle|scenarios)\./;

test('všech 59 typů má český předmět útoku i tvary sloves', async () => {
    const h = await createLocalizedHarness();
    const types = vm.runInContext('Object.keys(UnitTypes)', h.context);
    const game = h.newGame();
    assert.equal(types.length, 59);
    for (const type of types) {
        const { name } = game.unitFactory.createUnit(type, 1, 1);
        const forms = h.i18n.translations.cs.unitForms[name];
        assert.ok(forms, name);
        assert.ok(['m', 'f', 'n', 'mi', 'pl'].includes(forms[0]), name);
        assert.ok(forms[1].length > 2, name);
        const attack = h.i18n.t('gameLog.destroyed', { attacker: name, defender: name, damage: 5 });
        assert.ok(attack.includes(forms[1] + '!'), attack);
        assert.doesNotMatch(attack, broken);
    }
    for (const [attacker, defender, expected] of [
        ['Rytířská jízda', 'Cepníci', 'Rytířská jízda zničila cepníky!'],
        ['Cepníci', 'Jan Žižka', 'Cepníci zničili Jana Žižku!'],
        ['Polní dělo', 'Rytířská jízda', 'Polní dělo zničilo rytířskou jízdu!'],
        ['Pražské vozy', 'Střelci z ručnic', 'Pražské vozy zničily střelce z ručnic!'],
        ['Bojový vůz', 'Pražští kušníci', 'Bojový vůz zničil pražské kušníky!']
    ]) {
        assert.ok(h.i18n.t('gameLog.destroyed', { attacker, defender, damage: 5 }).startsWith(expected));
    }
    assert.equal(h.i18n.t('gameLog.unitFledBattlefield', { unit: 'Poutníci' }), 'Poutníci uprchli z bojiště!');
    assert.equal(h.i18n.t('gameLog.defensiveStance', { unit: 'Lehká jízda' }), 'Lehká jízda přechází do obrany.');
    game.destroy();
});

test('počty polí, oddílů, vozů a kol včetně nuly a složených číslovek', async () => {
    const { i18n } = await createLocalizedHarness();
    for (const n of [0, 1, 2, 3, 4, 5, 11, 12, 21, 22]) {
        const index = n === 1 ? 0 : [2, 3, 4].includes(n) ? 1 : 2;
        const units = ['oddíl', 'oddíly', 'oddílů'][index];
        const fields = ['pole', 'pole', 'polí'][index];
        const wagons = ['vůz', 'vozy', 'vozů'][index];
        const turns = ['kolo', 'kola', 'kol'][index];
        const text = i18n.t('game.rotation.result', { guards: n, alive: n, minimum: 6 });
        assert.ok(text.includes(n + ' ' + fields), text);
        assert.ok(text.includes(n + ' ' + units), text);
        assert.ok(i18n.t('game.line.result', { alive: 8, minimum: 8, wagons: n, minWagons: 5 }).includes(n + ' ' + wagons));
        assert.ok(i18n.t('gameLog.choralRemaining', { turns: n }).endsWith(n + ' ' + turns + '.'));
        assert.ok(i18n.t('gameLog.autoDefend', { count: n }).includes(n + ' ' + units));
    }
    assert.equal(i18n.t('gameLog.victoryCapturePosition', { count: 3 }), 'Vítězství! Obsadili jste 3 pozice.');
});

test('skutečný výstřel houfnice rozliší původní cíl, zničený a zasažený sousední oddíl', async () => {
    for (const lang of ['cs', 'en']) {
        const h = await createLocalizedHarness(lang), g = h.newGame();
        const unit = (type, x, y) => g.unitFactory.createUnit(type, x, y);
        const gun = unit('HOUFNICE', 4, 5), target = unit('TEZKY_RYTIR', 6, 5);
        const pikes = unit('KOPINICI', 6, 6), bows = unit('LUCISTNICI', 7, 5);
        bows.health = 1;
        g.units = [gun, target, pikes, bows];
        for (const u of g.units) g.hexGrid.setTerrain(u.col, u.row, 'plains');
        const action = g.combatSystem.performAttack(gun, target);
        await h.advance(4500);
        assert.equal(await action, true);
        assert.ok(bows.health <= 0);
        assert.ok(pikes.health > 0 && pikes.health < pikes.maxHealth);
        const log = g.log.map(line => line.message).join('\n');
        assert.doesNotMatch(log, broken);
        if (lang === 'cs') {
            assert.match(log, /Výstřel na rytířskou jízdu zničil i lučištníky/);
            assert.match(log, /Výstřel na rytířskou jízdu zasáhl i kopiníky/);
        } else {
            assert.ok(log.includes(bows.name + ' next to ' + target.name));
            assert.ok(log.includes(pikes.name + ' next to ' + target.name));
        }
        g.destroy();
    }
});

test('Sion v osmém kole správně pojmenuje postiženou stranu v hlášení i detailu oddílu', async () => {
    const h = await createLocalizedHarness('cs', { browserView: true });
    const g = h.newGame('sion_1437');
    const before = new Map(g.units.map(u => [u, u.attack]));
    g.turnNumber = 8;
    g.updatePhase();
    g.checkPhaseEvents();
    g.checkPhaseEvents();
    for (const [u, attack] of before) {
        assert.equal(u.attack, u.faction === 'hussites' ? Math.max(1, attack - 5) : attack);
        assert.ok(g.view.tooltip.contentForHex(u).includes(g.factionLabel(u.faction)));
    }
    assert.equal(g.log.filter(line => /Obránci Sionu.*−5/.test(line.message)).length, 1);
    assert.doesNotMatch(g.log.map(l => l.message).join('\n'), /Křižáci/);
    await h.i18n.setLanguage('en');
    assert.equal(g.factionLabel('crusaders'), 'Royal army');
    g.destroy();
});

test('Most po splnění úkolu oznamuje výsledek, porážku obránců líčí Pražané mimo Kroniku', async () => {
    const h = await createLocalizedHarness();
    const g = h.newGame('catholic_most_1421');
    assert.ok(g.log.some(l => l.message.includes('Mostečtí a Míšeňané')));
    const system = g.victoryConditionsSystem;
    const [castle] = system.getDefeatObjectiveProgress();
    assert.match(castle.description, /obě červená pole Hněvína/);
    assert.match(castle.short, /Hněvína/);
    const [relief] = system.getDualObjectiveProgress();
    assert.match(system.heldObjectiveResult([relief]), /^Vítězství! Udrželi jste obě pole u brány 2 tahy.*Fridrich/);
    g.showVictory('hussites');
    assert.match(g.view.result.message, /Sláva budiž pražské obci/);
    assert.doesNotMatch(g.view.result.message, /zahnali je od města/);
    assert.equal(h.ChronicleSystem.getEntries().length, 0);
    g.destroy();
});

test('vítězný hlas pro každou bitvu, pramenná kritika a export v obou jazycích', async () => {
    const h = await createLocalizedHarness(), cs = h.ChronicleSystem, view = h.ChronicleView;
    const battles = h.ScenarioManager.getScenarioList();
    for (const lang of ['cs', 'en']) {
        await h.i18n.setLanguage(lang);
        const victories = h.i18n.translations[lang].chronicle.victories;
        assert.equal(Object.keys(victories).length, 18);
        assert.equal(new Set(Object.values(victories)).size, 18);
        for (const { id } of battles) {
            for (const result of ['victory', 'defeat']) {
                const entry = { scenarioId: id, result, turns: 5, playerTotal: 15, playerLosses: 0,
                    narrative: { version: 1, victoryVariant: null, unitState: null } };
                const voice = cs.generateText(entry);
                assert.ok(voice.length > 40, id);
                assert.doesNotMatch(voice, /herní (rekonstrukce|volb)|archeolog|káčířský|na Na Běhání|\. nepřátel/i);
                if (result === 'victory') {
                    assert.ok(voice.startsWith(victories[id]), id);
                    assert.ok(h.i18n.t('chronicle.victoryNoLosses').some(line => voice.endsWith(line)));
                }
                for (const html of [view.renderEntries([entry]), view.exportDocument([entry])]) {
                    assert.ok(html.includes(view.escape(voice)));
                    assert.doesNotMatch(html, broken);
                    if (id === 'sion_1437') {
                        const comment = view.escape(h.i18n.t('enemyChronicles.sion.counterText'));
                        assert.ok(html.indexOf(comment) > html.indexOf('<details'));
                        assert.equal(html.split(comment).length, 2);
                    }
                }
            }
        }
    }
    await h.i18n.setLanguage('cs');
    const victory = { scenarioId: 'most_1421', result: 'victory', playerTotal: 20 };
    for (const [losses, wording] of [[0, 'jediný houf'], [1, 'jediný houf'], [6, 'dva houfy'],
        [9, 'tři houfy'], [12, 'čtyři houfy'], [15, 'pět houfů']]) {
        const entry = { ...victory, playerLosses: losses };
        assert.ok(cs.generateText(entry).includes(wording), wording);
        assert.ok(cs.truthText(entry).includes(losses + ' z 20'));
    }
    for (const [id, variants] of Object.entries(h.i18n.translations.cs.chronicle.variants)) {
        for (const [variant, text] of Object.entries(variants)) {
            const entry = { ...victory, scenarioId: id };
            if (variant !== 'legacy') entry.narrative = { version: 1, victoryVariant: variant, unitState: null };
            const html = view.exportDocument([entry]);
            assert.ok(html.includes(view.escape(text)), variant);
        }
    }
});

test('zakončení kronikáře jsou pestrá, ale stejný výsledek má vždy týž text', async () => {
    const h = await createLocalizedHarness(), cs = h.ChronicleSystem;
    for (const lang of ['cs', 'en']) {
        await h.i18n.setLanguage(lang);
        for (const playerLosses of [0, 1, 6, 15]) {
            const endings = new Set();
            for (let turns = 1; turns <= 4; turns++) {
                const entry = { scenarioId: 'most_1421', result: 'victory', turns, playerTotal: 20,
                    playerLosses, enemyTotal: 20, enemyLosses: 11 };
                const text = cs.generateText(entry);
                assert.equal(cs.generateText({ ...entry }), text);
                assert.doesNotMatch(text, broken);
                assert.ok(h.ChronicleView.exportDocument([entry]).includes(h.ChronicleView.escape(text)));
                if (lang === 'cs' && playerLosses === 6) assert.match(text, /dva houfy/);
                if (lang === 'cs' && playerLosses === 15) assert.match(text, /pět houfů/);
                endings.add(text.split('. ').at(-1));
            }
            assert.equal(endings.size, 4);
        }
    }
});
