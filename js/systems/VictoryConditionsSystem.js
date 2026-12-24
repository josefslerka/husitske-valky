// VictoryConditionsSystem - Správa vítězných a porážkových podmínek
class VictoryConditionsSystem {
    constructor(game) {
        this.game = game;
    }

    // Zaloguje důvod výsledku A uloží ho pro game-over obrazovku.
    // Každé místo, které rozhoduje o konci hry, musí jít tudy - jinak
    // hráč v modalu neuvidí, PROČ vyhrál/prohrál (jen narativní text)
    outcome(text) {
        this.game.gameOverReason = text;
        this.game.addLog(text, 'turn');
        return text;
    }

    // Původní Tachov zachovává text výsledku pro rozehrané pozice.
    percentageOutcome(victory, percent, required) {
        const legacy = this.game.currentScenario?.legacyTachov;
        return i18n.t(legacy
            ? (victory ? 'gameLog.victoryDestruction' : 'gameLog.defeatDestruction')
            : (victory ? 'gameLog.victoryOutOfAction' : 'gameLog.defeatOutOfAction'), { percent, required });
    }

    armyOutcome(percent, routing, total) {
        if (this.game.currentScenario?.legacyTachov) {
            return i18n.t(this.game.moraleBroken ? 'gameLog.armyRouting' : 'gameLog.victoryDestroyArmy');
        }
        // Dosažené procento neprokazuje prchání, ani když už dříve nastal zlom.
        return percent >= (this.game.currentScenario.victoryConditions.primary.percent || 50)
            ? this.percentageOutcome(true, Math.round(percent))
            : i18n.t('gameLog.victoryMajorityRouting', { routing, total });
    }

    // Prezentační model. Nevolá kontroly vítězství, nemění pravidla ani mlhu.
    static getDefeatObjectives(scenario) {
        const defeat = scenario?.defeatConditions;
        const objectives = [];
        if (defeat?.primary?.type === 'lose_percent') objectives.push({
            id: 'loss-limit', type: 'lose_percent', percent: defeat.primary.percent,
            description: i18n.t('game.defeat.lossRule', { percent: defeat.primary.percent })
        });
        if (defeat?.primary?.type === 'commander_death') objectives.push({
            id: 'commander', type: 'commander_death',
            description: i18n.t('game.defeat.commanderRule')
        });
        if (defeat?.alternative?.type === 'lose_positions') objectives.push({
            id: 'castle-core', type: 'lose_positions', positions: defeat.alternative.positions,
            description: i18n.t(scenario.id === 'catholic_most_1421' ? 'standalone.most.defend' : 'game.defeat.positionsRule'),
            short: i18n.t(scenario.id === 'catholic_most_1421' ? 'standalone.most.castleHint' : 'game.defeat.coreHint')
        });
        return objectives;
    }

    // Roháč zůstává v evaluatoru pro kompatibilitu, ale UI jej nevydává za bonus:
    // ztráta jediného velitele je v Sionu povinnou podmínkou porážky.
    static getOptionalObjectives(scenario, objectives = scenario?.victoryConditions?.secondary || []) {
        return objectives.filter(objective => !(scenario?.id === 'sion_1437' && objective.type === 'survive_commander'));
    }

    getDefeatObjectiveProgress() {
        const player = this.game.currentScenario?.playerFaction || 'hussites';
        return VictoryConditionsSystem.getDefeatObjectives(this.game.currentScenario).map(objective => {
            if (objective.type === 'lose_percent') {
                const total = this.game.initialPlayerUnits;
                const alive = this.game.units.filter(unit => unit.faction === player && unit.health > 0).length;
                return { ...objective, lost: total - alive, total, limit: Math.ceil(total * objective.percent / 100) };
            }
            if (objective.type === 'commander_death') return { ...objective,
                alive: this.game.units.filter(unit => unit.faction === player && unit.unitClass === 'commander' && unit.health > 0).length };
            // Zadané hexy jsou veřejné. Jejich skryté nepřátelské obsazení nečteme.
            return objective;
        });
    }

    getPreservedUnitProgress(unitClass, target = null) {
        const player = this.game.currentScenario?.playerFaction || 'hussites';
        const matches = unit => unit.faction === player && UnitTypes[unit.type]?.unitClass === unitClass && (!target || unit.type === target);
        const onMap = this.game.units.filter(matches);
        const evacuated = (this.game.evacuatedUnits || []).filter(matches);
        const alive = onMap.filter(unit => unit.health > 0 && !unit.escaped).length + evacuated.length;
        const unknown = Math.max(0, (this.game.escapedUnits || 0) - (this.game.evacuatedUnits || []).length);
        const initial = (this.game.currentScenario?.forces?.[player]?.units || [])
            .filter(unit => matches({ ...unit, faction: player })).length;
        return { alive, unknown: Math.min(unknown, Math.max(0, initial - onMap.length - evacuated.length)) };
    }

    getEvacuationSummary() {
        if (this.game.currentScenario?.id !== 'kutna_hora_1421') return null;
        const player = this.game.currentScenario.playerFaction || 'hussites';
        const saved = (this.game.evacuatedUnits || []).filter(unit => unit.faction === player);
        const commander = this.game.units.find(unit => unit.faction === player && unit.type === 'JAN_ZIZKA');
        return {
            total: this.game.escapedUnits || 0,
            wagons: saved.filter(unit => UnitTypes[unit.type]?.unitClass === 'wagon').length,
            unknown: Math.max(0, (this.game.escapedUnits || 0) - saved.length),
            wagonsOnMap: this.game.units.filter(unit => unit.faction === player && unit.unitClass === 'wagon' && unit.health > 0 && !unit.escaped).length,
            commander: saved.some(unit => unit.type === 'JAN_ZIZKA') ? 'evacuated'
                : commander ? (commander.escaped ? 'escaped' : commander.health > 0 ? 'alive' : 'fallen') : 'unknown'
        };
    }

    // Scénářová alternativa: původní úkol přestane být nutný, pokud z
    // nepřátelské polní armády zůstanou pouze velitelé. Volitelný typ
    // hráčova velitele dovoluje scénáři vyžadovat jeho skutečné přežití.
    fieldArmyAlternativeAchieved(primary, playerFaction, enemyFaction) {
        const alternative = primary?.alternative;
        if (alternative?.type !== 'eliminate_field_army') return false;
        const enemySurvivors = this.game.units.filter(unit =>
            unit.faction === enemyFaction && unit.health > 0 && !unit.escaped
        );
        if (!enemySurvivors.length && !alternative.allowEmpty) return false;
        if (!enemySurvivors.every(unit => unit.isCommander?.())) return false;
        if (!alternative.survivingCommander) return true;
        return this.game.units.some(unit =>
            unit.faction === playerFaction && unit.type === alternative.survivingCommander &&
            unit.health > 0 && !unit.escaped
        );
    }

