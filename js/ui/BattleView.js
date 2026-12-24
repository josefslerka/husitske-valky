// Prohlížečový adaptér bitvy: vstupy, kamera, Canvas a krátkodobé UI.
// Herní stav mění výhradně voláním příkazů Game; render stav pouze čte.
class BattleView {
    constructor(game) {
        this.game = game;
        this.animationLoop = null;
        this.eventNotificationQueue = [];
        this.activeEventNotification = null;
        this.activeEventNotificationItem = null;
        this.activeEventNotificationElements = null;
        this.eventNotificationTimer = null;
        this.eventAbortController = new AbortController();
        this.minimap = new Minimap(document.getElementById('minimap'), game.hexGrid);
        this.panels = new BattlePanels(game);
        this.tooltip = new BattleTooltip(game);
        this.orders = new BattleOrders(this);
        this.mapInput = new BattleMapInput(this);
        this.backgroundPaused = false;
        this.animationEnabled = false;
        this.moveAnimation = null;
        this.previewedEnemyUnit = null;
        this.setupEventListeners();
    }

    destroy() {
        this.mapInput.cancel();
        this.orders.cancel();
        this.stopAnimationLoop();
        this.moveAnimation = null;
        this.eventAbortController.abort();
        this.minimap.destroy();
        this.tooltip.hideTooltip();
        this.clearEventNotifications();
        this.showAIThinking(false);
    }

    factionLabel(faction) { return this.panels.factionLabel(faction); }
    updateUI() {
        if (this.game.gameState !== 'playing' || this.game.currentFaction !== (this.game.playerFaction || 'hussites')) this.hideTooltip();
        this.panels.updateUI();
        this.orders.refresh();
    }
    updateEndTurnButton() { this.panels.updateEndTurnButton(); this.orders.refresh(); }
    updateArmyOverview() {
        this.panels.updateArmyOverview(); this.panels.updateSecondaryObjectives(); this.panels.updateDefeatObjectives();
    }
    renderMoraleBar(prefix, faction, aliveCount) { return this.panels.renderMoraleBar(prefix, faction, aliveCount); }
    updateUnitPanel(unit) {
        this.panels.updateUnitPanel(unit && this.game.fogOfWarSystem.isEnemyVisible(unit) ? unit : null);
        this.panels.updateSecondaryObjectives(); this.orders.refresh();
    }
    updateChoralButton() { return this.panels.updateChoralButton(); }

    showPhase(phase) { this.panels.showPhase(phase); }
    showPhaseBanner(name, description) { this.panels.showPhaseBanner(name, description); }
    updatePhaseDescription(description) { this.panels.updatePhaseDescription(description); }
    handleMouseMove(event) { this.tooltip.handleMouseMove(event); }
    hideTooltip() { this.tooltip.hideTooltip(); }

    handleClick(event) {
        if (this.mapInput.ignoreClick) { this.mapInput.ignoreClick = false; return; }
        this.handleMapTap(event, this.orders.isCompact());
    }

    handleMapTap(event, useTouchOrders = false) {
        const grid = this.game.hexGrid;
        const pos = this.mapInput.screenToWorld(event.clientX, event.clientY);
        const hex = grid.pixelToHex(pos.x, pos.y);
        if (this.game.gameState !== 'playing') {
            this.orders.cancel();
            this.game.handleHexClick(hex);
            return;
        }
        if (useTouchOrders) this.orders.tap(hex);
        else { this.orders.cancel(); this.game.handleHexClick(hex); }
    }

