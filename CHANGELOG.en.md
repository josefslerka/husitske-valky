# 📜 Changelog

[Čeština](CHANGELOG.md) · English

The older planning sections below are preserved as a record of earlier development; they are not the current release plan. See [TODO.md](TODO.md) for the current state and open tasks (currently maintained in Czech).

## Alpha 0.4.1 (24 December 2026)

This update revises the Czech text in all 18 battles from Živohošť to Sion
and in the standalone defence of Most. It also covers the first order and
terrain corrections published under 0.4.0. Rules, difficulty, maps and enemy
behaviour are unchanged. You can continue your saved battles and campaign.

### Orders and battle reports

- **Objectives and results.** Briefings, the objectives panel, notifications and debriefings explain what to do, when the game checks progress and what earns a bonus. Completed objectives now report what you achieved.
- **Živohošť, Vítkov and Žatec.** At Živohošť you can see how many of the eight original units remain. Reinforcements do not count towards the four required survivors. At Vítkov, end one of your turns with a reinforcement on the marked slope. At Žatec, the unit that relieved the guard must hold the wall through the enemy turn.
- **Both sides at Most.** The campaign result distinguishes taking Hněvín, blocking the gate and achieving both. The Catholic mission explains where Frederick must stand, when holding the gate counts and how the defenders can lose Hněvín. If they lose, Prague tells the story of its victory. Standalone results remain separate from the campaign Chronicle.
- **Whose turn it is.** The log, army overview, tooltips and morale reports use the names of the forces in each battle. At Sion, the round eight report now correctly attributes the five-point attack penalty to the exhausted defenders.
- **Battle log.** Czech reports use the correct case and verb agreement for all 59 unit types, with number forms for units, wagons, hexes, turns and rounds. Area fire now names the original target and the adjacent unit hit or destroyed in place of the literal `{defender}`.
- **Losses and evacuation.** The result distinguishes destroyed units from those that fled and explains how deserters count. Shorter labels fit narrow screens. Kutná Hora separately reports evacuated wagons, wagons still on the field and Žižka’s fate. Older saves identify any gaps in the record.

### Training, terrain and units

- The Czech introduction and three training lessons explain movement after attacking, unlinking wagons, marching in formation, covering fire and taking cover. Artillery guidance explains when a gun can fire after moving.
- Inspect an empty hex to see movement costs and terrain modifiers for the selected unit. The help text explains the last step onto an adjacent hex and distinguishes frozen rivers from impassable water.
- Unit panels, map tooltips and the encyclopaedia share ability descriptions. A charge after movement adds 50% to the attack of knights and 30% for other units with this ability. Scouts have a base sight range of six hexes. Other corrections cover crossbow penetration, shield and wagon cover, pursuit, area fire and the rally chance of veterans.
- Czech names for crossbowmen and Erkinger of Seinsheim are consistent throughout the game. The act introductions, historical notes and explanations of reconstructed events have also been revised.

### Chronicle and offline HTML

- **Each battle has its own victory account.** Stories can reflect the fate of the pilgrims at Živohošť, how you won at Sudoměř, Kutná Hora, Německý Brod, Most, Malešov and Pilsen, or whether you secured supplies at Domažlice. When you lose, the victorious opponent tells the story.
- The chronicler still favours the winners and understates their losses. A victory without losses no longer costs a fictional company. The chronicler spells out numbers and varies the closing lines. Reopening an entry preserves its wording.
- **Source criticism** shows the actual unit counts, your own battle’s ending and the historical commentary. At Sion, the period account and archaeological interpretation appear separately after either outcome. The four act summaries have also been edited.
- The in-game Chronicle and downloaded HTML share the same accounts. Switching languages keeps the current entry open. Older entries use the updated wording without rewriting stored data. If details are missing, the game leaves the route to victory unspecified.

### Localisation and checks

- English reports, ability descriptions and Chronicle entries reflect the corresponding changes. The [localisation guide](js/i18n/README.md) documents Czech word forms.
- [New tests](scripts/test-battle-czech.js) cover Czech grammar, counts, a live howitzer shot, reports at Most and Sion, and the Chronicle and export in both languages. Further tests compare ability descriptions with game calculations. Tests that play several battles in a row now check the entry for the battle just completed.

## Alpha 0.4.0 (24 December 2026)

Ten of the 18 campaign battles have revised objectives or enemy behaviour.
There is also a standalone mission at Most on the Catholic side and three training lessons.

You can finish battles saved in the October version under the original rules.
Start or restart a battle to play the new rules. The October version cannot
load new saves from these ten revised battles.

### Campaign, controls and saves

- **Sudoměř** requires holding the narrows until dusk. Flailmen and polearm infantry can replace lost wagons. Save at least one wagon for a bonus.
- **Hořice** combines the defence of Gothard with a sortie below the hill. Both areas are marked from the start. A message announces the enemy withdrawal. Save both guns for a bonus. Older saves and Chronicle entries for both battles keep their original rules. [Rules and test results in Czech](docs/SUDOMER_HORICE.md)