    // Jediný čtecí pohled pro pravidla, panel cílů i závěr. Souřadnice
    // pocházejí z aktivního scénáře, takže respektují převod i save/load.
    getObjectiveBlocker(objective) {
        const faction = this.game.currentScenario?.playerFaction || 'hussites';
        const positions = objective.positions || [];
        if (objective.availableFromTurn && this.game.turnNumber < objective.availableFromTurn) return 'waiting';
        const held = positions.length > 0 && positions.every(([col, row]) => {
            const unit = this.game.getUnitAt(col, row);
            return unit && unit.faction === faction && unit.health > 0 && !unit.escaped;
        });
        if (objective.requiredUnit) {
            const units = this.game.units.filter(unit => unit.faction === faction &&
                unit.type === objective.requiredUnit && unit.health > 0 && !unit.escaped);
            if (!units.length) return 'absent';
            const ready = units.filter(unit => !unit.isRouting);
            if (!ready.length) return 'routing';
            if (held && !ready.some(unit => positions.some(([col, row]) =>
                this.game.hexGrid.getDistance(unit.col, unit.row, col, row) <= (objective.unitRadius || 0)))) return 'distance';
        }
        return held ? null : 'positions';
    }

    isObjectiveOccupied(objective) {
        return this.getObjectiveBlocker(objective) === null;
    }

    getDualObjectiveProgress() {
        const primary = this.game.currentScenario?.victoryConditions?.primary;
        if (!['dual_objective', 'dual_objective_battle'].includes(primary?.type)) return [];
        return (primary.objectives || []).map(objective => {
            const blocker = this.getObjectiveBlocker(objective);
            const occupied = blocker === null;
            const requiredTurns = objective.holdTurns || 1;
            const heldTurns = this.game.objectiveHeldTurns?.[objective.id] || 0;
            const achieved = objective.type === 'capture_position'
                ? occupied && heldTurns >= requiredTurns
                : objective.type === 'hold_position' && occupied;
            return { ...objective, blocker, occupied, heldTurns, requiredTurns, achieved };
        });
    }

    heldObjectiveResult(achieved) {
        const description = achieved.map(objective =>
            i18n.t(`gameLog.held.${objective.id}`, { turns: objective.requiredTurns })
        ).join(' ');
        return i18n.t('gameLog.victoryObjectiveHeld', { description });
    }

    areDualObjectivesControlled() {
        const progress = this.getDualObjectiveProgress();
        return progress.length > 0 && progress.some(objective => objective.achieved)
            && progress.every(objective => objective.occupied);
    }

    // Domažlice mají jedinou sérii pro celou cestu. Čtení panelu, tooltipu
    // nebo výsledku nesmí posunout počítadlo ani přerušit rozpracovaný tah.
    getReliefProgress() {
        const game = this.game;
        const primary = game.currentScenario?.victoryConditions?.primary;
        if (primary?.type !== 'relieve_town') return null;
        const targets = primary.objectives.map(target => {
            const units = target.positions.map(([col, row]) => game.getUnitAt(col, row))
                .filter(unit => unit && !unit.escaped);
            const passage = target.id === 'passage';
            const known = !passage || target.positions.every(([col, row]) => game.fogOfWarSystem.isHexVisible(col, row));
            const secured = passage
                ? !units.some(unit => unit.faction === game.aiFaction)
                : units.some(unit => unit.faction === game.playerFaction && !unit.isRouting &&
                    (target.id !== 'wagons' || this.canGuard(unit)));
            return { ...target, known, secured };
        });
        return {
            targets, connected: targets.every(target => target.secured),
            held: game.objectiveHeldTurns.relief || 0, required: primary.holdTurns,
            lastStart: game.currentScenario.maxTurns - primary.holdTurns + 1
        };
    }

    canGuard(unit) {
        return unit.unitClass === 'infantry' || unit.unitClass === 'ranged';
    }

    // Obsazení se vždy čte z mapy. Jedinou trvalou stopou průzkumu je
    // číslo tahu, kdy jízda na místě skutečně ukončila svůj tah.
    getSiegeProgress() {
        const game = this.game;
        const primary = game.currentScenario?.victoryConditions?.primary;
        if (primary?.type !== 'prepare_siege') return null;
        const ready = unit => unit.faction === game.playerFaction && unit.health > 0 && !unit.escaped && !unit.isRouting;
        const on = (unit, positions) => positions.some(([col, row]) => unit.col === col && unit.row === row);
        const units = game.units.filter(ready);
        const targets = primary.objectives.map(target => {
            const captured = units.filter(unit => target.id === 'battery'
                ? (unit.unitClass === 'artillery' && on(unit, target.positions)) ||
                    (unit.type === 'HOUFNICE' && on(unit, target.howitzerOnly))
                : this.canGuard(unit) && on(unit, target.positions)).length;
            return { ...target, captured: Math.min(captured, target.count), secured: captured >= target.count };
        });
        const scout = game.currentScenario.victoryConditions.secondary.find(item => item.type === 'scout_position');
        const { scoutTurn, siegeCheckedTurn } = game.objectiveHeldTurns;
        const expired = game.turnNumber > scout.byTurn || siegeCheckedTurn >= scout.byTurn;
        const present = units.some(unit => unit.isCavalry() && on(unit, scout.positions));
        return {
            targets, ready: targets.every(target => target.secured),
            scout: { ...scout, achieved: Boolean(scoutTurn), expired, present }
        };
    }

    checkSiegeTurn() {
        const game = this.game;
        const counter = game.objectiveHeldTurns;
        const limit = game.currentScenario.maxTurns;
        const progress = this.getSiegeProgress();
        if (game.turnNumber <= limit) {
            if (game.currentFaction !== game.aiFaction || counter.siegeCheckedTurn === game.turnNumber) return;
            const { scout } = progress;
            if (!scout.achieved && !scout.expired && scout.present) {
                counter.scoutTurn = game.turnNumber;
                game.addLog(i18n.t('game.siege.scouted'), 'turn');
            }
            counter.siegeCheckedTurn = game.turnNumber;
            if (progress.ready) {
                this.outcome(i18n.t('game.siege.victory'));
                this.evaluateSecondaryConditions(game.playerFaction);
                game.showVictory(game.playerFaction);
                return;
            }
            if (game.turnNumber < limit) return;
        }
        const [battery, screen] = progress.targets;
        this.outcome(i18n.t('game.siege.timeout', { guns: battery.captured, guards: screen.captured }));
        this.evaluateSecondaryConditions(game.aiFaction);
        game.showVictory(game.aiFaction);
    }

    checkReliefTurn() {
        const game = this.game;
        const counter = game.objectiveHeldTurns;
        const limit = game.currentScenario.maxTurns;
        if (game.turnNumber <= limit) {
            if (game.currentFaction !== game.aiFaction || counter.reliefCheckedTurn === game.turnNumber) return;
            const progress = this.getReliefProgress();
            const previous = counter.reliefCheckedTurn === game.turnNumber - 1 ? progress.held : 0;
            counter.relief = progress.connected ? previous + 1 : 0;
            counter.reliefCheckedTurn = game.turnNumber;
            if (counter.relief >= progress.required) {
                this.outcome(i18n.t('game.relief.victory'));
                this.evaluateSecondaryConditions(game.playerFaction);
                game.showVictory(game.playerFaction);
                return;
            }
            if (game.turnNumber < limit) {
                if (counter.relief) game.addLog(i18n.t('game.relief.first'), 'turn');
                else if (previous) game.addLog(i18n.t('game.relief.broken'), 'turn');
                return;
            }
        }
        this.outcome(i18n.t('game.relief.timeout', { held: counter.relief || 0, required: game.currentScenario.victoryConditions.primary.holdTurns }));
        this.evaluateSecondaryConditions(game.aiFaction);
        game.showVictory(game.aiFaction);
    }