    configureScenario(scenario) {
        document.getElementById('game-container').classList.toggle('catholic-battle', scenario?.playerFaction === 'crusaders');
        // Nastavení zvýrazněné cílové zóny (únik, průlom nebo obsazení pozic)
        // Game už převedl souřadnice vítězných podmínek na mapu.
        this.game.hexGrid.setEscapeZone([]);
        this.game.hexGrid.secondaryObjectiveHexes = this.game.victoryConditionsSystem.getSecondaryPositionProgress()
            .flatMap(objective => objective.positions.map(([col, row]) => ({ col, row })));
        this.game.hexGrid.defeatObjectiveHexes = VictoryConditionsSystem.getDefeatObjectives(scenario)
            .flatMap(objective => (objective.positions || []).map(([col, row]) => ({ col, row })));
        const _primary = scenario?.victoryConditions?.primary;
        const defence = _primary?.type === 'survive' && _primary.objectives?.find(target => ['wall','causeway'].includes(target.id));
        this.game.hexGrid.wallHexes = defence ? defence.positions.map(([col, row]) => ({ col, row })) : [];
        this.game.hexGrid.counterattackHexes = ['counterattack', 'flank_attack'].includes(_primary?.type) ||
            ['line', 'slope'].includes(_primary?.maneuver)
            ? _primary.objectives.flatMap((target, index) => target.positions.map(([col, row]) => ({
                col, row, number: target.id === 'line' ? '·' : index + 1,
                shield: ['summit', 'neck'].includes(target.id), arrow: target.id === 'slope'
            })))
            : [];
        this.game.hexGrid.siegeHexes = _primary?.type === 'prepare_siege'
            ? _primary.objectives.flatMap((target, index) => [
                ...target.positions.map(([col, row]) => ({ col, row, number: index + 1 })),
                ...(target.howitzerOnly || []).map(([col, row]) => ({ col, row, number: '1H' }))
            ])
            : [];
        // Čísla odpovídají pořadí rozkazů. Oba druhy vozů jsou značky
        // terénu, takže zůstávají na místě i po ústupu jejich obránců.
        this.game.hexGrid.reliefHexes = _primary?.type === 'relieve_town'
            ? [..._primary.objectives, ...scenario.victoryConditions.secondary].flatMap((target, index) =>
                target.positions.map(([col, row]) => ({
                    col, row, number: index < _primary.objectives.length ? index + 1 : null,
                    wagon: target.id === 'wagons' || target.id === 'supplies'
                })))
            : [];
        if (_primary) {
            const zoneHexes = _primary.type === 'escape' ? (_primary.escapeZone || [])
                            : ['breakthrough', 'capture_position'].includes(_primary.type) ? (_primary.positions || [])
                            : ['dual_objective', 'dual_objective_battle'].includes(_primary.type)
                                ? (_primary.objectives || []).flatMap(objective => objective.positions || [])
                            : [];
            if (zoneHexes.length > 0) {
                const zoneKind = ['capture_position', 'dual_objective', 'dual_objective_battle'].includes(_primary.type)
                    ? 'objective' : 'escape';
                this.game.hexGrid.setEscapeZone(
                    zoneHexes.map(([col, row]) => ({ col, row })),
                    _primary.zoneLabel || '',
                    zoneKind
                );
            }
        }

        // Nastavení map labels (názvy měst, řek, etc.) - s převodem souřadnic
        this.game.hexGrid.mapLabels = (scenario?.mapLabels || []).map(label => ({
            text: label.text,
            offset: Array.isArray(label.offset) ? [...label.offset] : [0, 0],
            hexes: label.hexes.map(([col, row]) => {
                const mapped = this.game.hexGrid.scenarioToMap(col, row);
                return [mapped.col, mapped.row];
            })
        }));
    }

    showSelection(unit, { moves = true, attacks = true } = {}) {
        this.orders.cancel();
        const grid = this.game.hexGrid;
        // Každý výběr začíná čistým stavem. Jinak jednotka bez pohybu nebo
        // útoku zdědí barevný dosah předchozího oddílu.
        grid.clearHighlights();
        grid.setSelected(unit.col, unit.row);
        if (moves && unit.canMove()) grid.setHighlighted(this.game.getValidMoves(unit));
        if (attacks && unit.canAttack()) grid.setAttackable(this.game.combatSystem.getValidAttackTargets(unit));
    }

    clearSelection() {
        this.orders.cancel();
        this.game.hexGrid.setSelected(null, null);
        this.game.hexGrid.clearHighlights();
    }

    showMoveRange(unit) {
        this.game.hexGrid.setHighlighted(unit.canMove() ? this.game.getValidMoves(unit) : []);
    }

