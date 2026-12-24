// Legální rozkazy pro jednu hráčovu fázi. Nečte plán AI ani nemění stav
// oddílů. Stejná posloupnost jde přehrát nad simulovaným i skutečným časem.
async function reliefOrders(game, plan, act = run => run()) {
    const fit = u => u.health > 0 && !u.isRouting && !u.escaped;
    const foot = u => u.unitClass === 'infantry' || u.unitClass === 'ranged';
    const own = game.units.filter(u => u.faction === game.playerFaction);
    const cavalry = own.filter(u => u.unitClass === 'cavalry');
    const wagons = [[14,6],[14,7]], town = [[16,6],[16,7]], supplies = [[18,6],[18,7]];
    const inside = (u, zone) => zone.some(([x,y]) => u.col === x && u.row === y);
    const distance = (u, [x,y]) => game.hexGrid.getDistance(u.col, u.row, x, y);
    function orders(unit) {
        if (plan === 'foot') {
            if (!foot(unit)) return null;
            return ['SUDLICNICI','KUSINICI_HUSITI'].includes(unit.type) ? town : wagons;
        }
        if (cavalry.includes(unit)) {
            if (game.turnNumber < 4) return null;
            if (plan === 'ride') return cavalry.filter(fit).indexOf(unit) % 2 ? wagons : town;
            if (cavalry.slice(-2).includes(unit)) return town;
            return plan === 'supplies' ? supplies : null;
        }
        if (plan !== 'ride' && ['SUDLICNICI','RUCNICARI'].includes(unit.type)) return wagons;
        return null;
    }
    async function attack(unit) {
        if (!fit(unit) || !unit.canAttack()) return;
        const target = game.combatSystem.getValidAttackTargets(unit)
            .map(p => game.getUnitAt(p.col,p.row)).filter(Boolean).sort((a,b) => a.health-b.health)[0];
        if (target) await act(() => game.combatSystem.performAttack(unit,target));
    }
    async function move(unit, zone) {
        if (!fit(unit) || !unit.canMove() || inside(unit, zone)) return;
        const free = zone.filter(([x,y]) => game.getUnitAt(x,y)?.faction !== game.playerFaction);
        const dest = (free.length ? free : zone).slice().sort((a,b) => distance(unit,a)-distance(unit,b))[0];
        const score = p => distance(p,dest)*30 + Math.abs(p.row-dest[1])*2 - p.col;
        const best = game.getValidMoves(unit).filter(p => {
            if (foot(unit) && zone !== town && inside(p, town)) return false;
            return plan === 'ride' || !cavalry.includes(unit) || !inside(p, wagons);
        }).sort((a,b) => score(a)-score(b))[0];
        if (best && score(best) < score(unit)) await act(() => game.moveUnit(unit,best.col,best.row));
    }
    const rank = u => ['cavalry','infantry','ranged'].indexOf(u.unitClass)*100 - u.col;
    for (const unit of own.sort((a,b) => rank(a)-rank(b))) {
        const zone = orders(unit);
        if (!zone || !fit(unit) || !unit.canAct()) continue;
        await attack(unit);
        if (game.gameState !== 'playing') return;
        await move(unit,zone);
        if (game.gameState !== 'playing') return;
        await attack(unit);
        if (game.gameState !== 'playing') return;
    }
}
module.exports = { reliefOrders };