    // Při zkoušce, zda ještě lze splnit cíl, lze počítat i s návratem
    // prchajících a se sepnutím vozů. Samotné držení je přísnější.
    canHoldPosition(unit, objective, potential = false) {
        if (!potential && objective.requireSteady && unit.isRouting) return false;
        if (objective.id === 'causeway') {
            return unit.unitClass === 'infantry' || (unit.isWagon() && (potential || unit.formationClosed && !unit.marching));
        }
        if (objective.id === 'sortie') return unit.unitClass === 'infantry' || unit.isCavalry();
        return !objective.requireGuard || this.canGuard(unit);
    }

    // Poziční cíle sdílejí jeden výpočet pro náhled i výsledek.
    // Držení se posuzuje při vítězství, nevede se skrytá historie opuštění pole.
    getPositionObjectiveProgress(objective) {
        const faction = this.game.currentScenario?.playerFaction || 'hussites';
        const positions = objective.positions || [];
        const required = objective.count ?? (objective.type === 'hold_position'
            ? Math.ceil(positions.length / 2) : positions.length);
        const captured = positions.filter(([col, row]) => {
            const unit = this.game.getUnitAt(col, row);
            return unit && unit.faction === faction && unit.health > 0 && !unit.escaped &&
                this.canHoldPosition(unit, objective);
        }).length;
        return { ...objective, captured, required,
            achieved: positions.length > 0 && required > 0 && captured >= required };
    }

    getSecondaryPositionProgress() {
        const siege = this.getSiegeProgress();
        if (siege) return [siege.scout];
        return (this.game.currentScenario?.victoryConditions?.secondary || [])
            .filter(objective => objective.mapMarker && ['hold_position', 'capture_position'].includes(objective.type))
            .map(objective => this.getPositionObjectiveProgress(objective));
    }

    getCounterattackProgress() {
        const game = this.game;
        const primary = game.currentScenario?.victoryConditions?.primary;
        if (primary?.type !== 'counterattack') return null;
        const targets = primary.objectives.map(target => this.getPositionObjectiveProgress(target));
        const required = Math.ceil(game.initialEnemyUnits * primary.percent / 100);
        const removed = game.enemiesKilled;
        return { targets, removed, required, ready: removed >= required && targets.every(target => target.achieved) };
    }

    // Hráč může splnit výpad už při předání tahu. Ve 14. kole se ještě
    // může dočkat posledního vyřazení při obraně proti útoku protivníka.
    checkCounterattack() {
        const game = this.game;
        const final = game.turnNumber > game.currentScenario.maxTurns;
        if (!final && game.currentFaction !== game.aiFaction) return;
        const { targets: [summit, sortie], removed, required, ready } = this.getCounterattackProgress();
        if (!ready && !final) return;
        const winner = ready ? game.playerFaction : game.aiFaction;
        const counts = { removed, required, summit: summit.captured, sortie: sortie.captured };
        if (ready) {
            this.outcome(i18n.t('game.counterattack.victory', counts));
        } else {
            const missing = [i18n.t('game.counterattack.defeat')];
            if (removed < required) missing.push(i18n.t('game.counterattack.missingLosses', counts));
            for (const target of [summit, sortie]) {
                if (!target.achieved) missing.push(i18n.t('game.counterattack.missing.' + target.id, target));
            }
            this.outcome(missing.join(' '));
        }
        this.evaluateSecondaryConditions(winner);
        game.showVictory(winner);
    }

    // Čtecí pohled pro pravidla i vysvětlení přežití. Posily nenahrazují
    // původní obranu; stejné počítání používáme při rozhodnutí o výsledku.
    getSurvivalProgress() {
        const scenario = this.game.currentScenario;
        const primary = scenario?.victoryConditions?.primary;
        if (primary?.type !== 'survive') return null;
        const faction = scenario.playerFaction || 'hussites';
        const total = this.game.initialPlayerUnits;
        const wall = primary.objectives?.find(objective => objective.id === 'wall');
        const causeway = primary.objectives?.find(objective => objective.id === 'causeway');
        const alive = this.game.units.filter(unit => unit.faction === faction && unit.health > 0 &&
            !unit.isReinforcement && (!(wall || causeway || primary.maneuver) || !unit.escaped)).length;
        const minPercent = primary.minUnitsPercent || 0;
        const turns = primary.turns || scenario.maxTurns;
        return {
            alive, total, minPercent, turns,
            ...(wall && { wall: this.getPositionObjectiveProgress(wall) }),
            ...(causeway && { causeway: this.getPositionObjectiveProgress(causeway) }),
            minimum: Math.ceil(total * minPercent / 100),
            percent: Math.min(100, alive / total * 100),
            completedTurns: Math.min(turns, Math.max(0, this.game.turnNumber - 1))
        };
    }

    // Započítáváme jen dokončený rozkaz na cílové pole. Stejnou podmínku
    // používá obnova hry, včetně místa, odkud nastoupila nová stráž.
    static isObjectiveMove(primary, unit, fromCol, fromRow) {
        if (!primary || (fromCol === unit.col && fromRow === unit.row)) return false;
        const here = target => target.positions.some(([x, y]) => x === unit.col && y === unit.row);
        if (primary.type === 'flank_attack') {
            return (unit.unitClass === 'infantry' || unit.isCavalry()) && primary.objectives.some(here);
        }
        if (!['infantry', 'ranged'].includes(unit.unitClass)) return false;
        if (primary.maneuver === 'slope') return unit.isReinforcement && here(primary.objectives[1]);
        if (primary.maneuver !== 'rotation') return false;
        const town = primary.town;
        return fromCol >= town.minCol && fromCol <= town.maxCol && fromRow >= town.minRow &&
            fromRow <= town.maxRow && here(primary.objectives[0]);
    }

    recordObjectiveMove(unit, fromCol, fromRow) {
        const g = this.game;
        if (g.currentFaction !== g.playerFaction || unit.faction !== g.playerFaction ||
            unit.health <= 0 || unit.escaped || unit.isRouting) return;
        const primary = g.currentScenario?.victoryConditions?.primary;
        if (!VictoryConditionsSystem.isObjectiveMove(primary, unit, fromCol, fromRow)) return;
        unit.objectiveOrder = { turn: g.turnNumber, fromCol, fromRow, col: unit.col, row: unit.row };
    }

