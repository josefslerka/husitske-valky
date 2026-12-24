#!/usr/bin/env node
const assert = require('node:assert/strict');
const crypto = require('node:crypto');
const fs = require('node:fs');
const path = require('node:path');
const { createLocalizedHarness } = require('./helpers/localized-harness');
const { menuHarness } = require('./helpers/menu-harness');
const read = file => fs.readFileSync(path.join(__dirname, '..', file), 'utf8');
const digest = value => crypto.createHash('sha256').update(JSON.stringify(value)).digest('hex');
const tests = [], test = (name, run) => tests.push({ name, run });
const snapshot = game => JSON.stringify({ turn: game.turnNumber, faction: game.currentFaction,
    units: game.units.map(u => u.serialize()), stats: game.stats });

async function fixture(id, language = 'cs', random = .5) {
    const h = await createLocalizedHarness(language);
    h.context.Math.random = () => random;
    const scenario = h.TrainingScenarios.createScenario(id);
    const game = new h.Game(new h.HexGrid(h.document.getElementById('game-canvas'), 12, 8, 40), { viewFactory: h.viewFactory });
    game.fogOfWar = false;
    game.tutorialSystem = new h.TrainingSystem(game, id);
    game.initGameWithScenario(scenario);
    game.tutorialSystem.start();
    return { h, game, training: game.tutorialSystem, units: game.tutorialSystem.units,
        el: id => h.document.getElementById(id) };
}
async function settled(f, action) { const result = action(); await f.h.advance(2500); return await result; }

async function completeWagons(f) {
    const { game: g, training: t, units: u } = f;
    assert.equal(g.toggleWagonFormation(u.middle), true);
    assert.equal(g.toggleWagonFormationLine(u.left), true);
    g.endTurn(); await f.h.advance(1500);
    assert.equal(g.toggleWagonFormationLine(u.left), true);
    g.endTurn(); await f.h.advance(1500);
    assert.equal(g.toggleWagonMarch(u.middle), true);
    const target = g.getWagonMarchTargets(u.middle)[0];
    const direction = g.hexGrid.directionTo(u.middle.col, u.middle.row, target.col, target.row);
    assert.equal(g.marchWagonLine(u.middle, direction), true);
    assert.equal(g.toggleWagonMarch(u.middle), true);
    assert.ok(t.completed);
}

async function boot(language = 'cs', difficulty = 'beginner', storage = new Map()) {
    const h = await menuHarness(language, h => {
        h.storage.set('husitskeValky_settings', JSON.stringify({ difficultyLevel: difficulty }));
        // Stejná aktivace jako nativní button.click(), včetně atributu disabled.
        Object.getPrototypeOf(h.document.createElement('button')).click = function() {
            if (!this.disabled) this.dispatchEvent(new Event('click'));
        };
        // Keep the real view and controls; only raster drawing is replaced.
        const render = h.BattleView.prototype.render;
        h.BattleView.prototype.render = function() {
            this.game.hexGrid.render = () => {};
            this.minimap.render = () => {};
            return render.call(this);
        };
    }, { storage });
    for (const id of ['mission-modal', 'pause-modal', 'settings-modal', 'help-modal', 'about-modal', 'chronicle-modal', 'gameover-modal', 'confirm-modal']) {
        h.document.getElementById(id).classList.add('hidden');
    }
    h.el = id => h.document.getElementById(id);
    h.click = id => h.el(id).click();
    h.start = id => { h.click('training-' + id); return h.context.window.game; };
    return h;
}

function tapHex(game, hex, pointerType) {
    const input = game.view.mapInput, point = game.hexGrid.hexToPixel(hex.col, hex.row);
    const { x, y } = input.worldToScreen(point.x, point.y);
    for (const type of ['pointerdown', 'pointerup', 'click']) {
        const event = new Event(type, { cancelable: true });
        Object.assign(event, { clientX: x, clientY: y, pointerType, pointerId: 1, button: 0 });
        input.canvas.dispatchEvent(event);
    }
}

