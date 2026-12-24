#!/usr/bin/env node
// Diagnostický audit pravidel, nikoli test obtížnosti nebo průchod kampaní.
// Hranice zkouší na řízených stavech skutečného enginu v izolovaném úložišti.
// Nálezy jsou pozorování, ne očekávané chování, které by měla CI konzervovat.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const { createLocalizedHarness } = require('./helpers/localized-harness');
const { scenarioGameplay } = require('./helpers/scenario-gameplay');

const version = require('../js/i18n/locales/cs.json').menu.version.split(' · ')[0];
const report = { version, checks: [], scenarios: [], observations: [] };
const digest = value => crypto.createHash('sha256').update(JSON.stringify(value)).digest('hex');
function sourceDigest(directory) {
    return digest(fs.readdirSync(directory, { withFileTypes: true }).sort((a,b) => a.name.localeCompare(b.name))
        .map(entry => [entry.name, entry.isDirectory() ? sourceDigest(path.join(directory,entry.name))
            : crypto.createHash('sha256').update(fs.readFileSync(path.join(directory,entry.name))).digest('hex')]));
}
function fresh(h, id) { h.storage.clear(); return h.newGame(id); }
function own(game) { return game.units.filter(unit => unit.faction === 'hussites'); }
function enemies(game) { return game.units.filter(unit => unit.faction === 'crusaders'); }
function remove(game, units, escaped = false) {
    for (const unit of units) { unit.health = 0; unit.escaped = escaped; game.trackUnitDeath(unit,null); }
}
function occupy(game, units, positions) {
    const target = new Set(positions.map(point => point.join(',')));
    const busy = new Set(game.units.filter(unit => unit.health > 0).map(unit => `${unit.col},${unit.row}`));
    for (const unit of game.units) {
        if (units.includes(unit) || !target.has(`${unit.col},${unit.row}`)) continue;
        const free = [...game.hexGrid.hexes.values()].find(hex => !target.has(`${hex.col},${hex.row}`) &&
            !busy.has(`${hex.col},${hex.row}`) && !game.hexGrid.isImpassable(hex.col,hex.row));
        assert.ok(free,'volné pole pro přípravu stavu');
        unit.col = free.col; unit.row = free.row; busy.add(`${free.col},${free.row}`);
    }
    units.forEach((unit,index) => { [unit.col,unit.row] = positions[index]; });
}
function snapshot(game) {
    return { state:game.gameState, victory:game.view.result?.isVictory ?? null,
        reason:game.view.result?.stats.reason ?? null,
        optional:game.view.result?.stats.secondaryObjectives ?? game.secondaryResults ?? [],
        killed:game.enemiesKilled, losses:game.lossesByFaction, fled:game.fledByFaction,
        text:game.view.result?.message ?? null };
}
function check(language,id,name,run) {
    try { run(); report.checks.push({language,id,name,ok:true}); }
    catch (error) { report.checks.push({language,id,name,ok:false,error:error.message}); }
}
function fixture(h,id,run) {
    const game = fresh(h,id);
    try { return run(game,game.victoryConditionsSystem,game.currentScenario.victoryConditions.primary); }
    finally { game.destroy(); }
}
function optional(game,index) {
    game.victoryConditionsSystem.evaluateSecondaryConditions('hussites');
    return game.secondaryResults[index].achieved;
}
function observe(language,id,name,value) { report.observations.push({language,id,name,value}); }