    showEnemyMoveRange(unit) {
        if (!unit || unit.faction === (this.game.playerFaction || 'hussites') || unit.health <= 0 ||
            this.game.gameState !== 'playing' || this.game.currentFaction !== (this.game.playerFaction || 'hussites') ||
            !this.game.fogOfWarSystem.isEnemyVisible(unit)) {
            this.clearEnemyMoveRange();
            return;
        }
        if (this.previewedEnemyUnit === unit) return;
        this.previewedEnemyUnit = unit;
        this.game.hexGrid.setEnemyMove(this.game.getValidMoves(unit, { visibleEnemyPreview: true }));
        this.render();
    }

    clearEnemyMoveRange() {
        if (!this.previewedEnemyUnit) return;
        this.previewedEnemyUnit = null;
        this.game.hexGrid.setEnemyMove([]);
        if (this.tooltip.isDocked()) this.tooltip.dismissCard();
        this.render();
    }

    clearLog() {
        const logDiv = document.getElementById('game-log');
        if (logDiv) logDiv.replaceChildren();
    }

    addLog(message, type = '') {
        const logDiv = document.getElementById('game-log');
        const p = document.createElement('p');
        p.textContent = message;
        if (type) p.classList.add(type);

        logDiv.appendChild(p);
        logDiv.scrollTop = logDiv.scrollHeight;
    }

    showGameOver(isVictory, message, stats) {
        this.orders.cancel();
        // Použít nový gameover modal pokud existuje
        if (typeof window.showGameOver === 'function') {
            window.showGameOver(isVictory, message, stats);
        } else {
            // Fallback na starý modal
            const modal = document.getElementById('victory-modal');
            const title = document.getElementById('victory-title');
            const msgEl = document.getElementById('victory-message');

            const winner = isVictory ? (this.game.playerFaction || 'hussites') : (this.game.aiFaction || 'crusaders');
            title.textContent = i18n.t(winner === 'hussites' ? 'gameLog.victoryHussites' : 'gameLog.victoryCrusaders');
            msgEl.textContent = message;
            modal.classList.remove('hidden');
        }
    }

    centerOnPlayerForces() {
        const mapContainer = document.getElementById('map-container');
        if (!mapContainer) return;

        // V lekci vozů by vzdálený protivník odsunul hradbu mimo obraz.
        // V ostatních lekcích je blízký protivník přímo součástí ukázky.
        const training = this.game.currentScenario?.practiceLesson;
        const framedUnits = this.game.units.filter(u => u.health > 0 &&
            (training !== 'wagons' || u.faction === this.game.playerFaction));
        if (framedUnits.length === 0) return;

        let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
        for (const unit of framedUnits) {
            const pos = this.game.hexGrid.hexToPixel(unit.col, unit.row);
            minX = Math.min(minX, pos.x);
            minY = Math.min(minY, pos.y);
            maxX = Math.max(maxX, pos.x);
            maxY = Math.max(maxY, pos.y);
        }

        const applyScroll = () => {
            if (this.game.gameState === 'destroyed') return;
            const focusX = (minX + maxX) / 2;
            const focusY = (minY + maxY) / 2;
            if (training) {
                this.mapInput.centerOnWorld(focusX, focusY);
                return;
            }
            const scale = this.mapInput.scale;
            const containerWidth = mapContainer.clientWidth;
            const containerHeight = mapContainer.clientHeight;
            const maxLeft = Math.max(0, this.game.hexGrid.canvas.width * scale - containerWidth);
            const maxTop = Math.max(0, this.game.hexGrid.canvas.height * scale - containerHeight);
            const left = focusX * scale - containerWidth / 2;
            const top = minY * scale < this.game.hexGrid.canvas.height * 0.58
                ? minY * scale - containerHeight * 0.43
                : focusY * scale - containerHeight / 2;

            mapContainer.scrollLeft = Math.max(0, Math.min(maxLeft, left));
            mapContainer.scrollTop = Math.max(0, Math.min(maxTop, top));
        };

        applyScroll();
        requestAnimationFrame(applyScroll);
        this.game.actions.wait(80).then(active => { if (active) applyScroll(); });
    }

    clearEventNotifications() {
        this.eventNotificationQueue = [];
        if (this.eventNotificationTimer) {
            clearTimeout(this.eventNotificationTimer);
            this.eventNotificationTimer = null;
        }
        if (this.activeEventNotification) {
            this.activeEventNotification.remove();
            this.activeEventNotification = null;
        }
        this.activeEventNotificationItem = null;
        this.activeEventNotificationElements = null;
    }