for (const language of ['cs', 'en']) {
    test(language + ': útok a následný přesun stejného oddílu dokončí první lekci', async () => {
        const f = await fixture('attackMove', language), { game, training: t, units: u } = f;
        assert.equal(await settled(f, () => game.combatSystem.performAttack(u.fighter, u.target)), true);
        assert.equal(u.fighter.hasAttacked, true); assert.equal(u.fighter.canMove(), true);
        assert.equal(t.step.id, 'move'); assert.equal(t.completed, false);
        assert.ok(u.target.health > 0 && u.target.health < u.target.maxHealth);
        const target = game.hexGrid.scenarioToMap(3, 4);
        assert.equal(await settled(f, () => game.moveUnit(u.fighter, target.col, target.row)), true);
        assert.ok(t.completed); assert.equal(game.turnNumber, 1); assert.equal(u.fighter.hasMoved, true);
        assert.equal(f.el('training-title').textContent, f.h.i18n.t('training.lessons.attackMove.doneTitle'));
        game.destroy();
    });

    test(language + ': předčasný pohyb, obrana a konec tahu nespotřebují potřebné akce', async () => {
        const f = await fixture('attackMove', language), { game, training: t, units: u } = f;
        const before = snapshot(game), target = game.hexGrid.scenarioToMap(3, 4);
        assert.equal(game.moveUnit(u.fighter, target.col, target.row), false);
        game.selectUnit(u.fighter);
        assert.equal(game.combatSystem.defendSelectedUnit(), false);
        assert.equal(game.endTurn(), false);
        assert.equal(game.activateChoral(), false);
        assert.equal(game.undoLastMove(), false);
        t.triggerTutorialEvent('attack_performed', { attacker: u.fighter, defender: u.target });
        assert.equal(t.index, 0, 'pouhá událost nebo výběr nemůže splnit úkol');
        assert.equal(snapshot(game), before);
        assert.equal(f.el('training-hint').textContent, f.h.i18n.t('training.followStep'));
        game.destroy();
    });

    test(language + ': neplatný útok a přesun mimo dosah nespotřebují akci', async () => {
        const f = await fixture('attackMove', language), { game, training: t, units: u } = f;
        assert.equal(await game.combatSystem.performAttack(u.fighter, u.fighter), false);
        assert.equal(t.index, 0);
        await settled(f, () => game.combatSystem.performAttack(u.fighter, u.target));
        assert.equal(await game.moveUnit(u.fighter, 0, 0), false);
        assert.equal(t.index, 1); assert.equal(u.fighter.hasMoved, false);
        assert.equal(await settled(f, () => game.moveUnit(u.fighter, 4, 3)), true);
        assert.ok(t.completed);
        game.destroy();
    });

    test(language + ': jednotlivý vůz, celá linie a oba nové tahy zachovávají cenu rozkazů', async () => {
        const f = await fixture('wagons', language), { game: g, training: t, units: u } = f;
        assert.equal(g.toggleWagonFormationLine(u.left), false, 'první rozkaz má rozevřít jediný vůz');
        assert.equal(g.toggleWagonFormation(u.middle), true);
        assert.equal(u.middle.hasMoved, true); assert.equal(u.middle.canAttack(), true);
        assert.equal(u.left.formationClosed, true); assert.equal(u.right.formationClosed, true);
        assert.equal(g.toggleWagonFormationLine(u.middle), false, 'rozevřený vůz už utratil pohyb');
        assert.equal(g.toggleWagonFormationLine(u.right), true);
        assert.ok([u.left, u.middle, u.right].every(w => !w.formationClosed && w.hasMoved));
        assert.equal(t.step.id, 'openTurn');
        assert.equal(g.toggleWagonFormationLine(u.left), false);
        g.endTurn(); assert.equal(t.step.id, 'openTurn'); assert.ok(t.waitingForOpponent);
        await f.h.advance(1500);
        assert.equal(t.step.id, 'closeLine'); assert.equal(g.turnNumber, 2);
        assert.equal(g.toggleWagonFormationLine(u.left), true);
        assert.ok([u.left, u.middle, u.right].every(w => w.formationClosed && w.hasMoved));
        assert.equal(g.toggleWagonMarch(u.middle), false, 'nejdřív nový tah, nikoli bezplatný reset pohybu');
        g.endTurn(); await f.h.advance(1500);
        assert.equal(g.turnNumber, 3); assert.equal(t.step.id, 'marchOn');
        assert.ok([u.left, u.middle, u.right].every(w => !w.hasMoved));
        g.destroy();
    });

    test(language + ': skutečný skupinový pochod a zastavení dokončí vozovou lekci', async () => {
        const f = await fixture('wagons', language);
        await completeWagons(f);
        assert.ok(Object.values(f.units).filter(u => u.isWagon()).every(w => !w.marching && w.formationClosed && w.hasMoved && w.canAttack()));
        assert.equal(f.game.turnNumber, 3);
        assert.equal(f.game.gameState, 'playing'); assert.equal(f.game.campaignRecorded, false);
        f.game.destroy();
    });

    test(language + ': neproveditelný pochod se nepočítá a nespotřebuje pohyb', async () => {
        const f = await fixture('wagons', language), { game: g, training: t, units: u } = f;
        g.toggleWagonFormation(u.middle); g.toggleWagonFormationLine(u.left);
        g.endTurn(); await f.h.advance(1500); g.toggleWagonFormationLine(u.left);
        g.endTurn(); await f.h.advance(1500); g.toggleWagonMarch(u.middle);
        const target = g.getWagonMarchTargets(u.middle)[0];
        const direction = g.hexGrid.directionTo(u.middle.col, u.middle.row, target.col, target.row);
        const blocked = g.hexGrid.getNeighborInDirection(u.left.col, u.left.row, direction);
        g.hexGrid.setTerrain(blocked.col, blocked.row, 'water');
        const before = snapshot(g);
        assert.equal(g.marchWagonLine(u.middle, direction), false);
        assert.equal(t.step.id, 'marchMove'); assert.equal(snapshot(g), before);
        g.destroy();
    });

    test(language + ': první přiblížení spustí palbu, krytí druhé palbě zabrání', async () => {
        const f = await fixture('cover', language), { game: g, training: t, units: u } = f;
        assert.equal(g.isCoverFireReady(u.shooter), true);
        const targetHealth = u.target.health, shooterHealth = u.shooter.health;
        g.endTurn(); assert.ok(t.waitingForOpponent); assert.equal(t.index, 0);
        await f.h.advance(2500);
        assert.equal(t.coverShots, 1); assert.equal(t.step.id, 'takeCover');
        assert.ok(u.target.health < targetHealth); assert.equal(u.shooter.health, shooterHealth);
        assert.equal(g.turnNumber, 2); assert.equal(u.shooter.canAttack(), true);
        g.selectUnit(u.shooter); g.combatSystem.defendSelectedUnit();
        assert.equal(t.step.id, 'coveredTurn'); assert.equal(u.shooter.isDefending, true);
        assert.equal(g.isCoverFireReady(u.shooter), false); assert.equal(u.shooter.canAttack(), false);
        const remainingHealth = u.target.health;
        g.endTurn(); await f.h.advance(3000);
        assert.equal(t.step.id, 'aimedShot'); assert.equal(t.coverShots, 1);
        assert.equal(u.target.health, remainingHealth); assert.ok(u.shooter.health < shooterHealth);
        assert.equal(g.turnNumber, 3); assert.equal(g.currentFaction, 'hussites');
        assert.equal(await settled(f, () => g.combatSystem.performAttack(u.shooter, u.target)), true);
        assert.ok(t.completed); assert.ok(u.target.health < remainingHealth);
        g.destroy();
    });

    test(language + ': změna jazyka obnoví aktuální pokyn bez opakování nebo resetu lekce', async () => {
        const h = await boot(language), g = h.start('attackMove');
        const f = { h, game: g };
        await settled(f, () => g.combatSystem.performAttack(g.tutorialSystem.units.fighter, g.tutorialSystem.units.target));
        const before = snapshot(g), index = g.tutorialSystem.index;
        const other = language === 'cs' ? 'en' : 'cs';
        await h.i18n.setLanguage(other);
        assert.equal(g.tutorialSystem.index, index); assert.equal(snapshot(g), before);
        assert.equal(h.el('training-title').textContent, h.i18n.t('training.lessons.attackMove.steps.move.title'));
        assert.equal(h.el('battle-name').textContent, h.i18n.t('training.lessons.attackMove.title'));
        assert.doesNotMatch(h.el('training-text').textContent, /training\.|\{\w+\}/);
        g.destroy();
    });

    test(language + ': restart během ukázky zruší staré časovače a začne stejnou lekci', async () => {
        const h = await boot(language), old = h.start('cover');
        old.endTurn(); await h.advance(600);
        h.click('training-retry'); const next = h.context.window.game;
        assert.notEqual(next, old); assert.equal(old.actions.destroyed, true);
        assert.equal(next.currentScenario.practiceLesson, 'cover');
        assert.equal(next.tutorialSystem.index, 0); const before = snapshot(next);
        await h.advance(5000);
        assert.equal(snapshot(next), before); assert.equal(next.tutorialSystem.coverShots, 0);
        next.destroy();
    });

    test(language + ': menu, skutečná tlačítka rozkazů a navazující lekce fungují společně', async () => {
        const h = await boot(language);
        h.click('btn-training'); assert.equal(h.el('training-modal').getAttribute('aria-hidden'), 'false');
        const g = h.start('wagons'), u = g.tutorialSystem.units;
        assert.equal(h.el('training-modal').getAttribute('aria-hidden'), 'true');
        h.click('training-next'); assert.equal(h.context.window.game, g, 'nepřeskočit nesplněnou lekci tlačítkem');
        g.selectUnit(u.middle); h.click('btn-formation');
        assert.equal(g.tutorialSystem.step.id, 'openLine');
        g.selectUnit(u.left); h.click('btn-formation-line');
        assert.equal(g.tutorialSystem.step.id, 'openTurn');
        h.click('btn-end-turn'); await h.advance(1500);
        g.selectUnit(u.left); h.click('btn-formation-line');
        h.click('btn-end-turn'); await h.advance(1500);
        g.selectUnit(u.middle); h.click('btn-formation-march');
        const target = g.getWagonMarchTargets(u.middle)[0];
        g.handleHexClick(target); h.click('btn-formation-march');
        assert.ok(g.tutorialSystem.completed);
        h.click('training-next');
        assert.equal(h.context.window.game.currentScenario.practiceLesson, 'cover');
        assert.equal(g.actions.destroyed, true);
        h.context.window.game.destroy();
    });
}