    // Největší souvislá skupina. Tři označená pole na mapě jsou jen příklad.
    getWagonLineSize() {
        const g = this.game;
        const remaining = new Set(g.units.filter(u => u.faction === g.playerFaction && u.health > 0 &&
            !u.escaped && !u.isRouting && u.isWagon() && u.formationClosed && !u.marching));
        let largest = 0;
        for (const first of remaining) {
            const group = [first];
            remaining.delete(first);
            for (const wagon of group) {
                for (const other of remaining) {
                    if (g.hexGrid.getDistance(wagon.col, wagon.row, other.col, other.row) !== 1) continue;
                    remaining.delete(other);
                    group.push(other);
                }
            }
            largest = Math.max(largest, group.length);
        }
        return largest;
    }

    orderedUnits(turn) {
        return this.game.units.filter(u => u.faction === this.game.playerFaction && u.health > 0 &&
            !u.escaped && !u.isRouting && u.objectiveOrder?.col === u.col && u.objectiveOrder.row === u.row &&
            (!turn || u.objectiveOrder.turn === turn));
    }

    getBattleProgress() {
        const g = this.game;
        const primary = g.currentScenario?.victoryConditions?.primary;
        if (primary?.type === 'flank_attack') {
            const ordered = this.orderedUnits();
            const targets = primary.objectives.map(target => {
                const troops = ordered.filter(u => target.positions.some(([x, y]) => x === u.col && y === u.row));
                const infantry = troops.some(u => u.unitClass === 'infantry');
                const cavalry = troops.some(u => u.isCavalry());
                return { ...target, infantry, cavalry, achieved: infantry && cavalry };
            });
            const removed = g.enemiesKilled, required = Math.ceil(g.initialEnemyUnits * primary.percent / 100);
            const wing = targets.find(t => t.achieved)?.id;
            return { kind: 'flank', targets, wing, removed, required, ready: !!wing && removed >= required };
        }
        if (!primary?.maneuver) return null;
        const kind = primary.maneuver;
        const turn = g.objectiveHeldTurns.maneuverTurn || 0;
        const survival = this.getSurvivalProgress();
        const { alive, minimum, wall } = survival;
        const progress = { kind, turn, alive, minimum, ready: !!turn && alive >= minimum };
        const [first, second] = primary.objectives;
        if (kind === 'line') {
            const captured = this.getWagonLineSize();
            const wagons = this.getProtectedCount({ type: 'protect_wagons' });
            const hynek = g.units.find(u => u.faction === g.aiFaction && u.type === primary.requiredEnemyType);
            const removed = !hynek || hynek.health <= 0 || !!hynek.escaped;
            const connected = captured >= first.count;
            return { ...progress, wagons, minWagons: primary.minWagons, connected, removed,
                targets: [{ ...first, captured, turn, achieved: !!turn }],
                ready: progress.ready && wagons >= primary.minWagons && removed };
        }
        if (kind === 'slope') {
            const neck = this.getPositionObjectiveProgress(first);
            const pending = !turn && this.orderedUnits(g.turnNumber).length > 0;
            return { ...progress, guards: neck.captured, pending,
                targets: [neck, { ...second, pending, turn, achieved: !!turn }],
                ready: progress.ready && neck.achieved };
        }
        const pending = !turn && this.orderedUnits(g.turnNumber).length > 0;
        return { ...progress, guards: wall.captured, pending, targets: [wall], ready: progress.ready && wall.achieved };
    }

    // Za pochodu lze doplnit ztracené pole i zastavit útěk. Rozhodujeme
    // předčasně jen při nenahraditelné ztrátě nebo po vypršení lhůty.
    checkAvailableForces(primary, available) {
        let reason;
        if (primary.type === 'flank_attack') {
            if (!available.some(u => u.isCavalry())) reason = 'noCavalry';
            else if (!available.some(u => u.unitClass === 'infantry')) reason = 'noInfantry';
        } else {
            const g = this.game;
            const { alive, minimum } = this.getSurvivalProgress();
            if (primary.maneuver === 'line' && available.filter(u => u.isWagon()).length < primary.minWagons) {
                reason = 'noWagons';
            } else if (alive < minimum) reason = 'losses';
            else if (primary.maneuver === 'slope' && !g.objectiveHeldTurns.maneuverTurn &&
                g.processedEvents.has(`reinf-${g.playerFaction}-${g.currentScenario.forces[g.playerFaction].reinforcements.turn}`) &&
                !available.some(u => u.isReinforcement && this.canGuard(u))) reason = 'noRelief';
            else if (primary.maneuver === 'rotation' &&
                available.filter(u => this.canGuard(u)).length < primary.objectives[0].count) reason = 'noGuard';
        }
        if (reason) this.finishBattleOrder(this.getBattleProgress(), reason);
    }

    checkManeuverTurn(primary) {
        const g = this.game;
        const state = g.objectiveHeldTurns;
        const t = g.turnNumber;
        const kind = primary.maneuver;
        const confirm = turn => {
            state.maneuverTurn = turn;
            g.addLog(i18n.t(`game.${kind}.confirmed`, { turn }), 'turn');
        };
        // Během odpovědi AI nelze ukládat. Pokus platí jen pro jedinou
        // odpověď, potvrzené kolo už zůstává součástí uložené partie.
        if (g.currentFaction === g.aiFaction) {
            if (state.maneuverTurn) return;
            if (kind === 'slope' && this.orderedUnits(t).length) confirm(t);
            if (kind === 'line' && t >= primary.firstTurn && t <= primary.byTurn &&
                this.getWagonLineSize() >= primary.objectives[0].count) this.lineAttempt = t;
            if (kind === 'rotation') this.guards = new Set(this.orderedUnits(t));
            return;
        }
        const completed = t - 1;
        if (!state.maneuverTurn && completed > 0) {
            if (kind === 'line' && this.lineAttempt === completed &&
                this.getWagonLineSize() >= primary.objectives[0].count) confirm(completed);
            if (kind === 'rotation' && this.orderedUnits(completed).some(u => this.guards?.has(u))) confirm(completed);
        }
        this.lineAttempt = null;
        this.guards = null;
        if (kind === 'line' && !state.maneuverTurn && completed >= primary.byTurn) {
            g.gameOverTurn = completed;
            return this.finishBattleOrder(this.getBattleProgress(), 'tooLate');
        }
        if (completed >= primary.turns) {
            g.gameOverTurn = primary.turns;
            this.finishBattleOrder(this.getBattleProgress());
        }
    }

    checkFlankAttack() {
        const g = this.game;
        const final = g.turnNumber > g.currentScenario.maxTurns;
        if (!final && g.currentFaction !== g.aiFaction) return;
        const progress = this.getBattleProgress();
        if (progress.ready || final) this.finishBattleOrder(progress);
    }

