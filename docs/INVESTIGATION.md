# Investigation authoring · spoilers

The chapter uses stable identifiers in `src/investigation/catalog.ts`. All authored text uses English and German pairs. Keep the IDs stable across translations and releases.

## Records

- Extend `Clue` and add one `Evidence` row per discovery. Set category, title, body, source application and target, and related clue IDs. Only links with both endpoints collected are displayed. Mark optional items explicitly. `after` requires a delivered message, `requires` a solved lock and `extraction` a successful line selection. An absent journal entry means undiscovered. The source target is a thread, letter or exact virtual filename.
- Add a `DocumentRecord` for an inspectable file. It references the virtual catalog, creation stamp, primary clue, optional lock puzzle and recovery letter. Modified dates and bodies live in the file catalog. Mail archive targets carry an internal `archive:` prefix. Only authored attachments qualify. They keep the same lock and delivery checks. The disk stays deleted. A removed optional original remains unavailable, but previously saved clippings survive.
- Extend `PuzzleId` and add a puzzle. `needs` lists mandatory clues, `support` optional context, `previous` a required completion, `after` the earliest story delivery and `gate` a choice that waits. Supply a title, question, solutions, localized result and three escalating hints. Answer maps use stable keys. Reference and comparison tasks run in Notes. Selection maps localized lines to keys and a successful `collect` effect. Passwords belong only to fictional files. Dialogue solutions are valid reply IDs, checked against actual visible choices. The existing choice effects set flags and change variables. Every valid stance continues.
- The chapter objective selector determines display order independently of eligibility. Update it and the appropriate source control for new content. For future chapters keep identifiers distinct and select the active chapter catalog. Keep the story-specific delivery hook and legacy migration synchronized.

## Chapter 1 answers

| Puzzle | Evidence and result |
| --- | --- |
| reservation | Save the North Shore booking and Mira’s train. On 62/17 the locker matches, the issue day precedes arrival. Choose day of issue to reply at sound. |
| wallet | Combine locker 62 with departure 08:32 to obtain 620832. Whitespace and colons are ignored. Leading zeros matter. No case rules apply to digits. |
| extract | Select the 23:41 issue line in Keycard.txt to clip the handover. This can precede the reservation deduction. |
| timeline | Compare the guest copy, delivered at slip, to the handover. The incoming call came from inside at 23:40. This opens record. |
| confront | Reply at record. The original options remain. The key permits minute or withhold. The printer stamp adds spare and Leo’s annotation adds window. |

`inspect /Documents/Keycard.txt` provides the optional printer stamp after unlocking. The viewer’s metadata panel provides the same clue. Inspecting the guest copy or photograph also clips it. The command uses the existing virtual path resolver and never invokes host facilities.

## Transitions and restoration

The pure engine accepts collect, star, write, hint and solve events. The reducer also clips the reported kitchen call on delivery and records the selected confrontation after the narrative accepts it. Discovery stores a unique ID, fictional day and minute, origin and star. The journal stores up to 4,000 characters of player text and sparse attempts, completion and hint levels. Failed attempts never advance or auto-solve. Only requested hints persist. Unlocks, evidence relationships and objectives are derived from persisted IDs and progress, avoiding contradictory copies of state.

Schema 1 and 2 retain the existing migrations. Schema 3 replays its transcript and reconstructs the clerk’s claim if delivered. A legacy choice count protects decisions already made from new gate checks. Outstanding pauses still require investigation. Earlier gates already passed are never replayed, though an outstanding timeline comparison needs the reservation deduction. Completed chapters stay complete. Records remain explorable, but revisiting a past reply requires a confirmed reset. Invalid snapshots and blocked storage use the existing protected in-memory behavior.

Run `npm test` and `npm run package`. The prebuild investigation suite checks catalog references, dependencies, translations, recovery, solutions and gate reachability. Validation treats all graph edges as possible and rejects a mandatory dependency if a route could bypass its delivery. Browser coverage verifies authored answers and UI navigation. Read both language versions for semantic correctness.

## Subsequent records · spoilers

Chapter 2 compares three independent sources. The correction form refers to the guest receipt’s return code, which the routing cover resolves. Save each source from Mail or Text Viewer. The permission form shows exactly which field will be copied or whether only an empty audit entry will remain.

Chapter 3 links the tape’s chair event to a maintenance event by selecting one entry on each timeline. The switching legend remains separately inspectable. Compare the click and hold across the aligned clocks before deciding which line released first. The historical shift annotation and archive index retain their independent roles.

Chapter 4 exposes the original speech, training revision and current output as separate staff-mail attachments. Comparing those files determines which lines are old and which record shows the bad assignment. The muted trial writes to the training copy only. Choosing a saved trial reads the R4 output without using new input.

`comparison.ts` declares each worksheet’s required source IDs and stable group keys. `records.ts` maps every archive attachment to the Mail delivery scene so a purged copy is still readable. New sources save at the current delivered step count. The pure reducer rejects future sources, missing prerequisites, unknown selections and stale actions. Failed links reveal only contextual feedback. Hints go from source location to comparison method to the actual deduction and never affect an ending.