for (const language of ['cs', 'en']) for (const pointerType of ['mouse', 'touch']) {
    const prefix = language + '/' + pointerType + ': ';
    const start = async lesson => {
        const h = await boot(language);
        h.click('btn-training');
        const game = h.start(lesson);
        h.el('game-container').classList.toggle('compact-battle', pointerType === 'touch');
        return { h, game, t: game.practice, units: game.practice.units, tap: hex => tapHex(game, hex, pointerType) };
    };

    test(prefix + 'útok z mapy, ústup o dvě pole a další hratelný tah', async () => {
        const { h, game, t, units: { fighter, target }, tap } = await start('attackMove');
        const grid = game.hexGrid, origin = { col: fighter.col, row: fighter.row };
        assert.equal(game.selectedUnit, fighter);
        tap(fighter); // hráč si předvybraný oddíl zkusí sám vybrat
        assert.equal(game.selectedUnit, fighter);
        assert.equal(h.el('btn-end-turn').disabled, true); assert.equal(grid.highlightedHexes.length, 0);
        assert.equal(grid.attackableHexes.length, 1); h.click('btn-attack'); tap(target);
        await h.advance(1200); assert.equal(t.step.id, 'move'); assert.equal(game.selectedUnit, fighter);
        const retreat = grid.scenarioToMap(2, 4);
        assert.equal(grid.getDistance(origin.col, origin.row, retreat.col, retreat.row), 2);
        assert.ok(grid.highlightedHexes.some(p => p.col === retreat.col && p.row === retreat.row));
        assert.ok(grid.highlightedHexes.length > 6); assert.equal(grid.attackableHexes.length, 0);
        tap(retreat); await h.advance(800);
        assert.ok(t.completed); assert.equal(fighter.col, retreat.col); assert.equal(fighter.row, retreat.row);
        assert.equal(h.el('training-hint').classList.contains('hidden'), true);
        assert.equal(h.el('btn-end-turn').disabled, false); assert.equal(h.el('btn-end-turn').classList.contains('pulse'), false);
        const completeIndex = t.index;
        h.click('btn-end-turn'); await h.advance(1200);
        assert.equal(game.turnNumber, 2); assert.equal(game.currentFaction, game.playerFaction);
        tap(fighter); tap(origin); await h.advance(800);
        const health = target.health; tap(target); await h.advance(1200);
        assert.ok(target.health < health); assert.equal(t.index, completeIndex);
        assert.equal(h.el('training-next').classList.contains('hidden'), false);
        assert.equal(h.el('objective-hud-text').textContent, h.el('training-progress').textContent);
        assert.equal(h.el('primary-objective').textContent, h.el('training-progress').textContent);
        assert.equal(h.el('btn-save').disabled, true); game.destroy();
    });

    test(prefix + 'hradba přijímá rozkaz u každého způsobilého vozu a pochod z mapy', async () => {
        const { h, game, t, units: { left, middle, right }, tap } = await start('wagons');
        const wagons = [left, middle, right];
        const first = pointerType === 'touch' ? right : left;
        tap(first); h.click('btn-formation');
        assert.equal(t.step.id, 'openLine'); assert.notEqual(game.selectedUnit, first);
        assert.equal(game.hexGrid.trainingHexes.length, 2);
        tap(first); assert.equal(h.el('btn-formation-line').disabled, true);
        assert.equal(h.el('training-command').textContent, h.i18n.t('training.selectUnit'));
        h.click('training-command'); assert.notEqual(game.selectedUnit, first);
        tap(middle); h.click('training-command');
        assert.ok(wagons.every(w => !w.formationClosed && w.hasMoved));
        h.click('btn-end-turn'); await h.advance(1200);
        assert.equal(t.step.id, 'closeLine'); assert.equal(game.hexGrid.trainingHexes.length, 3);
        tap(right); h.click('btn-formation-line'); assert.ok(wagons.every(w => w.formationClosed));
        h.click('training-command'); await h.advance(1200);
        tap(left); h.click('training-command'); assert.equal(t.step.id, 'marchMove');
        tap(middle);
        const moves = game.hexGrid.highlightedHexes;
        assert.ok(moves.length > 1);
        assert.ok(moves.every(p => !game.getUnitAt(p.col, p.row)), 'značka pochodu nikdy nevede na výběr dalšího vozu');
        const before = wagons.map(w => [w.col, w.row]);
        tap(moves.at(-1)); assert.equal(t.step.id, 'marchOff');
        assert.ok(wagons.every((w, i) => game.hexGrid.getDistance(...before[i], w.col, w.row) === 1));
        tap(right); h.click('btn-formation-march');
        assert.ok(t.completed); assert.ok(wagons.every(w => !w.marching && w.hasMoved));
        h.click('btn-end-turn'); await h.advance(1200);
        tap(left); h.click('btn-formation-line'); assert.ok(wagons.every(w => !w.formationClosed));
        assert.ok(t.completed); game.destroy();
    });

    test(prefix + 'krycí palba, krytí a ruční útok skutečně zasáhnou správný oddíl', async () => {
        const { h, game, t, units: { shooter, target }, tap } = await start('cover');
        const firstHealth = target.health, ownHealth = shooter.health;
        h.click('training-command'); await h.advance(2000);
        assert.equal(t.coverShots, 1); assert.ok(target.health < firstHealth);
        assert.equal(h.el('btn-attack').disabled, true); assert.equal(game.hexGrid.attackableHexes.length, 0);
        h.click('btn-defend'); assert.ok(shooter.isDefending);
        const afterCoverFire = target.health;
        h.click('btn-end-turn'); await h.advance(2200);
        assert.equal(t.step.id, 'aimedShot'); assert.equal(game.selectedUnit, shooter);
        assert.equal(t.coverShots, 1); assert.equal(target.health, afterCoverFire); assert.ok(shooter.health < ownHealth);
        assert.equal(h.el('btn-attack').disabled, false); h.click('btn-attack');
        assert.equal(game.hexGrid.attackableHexes.length, 1);
        tap(target); await h.advance(1200); assert.ok(target.health < afterCoverFire); assert.ok(t.completed);
        const completedIndex = t.index;
        h.click('btn-end-turn'); await h.advance(1200);
        assert.equal(game.turnNumber, 4); assert.equal(t.index, completedIndex);
        h.click('training-next'); assert.equal(h.context.window.game, null);
    });
}