    finishBattleOrder(progress, reason) {
        const g = this.game;
        const win = !reason && progress.ready;
        const winner = win ? g.playerFaction : g.aiFaction;
        const parts = [i18n.t('game.maneuver.' + (reason || (win ? 'victory' : 'defeat')), progress)];
        if (progress.kind === 'flank') {
            parts.push(i18n.t('game.flank.losses', progress));
            if (!reason) parts.push(i18n.t('game.flank.' + (progress.wing || 'missing')));
        } else {
            // Při zmeškání lhůty či ztrátě posil už první věta říká, který rozkaz se nezdařil.
            if (reason !== 'tooLate' && reason !== 'noRelief') {
                parts.push(i18n.t('game.' + progress.kind + (progress.turn ? '.confirmed' : '.missing'), progress));
            }
            parts.push(i18n.t('game.' + progress.kind + '.result', progress));
            if (progress.kind === 'line') parts.push(i18n.t(progress.removed ? 'game.line.out' : 'game.line.in'));
        }
        this.outcome(parts.join(' '));
        this.evaluateSecondaryConditions(winner);
        g.showVictory(winner);
    }

    // Hlavní kontrola vítězství
    checkVictory() {
        if (this.game.gameState !== 'playing') return;
        // Tutoriál má vlastní systém ukončení
        if (this.game.isTutorial) {
            const crusadersAlive = this.game.units.filter(u => u.faction === 'crusaders' && u.health > 0);
            if (crusadersAlive.length === 0) {
                this.game.tutorialSystem.triggerTutorialEvent('all_enemies_dead');
            }
            return;
        }

        const playerFaction = this.game.currentScenario?.playerFaction || 'hussites';
        const enemyFaction = playerFaction === 'hussites' ? 'crusaders' : 'hussites';
        const playerAlive = this.game.units.filter(u => u.faction === playerFaction && u.health > 0);
        const enemyAlive = this.game.units.filter(u => u.faction === enemyFaction && u.health > 0);

        // Standardní kontrola - všechny jednotky jedné strany mrtvé
        if (playerAlive.length === 0) {
            this.outcome(i18n.t('gameover.reasonAllUnitsLost'));
            this.evaluateSecondaryConditions(enemyFaction);
            this.game.showVictory(enemyFaction);
            return;
        }
        // Po útěku posledního křižáka ještě zbývá splnit rozkaz.
        // Prchající vlastní oddíl může znovu nastoupit, ztracený už ne.
        const primary = this.game.currentScenario?.victoryConditions?.primary;
        if (primary?.maneuver || primary?.type === 'flank_attack') {
            this.checkAvailableForces(primary, playerAlive.filter(unit => !unit.escaped));
            return;
        }
        if (primary?.type === 'prepare_siege') {
            const available = playerAlive.filter(unit => !unit.escaped);
            const hasGun = available.some(unit => unit.unitClass === 'artillery');
            const required = primary.objectives.find(target => target.id === 'screen').count;
            if (!hasGun || available.filter(unit => this.canGuard(unit)).length < required) {
                this.outcome(i18n.t(hasGun ? 'game.siege.noGuard' : 'game.siege.noGun'));
                this.evaluateSecondaryConditions(enemyFaction);
                this.game.showVictory(enemyFaction);
            }
            return;
        }
        if (primary?.type === 'relieve_town') {
            const available = playerAlive.filter(unit => !unit.escaped);
            if (available.length < 2 || !available.some(unit => this.canGuard(unit))) {
                this.outcome(i18n.t(available.length < 2 ? 'game.relief.tooFew' : 'game.relief.noGuard'));
                this.evaluateSecondaryConditions(enemyFaction);
                this.game.showVictory(enemyFaction);
            }
            return;
        }
        // Ani úplné vyřazení protivníka nenahrazuje držení pozic.
        if (primary?.type === 'counterattack' || (primary?.type === 'survive' && primary.objectives?.length)) {
            const available = playerAlive.filter(unit => !unit.escaped);
            let reason;
            if (primary.type === 'counterattack') {
                const [summit, sortie] = primary.objectives;
                if (available.length < summit.count + sortie.count) reason = 'game.counterattack.tooFew';
                else if (available.filter(unit => this.canHoldPosition(unit, sortie, true)).length < sortie.count) {
                    reason = 'game.counterattack.noReserve';
                }
            } else {
                const target = primary.objectives.find(objective => objective.id === 'causeway');
                if (target && !available.some(unit => this.canHoldPosition(unit, target, true))) reason = 'game.causeway.noGuard';
            }
            if (reason) {
                this.outcome(i18n.t(reason));
                this.evaluateSecondaryConditions(enemyFaction);
                this.game.showVictory(enemyFaction);
            }
            return;
        }
        if (enemyAlive.length === 0) {
            this.outcome(i18n.t('gameover.reasonEnemyDestroyed'));
            this.evaluateSecondaryConditions(playerFaction);
            this.game.showVictory(playerFaction);
            return;
        }

        // Kontrola defeatConditions ze scénáře
        if (this.game.currentScenario && this.game.currentScenario.defeatConditions) {
            const defeat = this.game.currentScenario.defeatConditions;
            const playerFaction = this.game.currentScenario.playerFaction || 'hussites';
            const enemyFaction = playerFaction === 'hussites' ? 'crusaders' : 'hussites';

            // Smrt velitele = okamžitá porážka
            if (defeat.primary && defeat.primary.type === 'commander_death') {
                const playerCommanders = this.game.units.filter(u =>
                    u.faction === playerFaction && u.unitClass === 'commander' && u.health > 0
                );
                if (playerCommanders.length === 0) {
                    this.outcome(i18n.t('gameLog.commanderFallen'));
                    this.game.showVictory(enemyFaction);
                    return;
                }
            }

            // Ztráta klíčových pozic = porážka
            if (defeat.alternative && defeat.alternative.type === 'lose_positions') {
                const positions = defeat.alternative.positions || [];
                const lostAll = positions.every(pos => {
                    const unit = this.game.getUnitAt(pos[0], pos[1]);
                    return unit && unit.faction === enemyFaction;
                });
                if (lostAll) {
                    this.outcome(i18n.t('gameLog.keyPositionsLost'));
                    this.game.showVictory(enemyFaction);
                    return;
                }
            }

            // Ztráta příliš mnoha jednotek
            if (defeat.primary && defeat.primary.type === 'lose_percent') {
                const playerAlive = this.game.units.filter(u => u.faction === playerFaction && u.health > 0);
                const lostPercent = ((this.game.initialPlayerUnits - playerAlive.length) / this.game.initialPlayerUnits) * 100;
                if (lostPercent >= defeat.primary.percent) {
                    this.outcome(i18n.t('gameLog.tooManyCasualties', { percent: Math.round(lostPercent) }));
                    this.game.showVictory(enemyFaction);
                    return;
                }
            }
        }
    }

    // Počet vozů a děl pro panel i pro vyhodnocení bonusu.
    getProtectedCount(objective) {
        const unitClass = objective.type === 'protect_wagons' ? 'wagon'
            : objective.type === 'protect_artillery' ? 'artillery' : null;
        if (!unitClass) return null;
        return this.game.units.filter(unit => unit.faction === this.game.playerFaction &&
            unit.unitClass === unitClass && unit.health > 0 && !unit.escaped).length;
    }