- **Nekmíř** requires keeping three wagons linked through an enemy turn in round 2, 3 or 4. After round 10, save eight units including five wagons and put Hynek out of action. Save all seven wagons for a bonus.
- **Vítkov** requires committing Prague reinforcements to the southern slope. Hold one neck hex after round 8 and save three original defenders. Isenburg advances from round 6.
- **Žatec** adds a change of guard. The new guard must move from town and hold through the enemy turn. Keep six units alive and hold two wall hexes after round 12.
- **Ústí** requires putting eight enemy units out of action while melee infantry and cavalry occupy the same flank. A message announces the start of the withdrawal. All four battles have updated Czech and English orders. Older saves keep their rules. [Rules and test results in Czech](docs/CTYRI_BITVY.md)
- **Lipany** has a cavalry reserve. Pursuit can spring the trap as early as round 6. If you hold back, the coalition attacks in round 12. Older saves retain their original rules. [Rules and test results in Czech](docs/USTI_ZATEC_LIPANY.md)
- On narrow screens, battle messages stay centred even when the map extends beyond the viewport.

- **Tachov** requires a gun in range of the gates and two infantry or ranged units covering it by the end of your tenth turn. The crusaders' flight leaves you time to finish. The map shows where each gun can deploy. Earn bonuses for early cavalry scouting and winning without losing a unit.
- **Nisa** still requires putting 11 of 18 defenders out of action by the end of round 10. Defenders hold their ground for five rounds. Both battles have revised Czech and English orders. Older saves keep their original rules until you finish or restart. [Rules and test results in Czech](docs/TACHOV_A_NISA.md)

- **Domažlice** gives you nine turns to relieve the town. Guard the wagons with infantry or ranged troops, keep the passage clear of enemies and get another unit into town. Maintain the link at the end of two consecutive player turns. The abandoned supply train is an optional objective. Win by turn 7 for the speed point towards reputation. Older saves retain their rules until you finish or restart the mission.

- **Undo** returns a unit to its starting hex only while that hex is empty. Moving another unit after it attacks also clears the option to undo the earlier move.
- If the campaign or Chronicle fails to save a battle result, the game keeps the last autosave and offers **Retry saving the result**. A successful retry counts the battle and its reputation change only once.
- The game autosaves at the start of the player's turn, once the opponent has finished acting. Reloading resumes the new round even if the player spent the previous turn waiting.
- On phones in landscape mode, you can scroll through battles even on short screens. Map controls no longer cover the save and load menu.
- With fog of war enabled, the army overview lists only enemies in sight and hides their army's overall morale. When an enemy crosses the edge of visibility, the battle log gives only the visible hex. A hit from an unseen attacker still reports the damage to the player's unit.
- Movement and combat animations no longer redraw the objectives panel. At Most, taking or leaving the gate updates its objective row and the **Show on map** button keeps keyboard focus.

### Standalone Most and training

- The Christmas title page lets you resume the defence of Most directly. If a campaign or quick battle is also in progress, the **Catholic mission** entry shows the round at Most. Expand orders and sources on the episode screen. Historical notes identify the defenders and besiegers.
- Open **Catholic mission** for the first episode, **Most — the city that held**. Command the blue shields of the garrison and the relief force from Meissen. Defend Hněvín and take command of the reinforcements in round 4. By round 14, hold both gold hexes at the gate at the end of two consecutive turns with Friedrich within two hexes of either one. Eliminating all besiegers also wins the battle.
- The objectives panel tells you when to wait for reinforcements, occupy the gate or bring Friedrich closer. Losing exactly four units still earns the optional bonus. The Hussite campaign mission at Most keeps its limit of five.
- Most has separate manual saves, automatic checkpoints and results. Playing on the Catholic side leaves campaign progress, reputation, rewards and the Chronicle intact. The [research and rules, in Czech](docs/CATHOLIC_MOST.md) distinguish the documented outcome from the playable reconstruction.
- Three **Training** lessons let you practise moving after an attack, linking and marching wagons, and choosing between covering fire and taking cover. On phones in landscape mode, the camera keeps your wagons in view during the march.
- Give orders beside the instructions or from a unit's card. After each lesson you can keep practising, repeat it or move on. Training preserves saves for both the campaign and the standalone mission at Most.

## Changes on the public site as of 30 October 2026

These notes describe the game before the Christmas battle revisions.

- Reputation affects only enemy starting morale at Tachov and Domažlice, now by at most ±5 points around the neutral reputation of 50. At reputation 100, Tachov's crusaders start at 35 morale instead of 25. Reputation no longer amplifies the hymn's morale shock (the standard 8 points), changes scripted panic levels or scales scripted mass routs: both battles use a fixed 75% of remaining units, rounded up. Other missions retain their existing effects. This is an approved combat-difficulty adjustment, not a new victory condition.
- Reputation gains, best results, act unlocks, the Lipany defeat penalty and stored values are unchanged. No migration is needed; ongoing saves retain their existing morale, attack and routing state, while future events use the new model. This October update kept the original objectives at Tachov.
- Added a Czech/English explanation beside the reputation meter and a detailed rules section. Accompanying messages no longer present reputation as automatic flight. Added 25 regressions covering modifier bounds and progression, real hymn/panic/rout effects at different reputations, RNG, 576 unchanged reward combinations, older v1–v4 saves, original scenario data, language switching and displayed explanations. Automated checks do not replace comparative playtesting of both battles.

