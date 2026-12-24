// Jedna hráčova fáze. Pouze běžné přesuny a útoky s legálními cíli.
// Stejné rozkazy lze zadat v prohlížeči i v testu s řízenými hodinami.
async function fieldOrders(game, plan, act = run => run()) {
    const siege = game.currentScenario.id === 'tachov_1427';
    const own = game.units.filter(u => u.faction === game.playerFaction);
    const scout = own.find(u => u.isCavalry());
    const row = col => [[col, 5], [col, 6], [col, 7]];
    const alive = u => u.health > 0 && !u.escaped && !u.isRouting && game.gameState === 'playing';
    const distance = (u, [x, y]) => game.hexGrid.getDistance(u.col, u.row, x, y);
    const rank = u => ['cavalry','infantry','ranged','artillery','wagon','commander'].indexOf(u.unitClass) * 100 - u.col;

    function positions(u) {
        const turn = game.turnNumber;
        if (siege) {
            if (u.type === 'TARASNICE') return row(13);
            if (u.type === 'HOUFNICE') return row(12);
            if (['infantry','ranged'].includes(u.unitClass)) return [...row(14), ...row(15)];
            if (plan === 'patrol' && u === scout && turn >= 3) {
                if (turn === 3) return [[8,5]];
                return turn === 4 ? [[11,5],[11,6]] : [[7,4],[7,5]];
            }
        } else {
            if (plan === 'suburbs' && !['wagon','commander'].includes(u.unitClass)) {
                return [[14,5],[14,6],[14,4],[14,7]];
            }
            const front = plan === 'advance' ? 9 : 8;
            const col = { infantry: front, ranged: front-1, artillery: front-2 }[u.unitClass];
            if (col && u.col < col) return Array.from({ length: 7 }, (_, i) => [col, 3+i]);
        }
        return [];
    }

    async function attack(u) {
        if (!alive(u) || !u.canAttack()) return;
        const enemy = game.combatSystem.getValidAttackTargets(u)
            .map(p => game.getUnitAt(p.col, p.row)).filter(Boolean).sort((a,b) => a.health-b.health)[0];
        if (enemy) await act(() => game.combatSystem.performAttack(u, enemy));
    }

    async function move(u) {
        if (!alive(u) || !u.canMove()) return;
        const zone = positions(u);
        if (!zone.length || zone.some(p => distance(u, p) === 0)) return;
        const open = zone.filter(([x,y]) => game.getUnitAt(x,y)?.faction !== game.playerFaction);
        const dest = (open.length ? open : zone).sort((a,b) => distance(u,a)-distance(u,b))[0];
        const score = p => distance(p,dest)*30 + Math.abs(p.row-dest[1])*2 - p.col;
        const foot = ['infantry','ranged'].includes(u.unitClass);
        const best = game.getValidMoves(u)
            .filter(p => !(siege && foot && [12,13].includes(p.col) && p.row >= 5 && p.row <= 7))
            .sort((a,b) => score(a)-score(b))[0];
        if (best && score(best) < score(u)) await act(() => game.moveUnit(u, best.col, best.row));
    }

    for (const u of own.sort((a,b) => rank(a)-rank(b))) {
        if (!alive(u) || !u.canAct()) continue;
        if (plan === 'patrol' && u !== scout && !['TARASNICE','PAVEZNICI','SUDLICNICI'].includes(u.type)) continue;
        if (plan === 'howitzer' && u.type === 'TARASNICE') continue;
        await attack(u);
        await move(u);
        await attack(u);
    }
}
module.exports = { fieldOrders };
