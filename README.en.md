# Hussite Wars — turn-based strategy

[Čeština](README.md) · English

![Husitské války / Hussite Wars](imgs/social-preview.png)

A free, browser-based historical turn-based strategy game set during the Hussite Wars (1419–1437). Lead Hussite forces through a campaign inspired by historical sources, from Živohošť to the last stand at Sion. The documented setting, playable reconstruction and later traditions are kept distinct.

Play in Czech or English, without registration or installation, at [hussitewars.com](https://hussitewars.com/).

## About the game

- **An 18-mission Hussite campaign** with different primary and optional objectives.
- **A standalone Catholic-side mission at Most**, defending the town and bringing in Meissen relief troops.
- **Hex-based tactical battles** with terrain, wagon forts, firearms, commanders and special abilities.
- **Morale, fog of war and tactical AI** with scenario-specific doctrines.
- **Campaign progression** connecting battles across the story.
- **An encyclopedia and a personal chronicle** with historical context, source criticism and a downloadable offline reading copy.
- **Local save and load** during an unfinished battle.

The game is an alpha: balance and some mobile layouts still need feedback from players.

## Play locally

The project is plain HTML, CSS and JavaScript. It needs no package installation or build step. Serve the repository root over HTTP so that the browser can load the localization JSON files:

```bash
python3 -m http.server 8000
```

Then open [http://localhost:8000](http://localhost:8000). Opening `index.html` directly as `file://` may block the translations under browser security rules. Recent Chrome, Firefox and Safari are recommended. [START_HERE.md](START_HERE.md) has a short Czech player guide; [DEPLOYMENT_GUIDE.md](DEPLOYMENT_GUIDE.md) documents GitHub Pages deployment in Czech.

### Your first battle

Choose **First battle · Živohošť**. Its mission details show the orders, main objective, optional bonuses and concise controls before you start. Select one of your units on the map; green hexes show possible moves and highlighted enemies show possible attacks. A contextual line beneath the map explains what is happening without issuing orders for you.

The result explains why the battle ended. You can inspect the battlefield again or open a saved entry in your personal chronicle. **Next mission** now opens that mission's details, orders, sources and historical introduction first. The next battle starts only when you choose **Start battle**.

The menu waits for both translations to load. If loading fails, it shows a readable bilingual recovery message. Damaged preferences or blocked preference storage do not prevent a new game from starting.

### Standalone mission on the Catholic side

Choose **Catholic mission** in the main menu. The episode **Most — the city that held**
lets you expand **Orders and victory conditions** and **History and sources**.
Choose **Start Battle** on the same screen. Command the blue shields of the garrison and the Meissen relief
force against the Prague Hussites. Hold Hněvín until Friedrich's troops
arrive in round 4. By round 14, hold both gold approach hexes at two
consecutive player turn endings, with Friedrich alive, not routing and
within two hexes of either. Eliminating the opposing army also wins.
The orders and map identify the defeat conditions too.

When Most is your only battle in progress, resume it directly from the main menu.
If a campaign or quick battle is also in progress, the **Catholic mission** entry
shows the round at Most. Open it and choose **Resume mission**.

This mission has separate manual saves, automatic checkpoints and results.
It leaves the 18-mission Hussite campaign, reputation, rewards and Chronicle
intact. Czech and English notes distinguish the historical sources from the
playable reconstruction. [Research and exact rules, in Czech](docs/CATHOLIC_MOST.md).
The gate panel tells you when reinforcements arrive and whether Friedrich
needs to move closer. Lose at most four units for a bonus. The Hussite
campaign mission at Most keeps its limit of five.

### Practical training

Choose **Training** in the main menu. The three lessons are available in Czech and English and cover attacking then moving with the same unit, opening/linking wagons and marching the whole line, and covering fire versus **Take Cover**. The infantry can move up to two hexes after attacking. You can command the fort from any eligible wagon and fire the crossbowmen’s last shot yourself. Issue orders beside the instructions or from the selected unit’s card. After each lesson you can keep practising, move on or restart.

Training uses the existing combat and movement calculations. It awards no reputation, campaign progress or Chronicle entries and never overwrites your manual save or automatic campaign checkpoint. Your standalone saves at Most are also preserved.

### Fog of war and mobile settings

In **Settings → Difficulty**, choose Beginner without fog or Advanced with fog, then save. All new and restarted missions honour this choice, including Nisa. On small screens, the settings form scrolls while Save and Cancel remain in a separate action row.

Loading restores the saved battle's fog mode. For an older Nisa save, you can enable fog again in Settings; confirming a change during a safe player turn also updates the automatic checkpoint, without overwriting a manual save.

## Battle rules at a glance

Attacks and ending a turn are direct actions; there is no extra confirmation step. A surviving infantry defender with a base attack of at least 28 can counterattack a melee strike. Ranged units do not automatically shoot back merely because they were hit.

At the end of your turn, an unused unit normally takes a defensive stance automatically, reducing incoming damage by 30%. There is one deliberate exception: a stationary unit with range 2+ and a shot remaining prepares **covering fire** instead. It can react when an enemy moves into range, but it receives no defensive bonus. A ranged unit's manual defensive order is called **Take Cover**: it protects the unit but forfeits its remaining reaction shot. The unit card shows covering-fire readiness or the specific reason it is unavailable directly above the orders. The two benefits do not stack.

Units briefly slide to their destination hex. Covering fire and any follow-up attack resolve after the token visually arrives. The movement effect is skipped when reduced motion is requested or the AI turn is fast-forwarded. An idle battlefield no longer redraws the map on every animation frame.

Terrain, morale, commander auras, wagon formations and special abilities also affect combat. The encyclopedia in the game explains the rules in both languages. [Victory conditions](docs/VICTORY_CONDITIONS.md) are documented in Czech.

### Campaign reputation

Reputation has a combat effect only at **Tachov and Domažlice**. It modifies enemy starting morale by at most ±5 points: reputation 50 gives no modifier, 100 subtracts 5 points, and 0 adds up to 5 without exceeding the unit's normal maximum. Intermediate values give a gradual, rounded modifier.

Reputation no longer strengthens the hymn or scripted panic. The hymn's morale shock remains at 8 points, and scripted mass routs in these two battles affect 75% of the remaining enemy units, rounded up. The new starting morale applies when starting or restarting a mission. Existing records, reputation and campaign progress are preserved. In the revised Domažlice mission, winning by turn 7 earns the speed point towards reputation.

### Objectives and unit outcomes

**Sudoměř** requires at least one stationary chained wagon, flailman unit or polearm unit in the marked narrows after the enemy acts in round 12. Keep at least 7 of the original 13 units alive. If the entire enemy field army is out of action, holding the narrows is enough. Save at least one wagon for a bonus.

**Hořice** requires putting 25 of 41 enemy units out of action by the end of round 14 while holding two summit hexes (**1**) and two below the hill (**2**). Only cavalry and melee infantry count below the hill. The withdrawal message can help you time the sortie. Save both guns for a bonus. Older saves of both battles keep their original rules. See the [rules and test results in Czech](docs/SUDOMER_HORICE.md).

**Nekmíř** starts with seven unlinked wagons. Keep at least three adjacent wagons linked through the enemy turn in round 2, 3 or 4. After round 10, eight units including five wagons must survive and Hynek must be out of action. Save all seven wagons for a bonus.

**Vítkov** requires ending one of your turns with flailmen or crossbowmen from the Prague reinforcements on the southern slope (**2**). After round 8, hold the neck (**1**) with at least one unit or blockhouse and keep three of the original seven defenders alive.

**Žatec** requires relieving the guard at least once. Move infantry or ranged troops directly from town to a vacant shield and hold that hex through the enemy turn. After round 12, keep six of the original thirteen units alive and hold two of the five wall hexes with infantry or ranged troops.

**Ústí** requires putting 8 of 15 enemy units out of action while cavalry and melee infantry occupy the same flank by the end of round 12. Preserve your cavalry. Starting in round 8, the enemy withdraws after three losses and can still attack targets in range. Earlier saves of all four missions keep their original rules. See the [rules and test results in Czech](docs/CTYRI_BITVY.md).

**Lipany** requires putting 9 of 17 coalition units out of action by the end of round 15. Pursuit during the feigned retreat can draw out the cavalry reserve early. The coalition attacks in round 12 if you stay by the wagons. Older saves retain their original rules until you finish or restart. See the [rules and test results in Czech](docs/USTI_ZATEC_LIPANY.md).

**Tachov** requires siege preparations even if the crusaders flee. End a turn by turn 10 with a gun on **1** and two infantry or ranged units on **2**. A howitzer may also use **1H**. Scouting by turn 4 and winning without losing a unit earn optional bonuses.

**Nisa** requires putting at least 11 of 18 defenders out of action by the end of round 10. The defenders hold their ground for five rounds. Advance early with infantry supported by ranged troops and artillery. Older saves of both battles keep their original rules until you finish or restart. See the [rules and test results in Czech](docs/TACHOV_A_NISA.md).

**Domažlice** gives you nine turns. Guard the wagons with infantry or ranged troops, clear the passage and send a second unit into town. Hold the link at the end of two consecutive player turns, starting by turn 8. The supply wagons beyond the town are optional. Older saves keep their original objective and 12-turn limit. Retrying starts the revised mission.

For selected positional objectives, the **Goals** panel can locate the exact marked hexes. Mission orders distinguish mandatory conditions, optional challenges and tactical advice. At Vyšehrad, for example, the church may remain empty; no enemy may occupy it when the objective is checked.

**Units out of action** means destroyed plus fled/deserted units. A unit still routing on the map is not automatically out of action, and safe evacuation is not a loss. Results and the Chronicle distinguish these states without inventing missing breakdowns in older records. See the Czech [objective and ending audit](docs/OBJECTIVE_AUDIT.md).

## Saves and the personal chronicle

You can save during your turn after any action in progress has finished. Loading from the main menu, game menu or pause restores the entire scenario. Save format v4 also preserves changed terrain; older v1–v3 saves remain readable. An invalid save does not replace the current battle, and a failed write does not overwrite the last working save.

Your chronicle keeps the outcome of completed battles, including casualties, retreats and selected narrative consequences. Open **Chronicle** in the main menu and expand **Source criticism** beneath an entry to compare the unreliable chronicler's voice, the actual tally of game units and your battle's epilogue. Živohošť distinguishes how many original pilgrim groups remained; Lipany distinguishes Prokop as alive, fallen or escaped. Missing conclusions in older entries are not invented retroactively.

**Download chronicle** produces a self-contained HTML reading copy that works offline and can be printed to PDF. It is **not a save backup** and cannot restore an unfinished battle. Saves, campaign progress, preferences and chronicle entries remain in the browser's local storage for that exact site address. Clearing site data removes them; they do not sync between browsers or devices.

## Historical approach

Every scenario's briefing, result and personal chronicle include expandable **History and sources** notes. They distinguish attested context, gameplay reconstruction, traditions and uncertainty. Summaries are paraphrases, not purported verbatim quotations from chronicles. Units, turns and hex coordinates are not historical scale measurements; alternate victories change your game's story, not the historical record.

The [historical audit](docs/HISTORICAL_AUDIT.md) records the scope and limits of the review, and [historicalSources.js](js/data/historicalSources.js) lists the reading used. These notes are not a complete review of critical editions or an expert certification of every map detail. Short fictional witness voices are labeled as the author's fiction.

The remaining 20 commander profiles have received a targeted Czech/English revision, with specific further reading and 23 new bibliography entries. Uncertain identities or fates are not presented as established biographies. The [review record](docs/commander-review.json) also identifies cases where only an indexed source excerpt was available.

## Running checks

```bash
node scripts/check.js
```

This checks JavaScript syntax, the HTML entrypoint and assets, CSS structure, scenarios, both translations and regression tests. It does not require `npm install`. The same command runs in [GitHub Actions CI](.github/workflows/ci.yml) on Node.js 24 for pushes and pull requests; CI does not deploy the site and has read-only repository access.

You can run focused checks individually, including `node scripts/test-battle.js`, `node scripts/test-presentation.js`, `node scripts/test-scenario-events.js`, `node scripts/test-first-experience.js`, `node scripts/test-touch.js`, `node scripts/test-save.js`, `node scripts/test-narrative.js`, `node scripts/test-chronicle.js` and `node scripts/test-woodcut.js`. The [code structure guide](docs/CODE_STRUCTURE.md) describes the boundaries between game rules and rendering, as well as CSS maintenance. The [Act I playtest guide](docs/ACT_I_PLAYTEST.md) and [mobile playtest guide](docs/MOBILE_PLAYTEST.md) are currently in Czech; physical-device behavior still needs manual verification.

Additional focused checks:

- `node scripts/test-maneuvers.js` runs 32 checks, including 45 former passive wins replayed under both sets of rules and six games with orders and reloads.
- `node scripts/test-sudomer-horice.js` runs 37 checks of both revisions including 12 complete games against the AI with repeated reloads.
- `node scripts/test-usti-zatec-lipany.js` runs 36 checks of earlier rules and Lipany including 15 full games against the AI with saved games reloaded during play and examples of all three bonuses.
- `node scripts/test-tachov-nisa.js` runs 25 checks of both revisions including nine complete games against the AI with a reload on turn 5.
- `node scripts/test-domazlice.js` runs 22 checks including six complete games against the AI, saving a 1/2 link and finishing a legacy mission.
- `node scripts/audit-objectives.js`: 242 logical checks of objectives and endings across all 18 missions in Czech/English; not 18 manually completed playthroughs.
- `node scripts/test-objective-bundle.js` and `node scripts/test-objective-clarity.js`: evacuation, defeat conditions, exact target hexes, truthful endings and older saves.
- `node scripts/test-unit-outcomes.js`: destroyed, fled and out-of-action units, Vyšehrad's church and preserved outcomes in prepared states.
- `node scripts/test-commander-editorial.js`: the 20 revised commander profiles, sources, complete translations and unchanged combat properties.
- `node scripts/test-settings-fog.js`: the mobile settings structure and controls, actual visibility at Nisa, restart and save/load.
- `node scripts/test-reputation-balance.js`: bounded reputation effects, unchanged rewards, older saves and Czech/English explanations.
- `node scripts/test-catholic-most.js` covers the standalone mission, blue shield instructions, Friedrich at the gate, the loss limit and separate saves.
- `node scripts/test-training.js` covers wagon framing, the three Czech/English lessons, real commands, step progression, extreme rolls, restart, fog and save protection.

The listed regression suites run as part of the main command; the objective audit is a separate diagnostic. These checks do not replace comparative playtests or visual checks on physical phones.

## Repository layout

```text
index.html        HTML entrypoint and game screens
style.css         Ordered CSS imports
styles/           Nine CSS sections, including touch layouts
js/core/          Game and hex-grid logic
js/systems/       Combat, events, morale, fog, victory, saves and campaign
js/entities/      Units and unit factory
js/data/          Scenarios, unit types and historical content
js/i18n/          Czech and English UI translations
js/ui/            Battle rendering, controls, menus, chronicle, sound and music
js/ai.js          Tactical AI
scripts/          Automated checks and regression tests
docs/             Design, implementation and playtest documentation
imgs/, audio/     Images and local audio assets
```

The visual style uses warm paper, dark woodcut-inspired lines and restrained red/blue faction colors. Unit tokens, commander silhouettes, terrain marks and UI status signs share a consistent visual language. Rendering is separated in `WoodcutRenderer` and does not alter battle rules or the save format. The [woodcut playtest notes](docs/WOODCUT_PLAYTEST.md) are in Czech.

The game's musical theme is an original instrumental arrangement played from a local MP3, without an external music service. [Sample provenance, licenses and re-rendering](audio/README.md) are documented in Czech.

## Current state and known limits

**Version:** Alpha 0.4.1 (24 December 2026). See the [English changelog](CHANGELOG.en.md) for details. **Production site:** [hussitewars.com](https://hussitewars.com/).

### What's new in Alpha 0.4.1

- Clearer Czech orders, reports and results across all 18 battles and the standalone defence of Most. Unit descriptions explain how abilities affect combat.
- Each battle has its own victory account in the Chronicle. The chronicler favours the winners. Compare the story with your actual results and the historical evidence in the same entry.
- You can continue games saved in 0.4.0. Rules, difficulty and campaign progress are unchanged.

### Highlights of Alpha 0.4.0

- Command the blue shields in **Most on the Catholic side**. This standalone mission has separate saves and results.
- Three **Training** lessons let you practise moving after an attack, forming a wagon fort and using covering fire.
- Ten battles have revised objectives or enemy behaviour. Link wagons at Nekmíř, hold the narrows at Sudoměř and deploy reinforcements at Vítkov. Relieve the guard at Žatec, defend Gothard during a sortie at Hořice and combine infantry and cavalry on one flank at Ústí. Escort a gun to Tachov, face a waiting defence at Nisa, relieve Domažlice and watch for an ambush at Lipany.
- Autosaves now capture the start of your turn. You can retry saving a result after a write failure. Undo no longer moves a unit onto an occupied hex, and fog of war hides more information about unseen enemies.

Finish battles saved in the October version under their original rules. Start a new battle or restart to play the new rules. The October version cannot load new saves from the revised battles.

### Known limits

- The AI follows readable, historically inspired doctrines but is not a human opponent.
- Scenario balance, particularly in later acts and the first battle at Živohošť, needs more player testing.
- Touch controls work, but enlarged system text, in-app browser bars and iPad usability need more manual checking.
- Saves and progress live only in `localStorage`; there is no backend, multiplayer or cloud synchronization.
- Terrain recognition and the way adjacent water hexes join are still being reviewed.

Manual checks of campaign objectives and endings are still outstanding, as are physical-phone checks with enlarged system text and X/LinkedIn browser bars. The new reputation model needs comparative playtests at Tachov and Domažlice. Kutná Hora's evacuation route, Pilsen's balance and the clarity of Act III orders need separate playtests.

See [TODO.md](TODO.md) for the detailed backlog; it is currently maintained in Czech.

## Contributing, license and feedback

The source code is available under the [MIT License](LICENSE). Contributions should preserve the separation between rules, data and presentation, and distinguish historical evidence from gameplay invention.

- **Concept, game design and writing:** Josef Šlerka.
- **Development:** vibe coding in collaboration with OpenAI Codex and Claude Code.
- **Historical research:** sources and specialist literature cited with each battle.
- **Playtesting:** thanks to everyone trying the alpha and sending candid feedback.

[Report a bug or propose a change](https://github.com/josefslerka/husitske-valky/issues). If you enjoy the game, you can [support further development](https://buymeacoffee.com/josefslerka).