    // Vyhodnocení sekundárních podmínek
    evaluateSecondaryConditions(winner) {
        if (!this.game.currentScenario || !this.game.currentScenario.victoryConditions) return;
        const conditions = this.game.currentScenario.victoryConditions;
        if (!conditions.secondary) return;

        const playerFaction = this.game.currentScenario.playerFaction || 'hussites';
        const enemyFaction = playerFaction === 'hussites' ? 'crusaders' : 'hussites';
        const isVictory = (winner === playerFaction);

        if (!isVictory) {
            this.game.secondaryResults = [];
            return;
        }

        let secondaryResults = [];
        for (const sec of conditions.secondary) {
            let achieved = false;
            let uncertain = false;
            switch (sec.type) {
                case 'kill_commander':
                    const enemyCommanders = this.game.units.filter(u =>
                        u.faction === enemyFaction &&
                        u.unitClass === 'commander' &&
                        (!sec.target || u.type === sec.target)
                    );
                    achieved = enemyCommanders.length > 0 && enemyCommanders.every(c => c.health <= 0);
                    break;
                case 'no_losses':
                    achieved = this.game.unitsLost === 0;
                    break;
                case 'scout_position':
                    achieved = this.getSiegeProgress().scout.achieved;
                    break;
                case 'max_losses':
                    achieved = this.game.unitsLost <= (sec.maxLosses || 0);
                    break;
                case 'max_losses_percent':
                    achieved = this.game.initialPlayerUnits > 0 &&
                        this.game.unitsLost * 100 < this.game.initialPlayerUnits * sec.percent;
                    break;
                case 'fast_victory':
                    achieved = this.game.turnNumber <= (sec.maxTurns || 5);
                    break;
                case 'hold_position':
                case 'capture_position':
                    achieved = this.getPositionObjectiveProgress(sec).achieved;
                    break;
                case 'destroy_percent':
                    // Kontrola zda hráč zničil X% nepřátel
                    const destroyedPercentSec = (this.game.enemiesKilled / this.game.initialEnemyUnits) * 100;
                    achieved = destroyedPercentSec >= (sec.percent || 50);
                    break;
                case 'capture_wagons':
                    // Kontrola zda hráč zajal nepřátelské vozy
                    const capturedWagons = this.game.units.filter(u =>
                        u.faction === enemyFaction &&
                        u.health <= 0 &&
                        u.unitClass === 'wagon'
                    );
                    achieved = capturedWagons.length >= (sec.count || 1);
                    break;
                case 'survive_commander':
                    // Kontrola zda velitel přežil
                    const playerCommanders = this.game.units.filter(u =>
                        u.faction === playerFaction &&
                        u.unitClass === 'commander' &&
                        (!sec.target || u.type === sec.target) &&
                        u.health > 0 && !u.escaped
                    );
                    achieved = playerCommanders.length > 0;
                    if (this.game.currentScenario.victoryConditions.primary.type === 'escape') {
                        const preserved = this.getPreservedUnitProgress('commander', sec.target);
                        achieved = preserved.alive > 0;
                        uncertain = !achieved && preserved.unknown > 0;
                    }
                    break;
                case 'eliminate_commander':
                case 'kill_commander_alt':
                    // Kontrola zda nepřátelský velitel byl zabit/zajat
                    const enemyCommandersSec = this.game.units.filter(u =>
                        u.faction === enemyFaction &&
                        u.unitClass === 'commander'
                    );
                    achieved = enemyCommandersSec.every(c => c.health <= 0);
                    break;
                case 'protect_wagons':
                    achieved = this.getProtectedCount(sec) >= (sec.minWagons || 1);
                    break;
                case 'save_wagons':
                    // Alias pro protect_wagons
                    const savedWagons = this.game.units.filter(u =>
                        u.faction === playerFaction &&
                        u.unitClass === 'wagon' &&
                        u.health > 0
                    );
                    achieved = savedWagons.length >= (sec.count || 1);
                    if (this.game.currentScenario.victoryConditions.primary.type === 'escape') {
                        const preserved = this.getPreservedUnitProgress('wagon');
                        achieved = preserved.alive >= (sec.count || 1);
                        uncertain = !achieved && preserved.alive + preserved.unknown >= (sec.count || 1);
                    }
                    break;
                case 'protect_artillery':
                    achieved = this.getProtectedCount(sec) >= (sec.minCount || 1);
                    break;
                case 'both_objectives':
                    // Starší definice skutečně vyžaduje oba časové cíle.
                    const objectiveProgress = this.getDualObjectiveProgress();
                    achieved = objectiveProgress.length > 0 && objectiveProgress.every(obj => obj.achieved);
                    break;
                case 'control_objectives':
                    // Dosažitelný bonus při okamžité výhře po jednom cíli:
                    // časový cíl je splněný a obě lokality jsou nyní obsazené.
                    achieved = this.areDualObjectivesControlled();
                    break;
            }
            secondaryResults.push({ ...sec, achieved: uncertain ? null : achieved });
            if (achieved) {
                this.game.addLog(i18n.t('gameLog.objectiveComplete', { description: sec.description }), 'turn');
            }
        }
        this.game.secondaryResults = secondaryResults;
    }