- Settings now has a scrollable form with a separate heading and action row. The dialog fits the available viewport height, accounting for safe areas and bottom browser controls; fields and buttons wrap on narrow displays. Save and Cancel no longer scroll out of view with the long form. Added a labelled dialog, focus restoration and keyboard dismissal without affecting the battle.
- Nisa no longer disables fog of war when the player has enabled it. New and restarted missions honour the saved preference just like other battles; changing the mode during a battle updates the next safe checkpoint. Added 20 Czech/English regressions covering both modes, genuinely hidden enemies on the main map and minimap, saving, page reload, restart, keyboard controls and the mobile-dialog structure. Fingerprints protect all mission data except the removed Nisa override, as well as the unchanged reputation calculation. **Kutná Hora, Pilsen, reputation and combat statistics are unchanged.** Physical-phone layout and X/LinkedIn browser bars still need manual verification.

- Revised the remaining 20 commander profiles in Czech and English, including short descriptions, equipment, origins and historical notes. Corrected Roháč's approximate birth date and lineage, explained that the two Friedrich cards depict the same person under different titles, replaced Scolari's gold mines with the salt chamber and removed Arnošt Flaška's supposed death at Hořice. Sigismund's profile distinguishes his 1420 coronation, imperial title from 1433 and acceptance by the estates in 1436. Unverified sayings, personal inventories and overly definite command roles are not presented as facts.
- All 20 cards now have specific further reading, with 23 new bibliography entries. The Žatec Captain is explicitly an unnamed game character, Jindřich Berka's identification remains uncertain and Boso's fate is not inferred from stories about slain prisoners. `docs/commander-review.json` records the corrections, evidence scope and cases where only an indexed excerpt was available. This pass is not a full scholarly review of the campaign; unresolved biographical questions are made explicit rather than hidden behind confident wording.
- Added 16 profile regressions for complete Czech/English coverage, rendered cards and sources, corrected facts and explicit uncertainties, actual unit instances, save/load, language switching and cache keys. Fingerprints protect every property of all 59 unit types except the revised text of these 20 cards, other translations, scenario data, combat code and AI. **Rules, abilities, difficulty and the Tachov scenario are unchanged; the shared Prokop card receives the same editorial revision wherever it appears.** This package does not change the release version.

- Unified Czech/English outcome terminology outside the deferred Tachov scenario: units out of action are destroyed plus fled/deserted units. Routing units still on the map do not count as out of action, and safe evacuation is not a loss. Results show both categories separately, explain their sum and use the same terms as the Chronicle’s battlefield record and offline export. Numbers count units, not individual people. Missing breakdowns in older saves are not guessed; completing an older save preserves its aggregate counts in the new record without inventing a split. Existing archived records are not rewritten.
- Percentage and commander objectives outside Tachov now say `out of action` when their existing evaluation includes flight. Removed Nisa’s `80% = 2,000 fallen` claim and Ústí’s automatic equation of a game percentage with a historical result. Domažlice distinguishes the percentage victory from a genuine routing majority after morale collapse; reaching the percentage alone no longer claims the whole army is fleeing. Counters, thresholds and battle-ending timing are unchanged.
- Vyšehrad explicitly requires 15 full rounds without an enemy occupying St Pankrác Church’s hex when the objective is checked. No friendly garrison is required; the hex may remain empty. The briefing, Goals panel and tactical advice explain this in Czech/English. The header displays the actual 15-round objective without changing the scenario’s original limit of 17.
- Added 29 regressions covering terminology, real flight and desertion, percentage and morale-majority boundaries, the initial enemy count and actual reinforcements, the result modal and Chronicle, older saves and archives, Czech/English, church occupation, round timing and RNG. A comparison fingerprint across 216 prepared states in all 18 missions preserves the original outcomes, units, optional results and reputation; it does not replace legal player playthroughs. **Difficulty, rules and Tachov, including its existing shared result wording, are unchanged.** Manual visual checks remain outstanding.

- A second objective-clarity package: Most now says `At most 5 lost units`, matching its existing inclusive rule. Červenka marks three target hexes in gold and requires at least two when you win; Nisa’s suburb objective requires both marked hexes. The panel, tooltip and result share the same occupation count, and `Show on map` only moves the camera. Nisa’s description no longer promises a non-existent burning mechanic, and its victory ending no longer automatically claims the entire enemy army withdrew.
- Žatec, Ústí and Lipany distinguish the actual primary objective from separate `Tactical advice` in the briefing and Goals panel. Žatec measures survival of original units after 12 full rounds; Ústí and Lipany require half the original enemy army to be put out of action within the existing deadline, with no separate wagon-formation check. Advice explains that routing units still on the map do not yet count as out of action. Czech/English text, live language switching and older saves preserve occupation and rules.
- Added 21 regressions for this package: exact hexes and boundaries, evaluation timing, real mission selection and briefings, translations, save/load, Nisa with surviving combat-ready enemies, the Chronicle, camera and focus, successive battles and fog of war. Fingerprints separately protect the two new presentation markers and the unchanged original rules, units, AI and deadlines. **Difficulty and Tachov are unchanged.** Automated tests do not replace the outstanding visual browser check.