    showEventNotification(title, text, resolveLocalizedText = null) {
        if (!text || this.game.gameState === 'destroyed') return;
        this.eventNotificationQueue.push({ title, text, resolveLocalizedText });
        this.showNextEventNotification();
    }

    // Rozpracované zprávy nejsou součástí savu. Při přepnutí jazyka obnovíme
    // jejich text z aktuálního scénáře, aniž bychom je znovu spouštěli.
    refreshEventNotifications() {
        const refresh = item => {
            if (typeof item?.resolveLocalizedText !== 'function') return;
            const localized = item.resolveLocalizedText();
            if (typeof localized?.title === 'string') item.title = localized.title;
            if (typeof localized?.text === 'string') item.text = localized.text;
        };
        this.eventNotificationQueue.forEach(refresh);
        if (this.activeEventNotificationItem) {
            refresh(this.activeEventNotificationItem);
            const { heading, body, button } = this.activeEventNotificationElements;
            heading.textContent = this.activeEventNotificationItem.title || '';
            body.textContent = this.activeEventNotificationItem.text;
            button.textContent = i18n.t('menu.continue');
        }
    }

    showNextEventNotification() {
        if (this.activeEventNotification || this.eventNotificationQueue.length === 0 ||
            this.game.gameState === 'destroyed') return;

        const item = this.eventNotificationQueue.shift();
        if (typeof item.resolveLocalizedText === 'function') {
            const localized = item.resolveLocalizedText();
            if (typeof localized?.title === 'string') item.title = localized.title;
            if (typeof localized?.text === 'string') item.text = localized.text;
        }
        const notification = document.createElement('div');
        notification.className = 'event-notification';
        const heading = document.createElement('h3');
        const body = document.createElement('p');
        const button = document.createElement('button');
        heading.textContent = item.title || '';
        body.textContent = item.text;
        button.textContent = i18n.t('menu.continue');
        notification.append(heading, body, button);

        document.body.appendChild(notification);
        this.activeEventNotification = notification;
        this.activeEventNotificationItem = item;
        this.activeEventNotificationElements = { heading, body, button };

        const closeNotification = () => {
            if (this.eventNotificationTimer) {
                clearTimeout(this.eventNotificationTimer);
                this.eventNotificationTimer = null;
            }
            notification.remove();
            if (this.activeEventNotification === notification) {
                this.activeEventNotification = null;
                this.activeEventNotificationItem = null;
                this.activeEventNotificationElements = null;
            }
            this.showNextEventNotification();
        };

        button.addEventListener('click', closeNotification, { once: true });
        this.eventNotificationTimer = setTimeout(closeNotification, 10000);
    }

    startAnimationLoop() {
        this.animationEnabled = true;
        this.scheduleAnimationFrame();
    }

    // Stavové změny volají render() přímo. Celou mapu překreslujeme v RAF
    // jen po dobu pohybu žetonu, projektilu či exploze, ne v klidné bitvě.
    scheduleAnimationFrame() {
        if (!this.animationEnabled || this.animationLoop !== null ||
            (this.game.hexGrid.animations.length === 0 &&
                (!this.moveAnimation || this.game.actions.paused)) || document.hidden) return;

        this.animationLoop = requestAnimationFrame(() => {
            this.animationLoop = null;
            if (!this.animationEnabled || document.hidden) return;
            this.render();
            this.scheduleAnimationFrame();
        });
    }

    stopAnimationLoop() {
        this.animationEnabled = false;
        if (this.animationLoop !== null) {
            cancelAnimationFrame(this.animationLoop);
            this.animationLoop = null;
        }
    }

    onPauseChange(paused) {
        if (!this.moveAnimation) return;
        this.moveAnimation.lastFrameAt = Date.now();
        if (paused && this.game.hexGrid.animations.length === 0 && this.animationLoop !== null) {
            cancelAnimationFrame(this.animationLoop);
            this.animationLoop = null;
        } else if (!paused) {
            this.scheduleAnimationFrame();
        }
    }