    // Kontrola vítězných podmínek scénáře (po uplynutí času)
    checkScenarioVictoryConditions() {
        if (this.game.gameState !== 'playing') return;
        if (!this.game.currentScenario) {
            console.warn('[VICTORY] checkScenarioVictoryConditions: No current scenario!');
            return;
        }

        if (!this.game.currentScenario.victoryConditions) {
            console.warn(`[VICTORY] checkScenarioVictoryConditions: Scenario "${this.game.currentScenario.name}" has no victory conditions!`);
            return;
        }

        const conditions = this.game.currentScenario.victoryConditions;
        const playerFaction = this.game.currentScenario.playerFaction || 'hussites';
        const enemyFaction = playerFaction === 'hussites' ? 'crusaders' : 'hussites';

        const playerUnits = this.game.units.filter(u => u.faction === playerFaction && u.health > 0);
        const enemyUnits = this.game.units.filter(u => u.faction === enemyFaction && u.health > 0);

        const primary = conditions.primary;
        let victoryAchieved = false;

        switch (primary.type) {
            case 'prepare_siege':
                return this.checkSiegeTurn();

            case 'relieve_town':
                return this.checkReliefTurn();

            case 'counterattack':
                return this.checkCounterattack();

            case 'flank_attack':
                return this.checkFlankAttack();

            case 'survive':
                if (primary.maneuver) return this.checkManeuverTurn(primary);
                const survival = this.getSurvivalProgress();
                const minPercent = survival.minPercent;
                const currentPercent = survival.percent;
                const requiredTurnsSurvive = survival.turns;

                // Kontrola proběhne až po DOKONČENÍ požadovaného počtu kol.
                // turnNumber se zvyšuje při přepnutí na husity - vyhodnocení
                // při turnNumber == required by nepřítele připravilo o jeho
                // poslední tah ("přežij 12 kol" by znamenalo 11 tahů nepřítele)
                if (this.game.turnNumber <= requiredTurnsSurvive) {
                    // Ještě neuplynul požadovaný čas - pokračujeme ve hře
                    // Předčasné porážky při ztrátě všech možných obránců řeší checkVictory.
                    return;
                }

                // Uplynul požadovaný čas - vyhodnotíme podle procenta jednotek
                // Některé obranné scénáře dovolují draze zaplacené vítězství,
                // pokud na bojišti zůstal už jen nepřátelský velitel bez armády.
                // Je to výslovně datová alternativa, globální význam velitelů
                // ani ostatní scénáře tím neměníme.
                const fieldArmyEliminated = this.fieldArmyAlternativeAchieved(primary, playerFaction, enemyFaction);
                const requiredEnemyDefeated = !primary.requiredEnemyType ||
                    !enemyUnits.some(unit => unit.type === primary.requiredEnemyType);
                victoryAchieved = (currentPercent >= minPercent || fieldArmyEliminated) && requiredEnemyDefeated;
                // Odehrálo se requiredTurnsSurvive kol (turnNumber už je o 1 dál)
                this.game.gameOverTurn = requiredTurnsSurvive;

                if (survival.causeway) {
                    victoryAchieved = victoryAchieved && survival.causeway.achieved;
                    const key = !survival.causeway.achieved ? 'gap'
                        : !victoryAchieved ? 'losses' : currentPercent < minPercent ? 'costly' : 'victory';
                    this.outcome(i18n.t(`game.causeway.${key}`, {
                        guards: survival.causeway.captured, alive: survival.alive, minimum: survival.minimum
                    }));
                } else if (survival.wall) {
                    victoryAchieved = victoryAchieved && survival.wall.achieved;
                    this.outcome(i18n.t(victoryAchieved ? 'game.wall.victory' : 'game.wall.defeat', {
                        alive: survival.alive, minimum: survival.minimum,
                        guards: survival.wall.captured, required: survival.wall.required
                    }));
                } else if (fieldArmyEliminated && currentPercent < minPercent) {
                    this.outcome(i18n.t('gameLog.victoryFieldArmyEliminated', {
                        turn: requiredTurnsSurvive,
                        percent: Math.round(currentPercent)
                    }));
                } else if (victoryAchieved) {
                    this.outcome(i18n.t('gameLog.victorySurvival', { turn: requiredTurnsSurvive, percent: Math.round(currentPercent) }));
                } else if (!requiredEnemyDefeated && currentPercent >= minPercent) {
                    this.outcome(i18n.t('gameLog.defeatSurvivalTarget', {
                        target: i18n.t(`units.${primary.requiredEnemyType}.name`)
                    }));
                } else {
                    this.outcome(i18n.t('gameLog.defeatSurvival', { percent: Math.round(currentPercent), required: minPercent }));
                }
                break;

            case 'destroy_percent':
                const destroyPercent = primary.percent || 50;
                const destroyedPercent = (this.game.enemiesKilled / this.game.initialEnemyUnits) * 100;
                victoryAchieved = destroyedPercent >= destroyPercent;

                if (victoryAchieved) {
                    this.outcome(this.percentageOutcome(true, Math.round(destroyedPercent)));
                } else {
                    this.outcome(this.percentageOutcome(false, Math.round(destroyedPercent), destroyPercent));
                }
                break;

            case 'hold_position':
                const requiredPositions = primary.positions || [];

                // Kontrola, zda nepřítel obsadil nějakou klíčovou pozici
                const enemyOccupiedPositions = requiredPositions.filter(pos => {
                    const unit = this.game.getUnitAt(pos[0], pos[1]);
                    return unit && unit.faction === enemyFaction && unit.health > 0;
                });

                const requiredTurnsHold = primary.turns || this.game.currentScenario.maxTurns;

                // Kontrola musí proběhnout až po DOKONČENÍ požadovaného počtu
                // kol (viz komentář u 'survive'); porážka při ztrátě pozice
                // platí průběžně
                if (this.game.turnNumber <= requiredTurnsHold) {
                    // Porážka pokud nepřítel obsadil JAKOUKOLI klíčovou pozici
                    if (enemyOccupiedPositions.length > 0) {
                        this.outcome(i18n.t('gameLog.keyPositionsLost'));
                        this.game.showVictory(enemyFaction);
                        return;
                    }
                    // Jinak pokračuje hra (i když je pozice prázdná)
                    return;
                }

                // Uplynul požadovaný čas - vyhodnotíme podle obsazených pozic nepřítelem
                // Vítězství pokud nepřítel neobsadil pozice
                victoryAchieved = enemyOccupiedPositions.length === 0;
                this.game.gameOverTurn = requiredTurnsHold;

                if (victoryAchieved) {
                    this.outcome(i18n.t('gameLog.victoryHoldPosition', { turn: requiredTurnsHold }));
                } else {
                    this.outcome(i18n.t('gameLog.keyPositionsLost'));
                }
                break;

            case 'escape': {
                const required = primary.unitsRequired || 5;
                const escaped = this.game.escapedUnits || 0;
                const historicalVictory = escaped >= required;
                const deadline = this.game.currentScenario.maxTurns;
                // Únik může zvítězit ihned, scénářová alternativa se však
                // posuzuje teprve po dohrání posledního kola.
                if (!historicalVictory && deadline && this.game.turnNumber <= deadline) return;
                const fieldArmyEliminated = !historicalVictory &&
                    this.fieldArmyAlternativeAchieved(primary, playerFaction, enemyFaction);
                victoryAchieved = historicalVictory || fieldArmyEliminated;
                if (deadline && this.game.turnNumber > deadline) this.game.gameOverTurn = deadline;

                if (fieldArmyEliminated) {
                    this.outcome(i18n.t('gameLog.victoryAlternativeFieldArmy'));
                } else if (historicalVictory) {
                    this.outcome(i18n.t('gameLog.victoryEscape', { escaped: escaped }));
                } else {
                    this.outcome(i18n.t('gameLog.defeatEscape', { escaped: escaped, required: required }));
                }
                break;
            }

            case 'survive_turns':
                const requiredTurns = primary.turns || this.game.currentScenario.maxTurns;
                // Průběžná kontrola není porážka: nepřítel musí odehrát i poslední kolo.
                if (this.game.turnNumber <= requiredTurns) return;
                // > místo >=: kolo musí být dokončené (viz komentář u 'survive')
                victoryAchieved = this.game.turnNumber > requiredTurns;
                this.game.gameOverTurn = requiredTurns;

                if (victoryAchieved) {
                    this.outcome(i18n.t('gameLog.victorySurviveTurns', { turns: requiredTurns }));
                } else {
                    this.outcome(i18n.t('gameLog.defeatSurviveTurns', { turns: requiredTurns }));
                }
                break;

            case 'capture_position':
                const capturePositions = primary.positions || [];
                const captureCount = primary.count || capturePositions.length;
                const capturedPositions = capturePositions.filter(pos => {
                    const unit = this.game.getUnitAt(pos[0], pos[1]);
                    return unit && unit.faction === playerFaction && unit.health > 0;
                });
                victoryAchieved = capturedPositions.length >= captureCount;

                if (victoryAchieved) {
                    this.outcome(i18n.t('gameLog.victoryCapturePosition', { count: capturedPositions.length }));
                } else {
                    this.outcome(i18n.t('gameLog.defeatCapturePosition', { count: capturedPositions.length, required: captureCount }));
                }
                break;

            case 'breakthrough': {
                // P5: dopředný průlom - obsaď >=count pozic hluboko v území nepřítele
                // do kola `deadline`, jinak se nepřítel přeskupí a bitva je ztracena.
                // Nutí opustit hradbu a postupovat (páruje s P4 mobilní hradbou).
                const btPositions = primary.positions || [];
                const btNeed = primary.count || 1;
                const btDeadline = primary.deadline || this.game.currentScenario.maxTurns;
                const btHeld = btPositions.filter(pos => {
                    const u = this.game.getUnitAt(pos[0], pos[1]);
                    return u && u.faction === playerFaction && u.health > 0;
                }).length;

                if (btHeld >= btNeed) {
                    victoryAchieved = true;
                    this.game.gameOverTurn = this.game.turnNumber;
                    this.outcome(i18n.t('gameLog.victoryBreakthrough', { count: btHeld }));
                    break; // -> vyhodnocení vítězství níže (showVictory hráče)
                }
                if (this.game.turnNumber > btDeadline) {
                    this.game.gameOverTurn = btDeadline;
                    this.outcome(i18n.t('gameLog.defeatBreakthrough', { deadline: btDeadline }));
                    this.game.showVictory(enemyFaction);
                    return;
                }
                return; // ještě je čas, hra pokračuje
            }

            case 'dual_objective':
            case 'dual_objective_battle': {
                const achievedObjectives = this.getDualObjectiveProgress().filter(objective => objective.achieved);
                victoryAchieved = achievedObjectives.length > 0;
                if (victoryAchieved) {
                    this.outcome(this.heldObjectiveResult(achievedObjectives));
                } else {
                    this.outcome(i18n.t('gameLog.defeatDualObjective'));
                }
                break;
            }

            case 'destroy_or_rout':
                // Vítězství pokud nepřítel je zničen NEBO prchá (morální zlom)
                const enemyRouting = enemyUnits.filter(u => u.isRouting).length;
                const enemyDestroyed = (this.game.enemiesKilled / this.game.initialEnemyUnits) * 100;
                victoryAchieved = (enemyDestroyed >= (primary.percent || 50)) ||
                    (this.game.moraleBroken && enemyRouting > enemyUnits.length / 2);

                if (victoryAchieved) {
                    this.outcome(this.armyOutcome(enemyDestroyed, enemyRouting, enemyUnits.length));
                } else {
                    this.outcome(i18n.t('gameLog.defeatDestroyOrRout'));
                }
                break;

            case 'tutorial_complete':
                // Tutoriál má vlastní systém - toto je jen fallback
                victoryAchieved = true;
                this.game.addLog(i18n.t('tutorial.completed'), 'turn');
                break;

            default:
                victoryAchieved = false;
        }

        // Vyhodnocení výsledku
        if (victoryAchieved) {
            this.evaluateSecondaryConditions(playerFaction);
            this.game.showVictory(playerFaction);
        } else {
            this.game.showVictory(enemyFaction);
        }
    }