test('na telefonu na šířku jsou při pochodu vidět všechny tři vozy a dostupný cíl', async () => {
    const h = await boot();
    // Po odečtení horní lišty, rozkazů a ovladačů zbývá z 844 × 390 jen úzký pás.
    const map = h.el('map-container');
    map.clientWidth = 844;
    map.clientHeight = 136;
    h.click('btn-training');
    const game = h.start('wagons');
    await h.advance(300);
    const visible = hex => {
        const { x, y } = game.hexGrid.hexToPixel(hex.col, hex.row);
        const { scale } = game.view.mapInput;
        const left = x * scale - map.scrollLeft, top = y * scale - map.scrollTop;
        return left > 0 && left < map.clientWidth && top > 0 && top < map.clientHeight;
    };
    const { left, middle, right } = game.practice.units;
    assert.ok([left, middle, right].every(visible), 'všechny vozy v úvodním záběru');
    for (let i = 0; i < 6; i++) {
        h.click('training-command');
        await h.advance(1200);
    }
    assert.equal(game.practice.step.action, 'marchMove');
    assert.ok([left, middle, right].every(visible));
    assert.ok(game.getWagonMarchTargets(game.selectedUnit).some(visible), 'alespoň jeden cíl bez posouvání mapy');

    // Po otočení malého telefonu má mapa jen asi 96 px na výšku.
    // Kamera nesmí posunout pravý vůz pod ovladače na pravém okraji.
    const win = h.context.window;
    map.clientWidth = win.innerWidth = 568;
    map.clientHeight = 96;
    win.dispatchEvent(new Event('resize'));
    await h.advance(300);
    for (const wagon of [left, middle, right]) {
        const { x, y } = game.hexGrid.hexToPixel(wagon.col, wagon.row);
        const cx = x - map.scrollLeft + 8, cy = y - map.scrollTop + 8;
        assert.ok(cx >= 26 && cx <= map.clientWidth - 156 - 26, 'štít vozu mimo ovladače mapy');
        assert.ok(cy >= 26 && cy <= map.clientHeight - 26, 'celý štít vozu v záběru');
    }
    assert.ok(game.getWagonMarchTargets(game.selectedUnit).some(visible));
    game.destroy();
});