async function auditLanguage(language) {
    const h = await createLocalizedHarness(language);
    for (const id of Object.keys(h.Scenarios)) {
        const definition = h.ScenarioManager.getScenario(id);
        if (language === 'cs') fixture(h,id,(game,system,primary) => {
            report.scenarios.push({id,name:definition.name,turnLimit:game.currentScenario.maxTurns,
                initialPlayer:game.initialPlayerUnits,initialEnemy:game.initialEnemyUnits,
                primary,secondary:game.currentScenario.victoryConditions.secondary || [],
                defeat:game.currentScenario.defeatConditions || null});
        });
        check(language,id,'Počáteční stav a souřadnice cílů',() => fixture(h,id,(game,system,primary) => {
            assert.equal(game.gameState,'playing');
            const goals = [primary,...(primary.objectives || []),...(game.currentScenario.victoryConditions.secondary || [])];
            for (const goal of goals) for (const [col,row] of [...(goal.positions || []),...(goal.howitzerOnly || []),...(goal.escapeZone || [])]) {
                assert.equal(game.hexGrid.inBounds(col,row),true);
                assert.equal(game.hexGrid.isImpassable(col,row),false);
            }
            game.victoryConditionsSystem.checkVictory(); assert.equal(game.gameState,'playing');
        }));
        check(language,id,'Úplné vyřazení nepřítele',() => fixture(h,id,(game,system) => {
            remove(game,enemies(game)); system.checkVictory();
            if (system.getBattleProgress() || ['prepare_siege','relieve_town','counterattack'].includes(definition.victoryConditions.primary.type) ||
                system.getSurvivalProgress()?.wall || system.getSurvivalProgress()?.causeway) {
                assert.equal(game.gameState, 'playing');
                return;
            }
            assert.equal(game.view.result?.isVictory,true);
            assert.ok(game.view.result.stats.reason);
        }));
        check(language,id,'Úplná ztráta hráčova vojska',() => fixture(h,id,(game,system) => {
            remove(game,own(game)); system.checkVictory();
            assert.equal(game.view.result?.isVictory,false); assert.ok(game.view.result.stats.reason);
        }));
        check(language,id,'Hranice hlavního cíle',() => {
            const type = definition.victoryConditions.primary.type;
            if (type === 'survive' || type === 'survive_turns') {
                fixture(h,id,(game,system,primary) => {
                    const turns = primary.turns || game.currentScenario.maxTurns;
                    if (primary.requiredEnemyType) remove(game,enemies(game).filter(unit => unit.type === primary.requiredEnemyType));
                    if (type === 'survive') {
                        const minimum = Math.ceil(game.initialPlayerUnits * primary.minUnitsPercent / 100);
                        if (primary.maneuver) game.objectiveHeldTurns.maneuverTurn = primary.firstTurn || 4;
                        remove(game,own(game).slice(minimum));
                        const { wall, causeway } = system.getSurvivalProgress();
                        if (causeway) game.getUnitAt(...causeway.positions[0]).formationClosed = true;
                        if (wall) {
                            const guards = own(game).filter(u => u.health > 0 && system.canGuard(u));
                            occupy(game,guards.slice(0,wall.required),wall.positions.slice(0,wall.required));
                            for (const u of guards.slice(wall.required)) u.isRouting = true;
                            assert.equal(system.getSurvivalProgress().wall.captured, wall.required);
                        }
                    }
                    game.turnNumber = turns; system.checkScenarioVictoryConditions();
                    assert.equal(game.gameState,'playing','poslední kolo musí celé doběhnout');
                    game.turnNumber++; system.checkScenarioVictoryConditions();
                    assert.equal(game.view.result?.isVictory,true);
                    assert.equal(game.view.result.stats.turns,turns);
                });
                if (type === 'survive') fixture(h,id,(game,system,primary) => {
                    const minimum = Math.ceil(game.initialPlayerUnits * primary.minUnitsPercent / 100);
                    remove(game,own(game).slice(Math.max(0,minimum-1)));
                    game.turnNumber = (primary.turns || game.currentScenario.maxTurns)+1;
                    system.checkScenarioVictoryConditions(); assert.equal(game.view.result?.isVictory,false);
                });
                if (id === 'zatec_1421') fixture(h,id,(game,system,primary) => {
                    for (const u of own(game).filter(u => u.col === 8).slice(1)) u.isRouting = true;
                    assert.equal(system.getSurvivalProgress().wall.captured, 1);
                    game.turnNumber = primary.turns + 1;
                    system.checkScenarioVictoryConditions(); assert.equal(game.view.result.isVictory,false);
                });
                if (id === 'sudomere_1420') fixture(h,id,(game,system,primary) => {
                    remove(game,enemies(game));
                    game.turnNumber = primary.turns + 1;
                    system.checkScenarioVictoryConditions();
                    assert.equal(game.view.result.isVictory,false);
                });
            } else if (type === 'flank_attack') {
                for (const target of definition.victoryConditions.primary.objectives) fixture(h,id,(game,system) => {
                    const troops = [own(game).find(u => u.isCavalry()), own(game).find(u => u.unitClass === 'infantry')];
                    const origin = troops.map(u => [u.col,u.row]);
                    occupy(game,troops,target.positions.slice(0,2));
                    troops.forEach((unit,i) => system.recordObjectiveMove(unit,...origin[i]));
                    remove(game,enemies(game).slice(0,7));
                    game.currentFaction = game.aiFaction;
                    system.checkMidGameVictory(); assert.equal(game.gameState,'playing');
                    remove(game,enemies(game).filter(u => u.health > 0).slice(0,1));
                    troops[0].isRouting = true;
                    system.checkMidGameVictory(); assert.equal(game.gameState,'playing');
                    troops[0].isRouting = false;
                    system.checkMidGameVictory(); assert.equal(game.view.result.isVictory,true);
                });
            } else if (type === 'counterattack') {
                fixture(h,id,(game,system,primary) => {
                    const [summit,sortie] = primary.objectives;
                    const troops = own(game).filter(unit => unit.unitClass === 'infantry').slice(0,2);
                    remove(game,enemies(game).slice(0,24));
                    occupy(game,troops,sortie.positions.slice(0,2));
                    game.currentFaction = game.aiFaction;
                    system.checkMidGameVictory(); assert.equal(game.gameState,'playing');
                    remove(game,enemies(game).filter(u => u.health > 0).slice(0,1));
                    troops[0].isRouting = true;
                    system.checkMidGameVictory(); assert.equal(game.gameState,'playing');
                    troops[0].isRouting = false;
                    const top = summit.positions.map(pos => game.getUnitAt(...pos));
                    top.slice(1).forEach(u => { u.isRouting = true; });
                    system.checkMidGameVictory(); assert.equal(game.gameState,'playing');
                    top[1].isRouting = false;
                    system.checkMidGameVictory(); assert.equal(game.view.result.isVictory,true);
                });
            } else if (type === 'prepare_siege') {
                for (const gun of ['HOUFNICE','TARASNICE']) fixture(h,id,(game,system,primary) => {
                    const [battery, screen] = primary.objectives;
                    const units = [own(game).find(unit => unit.type === gun),
                        ...own(game).filter(unit => unit.unitClass === 'infantry').slice(0,2)];
                    occupy(game,units,[battery.howitzerOnly[0],...screen.positions.slice(0,2)]);
                    game.turnNumber = game.currentScenario.maxTurns;
                    system.checkScenarioVictoryConditions();
                    assert.equal(game.gameState,'playing');
                    game.currentFaction = game.aiFaction;
                    system.checkScenarioVictoryConditions();
                    assert.equal(game.view.result?.isVictory,gun === 'HOUFNICE');
                });
            } else if (type === 'relieve_town') {
                fixture(h,id,(game,system,primary) => {
                    remove(game,enemies(game));
                    const guards = own(game).filter(unit => unit.unitClass === 'infantry');
                    occupy(game,guards.slice(0,2),['wagons','town'].map(key =>
                        primary.objectives.find(target => target.id === key).positions[0]));
                    game.currentFaction = game.aiFaction;
                    game.turnNumber = game.currentScenario.maxTurns - 1;
                    system.checkScenarioVictoryConditions();
                    assert.equal(system.getReliefProgress().held,1);
                    assert.equal(game.gameState,'playing');
                    game.turnNumber++;
                    system.checkScenarioVictoryConditions();
                    assert.equal(game.view.result?.isVictory,true);
                });
            } else if (type === 'destroy_percent' || type === 'destroy_or_rout') {
                fixture(h,id,(game,system,primary) => {
                    const minimum = Math.ceil(game.initialEnemyUnits * primary.percent / 100);
                    remove(game,enemies(game).slice(0,minimum-1)); system.checkMidGameVictory();
                    assert.equal(game.gameState,'playing');
                    remove(game,enemies(game).filter(unit => unit.health > 0).slice(0,1)); system.checkMidGameVictory();
                    assert.equal(game.view.result?.isVictory,true);
                });
                fixture(h,id,(game,system) => {
                    game.turnNumber = game.currentScenario.maxTurns+1;
                    system.checkScenarioVictoryConditions(); assert.equal(game.view.result?.isVictory,false);
                });
                if (type === 'destroy_or_rout') fixture(h,id,(game,system) => {
                    game.moraleBroken = true;
                    const units = enemies(game), half = Math.floor(units.length/2);
                    units.slice(0,half).forEach(unit => { unit.isRouting = true; });
                    system.checkMidGameVictory(); assert.equal(game.gameState,'playing');
                    units[half].isRouting = true; system.checkMidGameVictory();
                    assert.equal(game.view.result?.isVictory,true);
                    assert.equal(game.enemiesKilled,0,'morální větev nevyžaduje zničení 50 nebo 60 procent');
                });
            } else if (type === 'capture_position' || type === 'breakthrough') {
                fixture(h,id,(game,system,primary) => {
                    const count = primary.count || 1, units = own(game).slice(0,count);
                    occupy(game,units,primary.positions.slice(0,count));
                    if (type === 'breakthrough') game.turnNumber = primary.deadline;
                    if (type === 'capture_position') system.checkMidGameVictory();
                    else system.checkScenarioVictoryConditions();
                    assert.equal(game.view.result?.isVictory,true);
                });
                fixture(h,id,(game,system,primary) => {
                    game.turnNumber = (primary.deadline || game.currentScenario.maxTurns)+1;
                    system.checkScenarioVictoryConditions(); assert.equal(game.view.result?.isVictory,false);
                });
            } else if (type === 'hold_position') {
                fixture(h,id,(game,system,primary) => {
                    game.turnNumber = primary.turns; system.checkScenarioVictoryConditions();
                    assert.equal(game.gameState,'playing');
                    game.turnNumber++; system.checkScenarioVictoryConditions();
                    assert.equal(game.view.result?.isVictory,true);
                });
                fixture(h,id,(game,system,primary) => {
                    occupy(game,enemies(game).slice(0,1),primary.positions.slice(0,1));
                    system.checkScenarioVictoryConditions(); assert.equal(game.view.result?.isVictory,false);
                });
            } else if (type === 'escape') {
                fixture(h,id,(game,system,primary) => {
                    const units = own(game).slice(0,primary.unitsRequired);
                    for (const [index,unit] of units.entries()) {
                        occupy(game,[unit],primary.escapeZone.slice(0,1)); game.checkEscapeZone(unit);
                        if (index < primary.unitsRequired-1) assert.equal(game.gameState,'playing');
                    }
                    assert.equal(game.view.result?.isVictory,true);
                });
                fixture(h,id,(game,system) => {
                    game.turnNumber = game.currentScenario.maxTurns+1;
                    system.checkScenarioVictoryConditions(); assert.equal(game.view.result?.isVictory,false);
                });
                fixture(h,id,(game,system) => {
                    remove(game,enemies(game).filter(unit => !unit.isCommander()));
                    game.turnNumber = game.currentScenario.maxTurns; system.checkScenarioVictoryConditions();
                    assert.equal(game.gameState,'playing');
                    game.turnNumber++; system.checkScenarioVictoryConditions();
                    assert.equal(game.view.result?.isVictory,true);
                    assert.equal(game.scenarioEventSystem.captureNarrativeOutcome(true).victoryVariant,'fieldArmyEliminated');
                });
            } else if (type === 'dual_objective') {
                for (const index of [0,1]) fixture(h,id,(game,system,primary) => {
                    const target = primary.objectives[index];
                    occupy(game,own(game).slice(0,target.positions.length),target.positions);
                    for (let n=1;n<=target.holdTurns;n++) {
                        game.turnNumber = n; system.checkDualObjectiveProgress();
                        assert.equal(game.gameState,n<target.holdTurns?'playing':'victory');
                    }
                    assert.equal(game.view.result?.isVictory,true);
                });
                fixture(h,id,(game,system) => {
                    game.turnNumber = game.currentScenario.maxTurns+1;
                    system.checkScenarioVictoryConditions(); assert.equal(game.view.result?.isVictory,false);
                });
            } else throw new Error('Nepokrytý hlavní typ: '+type);
        });
        for (const [index,secondary] of (definition.victoryConditions.secondary || []).entries()) {
            check(language,id,'Volitelný cíl '+(index+1)+' '+secondary.type,() => fixture(h,id,(game,system,primary) => {
                const sec = game.currentScenario.victoryConditions.secondary[index];
                const type = sec.type;
                if (['hold_position','capture_position'].includes(type)) {
                    const count = system.getPositionObjectiveProgress(sec).required;
                    const units = own(game).slice(0,count);
                    // Vyklidit celou zónu, ne jen obsazovanou podmnožinu:
                    // v Malešově už některé oddíly na dalších cílech stojí.
                    occupy(game,units,sec.positions); assert.equal(optional(game,index),true);
                    units[0].health=0; assert.equal(optional(game,index),false);
                } else if (['kill_commander','eliminate_commander','kill_commander_alt'].includes(type)) {
                    assert.equal(optional(game,index),false);
                    remove(game,enemies(game).filter(unit => unit.isCommander() && (!sec.target || unit.type === sec.target)));
                    assert.equal(optional(game,index),true);
                } else if (type === 'survive_commander') {
                    assert.equal(optional(game,index),true);
                    remove(game,own(game).filter(unit => unit.isCommander() && (!sec.target || unit.type === sec.target)));
                    assert.equal(optional(game,index),false);
                } else if (type === 'destroy_percent') {
                    const need = Math.ceil(game.initialEnemyUnits*sec.percent/100);
                    game.enemiesKilled=need-1; assert.equal(optional(game,index),false);
                    game.enemiesKilled=need; assert.equal(optional(game,index),true);
                } else if (type === 'scout_position') {
                    const cavalry = own(game).find(unit => unit.isCavalry());
                    occupy(game,[cavalry],sec.positions.slice(0,1));
                    game.turnNumber=sec.byTurn;
                    assert.equal(optional(game,index),false);
                    game.currentFaction=game.aiFaction;
                    system.checkScenarioVictoryConditions();
                    cavalry.health=0;
                    assert.equal(optional(game,index),true);
                } else if (type === 'no_losses') {
                    assert.equal(optional(game,index),true);
                    game.unitsLost=1; assert.equal(optional(game,index),false);
                } else if (type === 'max_losses') {
                    game.unitsLost=sec.maxLosses; assert.equal(optional(game,index),true);
                    game.unitsLost++; assert.equal(optional(game,index),false);
                } else if (type === 'max_losses_percent') {
                    game.unitsLost=Math.ceil(game.initialPlayerUnits*sec.percent/100)-1; assert.equal(optional(game,index),true);
                    game.unitsLost++; assert.equal(optional(game,index),false);
                } else if (type === 'fast_victory') {
                    game.turnNumber=sec.maxTurns; assert.equal(optional(game,index),true);
                    game.turnNumber++; assert.equal(optional(game,index),false);
                } else if (['protect_wagons','save_wagons','protect_artillery'].includes(type)) {
                    const units = own(game).filter(unit => unit.unitClass === (type === 'protect_artillery'?'artillery':'wagon'));
                    const count = sec.minWagons || sec.count || sec.minCount || 1;
                    remove(game,units.slice(count)); assert.equal(optional(game,index),true);
                    remove(game,units.slice(count-1,count)); assert.equal(optional(game,index),false);
                } else if (type === 'control_objectives') {
                    assert.equal(optional(game,index),false);
                    const positions=primary.objectives.flatMap(objective=>objective.positions);
                    occupy(game,own(game).slice(0,positions.length),positions);
                    const first=primary.objectives[0]; game.objectiveHeldTurns[first.id]=first.holdTurns;
                    assert.equal(optional(game,index),true);
                } else throw new Error('Nepokrytý volitelný typ: '+type);
            }));
        }
        check(language,id,'Závěry a osobní Kronika v obou výsledcích',() => {
            for (const winner of ['hussites','crusaders']) fixture(h,id,game => {
                game.showVictory(winner);
                assert.ok(game.view.result.message);
                const entry=h.ChronicleSystem.getEntries().find(entry=>entry.scenarioId===id);
                assert.ok(entry,id+' musí uložit Kroniku');
                assert.ok(h.ChronicleSystem.getPersonalEpilogue(entry));
            });
        });
    }

    fixture(h,'kutna_hora_1421',game => {
        const zizka=own(game).find(unit=>unit.type==='JAN_ZIZKA'),wagons=own(game).filter(unit=>unit.isWagon());
        remove(game,wagons.slice(4));
        for (const unit of [zizka,...wagons.slice(0,4)]) {
            occupy(game,[unit],game.currentScenario.victoryConditions.primary.escapeZone.slice(0,1));
            game.checkEscapeZone(unit);
        }
        const result=snapshot(game);
        game.victoryConditionsSystem.evaluateSecondaryConditions('hussites');
        observe(language,game.currentScenario.id,'escape-summary',{result,postHocOptional:game.secondaryResults});
    });
    fixture(h,'kutna_hora_1421',(game,system) => {
        remove(game,enemies(game));system.checkVictory();
        observe(language,game.currentScenario.id,'annihilation-without-breakout',{
            escaped:game.escapedUnits,...snapshot(game)});
    });
    fixture(h,'most_1421',game => {
        game.unitsLost=5;game.victoryConditionsSystem.evaluateSecondaryConditions('hussites');
        observe(language,game.currentScenario.id,'loss-boundary',game.secondaryResults.find(sec=>sec.type==='max_losses'));
    });
    fixture(h,'tachov_1427',game => {
        const unit=enemies(game).find(unit=>unit.type==='TEZKOODENCI');
        const edge=[...game.hexGrid.hexes.values()].find(hex=>hex.col===0 && !game.getUnitAt(hex.col,hex.row) && !game.hexGrid.isImpassable(hex.col,hex.row));
        unit.col=edge.col;unit.row=edge.row;unit.isRouting=true;
        game.moraleSystem.moveRoutingUnit(unit);
        observe(language,game.currentScenario.id,'escape-counted-as-destroyed',{
            type:unit.type,escaped:unit.escaped,killed:game.enemiesKilled,losses:game.lossesByFaction,fled:game.fledByFaction});
    });
    for (const id of ['tachov_1427','domazlice_1431']) fixture(h,id,game => {
        const phase=game.currentScenario.phases.find(phase=>phase.events.some(event=>event.type==='rout'));
        game.turnNumber=Number(phase.events.find(event=>event.type==='rout').trigger.replace('turn_',''));
        game.updatePhase();game.checkPhaseEvents();
        game.victoryConditionsSystem.checkMidGameVictory();
        observe(language,id,'scripted-rout-without-target-capture',snapshot(game));
    });
    for (const id of ['usti_1426','nisa_1428']) fixture(h,id,game => {
        const index=game.currentScenario.victoryConditions.secondary.findIndex(sec=>sec.type==='destroy_percent');
        const target=game.currentScenario.victoryConditions.secondary[index];
        const required=Math.ceil(game.initialEnemyUnits*target.percent/100);
        remove(game,enemies(game).slice(0,required));
        game.victoryConditionsSystem.checkMidGameVictory();
        observe(language,id,'higher-optional-threshold-in-one-player-turn',{
            required,initial:game.initialEnemyUnits,result:snapshot(game)});
    });
    fixture(h,'sion_1437',(game,system) => {
        const positions=game.currentScenario.defeatConditions.alternative.positions;
        occupy(game,enemies(game).slice(0,2),positions);system.checkVictory();
        observe(language,game.currentScenario.id,'castle-core-loss',snapshot(game));
    });
    fixture(h,'sion_1437',(game,system) => {
        remove(game,own(game).filter(unit=>unit.type==='JAN_ROHAC'));system.checkVictory();
        observe(language,game.currentScenario.id,'commander-loss',snapshot(game));
    });
    for (const count of [14,15]) fixture(h,'oblehani_plzne_1433',(game,system) => {
        remove(game,own(game).slice(0,count));system.checkVictory();
        observe(language,game.currentScenario.id,'loss-limit-'+count,snapshot(game));
    });
    for (const id of ['zivohost_1419','most_1421','sion_1437']) fixture(h,id,(game,system) => {
        remove(game,enemies(game));system.checkVictory();
        observe(language,id,'annihilation-before-reinforcements',snapshot(game));
    });
    for (const id of ['vysehrad_1420','horice_1423']) fixture(h,id,game => {
        game.showVictory('crusaders');
        observe(language,id,'defeat-copy-replaced',{
            neutral:game.currentScenario.debriefing.defeat,displayed:game.view.result.message,
            labelPresent:game.view.result.message.includes(h.i18n.t('chronicle.enemyVoiceLabel'))});
    });
    fixture(h,'nisa_1428',(game,system,primary) => {
        remove(game,enemies(game).slice(0,Math.ceil(game.initialEnemyUnits*primary.percent/100)));
        system.checkMidGameVictory();
        observe(language,game.currentScenario.id,'victory-with-standing-enemies',{
            standing:enemies(game).filter(unit=>unit.health>0&&!unit.isRouting).length,...snapshot(game)});
    });
    report.gameplayDigest=digest(scenarioGameplay(h.Scenarios));
}