- A successful Kutná Hora escape now provides a victory reason and evaluates optional objectives. Safely evacuated Žižka and wagons no longer disappear from that evaluation. Wagons still alive on the map continue to count, alongside those evacuated. Evacuation totals, wagons and Žižka’s actual fate survive save/load and are preserved in the personal Chronicle. Older saves remain readable; missing details are not guessed and an indeterminate objective is not marked as failed. Putting every enemy out of action has its own ending instead of claiming a breakout that never happened.
- Defeat results in 17 missions retain the actual battle summary before adding the opposing side’s explicitly labelled, deliberately unreliable account. Žatec, Ústí and Malešov no longer automatically claim breached walls or wagon forts, an army withdrawal or Žižka’s fate when defeat alone does not establish those events. Tachov is explicitly excluded from this change.
- Pilsen and Sion show mandatory defeat conditions in the briefing, Goals panel and battle header. Pilsen displays live losses and its defeat threshold (15 of 24 units). Sion explicitly requires a surviving commander and warns against the enemy holding both castle-core hexes at once; red outlines with `!`, explanations and a locate-on-map button identify the exact hexes. Roháč’s survival is no longer duplicated among optional objectives in the interface. Markers reveal no hidden enemy positions.
- Added 33 Czech/English regressions covering real movement through the escape zone, objective boundaries, older and invalid saves, the Chronicle, all non-deferred defeat summaries, conditions and counters, focus, successive battles, fog of war and unchanged scenario parameters. **Difficulty, combat statistics, main victory rules, deadlines and event timing are unchanged. Tachov, including both translations and its defeat modal, remains untouched.**

## Alpha 0.3.10 (17 October 2026)

- Shorter, more natural Czech/English scenario messages describe troop conditions and suggest a useful next step instead of explaining the scenario script. Repeated commander-fate messages and selected endings are also more concise. Historical notes still distinguish source accounts from events in the game. Three new regressions protect brevity, the removal of technical phrasing and every state/outcome branch; gameplay rules, difficulty and Tachov are unchanged.

- Czech/English scenario messages respect commanders’ and fighting groups’ actual condition: commanders present, routing, fallen or escaped; groups able to fight, routing or absent. Targeted fixes cover Hořice, Malešov, Pilsen, Nekmíř, Vyšehrad, Žatec and Sion in particular. Routing shooters are not mistaken for the whole infantry force fleeing, and handgun terror alone is not routing. Unknown or hidden states use neutral wording without revealing units through fog of war.
- Phase names and descriptions no longer treat a new round as proof of the player counterattacking, enemies fleeing, shots being fired, losses or loot. Expected reinforcements are distinguished from confirmation of actual arrival. Historical stories and fates are not automatically presented as actions just performed in the game.
- Endings at Brod, Pilsen and Malešov distinguish eliminating the enemy from occupying the main target hexes. Domažlice confirms a secured approach only when both target hexes are occupied. Sion reports Roháč’s actual fate; defeat in the early missions no longer automatically kills Žižka or every pilgrim. The personal Chronicle preserves and translates the new outcome branches without rewriting earlier records.
- Added 24 reactive-message regression tests covering Czech/English, every variant, mixed groups, unknown commanders, fog of war, queued messages, save/load, actual victory routes and the Chronicle. Tests compare combat effects and RNG consumption and protect unchanged gameplay data for all 18 scenarios. Manually checked Malešov’s new opening message in Czech at 1280×720 and English at a 375×812 mobile layout. **Difficulty and rules are unchanged; Tachov, including both translations, is untouched.**

- Hořice, Malešov and Domažlice now mark the exact hexes for optional objectives with gold outlines and ◇ symbols, live occupation counts, tile explanations and `Show on map` buttons. Hořice and Malešov require at least 2 of 4 marked hexes when you win; Domažlice requires both. Arbitrary hill or town hexes do not count, and continuous occupation is not required. The panel, tooltip and final evaluation share the same calculation. Czech/English descriptions are more precise; primary objectives and deployment are unchanged.
- Malešov correctly checks losses **below 30%** of the original player force, rather than allowing up to 30 lost units. Another surviving commander can no longer satisfy Žižka's survival objective. Dead or escaped units do not count as occupying objectives.
- Winning at Lipany no longer forces the historical reputation collapse. The one-time penalty applies only to an actual in-game defeat before the first victory; a later failed replay does not erase an earlier win. Results report the actual reputation change, including the 0–100 limits. Previously saved records and reputation already reduced by the old rule are not recalculated retroactively.
- Enemy-turn speed can be switched **in both directions** from the turn indicator or `Menu → Enemy turns`. Controls show the current mode and available change, work with the keyboard and remain accessible between turns. The choice is saved with the current battle; a new battle starts normally. In-progress actions are not cancelled, and neither rules nor AI decisions change.
- Added 36 regression tests for objectives, speed, campaign results and map markers: exact hexes, leaving and returning, movement/undo, percentage boundaries, named commanders, save/load, Czech/English, reputation without replay farming, focus and fog of war. Manually checked objectives and speed controls at 1280×720, 375×812 and 320×640, including restoring normal speed during the same enemy turn. **Tachov is unchanged**: its panic, difficulty, early ending and optional-objective definitions are outside this batch.

