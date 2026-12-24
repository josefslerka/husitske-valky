// Společná validace pro zápis i načtení bitvy z hlavního menu, herního menu i pauzy.
// Nejprve ověří celý snapshot, teprve pak přepíše save nebo zruší původní instanci.
const SaveGameSystem = {
    STORAGE_KEY: 'husitskeValky_save',
    AUTO_KEY: 'husitskeValky_autosave',
    VERSION: 4,

    storageKey({ automatic = false, standalone = false } = {}) {
        if (standalone) return automatic ? 'husitskeValky_standalone_autosave' : 'husitskeValky_standalone_save';
        return automatic ? this.AUTO_KEY : this.STORAGE_KEY;
    },

    prepare(data) {
        const invalid = () => { throw new Error('gameLog.saveIncompatible'); };
        const object = value => value !== null && typeof value === 'object' && !Array.isArray(value);
        const nonnegative = value => Number.isFinite(value) && value >= 0;
        const counts = value => object(value) && Object.values(value).every(nonnegative);
        if (!object(data) || ![1, 2, 3, this.VERSION].includes(data.version)) invalid();
        if (data.battleId !== undefined && (typeof data.battleId !== 'string' || !data.battleId || data.battleId.length > 160)) invalid();
        if (!Number.isInteger(data.turnNumber) || data.turnNumber < 1) invalid();
        if (!['hussites', 'crusaders'].includes(data.currentFaction) || !['playing', 'victory'].includes(data.gameState)) invalid();
        if (!Array.isArray(data.units)) invalid();
        const mapRevision = data.mapRevision ?? 1;
        const scenario = data.scenarioId ? ScenarioManager.getScenario(data.scenarioId, mapRevision) : null;
        if (data.scenarioId && !scenario) invalid();
        // Starou mapu nesmíme propojit s novými cíli a rozmístěním scénáře.
        // Chyba nastane před zrušením rozehrané hry; původní save zůstane uložený.
        if (!Number.isInteger(mapRevision) || mapRevision < 1) invalid();
        if (mapRevision !== (scenario?.mapRevision ?? 1)) throw new Error('gameLog.scenarioUpdated');
        const { width, height } = scenario?.mapSize || { width: 16, height: 10 };
        const position = (col, row) => Number.isInteger(col) && Number.isInteger(row) && col >= 0 && row >= 0 && col < width && row < height;
        const ids = new Set(), occupied = new Set();
        const primary = scenario?.victoryConditions?.primary;
        const firstTurn = primary?.maneuver === 'slope'
            ? scenario.forces[scenario.playerFaction].reinforcements.turn : primary?.firstTurn ?? 1;
        const units = data.units.map(item => {
            if (!object(item) || !Object.prototype.hasOwnProperty.call(UnitTypes, item.type)) invalid();
            if (!Number.isInteger(item.id) || item.id < 1 || ids.has(item.id)) invalid();
            if (!position(item.col, item.row) || !Number.isFinite(item.health)) invalid();
            if (item.faction !== undefined && !['hussites', 'crusaders'].includes(item.faction)) invalid();
            for (const key of ['attack', 'defense', 'movement', 'morale', 'attackCount', 'rallyAttempts', 'breachedTurns']) {
                if (item[key] !== undefined && !nonnegative(item[key])) invalid();
            }
            for (const key of ['hasMoved', 'hasAttacked', 'isDefending', 'isTerrified', 'isRouting', 'isReinforcement', 'formationClosed', 'marching', 'escaped', '_deathCounted', '_deathHandled']) {
                if (item[key] !== undefined && typeof item[key] !== 'boolean') invalid();
            }
            const key = `${item.col},${item.row}`;
            if (item.health > 0 && occupied.has(key)) invalid();
            if (item.health > 0) occupied.add(key);
            ids.add(item.id);
            const unit = Unit.deserialize(item);
            if (item.objectiveOrder !== undefined) {
                const order = item.objectiveOrder;
                if (!object(order) || unit.faction !== scenario?.playerFaction ||
                    !Number.isInteger(order.turn) || order.turn < firstTurn || order.turn > data.turnNumber ||
                    !position(order.fromCol, order.fromRow) || order.col !== item.col || order.row !== item.row ||
                    !VictoryConditionsSystem.isObjectiveMove(primary, unit, order.fromCol, order.fromRow)) invalid();
            }
            return unit;
        });
        for (const key of ['enemiesKilled', 'unitsLost', 'escapedUnits', 'initialPlayerUnits', 'initialEnemyUnits', 'elapsedGameTime', 'choralTurnsRemaining', 'campaignReputation']) {
            if (data[key] !== undefined && !nonnegative(data[key])) invalid();
        }
        // Volitelné rozšíření v4: staré savy mají jen součet. Neodhadujeme typy
        // chybějících oddílů a neztotožňujeme bezpečný únik s dezercí.
        if (data.evacuatedUnits !== undefined) {
            if (!Array.isArray(data.evacuatedUnits) || !Number.isSafeInteger(data.escapedUnits ?? 0) ||
                data.evacuatedUnits.length > (data.escapedUnits || 0)) invalid();
            for (const unit of data.evacuatedUnits) {
                if (!object(unit) || !Number.isSafeInteger(unit.id) || unit.id < 1 || ids.has(unit.id) ||
                    !Object.hasOwn(UnitTypes, unit.type) || unit.faction !== (scenario?.playerFaction || 'hussites') ||
                    scenario?.victoryConditions?.primary?.type !== 'escape') invalid();
                ids.add(unit.id);
            }
        }
        if (data.nextUnitId !== undefined && (!Number.isInteger(data.nextUnitId) || data.nextUnitId < 1)) invalid();
        for (const key of ['bridgeUsedThisTurn', 'campaignRecorded', 'chronicleRecorded', 'fastForwardAI', 'choralUsed', 'choralActive', 'moraleBroken', 'fogOfWar']) {
            if (data[key] !== undefined && typeof data[key] !== 'boolean') invalid();
        }
        if (data.wavering !== undefined && (!object(data.wavering) ||
            !['hussites', 'crusaders'].every(faction => typeof data.wavering[faction] === 'boolean'))) invalid();
        for (const key of ['objectiveHeldTurns', 'lossesByFaction', 'fledByFaction']) {
            if (data[key] !== undefined && !counts(data[key])) invalid();
        }
        const turn = data.objectiveHeldTurns?.maneuverTurn;
        if (turn !== undefined) {
            if (!primary?.maneuver || !Number.isInteger(turn) || turn < firstTurn || turn >= data.turnNumber ||
                turn > (primary.byTurn ?? primary.turns)) invalid();
        }
        if (primary?.type === 'flank_attack' && data.turnNumber > scenario.maxTurns) invalid();
        if (primary?.maneuver && (data.turnNumber > primary.turns ||
            (primary.maneuver === 'line' && data.turnNumber > primary.byTurn && !turn))) invalid();
        if (scenario?.victoryConditions?.primary?.type === 'prepare_siege') {
            const { scoutTurn = 0, siegeCheckedTurn = 0 } = data.objectiveHeldTurns || {};
            const scout = scenario.victoryConditions.secondary.find(item => item.type === 'scout_position');
            if (!Number.isInteger(scoutTurn) || scoutTurn > scout.byTurn || scoutTurn > siegeCheckedTurn ||
                !Number.isInteger(siegeCheckedTurn) || siegeCheckedTurn >= data.turnNumber ||
                data.turnNumber > scenario.maxTurns) invalid();
        }
        if (scenario?.victoryConditions?.primary?.type === 'relieve_town') {
            const { relief = 0, reliefCheckedTurn = 0 } = data.objectiveHeldTurns || {};
            if (!Number.isInteger(relief) || relief < 0 || relief >= scenario.victoryConditions.primary.holdTurns ||
                !Number.isInteger(reliefCheckedTurn) || reliefCheckedTurn < relief || reliefCheckedTurn >= data.turnNumber ||
                (relief > 0 && reliefCheckedTurn !== data.turnNumber - 1) || data.turnNumber > scenario.maxTurns) invalid();
        }
        for (const key of ['processedEvents', 'exploredHexes']) {
            if (data[key] !== undefined && (!Array.isArray(data[key]) || !data[key].every(item => typeof item === 'string'))) invalid();
        }
        if (data.stats !== undefined && (!object(data.stats) || !nonnegative(data.stats.totalDamage) ||
            !nonnegative(data.stats.damageTaken) || !counts(data.stats.unitKills) || !counts(data.stats.unitDamage))) invalid();
        if (data.aiStance !== undefined && (!object(data.aiStance) ||
            !['default', 'aggressive', 'hold', 'defensive', 'lure', 'retreat'].includes(data.aiStance.mode) ||
            (data.aiStance.untilTurn != null && !nonnegative(data.aiStance.untilTurn)) ||
            (data.aiStance.proximity !== undefined && !nonnegative(data.aiStance.proximity)) ||
            (data.aiStance.target != null && !position(data.aiStance.target.col, data.aiStance.target.row)))) invalid();
        if (data.terrain !== undefined) {
            const types = new Set(['plains', 'forest', 'hills', 'water', 'town', 'road', 'road2', 'dam', 'mud', 'swamp', 'slope', 'trenches', 'church']);
            if (!Array.isArray(data.terrain) || !data.terrain.every(hex => Array.isArray(hex) &&
                hex.length === 3 && position(hex[0], hex[1]) && types.has(hex[2]))) invalid();
        }
        return { data, scenario, units, width, height };
    },

    write(data, { automatic = false } = {}) {
        const raw = JSON.stringify(data);
        // Ověřit přesně to, co se bude později načítat, včetně účinků serializace.
        // Při chybě se k setItem vůbec nedostaneme a poslední dobrý save zůstane.
        const prepared = this.prepare(JSON.parse(raw));
        GameStorage.setItem(this.storageKey({ automatic, standalone: Boolean(prepared.scenario?.standalone) }), raw);
        return raw;
    },

    // Dokončená bitva může odstranit jen svůj poslední checkpoint. Jiná karta
    // prohlížeče ani ruční save se nesmějí ztratit; selhání úložiště neblokuje konec.
    finishAutomatic(expectedRaw, { standalone = false } = {}) {
        if (!expectedRaw) return;
        try {
            const key = this.storageKey({ automatic: true, standalone });
            if (GameStorage.getItem(key) === expectedRaw) GameStorage.removeItem(key);
        } catch (_) { /* Výsledky bitvy jsou důležitější než úklid checkpointu. */ }
    },

    read({ automatic = false, standalone = false } = {}) {
        const raw = GameStorage.getItem(this.storageKey({ automatic, standalone }));
        if (!raw) throw new Error('gameLog.noSaveFound');
        let data;
        try { data = JSON.parse(raw); }
        catch (_) { throw new Error('gameLog.saveIncompatible'); }
        const prepared = this.prepare(data);
        if (Boolean(prepared.scenario?.standalone) !== standalone) throw new Error('gameLog.saveIncompatible');
        return { ...prepared, raw };
    },

    load(canvas, currentGame = null, { viewFactory = currentGame?.viewFactory, automatic = false,
        standalone = Boolean(currentGame?.currentScenario?.standalone) } = {}) {
        const prepared = this.read({ automatic, standalone });
        if (currentGame) currentGame.destroy();
        const grid = new HexGrid(canvas, prepared.width, prepared.height, 40);
        const game = new Game(grid, { viewFactory });
        if (prepared.scenario) {
            game.initGameWithScenario(prepared.scenario, { restoring: true });
        } else {
            game.initGame();
        }
        if (automatic) game.lastAutosaveRaw = prepared.raw;
        game.restoreSavedState(prepared, { automatic });
        return game;
    }
};