(async()=>{
    const runtime=path.join(__dirname,'../js'),before=sourceDigest(runtime);
    for(const language of ['cs','en']) await auditLanguage(language);
    report.runtimeSourceUnchanged=before===sourceDigest(runtime);
    const failed=report.checks.filter(check=>!check.ok);
    report.summary={scenarios:report.scenarios.length,languages:2,checks:report.checks.length,
        passed:report.checks.length-failed.length,failed:failed.length,observations:report.observations.length};
    if(process.argv.includes('--json')) process.stdout.write(JSON.stringify(report,null,2)+'\n');
    else {
        console.log('Audit cílů a konců kampaně');
        for(const scenario of report.scenarios) console.log(`${scenario.id}: ${scenario.primary.type}; ${scenario.secondary.length} volitelné cíle; limit ${scenario.turnLimit}`);
        console.log(JSON.stringify(report.summary));
        for(const failure of failed) console.error(JSON.stringify(failure));
        for(const observation of report.observations.filter(item=>item.language==='cs')) console.log(JSON.stringify(observation));
        console.log('Herní data:',report.gameplayDigest,'| Runtime beze změn:',report.runtimeSourceUnchanged);
    }
    process.exitCode=failed.length||!report.runtimeSourceUnchanged?1:0;
})().catch(error=>{console.error(error.stack);process.exitCode=1;});