- Revised 33 Czech/English unit and commander profiles: descriptions, equipment, origins and notes distinguish historical context from game reconstruction. Removed invented or unsupported attributed sayings and anachronistic equipment; corrected Viktorín and Hynek's relationship to George of Poděbrady, Diviš's relationship with Žižka and overly definite claims about the early battles. Affected short descriptions now agree with the longer profiles. This is a targeted first pass, not a complete audit of every biography.
- The Encyclopedia no longer automatically puts authored notes in quotation marks or presents them as chronicle quotations. Eighteen cards now offer specific further reading, with eight museum and scholarly references added to the catalogue. The introduction explains that sources do not establish exact game statistics or the deployment of every type in every battle. Text and bibliography are escaped, and links allow HTTPS only.
- Slopes use a lighter background, soft contour lines and short hatching instead of sharp rocky peaks. The shared artwork appears on Vítkov, other maps and the terrain key. Movement costs, defence bonuses and terrain placement are unchanged; checked at 100% and 64% map zoom.
- Manually checked actual Chrome browser zoom at 125–150%: mission briefings, scrolling unit cards and objectives, and access to bottom controls, including Czech/English text. Revised cards and long links were also checked at a 375×812 mobile viewport. Added 10 editorial/source regression tests and one slope-rendering test, including unchanged combat properties for all 59 unit types. Physical phones, system font scaling and X/LinkedIn browser bars still need verification. Difficulty and combat rules are unchanged.

- Clearer unit names: `Rytířská jízda` replaces `Těžký rytíř` and `Střelci z ručnic` replaces `Ručničáři` in Czech. English uses `Knightly Cavalry` and retains `Handgunners`. The unit card, tooltip, army overview, Encyclopedia and loaded saves use the same names; Wagon Fort also uses the new Czech handgunner name. Unit types, statistics and the save format are unchanged.
- `Optional Objectives` replaces the bonus terminology. Mission briefings, the objectives panel, rules and results explain that these are extra challenges evaluated at the end of battle, not requirements for victory or a source of new units and combat bonuses.
- The `Battle hymn` / `Bojový chorál` button explicitly shows `1× per battle`, remaining rounds or its used state. Introductory help, the rules and button tooltip distinguish an immediate combat ability from the music controls. Its effects, activation and use with sound off are unchanged. The longer label does not squeeze other mobile controls; the English objectives button uses the shorter label `Goals`. Manually verified Czech/English text, unit names, army overview, objectives and controls at 1280×720, 375×812, 320×640 and 844×390.
- Živohošť's three endings use shorter prose reflecting the pilgrim groups still present. `A voice from the field (fiction, not a source quotation)` still explicitly identifies the invented speech rather than presenting it as a historical source. All changes have Czech/English text and 17 new regression tests; difficulty is unchanged.

- Živohošť explicitly states before battle that at least 40% of the original units (4 of 8) must survive five full rounds. The header and objectives panel show a live original-unit count and minimum; the round indicator uses the actual five-round objective. Help explains that reinforcements arrive at the start of round five, do not count towards the minimum, and routing the enemy alone does not replace survival.
- The opening tip points to the labelled Červenka hill on the right of the map. It distinguishes defensive terrain from green movement-destination highlights.
- The briefing, rules and expandable help by the orders explain movement points, one move per turn, terrain costs, passing through allies, zones of control and the guaranteed adjacent step. Costs for the selected unit come from the actual rules; the tooltip shows entry cost rather than the whole route. Immobile units and marching wagons have their own explanations. All text is available in Czech and English.
- Added 21 onboarding regression tests covering the briefing, victory threshold and existing early victory by eliminating the entire enemy force, exclusion of reinforcements, completed rounds, save/load, language switching, actual movement, shared terrain costs and fog-of-war privacy. Manually verified Czech/English briefings, keyboard access, reloading and layouts at 1280×720, 375×812, 320×640 and 844×390. Difficulty, army composition, combat statistics and reinforcement timing are unchanged.

## Alpha 0.3.9 (7 October 2026)

