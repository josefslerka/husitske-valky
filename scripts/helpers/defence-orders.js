// Hráčovy rozkazy pro Žatec, Ústí a Lipany. Běží proti běžné AI i v prohlížeči.
// Pohyb i útok používají stejná pravidla a cíle jako přímé ovládání hráčem.
async function defenceOrders(game, plan, act = run => run()) {
    const own = game.units.filter(u => u.faction === game.playerFaction);
    const ready = u => u.health > 0 && !u.escaped && !u.isRouting && game.gameState === 'playing';
    const foot = u => ['infantry', 'ranged'].includes(u.unitClass);
    const distance = (u, [x, y]) => game.hexGrid.getDistance(u.col, u.row, x, y);
    const turn = game.turnNumber;
    const bonus = plan === 'erkinger' || plan === 'divis';
    const commander = () => game.units.find(u => u.faction === game.aiFaction && u.isCommander() && ready(u));
    const rank = u => plan === 'erkinger' && turn >= 5 && u.unitClass === 'artillery'
        ? -1 : ['cavalry','infantry','ranged','artillery','wagon','commander'].indexOf(u.unitClass)*100 + u.col;

    function positions(u) {
        if (plan === 'fire') return [];
        if (plan === 'guard') {
            if (!foot(u) || u.col === 8) return [];
            const wall = game.victoryConditionsSystem.getSurvivalProgress().wall;
            if (wall.captured >= 3) return [];
            return wall.positions.filter(([x,y]) => !game.getUnitAt(x,y)).slice(0,1);
        }

        // Oba výpady u Lipan začínají stejným přeskupením na křídlech.
        if (plan === 'divis' && turn >= 4 && !u.isWagon()) {
            const leader = commander();
            if (leader) {
                const target = [leader.col,leader.row];
                return distance(u,target) <= u.range ? [] : [target];
            }
        }
        if (plan === 'pursuit' && turn >= 6 && (foot(u) || u.isCavalry())) {
            return [[6,4],[6,5],[6,6],[6,7]];
        }
        if (u.isCavalry()) {
            if (turn < 8 || plan === 'line') return [[16,1],[17,7],[16,8]];
            return u.row <= 4 ? [[10,2],[11,2],[10,3]] : [[10,8],[11,8],[10,7]];
        }
        if (u.unitClass === 'artillery') return [[14,7],[15,7],[14,2],[15,2]];
        if (foot(u)) {
            if (u.col < 14 && turn < 8) return [[15,2],[15,6],[16,7]];
            if (turn >= 8 && plan === 'counter' && u.col > 12) return [[12,3],[12,4],[12,6],[12,7]];
        }
        return [];
    }

    async function attack(u) {
        if (!ready(u) || !u.canAttack()) return;
        if (plan === 'divis' && turn >= 4) {
            const leader = commander();
            // Ponechat si útok po přesunu. Po šestém vyřazení šetřit cíle pro bonus.
            if ((!leader || distance(u,[leader.col,leader.row]) > u.range) &&
                (game.enemiesKilled >= 6 || ((foot(u) || u.isCommander()) && !u.hasMoved))) return;
        }
        const priority = unit => bonus && unit.isCommander() ? 1 : 0;
        const enemy = game.combatSystem.getValidAttackTargets(u)
            .map(p => game.getUnitAt(p.col,p.row)).filter(Boolean)
            .sort((a,b) => priority(b) - priority(a) || a.health - b.health)[0];
        if (enemy) await act(() => game.combatSystem.performAttack(u,enemy));
    }

    async function move(u) {
        if (!ready(u) || !u.canMove()) return;
        const zone = positions(u);
        if (!zone.length || zone.some(p => distance(u,p) === 0)) return;
        const open = zone.filter(([x,y]) => game.getUnitAt(x,y)?.faction !== game.playerFaction);
        const dest = (open.length ? open : zone).sort((a,b) => distance(u,a)-distance(u,b))[0];
        const score = p => distance(p,dest)*30 + Math.abs(p.row-dest[1])*2 + p.col;
        const best = game.getValidMoves(u).sort((a,b) => score(a)-score(b))[0];
        if (best && score(best) < score(u)) await act(() => game.moveUnit(u,best.col,best.row));
    }

    // Žatec č. 1608. Vtáhnout obléhatele do města, obrátit děla proti
    // Erkingerovi a vrátit pěchotu se střelci na uvolněnou hradbu.
    async function retake(u) {
        async function toward(x,y) {
            if (!ready(u) || !u.canMove()) return;
            const score = p => distance(p,[x,y])*10 + Math.abs(p.row-y);
            const best = game.getValidMoves(u).sort((a,b) => score(a)-score(b))[0];
            if (best && score(best) < score(u)) await act(() => game.moveUnit(u,best.col,best.row));
        }
        if (turn < 5) {
            if (u.col < 12) {
                await attack(u);
                await toward(13,u.row);
            }
            return attack(u);
        }
        const leader = commander();
        if (u.range === 3 && leader) {
            const target = [leader.col,leader.row];
            if (distance(u,target) <= u.range) {
                await attack(u);
                return toward(11,4);
            }
            const score = p => Math.abs(p.col-8)*20 + p.row;
            const best = game.getValidMoves(u).filter(p => distance(p,target) <= u.range)
                .sort((a,b) => score(a)-score(b))[0];
            if (best) {
                await act(() => game.moveUnit(u,best.col,best.row));
                return attack(u);
            }
        }
        await attack(u);
        if (u.isCommander()) await toward(10,5);
        else if (u.range === 3 && turn < 10) await toward(9,u.row);
        else if (foot(u) && u.col > 8) {
            const wall = game.victoryConditionsSystem.getSurvivalProgress().wall;
            const free = wall.positions.filter(([x,y]) => !game.getUnitAt(x,y));
            const closest = free.sort((a,b) => distance(u,a)-distance(u,b))[0];
            if (closest && wall.captured < 4) await toward(...closest);
        }
        await attack(u);
    }

    for (const u of own.sort((a,b) => rank(a)-rank(b))) {
        if (!ready(u) || !u.canAct()) continue;
        if (plan === 'erkinger') {
            await retake(u);
            continue;
        }
        await attack(u);
        await move(u);
        await attack(u);
    }
}
module.exports = { defenceOrders };
