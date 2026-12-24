#!/usr/bin/env node
const assert = require('node:assert/strict');
const crypto = require('node:crypto');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const { createLocalizedHarness } = require('./helpers/localized-harness');
const read = file => fs.readFileSync(path.join(__dirname, '..', file), 'utf8');
const plain = value => JSON.parse(JSON.stringify(value));
const digest = value => crypto.createHash('sha256').update(JSON.stringify(value)).digest('hex');
const audit = JSON.parse(read('docs/commander-review.json'));
const types = [
    'PROKOP_HOLY', 'JAN_ZELIVSKY', 'VACLAV_KORANDA', 'ZATECKY_HEJTMAN', 'JAN_ROHAC',
    'FRIDRICH_MISNENSKY', 'ZIKMUND', 'FILIPPO_SCOLARI', 'HEINRICH_ISENBURG',
    'ERKINGER_SEINSHEIM', 'FRIDRICH_SASKY', 'BOSO_VITZTHUM', 'VILEM_SVIHOVSKY',
    'HYNEK_NEKMIRE', 'HYNEK_KRUSINA', 'JINDRICH_PLUMOV', 'CENEK_VARTENBERK',
    'ARNOST_FLASKA', 'JINDRICH_BERKA', 'JAN_HVEZDA'
];
const fields = ['description', 'equipment', 'origin', 'historicalNote'];
const card = (h, type) => h.document.getElementById('help-units-list').children.find(el => el.dataset.unitType === type);
const tests = [];
const test = (name, run) => tests.push({ name, run });