test('nedokončená ukázka vrátí řízení hráči a lze ji zopakovat', async () => {
    const h = await boot(), game = h.start('cover'), t = game.practice;
    const blocked = game.hexGrid.scenarioToMap(6, 4);
    game.hexGrid.setTerrain(blocked.col, blocked.row, 'water');
    h.click('btn-end-turn'); await h.advance(2200);
    assert.equal(game.currentFaction, game.playerFaction); assert.equal(t.waitingForOpponent, false);
    assert.equal(t.index, 0); assert.equal(h.el('btn-end-turn').disabled, true);
    assert.equal(h.el('training-hint').textContent, h.i18n.t('training.retryHint'));
    h.click('training-retry'); const fresh = h.context.window.game;
    h.click('btn-end-turn'); await h.advance(2200);
    assert.equal(fresh.practice.step.id, 'takeCover'); fresh.destroy();
});

test('všechny tři lekce lze dokončit i při krajních bojových hodech', async () => {
    for (const random of [0, .999999]) {
        const a = await fixture('attackMove', 'cs', random);
        await settled(a, () => a.game.combatSystem.performAttack(a.units.fighter, a.units.target));
        const target = a.game.hexGrid.scenarioToMap(3, 4);
        await settled(a, () => a.game.moveUnit(a.units.fighter, target.col, target.row));
        assert.ok(a.training.completed); a.game.destroy();
        const w = await fixture('wagons', 'cs', random); await completeWagons(w); w.game.destroy();
        const c = await fixture('cover', 'cs', random); c.game.endTurn(); await c.h.advance(2500);
        c.game.selectUnit(c.units.shooter); c.game.combatSystem.defendSelectedUnit();
        c.game.endTurn(); await c.h.advance(3000);
        assert.equal(c.training.step.id, 'aimedShot'); assert.ok(c.units.shooter.health > 0); assert.ok(c.units.target.health > 0);
        await settled(c, () => c.game.combatSystem.performAttack(c.units.shooter, c.units.target));
        assert.ok(c.training.completed); c.game.destroy();
    }
});

