# Authoring a conversation

The TypeScript records in `src/narrative/model.ts` are the format. Edit `message.ts` for Chapter 1. Keep React and DOM actions out of the story. Use invented details only. The guest copy lives in `desk.ts`.

## IDs and localization

A chapter defines its entry ID, ordered scenes, characters, conversations and flat list of incoming nodes. The first scene is active before delivery. A conversation names a participant in the cast. Use unique, stable IDs for nodes and replies across a chapter. Each ID is also the key to its [English, German] pair. The transcript stores IDs. A wording correction updates both old and new conversations. Changes to exits, timing, effects or IDs can invalidate a saved prefix and require a migration.

## Example

```ts
line('line', 'knock', ['Was that you?', 'Warst du das?'], 'wait', {
  delay: 1500, typing: 1200, advance: 1,
  set: ['heardKnock'], add: { suspicion: 1 },
  branches: [{ when: { variable: 'trust', atLeast: 3 }, next: 'confide' }]
})
```

This example needs existing destinations named `wait` and `confide`. Delay and typing are separate phases in milliseconds. Use zero typing for an immediate delivery after the delay. The default typing time uses English length in either locale so changing language never changes pacing. Clock advances are whole fictional minutes.

- Give each node one exit mode. Use `next` with optional ordered branches, a nonempty `choices` array with at least one unconditional reply, or `complete: { checkpoint: 'message.end' }`. Chapter 1 stops at the checkpoint. The types reserve a next chapter ID and ending predicates. Continue from that immutable prefix through the registry in night/runtime.ts.
- On delivery, apply effects, advance time, stamp the message and select the first matching branch or the fallback. Conditions test flag presence or a variable threshold. Variables start at zero and clamp to 0–10. Flags accumulate once per key. A choice carries its own ID, localized body, effects, optional visibility condition and destination. Silent actions enter decision history without creating outgoing bubbles.
- The chapter helper `ask` expands each row into a reply and a distinct incoming answer with the suffix `.answer`. Its third field is Alex’s text and its fourth is UNKNOWN’s answer. The tone sets a flag named after the reply and adjusts trust, suspicion or defiance. Challenging a claim also records information. Cooperation reduces threat and resistance increases it. Mixed routes use the same rules as consistent approaches.
- Incoming messages normally replace the latest alert for their thread. Set `notify: false` for a quiet unread message. An application event can deliver the guest copy or request opening an app with an optional target. Prefer a player-initiated notification action to stealing focus.
- Run `npm test` before bundling. Compilation rejects duplicate IDs, missing participants, incomplete translations, invalid field changes or predicates, dangling destinations, cycles, unreachable mandatory nodes and ambiguous or absent exits. The chapter test additionally checks actual condition reachability and every supported combination of choices. Adjust chapter-specific assertions deliberately if changing authored counts or timing.

## Evidence-dependent dialogue

Use the optional `evidence` field on a choice or the final options object of an exchange row. Add the reply ID to the corresponding dialogue puzzle and retain a fallback. Pass the journal to `options` for actual play. Omitting it enumerates the underlying dialogue graph for validation and legacy replay. The game reducer always passes the live journal. Read [the investigation format](INVESTIGATION.md) for gates, source conditions and save semantics.

## Development only

Boot `npm run dev` with `?fast` for 20× scheduling. In the console use `window.nexusStory.inspect()` for a detached snapshot, visible replies and current branch data. `step()` advances one pending phase. `choose('help')` submits a visible response through the reducer. `reset()` asks for confirmation before removing local progress. Use a disposable development origin for simulations. Production strips the console API and timing override.

## Chapters 2–5 · spoilers

Each script in src/narrative/night receives the Chapter 1 flags through old and continuation decisions through did. Do not query the translated transcript. At handoff the engine snapshots the two optional Chapter 1 leads that affect continuation branches. Use a for a control, say for a sent line, miss for recoverable feedback and a tuple for each localization. Destinations are global within the registry. Answer IDs are resolved in the current scene. Keep shared control IDs out of branch conditions. Use outgoing for an automatic outgoing line, and beats to deliver short follow-up bubbles with the same incoming turn. A hesitation overrides the default pause for a high-impact Messenger turn. All other timing derives from the contact and authored English text length. Consult [continuity](CONTINUITY.md) before changing any ID or edge.

A terminal scene has one ending ID and no controls. Put a readable aftermath before it. Every other scene needs a successful exit. Only designated preview returns may loop. Update the validator’s routing set whenever a decision changes future availability.