for (const language of ['cs', 'en']) {
    test(language + ': všech 20 karet má vlastní překlad a shodný český základ', async () => {
        const h = await createLocalizedHarness(language);
        const { UnitTypes: units, getLocalizedUnit: localize } = vm.runInContext('({UnitTypes, getLocalizedUnit})', h.context);
        for (const type of types) {
            const translated = h.i18n.translations[language].units[type];
            assert.equal(units[type].unitClass, 'commander', type);
            assert.ok(translated?.description, type);
            assert.deepEqual(Object.keys(translated.lore), fields, type);
            assert.equal(units[type].description, h.i18n.translations.cs.units[type].description, type);
            assert.deepEqual(plain(units[type].lore), h.i18n.translations.cs.units[type].lore, type);
            assert.equal(localize(type, units[type]).description, translated.description, type);
            assert.deepEqual(plain(localize(type, units[type]).lore), translated.lore, type);
            for (const field of fields) {
                const key = 'units.' + type + '.lore.' + field;
                assert.ok(Object.hasOwn(translated.lore, field), key); // Not a Czech fallback in EN.
                assert.ok(h.i18n.hasTranslation(key), key);
                assert.equal(h.i18n.t(key), translated.lore[field], key);
                assert.ok(translated.lore[field].length > 10, key);
            }
        }
    });

    test(language + ': encyklopedie vykreslí všechny nové texty, odkazy a druhy zdrojů', async () => {
        const h = await createLocalizedHarness(language);
        vm.runInContext(read('js/ui/main.js'), h.context);
        h.context.populateHelpUnits(null);
        const { HistoricalSources: sources, HistoricalNotesView: view } = vm.runInContext('({HistoricalSources, HistoricalNotesView})', h.context);
        for (const type of types) {
            const html = card(h, type)?.children[2].innerHTML;
            assert.ok(html, type);
            assert.doesNotMatch(html, /undefined|<blockquote|class="lore-quote"|units\.[A-Z_]+\.lore\./, type);
            for (const field of fields) {
                assert.ok(html.includes(view.escape(h.i18n.t('units.' + type + '.lore.' + field))), type + '.' + field);
            }
            assert.ok(html.includes(h.i18n.t('help.unitReading')), type);
            for (const id of sources.units[type]) {
                assert.ok(html.includes(view.escape(sources.catalog[id].url)), type + ' -> ' + id);
                assert.ok(html.includes(h.i18n.t('history.sourceKinds.' + sources.catalog[id].kind)), id);
            }
        }
    });

    test(language + ': opravená fakta a rozlišení obou Fridrichů se nevracejí', async () => {
        const h = await createLocalizedHarness(language);
        const lore = (type, field) => h.i18n.t('units.' + type + '.lore.' + field);
        const full = type => JSON.stringify(h.i18n.translations[language].units[type]);
        assert.match(lore('JAN_ROHAC', 'description'), /1380/);
        assert.doesNotMatch(lore('JAN_ROHAC', 'description'), /1400/);
        assert.match(lore('JAN_ROHAC', 'origin'), /Benešovic/);
        assert.match(lore('FRIDRICH_MISNENSKY', 'description'), /IV/);
        assert.match(lore('FRIDRICH_MISNENSKY', 'description'), / I[. ]/);
        assert.match(lore('FRIDRICH_MISNENSKY', 'historicalNote'), language === 'cs' ? /téhož člověka/ : /same man/);
        assert.match(lore('FRIDRICH_SASKY', 'description'), language === 'cs' ? /téhož Fridricha/ : /same Friedrich/);
        assert.match(lore('FRIDRICH_SASKY', 'historicalNote'), language === 'cs' ? /osobně neúčastnil/ : /did not take part.*in person/);
        assert.doesNotMatch(full('FRIDRICH_MISNENSKY'), /1918/);
        assert.doesNotMatch(full('FRIDRICH_SASKY'), /70.?000|25.?000|15.?000/);
        assert.match(lore('ARNOST_FLASKA', 'historicalNote'), /1439/);
        assert.doesNotMatch(h.i18n.t('units.ARNOST_FLASKA.description'), /Padl|Fell/);
        assert.match(lore('FILIPPO_SCOLARI', 'historicalNote'), language === 'cs' ? /solnou komoru/ : /salt chamber/);
        assert.doesNotMatch(full('FILIPPO_SCOLARI'), /zlat.{0,8}dol|gold mines/);
        assert.match(lore('ZIKMUND', 'origin'), language === 'cs' ? /Norimberk/ : /Nuremberg/);
        assert.match(lore('ZIKMUND', 'historicalNote'), /1420/);
        assert.match(lore('ZIKMUND', 'historicalNote'), /1433/);
        assert.match(lore('ZIKMUND', 'historicalNote'), /1436/);
        assert.match(lore('VILEM_SVIHOVSKY', 'historicalNote'), /1466/);
        assert.doesNotMatch(full('HYNEK_KRUSINA'), /25letý|25.year.old|1395/);
    });

    test(language + ': nejistá identita, herní role a kronikářské vyprávění zůstávají přiznané', async () => {
        const h = await createLocalizedHarness(language);
        const lore = (type, field) => h.i18n.t('units.' + type + '.lore.' + field);
        assert.match(lore('ZATECKY_HEJTMAN', 'description'), language === 'cs' ? /herní postava/ : /represents.*not the biography/);
        assert.match(lore('JINDRICH_BERKA', 'description'), language === 'cs' ? /není uzavřené/ : /remains unresolved/);
        assert.match(lore('JINDRICH_BERKA', 'historicalNote'), language === 'cs' ? /sama nedokládá/ : /does not itself establish/);
        assert.match(lore('BOSO_VITZTHUM', 'historicalNote'), language === 'cs' ? /smrt.*nedokládáme/ : /death.*not securely established/);
        assert.match(lore('VACLAV_KORANDA', 'historicalNote'), language === 'cs' ? /přítomnost.*prokázané/ : /presence.*not treated as established/);
        assert.match(lore('JINDRICH_PLUMOV', 'historicalNote'), language === 'cs' ? /před bojem/ : /before the fighting/);
        assert.match(lore('JINDRICH_PLUMOV', 'historicalNote'), language === 'cs' ? /kronikářské podání/ : /chronicle narrative/);
        assert.match(lore('JAN_HVEZDA', 'historicalNote'), language === 'cs' ? /samo nedokládá/ : /does not establish/);
        assert.match(lore('HEINRICH_ISENBURG', 'origin'), language === 'cs' ? /rodiště neurčujeme/ : /no precise birthplace/);
        assert.doesNotMatch(lore('HYNEK_NEKMIRE', 'description'), language === 'cs' ? /táborsk/ : /Taborite/);
        for (const type of types) assert.doesNotMatch(
            JSON.stringify(h.i18n.translations[language].units[type].lore),
            /„|“|”|said one chronicler|podle kronikáře řekl/
        );
    });

    test(language + ': skutečné jednotky přebírají nové popisy bez změny statistik', async () => {
        const h = await createLocalizedHarness(language);
        const units = vm.runInContext('UnitTypes', h.context);
        for (const type of types) {
            const unit = new h.Unit(type, 1, 1, 'editorial-' + type);
            assert.ok(unit.isCommander(), type);
            assert.equal(unit.description, h.i18n.translations[language].units[type].description, type);
            for (const key of ['maxHealth', 'attack', 'defense', 'movement', 'range', 'special', 'baseMorale']) {
                if (key === 'baseMorale') assert.equal(unit.morale, units[type].baseMorale, type);
                else assert.equal(unit[key], units[type][key], type + '.' + key);
            }
            assert.deepEqual(plain(unit.commanderAbilities), plain(units[type].commanderAbilities), type);
        }
    });
}