    // Průběžná kontrola vítězství - pouze pro splnění podmínky (ne porážka)
    // Používá se pro destroy_percent, destroy_or_rout a capture_position,
    // které jinak čekají na vypršení maxTurns
    checkMidGameVictory() {
        if (this.game.gameState !== 'playing') return;
        if (!this.game.currentScenario?.victoryConditions?.primary) return;

        const primary = this.game.currentScenario.victoryConditions.primary;
        const playerFaction = this.game.currentScenario.playerFaction || 'hussites';
        const enemyFaction = playerFaction === 'hussites' ? 'crusaders' : 'hussites';

        let victoryAchieved = false;

        switch (primary.type) {
            case 'counterattack':
                return this.checkCounterattack();
            case 'flank_attack':
                return this.checkFlankAttack();
            case 'destroy_percent': {
                const percent = primary.percent || 50;
                const destroyed = (this.game.enemiesKilled / this.game.initialEnemyUnits) * 100;
                victoryAchieved = destroyed >= percent;
                if (victoryAchieved) {
                    this.outcome(this.percentageOutcome(true, Math.round(destroyed)));
                }
                break;
            }
            case 'destroy_or_rout': {
                const enemyUnits = this.game.units.filter(u => u.faction === enemyFaction && u.health > 0);
                const enemyRouting = enemyUnits.filter(u => u.isRouting).length;
                const destroyed = (this.game.enemiesKilled / this.game.initialEnemyUnits) * 100;
                victoryAchieved = (destroyed >= (primary.percent || 50)) ||
                    (this.game.moraleBroken && enemyRouting > enemyUnits.length / 2);
                if (victoryAchieved) {
                    this.outcome(this.armyOutcome(destroyed, enemyRouting, enemyUnits.length));
                }
                break;
            }
            case 'capture_position': {
                const positions = primary.positions || [];
                const count = primary.count || positions.length;
                const captured = positions.filter(pos => {
                    const unit = this.game.getUnitAt(pos[0], pos[1]);
                    return unit && unit.faction === playerFaction && unit.health > 0;
                });
                victoryAchieved = captured.length >= count;
                if (victoryAchieved) {
                    this.outcome(i18n.t('gameLog.victoryCapturePosition', { count: captured.length }));
                }
                break;
            }
        }

        if (victoryAchieved) {
            this.evaluateSecondaryConditions(playerFaction);
            this.game.showVictory(playerFaction);
        }
    }

    // Kontrola progressu dual objective
    checkDualObjectiveProgress() {
        if (this.game.gameState !== 'playing') return;
        if (!this.game.currentScenario || !this.game.currentScenario.victoryConditions) return;
        const conditions = this.game.currentScenario.victoryConditions;
        if (!['dual_objective', 'dual_objective_battle'].includes(conditions.primary?.type)) return;
        const objectives = conditions.primary.objectives || [];

        if (!this.game.objectiveHeldTurns) {
            this.game.objectiveHeldTurns = {};
        }

        for (const obj of objectives) {
            if (obj.type === 'capture_position') {
                if (this.isObjectiveOccupied(obj)) {
                    this.game.objectiveHeldTurns[obj.id] = (this.game.objectiveHeldTurns[obj.id] || 0) + 1;
                } else {
                    this.game.objectiveHeldTurns[obj.id] = 0;
                }
            }
        }

        // Nejprve aktualizovat všechny cíle, až potom rozhodnout. Jinak
        // bonus a závěr závisejí na pořadí cílů v datovém souboru.
        const achieved = this.getDualObjectiveProgress().filter(objective => objective.achieved);
        if (achieved.length > 0) {
            const playerFaction = this.game.currentScenario.playerFaction || 'hussites';
            this.outcome(this.heldObjectiveResult(achieved));
            this.evaluateSecondaryConditions(playerFaction);
            this.game.showVictory(playerFaction);
        }
    }
}
