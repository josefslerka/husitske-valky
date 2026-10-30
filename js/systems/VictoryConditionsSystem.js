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

    // Název interního enemiesKilled ani jeho význam neměníme. Tachov má
    // výslovně zachovaný původní text až do samostatně schváleného balíčku.
    percentageOutcome(victory, percent, required) {
        const legacy = this.game.currentScenario?.id === 'tachov_1427';
        return i18n.t(legacy
            ? (victory ? 'gameLog.victoryDestruction' : 'gameLog.defeatDestruction')
            : (victory ? 'gameLog.victoryOutOfAction' : 'gameLog.defeatOutOfAction'), { percent, required });
    }

    armyOutcome(percent, routing, total) {
        if (this.game.currentScenario?.id === 'tachov_1427') {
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
            description: i18n.t('game.defeat.positionsRule')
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
        if (enemySurvivors.length === 0 || !enemySurvivors.every(unit => unit.isCommander?.())) return false;
        if (!alternative.survivingCommander) return true;
        return this.game.units.some(unit =>
            unit.faction === playerFaction && unit.type === alternative.survivingCommander &&
            unit.health > 0 && !unit.escaped
        );
    }

    // Jediný čtecí pohled pro pravidla, panel cílů i závěr. Souřadnice
    // pocházejí z aktivního scénáře, takže respektují převod i save/load.
    isObjectiveOccupied(objective) {
        const faction = this.game.currentScenario?.playerFaction || 'hussites';
        const positions = objective.positions || [];
        return positions.length > 0 && positions.every(([col, row]) => {
            const unit = this.game.getUnitAt(col, row);
            return unit && unit.faction === faction && unit.health > 0 && !unit.escaped;
        });
    }

    getDualObjectiveProgress() {
        const primary = this.game.currentScenario?.victoryConditions?.primary;
        if (!['dual_objective', 'dual_objective_battle'].includes(primary?.type)) return [];
        return (primary.objectives || []).map(objective => {
            const occupied = this.isObjectiveOccupied(objective);
            const requiredTurns = objective.holdTurns || 1;
            const heldTurns = this.game.objectiveHeldTurns?.[objective.id] || 0;
            const achieved = objective.type === 'capture_position'
                ? occupied && heldTurns >= requiredTurns
                : objective.type === 'hold_position' && occupied;
            return { ...objective, occupied, heldTurns, requiredTurns, achieved };
        });
    }

    areDualObjectivesControlled() {
        const progress = this.getDualObjectiveProgress();
        return progress.length > 0 && progress.some(objective => objective.achieved)
            && progress.every(objective => objective.occupied);
    }

    // Jediný výpočet obsazení pro volitelné cíle, jejich náhled a výsledek.
    // Držení se posuzuje při vítězství; nevede se skrytá historie opuštění pole.
    getPositionObjectiveProgress(objective) {
        const faction = this.game.currentScenario?.playerFaction || 'hussites';
        const positions = objective.positions || [];
        const required = objective.count ?? (objective.type === 'hold_position'
            ? Math.ceil(positions.length / 2) : positions.length);
        const captured = positions.filter(([col, row]) => {
            const unit = this.game.getUnitAt(col, row);
            return unit && unit.faction === faction && unit.health > 0 && !unit.escaped;
        }).length;
        return { ...objective, captured, required,
            achieved: positions.length > 0 && required > 0 && captured >= required };
    }

    getSecondaryPositionProgress() {
        return (this.game.currentScenario?.victoryConditions?.secondary || [])
            .filter(objective => objective.mapMarker && ['hold_position', 'capture_position'].includes(objective.type))
            .map(objective => this.getPositionObjectiveProgress(objective));
    }

    // Čtecí pohled pro pravidla i vysvětlení přežití. Posily nenahrazují
    // původní obranu; stejné počítání používáme při rozhodnutí o výsledku.
    getSurvivalProgress() {
        const scenario = this.game.currentScenario;
        const primary = scenario?.victoryConditions?.primary;
        if (primary?.type !== 'survive') return null;
        const faction = scenario.playerFaction || 'hussites';
        const total = this.game.initialPlayerUnits;
        const alive = this.game.units.filter(unit =>
            unit.faction === faction && unit.health > 0 && !unit.isReinforcement).length;
        const minPercent = primary.minUnitsPercent || 0;
        const turns = primary.turns || scenario.maxTurns;
        return {
            alive, total, minPercent, turns,
            minimum: Math.ceil(total * minPercent / 100),
            percent: Math.min(100, alive / total * 100),
            completedTurns: Math.min(turns, Math.max(0, this.game.turnNumber - 1))
        };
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

        const hussitesAlive = this.game.units.filter(u => u.faction === 'hussites' && u.health > 0);
        const crusadersAlive = this.game.units.filter(u => u.faction === 'crusaders' && u.health > 0);

        // Standardní kontrola - všechny jednotky jedné strany mrtvé
        if (hussitesAlive.length === 0) {
            this.outcome(i18n.t('gameover.reasonAllUnitsLost'));
            this.evaluateSecondaryConditions('crusaders');
            this.game.showVictory('crusaders');
            return;
        } else if (crusadersAlive.length === 0) {
            this.outcome(i18n.t('gameover.reasonEnemyDestroyed'));
            this.evaluateSecondaryConditions('hussites');
            this.game.showVictory('hussites');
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
                    // Kontrola zda hráč uchránil své vozy
                    const playerWagons = this.game.units.filter(u =>
                        u.faction === playerFaction &&
                        u.unitClass === 'wagon' &&
                        u.health > 0
                    );
                    achieved = playerWagons.length >= (sec.minWagons || 1);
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
                    // Kontrola zda hráč uchránil své děla
                    const playerArtillery = this.game.units.filter(u =>
                        u.faction === playerFaction &&
                        u.unitClass === 'artillery' &&
                        u.health > 0
                    );
                    achieved = playerArtillery.length >= (sec.minCount || 1);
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
            case 'survive':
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
                    // (porážka před vypršením času jen pokud zemřou všechny jednotky - to řeší checkVictory)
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

                if (fieldArmyEliminated && currentPercent < minPercent) {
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
                const achievedObjectives = this.getDualObjectiveProgress()
                    .filter(objective => objective.achieved).map(objective => objective.description);
                victoryAchieved = achievedObjectives.length > 0;
                if (victoryAchieved) {
                    this.outcome(i18n.t('gameLog.victoryDualObjective', { objectives: achievedObjectives.join(', ') }));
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
            this.outcome(i18n.t('gameLog.victoryObjectiveHeld', {
                description: achieved.map(objective => objective.description).join(', ')
            }));
            this.evaluateSecondaryConditions(playerFaction);
            this.game.showVictory(playerFaction);
        }
    }
}
