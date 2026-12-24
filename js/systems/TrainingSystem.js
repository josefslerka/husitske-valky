// Průvodce třemi cvičeními. Pozoruje dokončené skutečné akce; výpočet pohybu,
// poškození, obrany ani pořadí akcí nepřepisuje. Omezení rozkazů platí výhradně
// pro tuto instanci cvičiště a brání utracení akce potřebné v aktuálním kroku.
class TrainingSystem {
    static buttons = {
        attack: 'btn-attack', defend: 'btn-defend', formation: 'btn-formation',
        formationLine: 'btn-formation-line', marchMode: 'btn-formation-march', endTurn: 'btn-end-turn'
    };

    constructor(game, lessonId) {
        this.game = game;
        this.lesson = TrainingScenarios.getLesson(lessonId);
        this.index = 0;
        this.units = {};
        this.restorations = [];
        this.active = true;
        this.waitingForOpponent = false;
        this.coverShots = 0;
        this.game.isTutorial = true;
        this.installPracticeActions();
    }

    get step() { return this.lesson.steps[this.index] || null; }
    get completed() { return this.index >= this.lesson.steps.length; }

    // Hra už tyto události posílá staršímu tutoriálu uprostřed akcí.
    // Cvičiště čeká až na dokončení celé akce, včetně animací a krycí palby.
    triggerTutorialEvent() {}

    replace(owner, name, replacement) {
        const own = Object.hasOwn(owner, name), original = owner[name];
        owner[name] = replacement(original);
        this.restorations.push(() => { if (own) owner[name] = original; else delete owner[name]; });
    }

    installPracticeActions() {
        const controller = this, game = this.game;
        const observe = (owner, name, action, actor = args => args[0]) => {
            this.replace(owner, name, original => function(...args) {
                const unit = actor(args), faction = game.currentFaction;
                if (!controller.allows(action, unit, args)) return false;
                const defending = unit?.isDefending;
                const finish = result => {
                    const success = action === 'defend' ? unit?.isDefending && !defending : result === true;
                    if (success && controller.active && controller.step && faction === game.playerFaction) controller.advance();
                    return result;
                };
                const result = original.apply(this, args);
                return result?.then ? result.then(finish) : finish(result);
            });
        };
        observe(game, 'moveUnit', 'move');
        observe(game.combatSystem, 'performAttack', 'attack');
        observe(game.combatSystem, 'defendSelectedUnit', 'defend', () => game.selectedUnit);
        observe(game, 'toggleWagonFormation', 'formation');
        observe(game, 'toggleWagonFormationLine', 'formationLine');
        observe(game, 'toggleWagonMarch', 'marchMode');
        observe(game, 'marchWagonLine', 'marchMove');
        this.replace(game, 'endTurn', original => function() {
            if (!controller.allows('endTurn')) return false;
            return original.call(this);
        });
        this.replace(game, 'undoLastMove', original => function() {
            return controller.allows('undo') && original.call(this);
        });
        this.replace(game, 'activateChoral', () => () => false);

        // Mapa, karta oddílu a dotykové rozkazy vycházejí ze stejných povolených cílů.
        // Reakční výstřely a nepřátelské tahy mají vlastní pravidla.
        this.replace(game.combatSystem, 'canAttack', original => function(attacker, target, options) {
            if (!options?.reaction && attacker?.faction === game.playerFaction && !controller.permits('attack', attacker, target)) return false;
            return original.call(this, attacker, target, options);
        });
        this.replace(game, 'getValidMoves', original => function(unit, options) {
            if (unit.faction !== game.playerFaction || options?.visibleEnemyPreview) return original.call(this, unit, options);
            const march = unit.isWagon() && unit.formationClosed && unit.marching;
            if (!controller.permits(march ? 'marchMove' : 'move', unit)) return [];
            const moves = original.call(this, unit, options);
            // Klik na vlastní vůz ho vybírá. Směr pochodu hráč zadává prázdným polem.
            return march ? moves.filter(hex => !game.getUnitAt(hex.col, hex.row)) : moves;
        });

        // Reakční palba obchází performAttack; započítáme jen skutečný úspěšný výstřel.
        this.replace(game.combatSystem, 'resolveAttack', original => async function(attacker, defender, options = {}) {
            const result = await original.call(this, attacker, defender, options);
            if (result && controller.active && options.reaction && attacker === controller.units.shooter) controller.coverShots++;
            return result;
        });
        // Zkušební situace nikdy nepřepisuje ruční ani automatickou rozehranou bitvu.
        this.replace(game, 'saveGame', () => () => false);
        this.replace(game, 'scheduleAI', () => () => this.runOpponentTurn());
        this.replace(game, 'destroy', original => function() {
            controller.destroy();
            return original.call(this);
        });
    }