- Cavalry and artillery now use the selected distinguishing silhouettes in the existing woodcut style: a plain horse for light cavalry, a horse with a shield for armoured and Hussite noble cavalry, and a horse with a lance for heavy knights. The tarasnice has a long narrow barrel, the howitzer a shorter wider barrel, and the bombard a fixed carriage. The map, army overview and Encyclopedia share the artwork; Prague howitzers share the howitzer profile, and the bonus Wagon Fort uses the new marks too. Faction colours and outlines, action marks, health bars and gameplay rules are unchanged.
- Added four silhouette regression tests and expanded Czech/English catalogue checks: type mapping including Prague variants and the bonus game, matching Canvas/SVG artwork at different scales and after exhaustion, and preserved fog-of-war filtering on the map and minimap. Manually verified 64% map zoom, the bonus game's deployment menu and the Encyclopedia at 320px and 375px widths.
- The main menu now has a separate `How to Play — Rules, Controls and Tactics` entry. Help from the battle menu and pause screen opens the Rules tab, while the Encyclopedia still opens History. The active tab scrolls into view on narrow screens; closing restores focus, and switching Czech/English preserves the current tab and unit-list scope.
- The panel, tooltip and Encyclopedia all show pikemen's base range of 1 and explain the conditional two-hex attack over an ally. Prague variants have concise Czech and English gameplay descriptions without inheriting abilities they do not possess; a readable name replaces the internal `wagon` identifier. The Encyclopedia shares artillery action-order explanations with the unit card, reads statistics from unit data, and the rules reuse the same reach, wagon-cover and area-attack descriptions as the cards.
- Wagon Fort now has a visible `Back to Hussite Wars` link at the top. Its relative URL works under a subdirectory and for direct visits; it does not depend on browser history or alter campaign progress. Verified with keyboard navigation and 320px and 375px layouts.
- Added 17 regression tests for help, unit information and returning: entry from the main menu, battle and pause screen, active tab and focus, pikemen's actual reach condition, Prague variants, shared artillery explanations, live language switching, relative links and preservation of the main campaign reward.
- Wagon orders now have Czech and English tooltips and expandable explanations, accessible with a mouse, touch or keyboard. They distinguish a single wagon from its connected line, show the number of eligible wagons and explain movement costs, group marching, obstacles and half cover. Unlinking no longer promises an immediate move: independent movement becomes available next turn. Opening the help does not hide the unit detail, even on desktop.
- Artillery cards and rules describe the existing action order accurately: a howitzer cannot fire after moving, but can move after firing; a mobile tarasnice can do both in either order. Immobile guns have a separate explanation. Mechanics and combat statistics are unchanged.
- `Routing` now explains rally attempts at the start of the unit's own turn, automatic retreat, escape at the map edge, desertion within the map and destruction of units unable to retreat. The card and tooltip show remaining attempts; Czech and English logs distinguish desertion from escape and no longer claim a destroyed or departed unit is still routing. Chances and timing are unchanged: two actual attempts, then desertion on the next processing step.
- Added 35 regression tests for orders and help: actual group marching, obstacles, action costs, both artillery action orders, routing outcomes, commander bonuses, live language switching and fog-of-war privacy.
- Most now marks the city gate at the end of the road and both Hněvín target hexes. The objectives panel, header and tile tooltip show holding progress for the castle (`0/2`) and gate (`0/6`); `Show on map` centers the camera on the exact location. The Czech and English briefing and help explain that Most's city hexes do not count as the gate, and counters update at the end of the player's own turns.
- Fixed Most's falsely awarded bonus. Completing one holding objective still wins the battle; `Control the castle and gate` requires all three target hexes to be occupied at that victory. Both counters update before the result is decided, so objective order no longer affects the outcome. The ending and personal Chronicle entry distinguish capturing the castle, blocking the gate and controlling both locations; destroying all enemies early does not invent completion of those objectives. Corrected the Czech siege message.
- The unit detail can scroll again. Short windows and touch layouts scroll the entire left panel so long wagon orders do not leave the detail with only a few lines. Collapsed panels hide their contents and buttons; selecting a new unit returns to the top, while refreshing the same unit preserves the reading position. Verified in Czech and English on desktop and mobile viewports, including landscape.
- Added 22 regression tests for Most and the panel: exact target hexes, counting only player turns, interrupted holds, each victory route, the actual bonus, the deadline, save/load, translations, Chronicle entries, camera movement without issuing orders and fog of war. Unit strength and reinforcement timing are unchanged.
- A visible enemy's tooltip no longer covers its highlighted movement range or its own token. The card finds free space on the map; if it cannot fit, the full details appear in the right-hand panel. Ending the inspection restores the army overview and its previous collapsed state. The preview does not change the selected unit, orders or fog-of-war rules; regression tests cover edges, zoom, map scrolling and long cards.

## Alpha 0.3.8 (30 September 2026)

- Wagon Fort's opening map clearly separates deployment sites from the enemy road: empty sites are green with prominent plus markers before the first wave, and the legend and first tip explain that roads and detours cannot hold units. Markers do not obscure range previews and disappear when combat starts. Text is available in Czech and English; difficulty and combat rules are unchanged.
- The player's shooter card now shows covering-fire status directly above its orders, including the specific reason it is unavailable after movement, spending all shots, taking cover or routing. Tooltips show the same information. Shooters' defensive order is now called `Take Cover`, explicitly explaining both the 30% damage reduction and the forfeited shot. All text is available in Czech and English.
- The bombard now has a range of 5 hexes and starts behind the infantry at the Siege of Plzeň, outside the defenders' immediate firing range. It can bombard the two forward archer units from the start, but cannot reach the entire city garrison. It remains immobile and vulnerable to an enemy sortie.

## Alpha 0.3.7 (27 September 2026)

- Winning all five battles of Act I, Birth, unlocks a link to the bonus Wagon Fort game in the main menu. The unlock persists after reloading the page; testers can still use the direct link without completing the act.
- Scenario events and separate reinforcement groups now have complete Czech and English text in the locale files. Switching languages also updates open and queued battle notifications without repeating their gameplay effects, while preserving state-dependent message variants.
- Locale validation catches missing text and mismatches between scenario events and their translations. Regression tests cover the reward unlock, language switching while notifications are queued, and reinforcements arriving later.

## Alpha 0.3.6 (25 September 2026)