test('výcvik zachová uložené pozice, pověst a odemčení i při odchodu nebo dokončení', async () => {
    const h = await boot('cs');
    const seed = h.newGame('tachov_1427'); seed.saveGame(); seed.saveGame({ automatic: true }); seed.destroy();
    const progress = h.CampaignProgressSystem._emptyProgress(); progress.reputation = 87; h.CampaignProgressSystem.save(progress);
    const keys = [h.SaveGameSystem.STORAGE_KEY, h.SaveGameSystem.AUTO_KEY, h.CampaignProgressSystem.STORAGE_KEY, 'husitskeValky_chronicle'];
    const before = keys.map(key => h.storage.get(key));
    const g = h.start('cover');
    assert.equal(g.saveGame(), false); assert.equal(g.saveGame({ automatic: true }), false);
    assert.equal(h.el('btn-save').disabled, true); assert.equal(h.el('btn-pause-save').disabled, true);
    h.click('btn-save'); h.click('btn-pause-save');
    g.endTurn(); await h.advance(2500); g.selectUnit(g.tutorialSystem.units.shooter); h.click('btn-defend');
    g.endTurn(); await h.advance(3000); h.click('training-command'); await h.advance(1500);
    assert.ok(g.tutorialSystem.completed);
    h.click('training-next');
    assert.equal(h.context.window.game, null); assert.equal(h.el('training-panel').classList.contains('hidden'), true);
    assert.equal(h.document.activeElement, h.el('btn-training'));
    assert.deepEqual(keys.map(key => h.storage.get(key)), before);
    assert.equal(h.el('btn-save').disabled, false); assert.equal(h.el('btn-pause-save').disabled, false);
    const normal = h.newGame(); assert.equal(Object.hasOwn(normal, 'saveGame'), false);
    assert.equal(normal.saveGame(), true); normal.destroy();
});