    async animateMove(unit, fromCol, fromRow, toCol, toRow) {
        const reducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches;
        const hiddenEnemy = this.game.fogOfWar && unit.faction !== (this.game.playerFaction || 'hussites') &&
            (!this.game.fogOfWarSystem.isEnemyVisible(unit, fromCol, fromRow) ||
                !this.game.fogOfWarSystem.isEnemyVisible(unit));
        if (!this.animationEnabled || document.hidden || reducedMotion || hiddenEnemy ||
            (this.game.currentFaction === (this.game.aiFaction || 'crusaders') && this.game.fastForwardAI)) return true;

        const grid = this.game.hexGrid;
        const animation = {
            unit, from: grid.hexToPixel(fromCol, fromRow), to: grid.hexToPixel(toCol, toRow),
            elapsed: 0, lastFrameAt: Date.now(), duration: unit.faction === (this.game.aiFaction || 'crusaders') ? 180 : 220
        };
        this.moveAnimation = animation;
        this.render();
        this.scheduleAnimationFrame();

        try {
            // Stejný pozastavitelný a zrušitelný časovač jako ostatní herní akce.
            return await this.game.actions.wait(animation.duration);
        } finally {
            if (this.moveAnimation === animation) this.moveAnimation = null;
            if (this.animationLoop !== null && grid.animations.length === 0) {
                cancelAnimationFrame(this.animationLoop);
                this.animationLoop = null;
            }
            if (!this.eventAbortController.signal.aborted) this.render();
        }
    }

    moveTokenPosition() {
        const animation = this.moveAnimation;
        if (!animation) return null;
        const now = Date.now();
        if (!this.game.actions.paused && !document.hidden) {
            animation.elapsed = Math.min(animation.duration,
                animation.elapsed + Math.max(0, now - animation.lastFrameAt));
        }
        animation.lastFrameAt = now;
        const t = animation.elapsed / animation.duration;
        const eased = t * t * (3 - 2 * t);
        return {
            x: animation.from.x + (animation.to.x - animation.from.x) * eased,
            y: animation.from.y + (animation.to.y - animation.from.y) * eased
        };
    }

