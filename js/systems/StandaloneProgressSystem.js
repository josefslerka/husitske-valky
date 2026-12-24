// Samostatné mise nesdílejí pověst, odměny ani nejlepší výsledky kampaně.
const StandaloneProgressSystem = {
    STORAGE_KEY: 'husitskeValky_standalone_results',
    read({ forUpdate = false } = {}) {
        const empty = { version: 1, battles: {} };
        try {
            const raw = GameStorage.getItem(this.STORAGE_KEY);
            if (raw == null) return empty;
            const data = JSON.parse(raw);
            return data?.version === 1 && data.battles && typeof data.battles === 'object' && !Array.isArray(data.battles)
                ? data : (forUpdate ? null : empty);
        } catch (_) { return forUpdate ? null : empty; }
    },
    getRecord(id) {
        const record = this.read().battles[id];
        return record && ['victory', 'defeat'].includes(record.lastResult) && Number.isSafeInteger(record.turns)
            && record.turns > 0 && typeof record.completed === 'boolean' ? record : null;
    },
    record(id, victory, stats) {
        if (typeof StandaloneScenarios === 'undefined' || !Object.hasOwn(StandaloneScenarios, id)) return false;
        const data = this.read({ forUpdate: true });
        if (!data) return false;
        data.battles[id] = { completed: victory || data.battles[id]?.completed === true,
            lastResult: victory ? 'victory' : 'defeat', turns: stats.turns, ts: Date.now() };
        try { GameStorage.setItem(this.STORAGE_KEY, JSON.stringify(data)); return true; }
        catch (_) { return false; }
    }
};