- The standalone [Wagon Fort](https://hussitewars.com/bonus/vozova-hradba/) tower-defense bonus game features eight waves, unit building and upgrades, barricades and war councils. It is playable in Czech and English and is not linked to the main menu or campaign progress.
- A visible enemy now shows its possible next-turn movement range: hover on desktop or long-press on touch without issuing an order. The preview follows terrain and fog-of-war rules and does not reveal hidden units.
- Nekmíř can no longer be won by waiting alone: at least 50% of the player's units must survive through round 10, and Hynek of Nekmíř must be defeated. Preserving five wagons remains a secondary objective. The briefing, ending and in-battle messages now match these conditions and the actual battlefield state.
- Plains, hills and slopes have more distinct colors and linework, making them easier to distinguish without a tooltip.
- Text wraps more reliably in panels, briefings and controls on narrow phones. The reputation display, map controls and battle notification layout have been adjusted; bottom controls and notifications account for mobile browser chrome. Actual X/LinkedIn in-app browser bars and enlarged system text still need verification on a phone.
- Regression tests cover movement previews without information leaks, passive play at Nekmíř, conditional messages, terrain rendering and mobile controls.

## Alpha 0.3.5 (19 September 2026)

- The Siege of Plzeň objective now counts all twenty city tiles: any three occupied city tiles bring victory, rather than a hidden set of six coordinates that differed from the map label.
- The full Plzeň objective zone is marked on the map and the objective header shows live progress such as `Occupied 0/3`; Czech and English now describe the same rule clearly.
- Regression tests keep the city terrain, Plzeň label and victory zone aligned and verify an actual victory on tiles that were previously ignored.
- `TODO.md` has been reduced to genuinely open priorities and deferred ideas; completed work remains in the changelog.

## Alpha 0.3.4 (19 September 2026)

- Both the bottom battle menu and the pause screen now offer **Try Again**. Restarting discards current progress only after confirmation, while cancelling safely restores the previous game state.
- Kutná Hora retains the historical withdrawal as its primary objective, but now recognizes an alternative victory at the deadline when only enemy commanders remain and Žižka survives. This divergence from history has its own ending.
- The Plzeň bombarda now begins in a forward battery where defenders are immediately within range despite its zero movement.
- The Crusader rear guard at Tachov and Domažlice now resists for several turns before retreating. At Tachov, the retreat follows the scenario's escape point towards Bavaria.
- AI-controlled commanders no longer flee merely because of low morale and move no more than three hexes in one turn, preventing them from crossing half the battlefield at once.
- Regression tests cover the bombarda's position, the rear guard's initial resistance, the retreat direction and commander behavior.

## Alpha 0.3.3 (16 September 2026)

- The changelog now has a complete English version linked with the Czech original.
- The **Changelog** link in the title menu opens the Czech or English file according to the currently selected language, including a first visit using the browser preference.
- The English README links directly to the English release history. Regression tests cover both language directions and the case where a translation fails to load.
- The **About** screen no longer repeats a copyright line. Authorship remains in its dedicated section and the standard notice remains in `LICENSE`.

## Alpha 0.3.2 (15 September 2026)

- An idle battlefield no longer redraws the entire map and minimap on every animation frame. The loop runs only during brief token movement, projectiles or explosions.
- Individual unit tokens now slide briefly to their destination hex. Covering fire and follow-up attacks begin only after the visual arrival. The animation pauses with the game and is skipped for reduced motion or fast-forwarded AI turns.
- The Plzeň sortie and morale bonus are not announced unless enough defenders fit to fight, including Vilém Švihovský, remain near the gates. The phase title no longer claims that the sortie is already happening.
- At End Turn, stationary unused units with range 2+ and a shot remaining prepare covering fire without a defense bonus; other unused units defend automatically. Manual **Defend** protects a shooter but consumes that shot. The difference is explained beside the order, in Help and in the tutorial in both languages. A visible enemy shooter shows whether covering fire is ready.
- The **Defend** button fits in a narrow panel. Its explanation explicitly states that covering fire is not defense and the two benefits do not stack.
- **Next mission** after victory first opens its details, orders, sources and historical introduction. The next battle begins only when **Start battle** is selected.
- The tutorial and combat rules now accurately describe which melee defenders counterattack, and that a shooter's covering fire reacts to enemy movement, not to being hit.
- An AI commander no longer retreats merely because it has few adjacent allies when there is no immediate threat; it also keeps a good support position instead of moving without purpose.
- Regression tests cover the idle animation loop, Plzeň garrison state, covering fire at End Turn, manual defense and saved stances.

## Alpha 0.3.1 (14 September 2026)

Control fixes and refinements from the first public playtest.

- Attacks and ending a turn now act directly, with no confirmation step. A rapid second input during animation cannot issue a duplicate order.
- Unused actions automatically become defense at End Turn. The interface and Help clearly state its effect.
- After a battle, the result can be hidden, the final battlefield inspected and the same debriefing reopened.
- Fixed stale movement ranges when switching units, mission objectives obscured by controls, and bottom controls in mobile in-app browsers.
- Sudoměř recognizes a costly victory when only the enemy commander remains from the opposing army.
- Nekmíř triggers its decisive phase in time, brings Hynek into the fight and keeps its bonus objective achievable.
- Vyšehrad no longer removes routing troops en masse in turn 7; the later “no mercy” rule applies only to the historical trap near Podolí.
- Expanded regression tests for controls, results, scenario events, mobile layout and bilingual text.

## Alpha 0.3 (12 September 2026)

GitHub Pages release on the custom domain `hussitewars.com`. Moving to the new address does not migrate old saves or chronicle entries; the old data is not deleted.

- Unified woodcut-inspired title menu, dialogs and chronicle, with clearer commanders and touch controls.
- Attack strength now reflects a unit's injuries; the attacking AI's advance at Vítkov was fixed.
- Revised historical context for all 18 scenarios, distinguishing sources from playable reconstruction.
- New instrumental arrangement of the chorale and more reliable music controls.
- The menu recommends an entry point based on battles in progress and completed; an empty manual save is not shown.
- The language switch shows the target language, EN or CS. Without a saved choice, the first supported browser language is used; otherwise the fallback is Czech.
- A single version string appears in the menu and both About screens. The support link was renamed “Buy Me a Coffee”.

## Woodcut — experimental visual direction (8 September 2026)

- Engraved forests, buildings, water hatching and a paper map replaced saturated color blocks and glowing tokens.
- Circular friendly units and enemy shields use shared vector marks on the map and in the army overview.
- Selection, movement, attack, escape and unit states have distinguishable shapes; health remains readable after a unit has spent its actions.
- Drawn hex edges match the actual neighbors; coordinates and ranges did not change.
- Rendering moved from `HexGrid` to `WoodcutRenderer` without changing combat rules, scenarios or the save format.
- Ten new regressions covered all 13 terrain types, unit types, 18 scenarios, fog and rendering stability.
- At this stage the visual change belonged only to the test branch; a production release still required separate approval. It was later included in Alpha 0.3.

## Automated checks and scenario events (6 September 2026)

- Added a GitHub Actions workflow for pushes, pull requests and manual runs, using the same project check on Node.js 24.
- CI had read-only permissions, pinned action versions and a timeout; it installed no dependencies and did not deploy the site.
- Phases, events and reinforcements moved from `Game` into `ScenarioEventSystem` without changing mechanics or the save format.
- Public interfaces and the scenario state used by saving and localization were preserved.
- Seventeen new regressions passed before and after the extraction, covering timing, conditions, deduplication, reinforcements, save/load and mechanical effects.
- The unified project check then ran 55 tests; the presentation boundary also covered the new system.

## Separating presentation and cleaning CSS (6 September 2026)

- `Game` and `CombatSystem` no longer used the DOM or the animation loop directly. `BattleView`, `BattlePanels` and `BattleTooltip` owned browser presentation.
- `Game` became roughly a thousand lines shorter; public UI methods remained thin compatibility delegates.
- Rules could be tested with an injected view and no global `document` or `window`; rendering did not recalculate visibility or morale.
- Eight new regression tests covered the presentation contract, inputs, log and UI cleanup. The unified project check then contained 38 tests.
- The original CSS was split into seven sections while preserving cascade order. 189 declarations superseded by later rules and nine empty blocks were removed.
- Added checks for CSS structure, import order and asset paths, plus documentation of responsibility boundaries.
- No intended balance or appearance changes. Selected menu and battle states were compared with the original CSS at widths of 390, 753 and 1280 px.

## Stabilizing battles (6 September 2026)

- Fixed premature defeat at Sion and double morale loss from thirst.
- An attack spends its action immediately; double-clicking, End Turn and saving cannot interrupt combat in progress.
- AI waits for the complete charge, reaction shot and counterattack, including when fast-forwarded.
- Highlighted targets and the actual attack use the same visibility check.
- Entire battles load through a single path that validates a save before replacing the current instance; save v4 remains compatible with v1–v3.
- Pause stops pending actions. Replacing a battle cancels old timers and minimap listeners.
- Quick Battle no longer inherits the previous mission's objectives; old damage numbers do not remain after loading.
- Integration regressions use real game classes; the original AI tests use the real hex grid.
- One command runs all checks: `node scripts/check.js`.

## Alpha 0.2 plan (3 September 2026)

### New

- Place names on all 18 maps, respecting fog of war and the game language.
- Scenario-specific AI doctrines: cavalry attack, pursuit, flank seeking, feigned retreat and holding a wagon fort.
- Campaign reputation, act unlocking and a one-time break after Lipany.
- Summaries of four acts and a chronicle of the victorious opposing side; Sion keeps both chronicler and archaeological versions.
- Localization validator and a deterministic regression suite for the game core.

### Changed

- Historical numerical advantages at Hořice, Tachov and Domažlice are represented by token counts and AI doctrine, not inflated HP.
- Ústí gained two Hussite noble-cavalry units; Plzeň gained mechanical pressure from hunger and desertion.
- Dynamic panels, units, tooltips, events and campaign text translate without a reload.
- At a width of 753 px, side panels can collapse without obscuring content.

### Fixed

- Complete event-data contract, notification queue and consistent accounting for death and rout.
- Save v3 records time, reputation, AI stance and the state of one-off mechanics.
- A new battle clears the old game log; fixed translations of the sound button and Hořice briefing.

## Alpha 0.1 (3 February 2026)

### Features

- 18 historical scenarios.
- Interactive tutorial.
- Combat system with morale.
- Fog of war.
- Commander abilities and auras.
- Victory conditions: survive, destroy, hold a position, escape and others.
- AI opponent.
- Encyclopedia covering units, tactics and history.
- Save/load system.
- Music and sound effects.

### Design

- Medieval manuscript style.
- Parchment textures.
- Gold ornaments.
- Consistent Palatino Linotype font throughout the game.

### Balance

- All scenarios valid, with zero validation errors at the time.
- Average balance ratio at the time: 1.05.
- Corrected unit types.
- All planned victory-condition types implemented at the time.

### Known issues at the time

- AI sometimes made strange moves.
- Mobile UX was not yet optimized.
- Some scenarios could be difficult.
- Saving could fail in some browsers.

---

## Earlier Beta 0.2 plan (historical)

- Multiplayer or hotseat mode.
- Scenario editor.
- Achievements.
- English and Czech localization.
- Mobile optimization.
- Improved AI.

---

**Alpha:** A test version with bugs.

**Beta:** A nearly finished version.

**Release:** The final version.