    setupEventListeners() {
        // Všechny listenery sdílí abort signál - destroy() je odebere najednou
        const signal = this.eventAbortController.signal;
        const issue = action => {
            this.orders.cancel();
            action();
            // Synchronní postoje/undo mají checkpoint ihned; asynchronní
            // rozkazy zde save odmítnou a uloží se až v BattleActionSystem.
            this.game.saveGame({ automatic: true });
            if (this.orders.isCompact()) BattlePanels.closeCompactPanels();
        };
        document.addEventListener('visibilitychange', () => {
            this.mapInput.cancel(); this.orders.cancel();
            if (document.hidden) {
                this.game.saveGame({ automatic: true });
                this.backgroundPaused = !this.game.isPaused && this.game.gameState === 'playing';
                if (this.backgroundPaused) this.game.setPaused(true);
                this.stopAnimationLoop();
            } else {
                if (this.backgroundPaused) this.game.setPaused(false);
                this.backgroundPaused = false;
                this.render();
                this.startAnimationLoop();
            }
        }, { signal });

        // Klik na canvas
        this.game.hexGrid.canvas.addEventListener('click', (e) => this.handleClick(e), { signal });

        // Hover pro tooltip
        this.tooltip.setupEventListeners(signal);

        // Konec tahu je stejně přímý jako ostatní běžné rozkazy. Nevyužité
        // oddíly v Game.endTurn automaticky brání nebo připraví krycí palbu.
        document.getElementById('btn-end-turn').addEventListener('click', () => {
            if (this.game.currentFaction !== (this.game.playerFaction || 'hussites') || !this.game.canStartAction()) return;
            this.orders.cancel();
            this.game.endTurn();
        }, { signal });

        // Stejná vratná volba v indikátoru AI i v menu mezi tahy.
        for (const id of ['ai-thinking', 'btn-ai-speed']) {
            document.getElementById(id)?.addEventListener('click', () => {
                if (this.game.toggleAISpeed()) {
                    this.syncAISpeedControls();
                    if (this.game.currentFaction === (this.game.playerFaction || 'hussites') && !this.game.actions.busy) {
                        this.game.saveGame({ automatic: true });
                    }
                }
            }, { signal });
        }

        // Tlačítko útoku - zvýrazní platné cíle vybrané jednotky
        const attackBtn = document.getElementById('btn-attack');
        if (attackBtn) {
            attackBtn.addEventListener('click', () => {
                if (attackBtn.disabled || !this.game.selectedUnit || !this.game.selectedUnit.canAttack()) return;
                this.orders.cancel();
                if (this.orders.isCompact()) BattlePanels.closeCompactPanels();
                const targets = this.game.combatSystem.getValidAttackTargets(this.game.selectedUnit);
                this.game.hexGrid.setAttackable(targets);
                this.render();
                this.game.addLog(i18n.t('gameLog.selectAttackTarget'), 'combat');
            }, { signal });
        }

        // Tlačítko obrany
        document.getElementById('btn-defend').addEventListener('click', () => issue(() => this.game.combatSystem.defendSelectedUnit()), { signal });

        // WP1: tlačítka vozové hradby - sepnout/rozevřít jeden vůz nebo celou linii
        const formationBtn = document.getElementById('btn-formation');
        if (formationBtn) {
            formationBtn.addEventListener('click', () => {
                issue(() => { if (this.game.selectedUnit) this.game.toggleWagonFormation(this.game.selectedUnit); });
            }, { signal });
        }
        const formationLineBtn = document.getElementById('btn-formation-line');
        if (formationLineBtn) {
            formationLineBtn.addEventListener('click', () => {
                issue(() => { if (this.game.selectedUnit) this.game.toggleWagonFormationLine(this.game.selectedUnit); });
            }, { signal });
        }
        // P4: pochod hradby (přepnout linii mezi pevnou zdí a pochodovým šikem)
        const formationMarchBtn = document.getElementById('btn-formation-march');
        if (formationMarchBtn) {
            formationMarchBtn.addEventListener('click', () => {
                issue(() => { if (this.game.selectedUnit) this.game.toggleWagonMarch(this.game.selectedUnit); });
            }, { signal });
        }

        // Tlačítko undo (vrátit pohyb)
        document.getElementById('btn-undo').addEventListener('click', () => issue(() => this.game.undoLastMove()), { signal });

        // Tlačítko chorálu
        const choralBtn = document.getElementById('btn-choral');
        if (choralBtn) {
            choralBtn.addEventListener('click', () => issue(() => this.game.activateChoral()), { signal });
        }

        // Tlačítko nové hry ze starého victory modalu (pro zpětnou kompatibilitu)
        const oldNewGameBtn = document.getElementById('btn-new-game');
        if (oldNewGameBtn) {
            oldNewGameBtn.addEventListener('click', () => {
                document.getElementById('victory-modal').classList.add('hidden');
                // Pokusit se vrátit do hlavního menu
                if (typeof window.returnToMainMenu === 'function') {
                    window.returnToMainMenu();
                } else {
                    this.game.initGame();
                }
            }, { signal });
        }
    }

    centerOnUnit(unit) {
        const mapContainer = document.getElementById('map-container');
        if (!mapContainer || !unit) return;

        requestAnimationFrame(() => {
            if (this.game.gameState === 'destroyed') return;
            this.mapInput.centerOnUnit(unit);
        });
    }

    showAIThinking(show) {
        this.syncAISpeedControls();
        const indicator = document.getElementById('ai-thinking');
        if (indicator) {
            if (show) {
                // WP5: text nese jméno strany, která je právě na tahu (AI = currentFaction)
                const textEl = indicator.querySelector('.ai-thinking-text');
                if (textEl) {
                    textEl.textContent = i18n.t('game.aiThinkingNamed', { faction: this.game.factionLabel(this.game.currentFaction) });
                }
                indicator.classList.remove('hidden');
            } else {
                indicator.classList.add('hidden');
            }
        }
    }