test('výběr lekcí zachová pauzu a vrací fokus; Escape a Tab ovládají jen otevřený dialog', async () => {
    const h = await boot(), g = h.start('cover');
    h.el('training-lessons').focus(); h.click('training-lessons');
    assert.equal(g.isPaused, true); assert.equal(h.document.activeElement, h.el('training-close'));
    const key = (value, shiftKey = false) => { const event = new Event('keydown', { cancelable: true }); Object.assign(event, { key: value, shiftKey }); h.document.dispatchEvent(event); };
    key('Tab', true); assert.equal(h.document.activeElement, h.el('training-cover'));
    key('Tab'); assert.equal(h.document.activeElement, h.el('training-close'));
    key('Escape'); assert.equal(g.isPaused, false); assert.equal(h.document.activeElement, h.el('training-lessons'));
    assert.equal(h.el('training-modal').getAttribute('aria-hidden'), 'true');
    g.destroy();
});

test('Tab je ve výcviku dostupný pro tlačítka a Enter ukončí jen povolený tah', async () => {
    const h = await boot(), g = h.start('attackMove');
    const key = value => {
        const event = new Event('keydown', { cancelable: true });
        Object.assign(event, { key: value }); h.document.dispatchEvent(event);
        return event.defaultPrevented;
    };
    assert.equal(key('Tab'), false); assert.equal(key('Enter'), false); assert.equal(g.turnNumber, 1);
    h.click('training-command'); await h.advance(1000);
    tapHex(g, g.hexGrid.scenarioToMap(2, 4), 'mouse'); await h.advance(1000);
    assert.ok(g.practice.completed); assert.equal(key('Enter'), true);
    await h.advance(1200); assert.equal(g.turnNumber, 2);
    await h.i18n.setLanguage('en');
    assert.match(h.el('objective-hud-text').textContent, /free practice/);
    assert.equal(h.el('training-hint').classList.contains('hidden'), true);
    g.destroy();
});

