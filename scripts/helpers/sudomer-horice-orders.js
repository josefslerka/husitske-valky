'use strict';

// Stejné rozkazy pro testy s virtuálním časem i pro skutečné rozhraní.
async function wagonOrders(game, plan, act = run => run()) {
    if (plan === 'wait') return;
    const turn = game.turnNumber;
    const own = game.units.filter(u => u.faction === game.playerFaction);
    const can = u => game.gameState === 'playing' && u.health > 0 && !u.escaped && !u.isRouting && u.canAct();
    const defend = ['close', 'flank'].includes(plan);
    if (defend && turn === 1) {
        const first = own.find(u => can(u) && u.isWagon() && !u.formationClosed && !u.hasMoved);
        if (!first || !game.toggleWagonFormationLine(first)) throw new Error('Nelze sepnout vozy.');
    }
    if (plan === 'close') return;
    async function fire(u) {
        if (!can(u) || !u.canAttack()) return;
        const target = game.combatSystem.getValidAttackTargets(u)
            .map(p => game.getUnitAt(p.col, p.row)).filter(Boolean)
            .sort((a, b) => a.health - b.health)[0];
        if (target && !await act(() => game.combatSystem.performAttack(u, target))) throw new Error('Útok selhal.');
    }

    // Střelba z úžiny, Žižka a pěchota kryjí bok a vyplňují mezery.
    function causeway(u) {
        const infantry = u.unitClass === 'infantry';
        if (!infantry && u.type !== 'JAN_ZIZKA') return;
        const moves = game.getValidMoves(u);
        let points = [];
        if (u.type === 'JAN_ZIZKA' && u.col > 11) points = [[11,7],[12,7]];
        if (infantry && turn === 1 && u.row === 6 && u.col === 12) points = [[12,7]];
        if (infantry && u.row === 7 && u.col > 10) points = [[u.col - 1,7]];
        for (const [x,y] of points) {
            const move = moves.find(p => p.col === x && p.row === y);
            if (move) return move;
        }
        const inLine = p => [5,6].includes(p.row) && p.col >= 9 && p.col <= 11;
        if (!infantry || (inLine(u) && u.col <= 10)) return;
        return moves.filter(p => inLine(p) && p.col < u.col)
            .sort((a,b) => a.col - b.col || a.row - b.row)[0];
    }

    // Jízda v záloze do signálu k ústupu. Pěší posádka vrcholu zůstává.
    function sortie(u) {
        const cavalry = u.isCavalry();
        if (!cavalry && u.unitClass !== 'infantry') return;
        let area;
        if (plan === 'signal' && game.aiStance.mode !== 'retreat') {
            if (!cavalry) return;
            area = u.col < 10 ? [[6,4],[5,4],[7,4],[6,3]] : [[13,4],[14,4],[12,4],[13,3]];
        } else {
            if (!cavalry && u.row === 5 && u.col >= 8 && u.col <= 11) return;
            area = [6,7,8,9,10,11,12,13].map(x => [x,8]);
        }
        if (area.some(([x,y]) => u.col === x && u.row === y)) return;
        const distance = (p, [x,y]) => game.hexGrid.getDistance(p.col, p.row, x, y);
        const free = area.filter(([x,y]) => !game.getUnitAt(x,y));
        const dest = (free.length ? free : area).sort((a,b) => distance(u,a) - distance(u,b))[0];
        const score = p => distance(p,dest) * 30 + Math.abs(p.row - dest[1]) * 2 + Math.abs(p.col - dest[0]);
        const best = game.getValidMoves(u).sort((a,b) => score(a) - score(b))[0];
        if (best && score(best) < score(u)) return best;
    }
    const rank = u => defend && u.unitClass === 'ranged' ? -100 + u.col :
        ['cavalry','infantry','ranged','artillery','wagon','commander'].indexOf(u.unitClass) * 100 + u.col;
    for (const u of own.sort((a,b) => rank(a) - rank(b))) {
        await fire(u);
        if (can(u) && u.canMove()) {
            const next = defend ? causeway(u) : sortie(u);
            if (next) await act(() => game.moveUnit(u, next.col, next.row));
        }
        await fire(u);
    }
}

if (typeof module !== 'undefined') module.exports = { wagonOrders };