    syncAISpeedControls() {
        const fast = this.game.fastForwardAI;
        const mode = i18n.t(fast ? 'game.aiSpeedFast' : 'game.aiSpeedNormal');
        const indicator = document.getElementById('ai-thinking');
        if (indicator) {
            indicator.classList.toggle('skipping', fast);
            indicator.setAttribute('aria-pressed', String(fast));
            indicator.title = i18n.t('game.aiSpeedHint');
            const speed = indicator.querySelector('.ai-thinking-speed');
            if (speed) speed.textContent = `${mode} · ${i18n.t(fast ? 'game.aiSpeedSlowDown' : 'game.aiSpeedSpeedUp')}`;
        }
        const button = document.getElementById('btn-ai-speed');
        if (button) {
            button.textContent = i18n.t('game.aiSpeedMenu', { mode });
            button.title = i18n.t('game.aiSpeedHint');
            button.setAttribute('aria-pressed', String(fast));
            button.disabled = this.game.gameState !== 'playing';
        }
    }

    showDamageNumber(col, row, damage, isHeal = false) {
        // Nastavení "Zobrazovat poškození" dosud nemělo žádný efekt
        if (window.gameSettings && window.gameSettings.showDamage === false) return;
        const canvas = document.getElementById('game-canvas');
        if (!canvas) return;

        const hexCenter = this.game.hexGrid.hexToPixel(col, row);
        const position = this.mapInput.worldToScreen(hexCenter.x, hexCenter.y);
        const x = position.x;
        const y = position.y - 20;

        const damageEl = document.createElement('div');
        damageEl.className = 'damage-number' + (isHeal ? ' heal' : '');
        damageEl.textContent = (isHeal ? '+' : '-') + damage;
        damageEl.style.left = x + 'px';
        damageEl.style.top = y + 'px';

        document.body.appendChild(damageEl);

        // Odstranit i při zrušení časovače výměnou/ukončením bitvy.
        this.game.actions.wait(1200).then(() => {
            if (damageEl.parentNode) {
                damageEl.parentNode.removeChild(damageEl);
            }
        });
    }

    showAttackAnimation(fromCol, fromRow, toCol, toRow) {
        this.game.hexGrid.addAttackAnimation(fromCol, fromRow, toCol, toRow);
        this.scheduleAnimationFrame();
    }

    showExplosionAnimation(col, row) {
        this.game.hexGrid.addExplosionAnimation(col, row);
        this.scheduleAnimationFrame();
    }

    renderGameState() {
        for (const marker of this.game.hexGrid.counterattackHexes || []) {
            if (marker.arrow) marker.done = !!this.game.objectiveHeldTurns.maneuverTurn;
        }
        this.panels.updateObjectiveProgress();
        this.panels.syncArmyVisibility();
        this.render();
    }

    render() {
        if (this.previewedEnemyUnit && (this.previewedEnemyUnit.health <= 0 ||
            this.game.currentFaction !== (this.game.playerFaction || 'hussites') ||
            !this.game.fogOfWarSystem.isEnemyVisible(this.previewedEnemyUnit))) {
            this.previewedEnemyUnit = null;
            this.game.hexGrid.setEnemyMove([]);
        }
        const aliveUnits = this.game.units.filter(u => u.health > 0);

        // Filtrování viditelných jednotek pro render
        const visibleUnits = this.game.fogOfWar
            ? aliveUnits.filter(u => u.faction === (this.game.playerFaction || 'hussites') || this.game.fogOfWarSystem.isEnemyVisible(u))
            : aliveUnits;

        // Obě mapy kreslí stejnou krátkodobou pozici žetonu; herní souřadnice
        // už ukazují na cíl a renderer je nikdy nemění.
        const tokenPositions = this.moveAnimation && visibleUnits.includes(this.moveAnimation.unit)
            ? new Map([[this.moveAnimation.unit.id, this.moveTokenPosition()]])
            : null;

        // Předání informací o mlze do rendereru
        this.game.hexGrid.selectedGun = this.game.selectedUnit?.faction === this.game.playerFaction &&
            this.game.selectedUnit.unitClass === 'artillery' ? this.game.selectedUnit.type : null;
        this.game.hexGrid.render(visibleUnits, {
            fogOfWar: this.game.fogOfWar,
            visibleHexes: this.game.visibleHexes,
            exploredHexes: this.game.exploredHexes
        }, tokenPositions);
        this.minimap.render(visibleUnits, tokenPositions);
    }
}
