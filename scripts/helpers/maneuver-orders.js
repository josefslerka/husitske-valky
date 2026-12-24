// Opakovatelné rozkazy pro normální herní vstupy v Node i v prohlížeči.
// U Žatce používají testy existující defenceOrders.
async function maneuverOrders(g, act = run => run()) {
    const { id, victoryConditions: { primary } } = g.currentScenario;
    const own = g.units.filter(u => u.faction === g.playerFaction);
    const ready = u => u.health > 0 && !u.escaped && !u.isRouting && g.gameState === 'playing';
    const rank = u => ['cavalry','infantry','ranged','artillery','wagon','commander'].indexOf(u.unitClass) * 100 + u.col;
    const distance = (u, [x, y]) => g.hexGrid.getDistance(u.col, u.row, x, y);
    const on = (u, zone) => zone.some(([x, y]) => u.col === x && u.row === y);
    const free = ([x, y]) => !g.getUnitAt(x, y);
    const priority = v => Number(v.type === 'HYNEK_NEKMIRE');
    const attack = async u => {
        if (!ready(u) || !u.canAttack()) return;
        const target = g.combatSystem.getValidAttackTargets(u).map(a => g.getUnitAt(a.col, a.row)).filter(Boolean)
            .sort((a,b) => priority(b) - priority(a) || a.health - b.health)[0];
        if (target) await act(() => g.combatSystem.performAttack(u, target));
    };
    const position = u => {
        if (id === 'vitkov_1420') {
            const [neck, slope] = primary.objectives.map(t => t.positions);
            if ((!u.isReinforcement || g.objectiveHeldTurns.maneuverTurn) && !on(u, neck) &&
                u.type !== 'POLNI_OPEVNENI' && neck.some(free)) return neck;
            if (u.isReinforcement && g.victoryConditionsSystem.canGuard(u)) return slope;
        }
        if (id === 'usti_1426' && g.aiStance.mode === 'retreat' && (u.isCavalry() || u.unitClass === 'infantry')) {
            return primary.objectives[u.row < 5 ? 0 : 1].positions;
        }
        return [];
    };
    const move = async u => {
        if (!ready(u) || !u.canMove()) return;
        const zone = position(u);
        if (!zone.length || on(u, zone)) return;
        const open = zone.filter(free);
        const dest = (open.length ? open : zone.slice()).sort((a,b) => distance(u,a) - distance(u,b))[0];
        const score = p => distance(p, dest) * 30 + Math.abs(p.row - dest[1]) * 2 + p.col;
        const best = g.getValidMoves(u).sort((a,b) => score(a) - score(b))[0];
        if (best && score(best) < score(u)) await act(() => g.moveUnit(u, best.col, best.row));
    };
    if (id === 'nekmir_1419' && g.turnNumber === 1 && !g.getUnitAt(10,6).formationClosed) {
        g.toggleWagonFormationLine(g.getUnitAt(10,6));
    }
    for (const u of own.sort((a,b) => rank(a) - rank(b))) {
        if (!ready(u) || !u.canAct()) continue;
        await attack(u);
        await move(u);
        await attack(u);
    }
}

if (typeof module !== 'undefined') module.exports = { maneuverOrders };