test('nové lekce respektují obě nastavení mlhy a nepozmění uloženou volbu', async () => {
    for (const difficulty of ['beginner', 'advanced']) {
        const h = await boot('en', difficulty), g = h.start('cover');
        const settings = h.storage.get('husitskeValky_settings');
        assert.equal(g.fogOfWar, difficulty === 'advanced');
        g.endTurn(); await h.advance(2500); assert.equal(g.tutorialSystem.coverShots, 1);
        assert.equal(h.storage.get('husitskeValky_settings'), settings); g.destroy();
    }
});

test('výcvik nemění fyzická pravidla boje a neobaluje jiné rozehrané bitvy', async () => {
    const files = ['js/data/campaign.js','js/entities/Unit.js','js/entities/UnitFactory.js','js/systems/CombatSystem.js'];
    assert.equal(digest(Object.fromEntries(files.map(file => [file, read(file)]))), '53fac328853495e0ba6dd1f889e0f7ba325509b7aa33981c49e4bc69b168073b');
    const f = await fixture('wagons');
    const normal = f.h.newGame();
    assert.equal(normal.isTutorial, false); assert.equal(Object.hasOwn(normal, 'endTurn'), false);
    assert.equal(Object.hasOwn(normal.combatSystem, 'performAttack'), false);
    const enemy = normal.units.find(u => u.faction === 'crusaders'), before = snapshot(normal);
    f.game.destroy(); assert.equal(snapshot(normal), before); assert.equal(enemy.health, enemy.maxHealth);
    normal.destroy();
});

test('CS/EN obsahují stejné úplné lekce a zachovávají ostatní texty po jazykové úpravě pokynů a pravidel', () => {
    const locales = ['cs', 'en'].map(language => JSON.parse(read('js/i18n/locales/' + language + '.json')));
    const flatten = (value, prefix = '') => Object.entries(value).flatMap(([key, child]) => typeof child === 'object'
        ? flatten(child, prefix + key + '.') : [[prefix + key, child]]);
    assert.deepEqual(flatten(locales[0].training).map(([key]) => key), flatten(locales[1].training).map(([key]) => key));
    for (const locale of locales) for (const [, value] of flatten(locale.training)) assert.ok(value.trim());
    // Kontrola zahrnuje také pokyny pro upravené bitvy kampaně.
    const expected = { cs: '176af09849e662d5a8b07a2f980a400e5a0416641483364afb768ec497dc17b5', en: 'd2112e89378670596a841df148c5d61927d7702ae2b9bcd754e0547712643974' };
    for (const [i, language] of ['cs', 'en'].entries()) {
        const locale = locales[i]; delete locale.training;
        // Číslo a datum vydání kontroluje test-first-experience.js napříč oběma jazyky.
        delete locale.menu.version;
        delete locale.standalone;
        delete locale.gameover.saveFailure;
        delete locale.fogReports;
        delete locale.scenarios.catholic_most_1421;
        delete locale.history.scenarios.catholic_most_1421;
        for (const key of ['scope','rulesTitle','startingMorale','otherEffects','lowImpact','mediumImpact','highImpact']) delete locale.campaign.reputation[key];
        assert.equal(digest(locale), expected[language]);
    }
});

test('instrukce mají vlastní místo v layoutu, posouvání a tlačítka alespoň 44 px', () => {
    const html = read('index.html'), css = read('styles/training.css');
    assert.ok(html.indexOf('id="training-panel"') < html.indexOf('<main id="game-main"'));
    assert.match(html, /id="training-modal"[^>]*role="dialog"[^>]*aria-modal="true"/);
    assert.match(css, /\.training-copy\s*\{[^}]*overflow-y:\s*auto/);
    assert.match(css, /min-height:\s*44px/); assert.match(css, /max-height:\s*min\(34dvh/);
    assert.doesNotMatch(css.slice(css.indexOf('#training-panel'), css.indexOf('.training-copy')), /position:\s*(?:fixed|absolute)/);
    assert.match(read('js/i18n/i18n.js'), /locales\/\$\{lang\}\.json\?v=8\.73/);
});

(async () => {
    let failures = 0;
    for (const { name, run } of tests) {
        try { await run(); console.log('✓ ' + name); }
        catch (error) { failures++; console.error('✗ ' + name + '\n' + error.stack); }
    }
    console.log(`\nPraktický výcvik: ${tests.length - failures}/${tests.length} testů prošlo.`);
    if (failures) process.exitCode = 1;
})();