test('audit má právě 20 karet, 23 nových zdrojů a poctivě zaznamenané meze přístupu', async () => {
    const h = await createLocalizedHarness();
    const sources = vm.runInContext('HistoricalSources', h.context);
    assert.equal(audit.reviewed, '2026-10-30');
    assert.equal(sources.reviewed, '2026-09-11');
    assert.equal(sources.unitProfilesReviewed, '2026-10-14');
    assert.equal(sources.commanderProfilesReviewed, audit.reviewed);
    assert.deepEqual(audit.profiles.map(p => p.type).sort(), [...types].sort());
    assert.equal(new Set(audit.profiles.map(p => p.type)).size, 20);
    assert.equal(Object.keys(sources.units).length, 38);
    assert.equal(Object.values(audit.sourceChecks).filter(s => s.access !== 'previous_audit').length, 25);
    for (const profile of audit.profiles) {
        assert.deepEqual(plain(sources.units[profile.type]), profile.sourceIds, profile.type);
        assert.ok(profile.changes.length > 20);
        for (const id of profile.sourceIds) {
            assert.ok(sources.catalog[id]?.title, id);
            assert.equal(new URL(sources.catalog[id].url).protocol, 'https:');
            assert.match(sources.catalog[id].url, /^https:\/\/[^\s<>"']+$/);
            assert.ok(audit.sourceChecks[id]?.supports, id);
            if (audit.sourceChecks[id].access === 'indexed_excerpt') assert.ok(audit.sourceChecks[id].limitation, id);
        }
    }
    assert.equal(sources.catalog.bosoOlderAccount.kind, 'secondary');
    assert.equal(sources.catalog.aussigStudy.kind, 'research');
    assert.equal(audit.profiles.find(p => p.type === 'JINDRICH_BERKA').status, 'uncertain_identification');
    assert.equal(audit.profiles.find(p => p.type === 'ZATECKY_HEJTMAN').status, 'fictional_composite');
    assert.equal(audit.profiles.find(p => p.type === 'BOSO_VITZTHUM').status, 'uncertain_fate');
});

test('mimo popisy a lore těchto 20 karet zůstává všech 59 typů včetně prvních sedmi velitelů totožných', async () => {
    const h = await createLocalizedHarness();
    const data = plain(vm.runInContext('UnitTypes', h.context));
    assert.equal(Object.keys(data).length, 59);
    assert.equal(Object.values(data).filter(u => u.unitClass === 'commander').length, 27);
    for (const type of types) { delete data[type].description; delete data[type].lore; }
    // Captured before this editorial pass, not regenerated from the revised prose.
    assert.equal(digest(data), '77011195d71b340bef763506958054c3b092930fde081f84e79396839b4d8f3f');
});

test('otisk ostatních textů CS/EN po jazykové úpravě pokynů a pravidel', async () => {
    const expected = { cs: '3c60f8543a75a83245c19266e4009cb5ae42ac47a45b6f4ebb7afa6e9a464fc4', en: 'f81981e2098af9f980b9e675453032e1ca4e6d0de01aa527cb7549cecd023714' };
    for (const language of ['cs', 'en']) {
        const locale = JSON.parse(read('js/i18n/locales/' + language + '.json'));
        for (const type of types) delete locale.units[type];
        // Následná úprava pověsti má vlastní přesný textový otisk a testy.
        delete locale.campaign.reputation;
        delete locale.training;
        // Číslo a datum vydání kontroluje test-first-experience.js napříč oběma jazyky.
        delete locale.menu.version;
        delete locale.standalone;
        delete locale.gameover.saveFailure;
        delete locale.fogReports;
        delete locale.scenarios.catholic_most_1421;
        delete locale.history.scenarios.catholic_most_1421;
        assert.equal(digest(locale), expected[language], language);
    }
});

test('fyzická pravidla boje a data kampaně zůstávají beze změny', () => {
    const files = ['js/data/campaign.js', 'js/entities/Unit.js', 'js/entities/UnitFactory.js', 'js/systems/CombatSystem.js'];
    // Podporu opačné strany hlídají tahy skutečné AI všech původních misí
    // v test-catholic-most.js. Otisk zahrnuje filtrování bojových hlášení podle dohledu.
    assert.equal(digest(Object.fromEntries(files.map(file => [file, read(file)]))), '53fac328853495e0ba6dd1f889e0f7ba325509b7aa33981c49e4bc69b168073b');
});

test('otevřená encyklopedie a všech 20 uložených typů přežijí přepnutí CS/EN bez změny bojového stavu', async () => {
    const h = await createLocalizedHarness();
    const game = h.newGame('most_1421');
    // Isolated fixture: all commander types in one save, without changing scenario data.
    game.units = types.map((type, i) => new h.Unit(type, i % 10, Math.floor(i / 10), 9000 + i));
    game.selectedUnit = game.units[0];
    vm.runInContext(read('js/ui/main.js'), h.context);
    h.context.window.game = game;
    const modal = h.document.getElementById('help-modal');
    modal.dataset.unitScope = 'all'; modal.classList.remove('hidden');
    h.context.populateHelpUnits(null);
    const snapshot = JSON.stringify(game.units.map(unit => unit.serialize()));
    assert.equal(game.saveGame(), true);
    const restored = h.SaveGameSystem.load(h.document.getElementById('game-canvas'), game);
    h.context.window.game = restored;
    for (const language of ['en', 'cs', 'en']) {
        await h.i18n.setLanguage(language);
        for (const type of types) {
            const unit = restored.units.find(u => u.type === type);
            assert.equal(unit.description, h.i18n.translations[language].units[type].description, type);
            const escaped = vm.runInContext('HistoricalNotesView', h.context).escape(h.i18n.t('units.' + type + '.lore.description'));
            assert.ok(card(h, type).children[2].innerHTML.includes(escaped), type);
        }
        assert.equal(JSON.stringify(restored.units.map(unit => unit.serialize())), snapshot);
    }
    restored.destroy();
});

test('vstupní stránka i locale loader mají nové klíče cache pro revidované texty a zdroje', () => {
    assert.match(read('index.html'), /js\/data\/unitTypes\.js\?v=8\.22/);
    assert.match(read('index.html'), /js\/data\/historicalSources\.js\?v=8\.23/);
    assert.match(read('index.html'), /js\/i18n\/i18n\.js\?v=8\.74/);
    assert.match(read('js/i18n/i18n.js'), /locales\/\$\{lang\}\.json\?v=8\.73/);
});

(async () => {
    let failed = 0;
    for (const { name, run } of tests) {
        try { await run(); console.log('✓ ' + name); }
        catch (error) { failed++; console.error('✗ ' + name + '\n' + error.stack); }
    }
    console.log('\n' + (tests.length - failed) + '/' + tests.length + ' testů velitelských medailonků.');
    process.exitCode = failed ? 1 : 0;
})();