    start() {
        for (const definition of this.lesson.units) {
            const position = this.game.hexGrid.scenarioToMap(definition.col, definition.row);
            this.units[definition.role] = this.game.getUnitAt(position.col, position.row);
        }
        document.getElementById('game-container').classList.add('practice-battle');
        document.getElementById('training-panel').classList.remove('hidden');
        this.showStep();
    }

    permits(action, unit, target) {
        if (!this.active || this.waitingForOpponent || this.demoFailed) return false;
        const step = this.step;
        if (!step) return true;
        if (step.action !== action) return false;
        if (action === 'endTurn') return true;
        if (!unit || unit.faction !== this.game.playerFaction || unit.health <= 0) return false;
        if (step.actor) return unit === this.units[step.actor] && (!target || target === this.units[step.target]);
        if (!unit.isWagon()) return false;
        if (step.closed !== undefined) return unit.formationClosed === step.closed && !unit.hasMoved;
        return unit.formationClosed && unit.marching === step.marching && (action !== 'marchMove' || !unit.hasMoved);
    }

    allows(action, unit, args = []) {
        if (!this.active || this.game.gameState !== 'playing') return false;
        if (this.game.currentFaction === this.game.aiFaction) return true;
        if (this.permits(action, unit, action === 'attack' ? args[1] : null)) return true;
        this.hint();
        return false;
    }

    advance() {
        this.index++;
        this.showStep();
    }

    eligibleUnits() {
        if (!this.step || this.step.action === 'endTurn') return [];
        return this.game.units.filter(unit => this.permits(this.step.action, unit));
    }

    showStep() {
        document.getElementById('training-hint').classList.add('hidden');
        const game = this.game, step = this.step;
        const eligible = this.eligibleUnits();
        const marked = step?.mark ? [this.units[step.mark]]
            : step && !['move', 'marchMove'].includes(step.action) ? eligible : [];
        game.hexGrid.trainingHexes = marked.map(({ col, row }) => ({ col, row }));
        const selected = game.selectedUnit;
        if (eligible.length) {
            game.selectUnit(eligible.includes(selected) ? selected : eligible[0]);
        } else if (this.completed && selected?.canAct()) {
            game.selectUnit(selected);
        } else {
            game.deselectUnit();
        }
        this.render();
        game.updateEndTurnButton();
        game.render();
    }

    syncControls() {
        const game = this.game, step = this.step, unit = game.selectedUnit;
        const ready = game.currentFaction === game.playerFaction && game.canStartAction();
        for (const [action, id] of Object.entries(TrainingSystem.buttons)) {
            const button = document.getElementById(id);
            button.classList.toggle('training-unavailable', !!step && action !== 'endTurn' && action !== step.action);
            let enabled = ready && this.permits(action, unit);
            if (action !== 'endTurn') enabled = enabled && !!unit && game.canStartAction(unit) && !button.classList.contains('hidden');
            if (enabled && action === 'attack') enabled = game.combatSystem.getValidAttackTargets(unit).length > 0;
            if (enabled && action === 'defend') enabled = unit.canAct();
            button.disabled = !enabled;
        }
        document.getElementById('btn-end-turn').classList.remove('pulse');
        document.getElementById('btn-undo').classList.toggle('training-unavailable', !!step);
        document.getElementById('defend-explanation').classList.toggle('training-unavailable', !!step && step.action !== 'defend');
        for (const id of ['btn-save', 'btn-pause-save']) document.getElementById(id).disabled = true;

        const command = document.getElementById('training-command');
        const sourceId = TrainingSystem.buttons[step?.action];
        const source = sourceId && document.getElementById(sourceId);
        const select = step && !this.permits(step.action, unit) && this.eligibleUnits().length > 0;
        const visible = !!(select || source) && !this.waitingForOpponent && !this.demoFailed;
        command.classList.toggle('hidden', !visible);
        command.disabled = !ready || !visible || (!select && source.disabled);
        if (visible) {
            if (select) command.textContent = i18n.t('training.selectUnit');
            else command.textContent = step.action === 'attack' ? i18n.t('training.attackTarget') : source.textContent;
        }
    }

