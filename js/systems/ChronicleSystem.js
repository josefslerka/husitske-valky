// WP2b: Kronika jako nespolehlivý vypravěč.
// Ukládá DATA o bitvách (ne text) do localStorage. Text se generuje AŽ při
// zobrazení, v aktuálním jazyce, a ZÁMĚRNĚ lže: ztráty vítěze podhodnocuje,
// ztráty poraženého nadsazuje, porážky svádí na zradu/počasí/přesilu.
// "Pramenná kritika" pak ukáže skutečná čísla. Josefova source-criticism metoda
// povýšená na mechaniku.

const ChronicleSystem = {
    STORAGE_KEY: 'hussiteChronicle',

    // localStorage není důvěryhodný vstup. Neplatný řádek nesmí shodit
    // celou Kroniku; čtení původní data nepřepisuje. Přijímáme i staré zápisy.
    normalizeEntry(entry) {
        if (!entry || typeof entry !== 'object' || Array.isArray(entry)) return null;
        const count = value => Number.isSafeInteger(value) && value >= 0;
        const ts = count(entry.ts) ? entry.ts : 0;
        if (entry.type === 'actSummary') {
            const actId = Number(entry.actId);
            return [1, 2, 3, 4].includes(actId) ? { type: 'actSummary', actId, ts } : null;
        }
        if (typeof entry.scenarioId !== 'string' || !ScenarioManager.getScenarioList().some(s => s.id === entry.scenarioId)
            || !['victory', 'defeat'].includes(entry.result)) return null;
        const normalized = { scenarioId: entry.scenarioId, result: entry.result, ts, blind: entry.blind === true };
        if (typeof entry.battleId === 'string' && entry.battleId) normalized.battleId = entry.battleId;
        for (const key of ['playerLosses', 'playerTotal', 'enemyLosses', 'enemyTotal', 'fled', 'turns']) {
            if (entry[key] !== undefined && !count(entry[key])) return null;
            normalized[key] = entry[key] ?? 0;
        }
        if (normalized.playerLosses > normalized.playerTotal || normalized.enemyLosses + normalized.fled > normalized.enemyTotal) return null;
        if (count(entry.playerFled) && entry.playerFled <= normalized.playerLosses) normalized.playerFled = entry.playerFled;
        if (entry.enemyOutOfAction !== undefined) {
            if (!count(entry.enemyOutOfAction) || entry.enemyOutOfAction > normalized.enemyTotal ||
                entry.enemyOutOfAction < normalized.enemyLosses + normalized.fled) return null;
            normalized.enemyOutOfAction = entry.enemyOutOfAction;
        }
        const narrative = entry.narrative;
        // Budoucí/neúplný formát nezahodí statistiky a nepředstírá známý osud.
        if (narrative?.version === 1
            && [null, 'allPilgrims', 'somePilgrims', 'noPilgrims', 'fieldArmyEliminated',
                'castleCaptured', 'gateBlocked', 'bothControlled', 'enemyEliminated', 'approachSecured', 'suppliesSecured'].includes(narrative.victoryVariant)
            && [null, 'alive', 'fallen', 'escaped'].includes(narrative.unitState)) {
            normalized.narrative = { version: 1, victoryVariant: narrative.victoryVariant, unitState: narrative.unitState };
            if (entry.scenarioId === 'domazlice_1431' && typeof narrative.relief?.routed === 'boolean') {
                normalized.narrative.relief = { routed: narrative.relief.routed };
            }
            if (entry.scenarioId === 'tachov_1427' && typeof narrative.siege?.routed === 'boolean') {
                normalized.narrative.siege = { routed: narrative.siege.routed };
            }
            if (entry.scenarioId === 'zatec_1421' && count(narrative.wall?.guards) && narrative.wall.guards <= 5) {
                normalized.narrative.wall = { guards: narrative.wall.guards };
            }
            if (entry.scenarioId === 'sudomere_1420' && count(narrative.causeway?.guards) && narrative.causeway.guards <= 4) {
                normalized.narrative.causeway = { guards: narrative.causeway.guards };
            }
            const counter = narrative.counterattack;
            const order = narrative.maneuver;
            const within = (n, max) => count(n) && n <= max;
            if (entry.scenarioId === 'usti_1426' && order?.kind === 'flank' &&
                within(order.removed, 15) && [null, 'north', 'south'].includes(order.wing)) {
                normalized.narrative.maneuver = { kind: 'flank', wing: order.wing, removed: order.removed };
            } else if (order && within(order.turn, normalized.turns)) {
                const { kind, turn, alive, guards, wagons, removed } = order;
                if (entry.scenarioId === 'nekmir_1419' && kind === 'line' && [0,2,3,4].includes(turn) &&
                    within(alive, 15) && within(wagons, Math.min(7, alive)) && typeof removed === 'boolean') {
                    normalized.narrative.maneuver = { kind, turn, alive, wagons, removed };
                }
                if ((entry.scenarioId === 'vitkov_1420' && kind === 'slope' && within(alive, 7) &&
                    (turn === 0 || (turn >= 4 && turn <= 8)) && within(guards, 4)) ||
                    (entry.scenarioId === 'zatec_1421' && kind === 'rotation' && within(alive, 13) &&
                    turn <= 12 && within(guards, 5) && guards === normalized.narrative.wall?.guards)) {
                    normalized.narrative.maneuver = { kind, turn, alive, guards };
                }
            }
            if (entry.scenarioId === 'horice_1423' && count(counter?.summit) && counter.summit <= 4 &&
                count(counter.sortie) && counter.sortie <= 16) {
                normalized.narrative.counterattack = { summit: counter.summit, sortie: counter.sortie };
            }
            const evacuation = narrative.evacuation;
            if (entry.scenarioId === 'kutna_hora_1421' && evacuation &&
                ['total', 'wagons', 'unknown', 'wagonsOnMap'].every(key => count(evacuation[key])) &&
                evacuation.wagons + evacuation.unknown <= evacuation.total &&
                ['alive', 'fallen', 'escaped', 'evacuated', 'unknown'].includes(evacuation.commander)) {
                normalized.narrative.evacuation = Object.fromEntries(
                    ['total', 'wagons', 'unknown', 'wagonsOnMap', 'commander'].map(key => [key, evacuation[key]]));
            }
        }
        return normalized;
    },

    _readStoredEntries() {
        const raw = GameStorage.getItem(this.STORAGE_KEY);
        if (raw === null) return [];
        const entries = JSON.parse(raw);
        if (!Array.isArray(entries)) throw new Error('Chronicle: neplatný formát archivu');
        return entries;
    },

    getEntries() {
        try {
            return this._readStoredEntries().map(entry => this.normalizeEntry(entry)).filter(Boolean);
        } catch (e) {
            return [];
        }
    },

    // Zápis jednoho záznamu (data-only). Bez scenarioId (rychlá bitva) se neukládá.
    record(entry, actCompleted = null) {
        const normalized = this.normalizeEntry(entry);
        if (!normalized || normalized.type === 'actSummary') return false;
        try {
            // Přidáváme k původním řádkům, nikoli k jejich zobrazovacím kopiím.
            // Neznámá pole/budoucí otisky tak nezmizí při zapsání další partie.
            // Nečitelný celý archiv odmítneme přepsat, stejně jako vadný save.
            const entries = this._readStoredEntries();
            // Zápis o bitvě a její případné uzavření aktu musí uspět společně.
            const addedSummary = this._appendActSummary(entries, actCompleted, normalized.ts);
            const recorded = normalized.battleId && entries.some(row => row?.battleId === normalized.battleId &&
                row.scenarioId === normalized.scenarioId && row.result === normalized.result);
            if (recorded && !addedSummary) return true;
            if (!recorded) entries.push(normalized);
            GameStorage.setItem(this.STORAGE_KEY, JSON.stringify(entries));
            return true;
        } catch (e) {
            console.warn('Chronicle: nelze uložit', e);
            return false;
        }
    },

    // Shrnutí aktu se zapisuje jednou, až když hráč vyhraje všechny jeho bitvy.
    _appendActSummary(entries, actId, ts) {
        const id = Number(actId);
        if (![1, 2, 3, 4].includes(id) || entries.some(row => row?.type === 'actSummary' && Number(row.actId) === id)) return false;
        entries.push({ type: 'actSummary', actId: id, ts });
        return true;
    },

    recordActSummary(actId) {
        try {
            const entries = this._readStoredEntries();
            if (this._appendActSummary(entries, actId, Date.now())) {
                GameStorage.setItem(this.STORAGE_KEY, JSON.stringify(entries));
            }
        } catch (e) {
            console.warn('Chronicle: nelze uložit shrnutí aktu', e);
        }
    },

    clear() {
        GameStorage.removeItem(this.STORAGE_KEY);
    },

    // Kampaňové pořadí, v jedné bitvě pořadí odehraných pokusů. Nemutuje vstup.
    sortEntries(entries) {
        const order = Campaign.acts.flatMap(act => [...act.battles.map(battle => battle.id), `act:${act.id}`]);
        const rank = entry => {
            const index = order.indexOf(entry.type === 'actSummary' ? `act:${entry.actId}` : entry.scenarioId);
            return index < 0 ? order.length : index;
        };
        return entries.slice().sort((a, b) => rank(a) - rank(b) || a.ts - b.ts);
    },

    getSummary(entries) {
        const battles = entries.filter(entry => entry.type !== 'actSummary');
        return i18n.t('chronicle.summary', {
            n: battles.length,
            wins: battles.filter(entry => entry.result === 'victory').length,
            defeats: battles.filter(entry => entry.result === 'defeat').length
        });
    },

    getPersonalEpilogue(entry) {
        if (!entry.narrative) return i18n.t('chronicle.legacyEntry');
        const legacy = (entry.scenarioId === 'zatec_1421' && !entry.narrative.wall) ||
            (entry.scenarioId === 'sudomere_1420' && !entry.narrative.causeway) ||
            (entry.scenarioId === 'horice_1423' && !entry.narrative.counterattack) ||
            (entry.scenarioId === 'domazlice_1431' && !entry.narrative.relief) ||
            (entry.scenarioId === 'tachov_1427' && !entry.narrative.siege);
        const previous = !entry.narrative.maneuver &&
            ({ nekmir_1419: 1, vitkov_1420: 2, zatec_1421: 2, usti_1426: 2 })[entry.scenarioId];
        return ScenarioEventSystem.formatDebriefing(
            ScenarioManager.getScenario(entry.scenarioId, legacy ? 1 : previous || undefined),
            entry.result === 'victory', entry.narrative, { chronicle: true }
        ) || i18n.t('chronicle.legacyEntry');
    },

    _enemyChronicle(scenarioId) {
        // V samostatné epizodě stojí hráč u Mostu na opačné straně.
        if (scenarioId === 'catholic_most_1421') return i18n.t('enemyChronicles.catholic_most');
        // getBattleLore už lokalizuje podle krátkého klíče konkrétní bitvy.
        const lore = typeof getBattleLore === 'function' ? getBattleLore(scenarioId) : null;
        return lore?.enemyChronicle || null;
    },

    _formatEnemyChronicle(chronicle, includeCounter = false) {
        if (!chronicle?.text) return '';
        let text = `${chronicle.text} — ${chronicle.source}`;
        if (includeCounter && chronicle.counterText) {
            text += `\n\n${chronicle.counterText} — ${chronicle.counterSource}`;
        }
        return text;
    },

    getEnemyChronicleText(scenarioId, includeCounter = false) {
        return this._formatEnemyChronicle(this._enemyChronicle(scenarioId), includeCounter);
    },

    // Při porážce už hlas vítěze zazněl. Archeologický komentář patří
    // v obou případech k historickým poznámkám, mimo řeč kronikáře.
    historicalCommentary(scenarioId, isVictory) {
        if (scenarioId !== 'sion_1437') return '';
        const account = this._enemyChronicle(scenarioId);
        if (!account?.counterText) return '';
        return isVictory ? this._formatEnemyChronicle(account, true)
            : `${account.counterText} — ${account.counterSource}`;
    },

    generateActSummary(entry) {
        return {
            title: i18n.t('chronicle.actSummaryTitle', { act: entry.actId }),
            text: i18n.t(`chronicle.actSummaries.${entry.actId}`)
        };
    },

    // Kronikář zná výsledek, ale vítězům přilepšuje. Přesná čísla zůstanou
    // v pramenné kritice. Ze starého zápisu bez varianty neodvozujeme průběh.
    generateText(entry) {
        if (entry.result !== 'victory') {
            return this.getEnemyChronicleText(entry.scenarioId) || i18n.t('chronicle.defeatBody');
        }

        const key = `chronicle.victories.${entry.scenarioId}`;
        const variant = entry.narrative ? entry.narrative.victoryVariant : 'legacy';
        const variantKey = `chronicle.variants.${entry.scenarioId}.${variant}`;
        const lines = [i18n.t(variant && i18n.hasTranslation(variantKey) ? variantKey : key)];
        // Znění musí být stejné při každém otevření i v exportu. Nepoužíváme
        // generátor náhodných čísel hry a do uložených zápisů nic nepřidáváme.
        const ending = (name, losses, params) => {
            const key = `chronicle.${name}`;
            const index = ((entry.turns || 0) + losses) % i18n.t(key).length;
            return i18n.t(`${key}.${index}`, params);
        };
        if (entry.enemyTotal && entry.enemyLosses > entry.enemyTotal / 2) {
            lines.push(ending('victoryEnemyMany', entry.enemyLosses));
        }
        if (entry.playerTotal > 0) {
            if (entry.playerLosses === 0) lines.push(ending('victoryNoLosses', 0));
            else if (entry.playerLosses > 0) {
                const shown = Math.max(1, Math.floor(entry.playerLosses / 3));
                const number = i18n.t('chronicle.numbers')[shown] ?? shown;
                lines.push(ending(shown === 1 ? 'victorySingle' : 'victoryOwnLosses',
                    entry.playerLosses, { n: shown, number }));
            }
        }
        if (entry.blind) lines.push(i18n.t('chronicle.blindLine'));
        return lines.join(' ');
    },

    // Pravda pro "Pramennou kritiku"
    truthText(entry) {
        const legacy = entry.scenarioId === 'tachov_1427' && !entry.narrative?.siege;
        if (!legacy && entry.enemyOutOfAction !== undefined) {
            const breakdown = (destroyed, fled) => i18n.t('gameover.unitOutcomes.breakdown', { destroyed, fled });
            return i18n.t('chronicle.unitOutcomesUnknown', {
                pLoss: entry.playerLosses || 0, pTotal: entry.playerTotal || 0,
                eRemoved: entry.enemyOutOfAction, eTotal: entry.enemyTotal || 0,
                pBreakdown: entry.playerFled === undefined ? i18n.t('gameover.unitOutcomes.unknownBreakdown')
                    : breakdown((entry.playerLosses || 0) - entry.playerFled, entry.playerFled),
                eBreakdown: i18n.t('gameover.unitOutcomes.unknownBreakdown')
            });
        }
        return i18n.t(legacy
            ? (entry.playerFled === undefined ? 'chronicle.truth' : 'chronicle.truthDetailed')
            : (entry.playerFled === undefined ? 'chronicle.unitOutcomesLegacy' : 'chronicle.unitOutcomes'), {
            pLoss: entry.playerLosses || 0,
            pKilled: (entry.playerLosses || 0) - (entry.playerFled || 0),
            pFled: entry.playerFled || 0,
            pTotal: entry.playerTotal || 0,
            eLoss: entry.enemyLosses || 0,
            eRemoved: (entry.enemyLosses || 0) + (entry.fled || 0),
            eTotal: entry.enemyTotal || 0,
            fled: entry.fled || 0
        });
    }
};

if (typeof module !== 'undefined' && module.exports) {
    module.exports = ChronicleSystem;
}