    issueStepCommand() {
        const step = this.step;
        if (!step || document.getElementById('training-command').disabled) return;
        const unit = this.game.selectedUnit;
        if (!this.permits(step.action, unit)) {
            const eligible = this.eligibleUnits()[0];
            if (eligible) this.game.selectUnit(eligible);
        } else if (step.action === 'attack') {
            this.game.combatSystem.performAttack(unit, this.units[step.target]);
        } else {
            document.getElementById(TrainingSystem.buttons[step.action]).click();
        }
    }

    render() {
        if (!this.active) return;
        const key = `training.lessons.${this.lesson.id}`, step = this.step;
        const progress = i18n.t(this.completed ? 'training.completed' : 'training.progress', {
            lesson: TrainingScenarios.lessons.indexOf(this.lesson) + 1, total: TrainingScenarios.lessons.length,
            step: Math.min(this.index + 1, this.lesson.steps.length), steps: this.lesson.steps.length
        });
        document.getElementById('training-progress').textContent = progress;
        const objective = this.game.currentScenario.victoryConditions.primary;
        if (this.completed && objective.description !== progress) {
            objective.description = progress;
            this.game.view.panels?.updateObjectiveProgress();
        }
        document.getElementById('training-title').textContent = i18n.t(this.completed ? key + '.doneTitle' : key + `.steps.${step.id}.title`);
        document.getElementById('training-text').textContent = i18n.t(this.completed ? key + '.done'
            : this.waitingForOpponent ? 'training.waitOpponent' : key + `.steps.${step.id}.text`);
        document.getElementById('training-free').classList.toggle('hidden', !this.completed);
        document.getElementById('training-next').classList.toggle('hidden', !this.completed);
        document.getElementById('training-next').textContent = i18n.t(this.lesson === TrainingScenarios.lessons.at(-1) ? 'training.finish' : 'training.next');
        if (!document.getElementById('training-hint').classList.contains('hidden')) this.hint(this.hintKey);
        this.syncControls();
    }

    relocalize() {
        const localized = TrainingScenarios.createScenario(this.lesson.id);
        const scenario = this.game.currentScenario;
        for (const key of ['name', 'date', 'description', 'briefing']) scenario[key] = localized[key];
        scenario.victoryConditions.primary.description = localized.victoryConditions.primary.description;
        document.getElementById('battle-name').textContent = scenario.name;
        document.getElementById('battle-date').textContent = scenario.date;
        this.game.updateUnitPanel(this.game.selectedUnit);
        this.render();
    }

    hint(key = 'training.followStep') {
        if (!this.step || this.waitingForOpponent) return;
        if (this.demoFailed) key = 'training.retryHint';
        this.hintKey = key;
        const hint = document.getElementById('training-hint');
        hint.textContent = i18n.t(key);
        hint.classList.remove('hidden');
    }

    async runOpponentTurn() {
        const game = this.game, step = this.step, shots = this.coverShots;
        this.waitingForOpponent = true;
        document.getElementById('training-hint').classList.add('hidden');
        this.render();
        game.aiRunning = true;
        game.showAIThinking(true);
        try {
            if (!await game.actions.wait(500) || !this.active) return;
            if (step?.opponentMove) {
                const destination = game.hexGrid.scenarioToMap(...step.opponentMove);
                const moved = await game.moveUnit(this.units.target, destination.col, destination.row);
                if (!this.active) return;
                this.demoFailed = !moved || this.coverShots - shots !== (step.id === 'coverFire' ? 1 : 0);
                if (!this.demoFailed && step.opponentAttack) {
                    this.demoFailed = !await game.combatSystem.performAttack(this.units.target, this.units.shooter);
                }
            }
            if (!await game.actions.wait(200) || !this.active) return;
            game.endTurn();
        } finally {
            game.aiRunning = false;
            this.waitingForOpponent = false;
            if (this.active) {
                game.showAIThinking(false);
                if (step && !this.demoFailed && game.currentFaction === game.playerFaction) this.advance();
                else {
                    if (this.demoFailed) this.hint('training.retryHint');
                    this.render();
                    game.updateEndTurnButton();
                }
            }
        }
    }

    destroy() {
        this.active = false;
        this.game.hexGrid.trainingHexes = [];
        document.getElementById('training-panel').classList.add('hidden');
        document.getElementById('game-container').classList.remove('practice-battle');
        for (const id of [...Object.values(TrainingSystem.buttons), 'btn-undo']) {
            const button = document.getElementById(id);
            button.classList.remove('training-unavailable');
            button.disabled = false;
        }
        document.getElementById('defend-explanation').classList.remove('training-unavailable');
        for (const id of ['btn-save', 'btn-pause-save']) document.getElementById(id).disabled = false;
        for (const restore of this.restorations.reverse()) restore();
        this.restorations = [];
    }
}
