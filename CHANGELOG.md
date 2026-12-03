# Changelog

## 0.9.29 - 2026-12-03

- Fix: one learned rule whose Tag, Franchise or Author no longer exists disabled
  every learned correction (Stash rejects the whole ids query). Targets are now
  validated individually on failure; only rules with a missing target are skipped.
- Matcher: first-word aliases skip stop words ("the", "fire", "one", ...); a word
  inside a longer known name ("widow" in "black widow") no longer nominates another
  identity; folder names are franchise context, not Character evidence.
- Matcher: a partial or first-name alias only nominates a Character whose reviewed
  Franchise agrees with the scene franchise folder. Full names still allow crossovers.
- Franchise inference: a real franchise folder outranks a Franchise guessed from a
  Character name. Generic folders (Original Character, Artist OC) still defer.
- Write guard: a title/basename short form (native Tag name, compact form such as
  "Dva", or a first name unique within its Franchise) counts as scene association
  only when the franchise folder matches the reviewed Franchise. Review-required
  identities, eligibility rules and collision checks are unchanged.
- Measured on 3,170 Rule34 scenes in dry-run: correct assignments 1,905 -> 2,151,
  stop-word/substring nominations ~190 -> 0, Franchise disagreements 115 -> 67.
- Owner read APIs and envelopes are unchanged apart from ownerVersion.

## 0.9.25 - 2026-10-22

- Enforce reviewed female identity eligibility and title/basename association at
  the shared scene Tag write boundary, including learned repairs.
- Preserve all existing Tags; reject removals, unknown identities, conflicting
  aliases and unsupported gender evidence. Stop automatic Character Tag creation
  and native Needs Review marker assignment/removal.
- Add read-only `identity_eligibility_v1`; preserve Character taxonomy and
  descriptor API meanings. See `IDENTITY-POLICY.md` for registry coverage and limits.
- Use embedded-engine-compatible normalization, verified against installed Stash.

## 0.9.23 - 2026-10-20

- Add strictly read-only `character_identity_v1` kind `tags`, 1–50 exact IDs,
  `tagDetailSchema: 1`, unchanged classifier and bounded native evidence. Callers
  can reject a native/owner read race. No new write operation or taxonomy change.
- In the shared scene assignment writer, reject a newly introduced Tag 1008.
  The user explicitly identifies this exact identity as the Overwatch Franchise,
  not a Character. Existing assignments are preserved for separately approved
  cleanup. Other unregistered Characters and image-tag behavior remain unchanged.
- This prevents a demonstrated writer pathway, not proof of who created the
  historical assignments. Manual edits/Variant family copy still need coordination.
- Descriptor transaction/read/manual-UI changes are release envelopes only.

## 0.9.22 - 2026-10-20

- Add bounded, read-only detailSchema 1 reasons for existing unknown Character
  classification, at most four tag names/IDs per scene. No taxonomy-rule changes.
- Preserve positive Character presence with partial classification; malformed or
  oversized sets have no invented per-tag diagnosis. No new writes or task modes.
- Descriptor read/transaction/manual UI release envelopes updated only.

## 0.9.21 - 2026-10-20

- Add side-effect-free `character_identity_v1`: bounded scene batches, explicit
  owner classification, present/absent/unknown, completeness and provenance.
- Reuse existing parent/registry/exclusion rules without running dynamic aliases,
  learned rules, configuration initialization or bulk tasks.
- Preserve ambiguous/rootless/ignored assignments as unknown; no global coverage
  claim or automatic taxonomy changes. Generated runtime parity and 31 new tests.
- Existing descriptor reader/transactions and manual UI semantics unchanged.

## 0.9.20 - 2026-10-20

- Owner-only descriptor assignment resolve/preview/apply API v1; one scene, 12
  bounded references, exact expected state/plan and narrow two-field readback.
- Reuse manual UI serializer, builtin vocabulary and eligibility rules through
  generation. No review completion, inference, learning, tags or configuration edits.
- Stateless owner operation uses the paired companion's durable approval journal;
  no false standalone owner-ledger guarantee. Preserve custom vocabulary read-only.
- Exact compensation representations supported only when matching a validated
  inverse. Canonical object comparisons tolerate Go Map key reordering.

## 0.9.19 - 2026-10-19

- Add fixed `ai_read_v1` read-only capabilities/scenes/pending owner API for Stash AI.
- Generate embedded eligibility/status helpers from the existing Descriptor Review
  UI with `build-ai-read.cjs`; no independent inference or completion rules.
- Bound IDs/candidate pages, report missing persisted status and unknown completion,
  omit paths, and normalize Stash Map integer strings. No metadata/config writes.
- Preserve browser review, learning/repair and all existing task behavior.

## 0.9.18 - 2026-10-05

- Expose version-1 Descriptor Review shortcut list/set/reset accessors over the
  existing binding store. Preserve customized bindings and input suppression.
- Notify an open reviewer and other tabs when bindings change. No new dispatcher.

## 0.9.17 - 2026-10-05

- Expose read-only Descriptor Review eligibility, completion, backlog and launch
  APIs for Review Center; allow requesting a pending scene on the review route.
- Expose persisted Needs Review flags without duplicating inference or learning.
- No changes to tagging, teaching or descriptor-save ownership.

## 0.9.16 - 2026-10-03

- Expanded the Scene Descriptors workspace from 1180px to a responsive 2200px maximum.
- Gave the descriptor sidebar a bounded responsive width while allowing results to consume the remaining space.
- Increased the scene grid from roughly three columns to as many columns as the display can comfortably fit.
- Preserved the existing stacked layout on small screens.

## 0.9.15 - 2026-10-03

- Added multi-descriptor intersection searches to the Scene Descriptors page.
- Kept a normal descriptor-row click as a single-selection replacement.
- Added a hover and keyboard-focus **+** control that combines a descriptor with the current selection.
- Added selected-descriptor chips, URL persistence, and a Clear button.

## 0.9.14 - 2026-10-03

- Moved **Descriptor Review** from the fixed bottom-right scene-page launcher into Stash's native main toolbar.
- Places Descriptor Review immediately before the **Tasks** menu while retaining its green visual identity and explanatory tooltip.
- Keeps the existing Descriptor Review route and workflow unchanged.

## 0.9.13 - 2026-07-21

- Shows **Apply & Teach Auto-Tagger** on nested Stash scene browsers such as Franchise, Author, Character, Performer, and Gallery scene lists.
- Continues to exclude individual scene-player routes from bulk-editor injection.

## 0.9.12 - 2026-07-21

- Renders **Apply & Teach Auto-Tagger** as an independent control visually anchored beside Stash's Apply button.
- Stops inserting foreign DOM nodes into Stash's React-managed scene editor, preventing native edit fields from disappearing during rerenders.
- Repositions and removes the teaching control automatically as the editor moves, updates, or closes.

## 0.9.11 - 2026-07-21

- Hardens **Apply & Teach Auto-Tagger** against scene-editor modal timing and compatible Apply/Save label changes.
- Shows a visible teaching error instead of silently doing nothing when Stash's editor changes, remains open, or cannot apply.
- Protects teaching previews and scene-page controls from visual metadata-category relabeling by other plugins.

## 0.9.10 - 2026-07-20

- Marks descriptor review and descriptor browsing as user-value surfaces that the Stash Vocabulary Labels plugin must not rewrite.
- Preserves descriptor names containing category words, including `Group Masturbation`.

## 0.9.9 - 2026-07-20

- Links the Sex Acts & Positions and Endings sort selectors to one shared mode so changing either control reorders both tag lists.

## 0.9.8 - 2026-07-20

- Adds Similar, A-Z, and Z-A sorting to both descriptor tag pickers.
- Makes Similar the default, prioritizing scene/search matches and grouping labels that share descriptor words.

## 0.9.7 - 2026-07-20

- Opens the Descriptor Review sidebar to Scene Queue & History by default instead of Keyboard Shortcuts.

## 0.9.6 - 2026-07-20

- Suspends all global Descriptor Review shortcuts while focus is inside a text input, textarea, select, editable element, textbox, or searchable combobox.
- Keeps shortcut capture active when its dedicated keybind button has focus.

## 0.9.5 - 2026-07-20

- Makes Save & Next update the queue window explicitly in both ordinary-progress and historical-editing flows.
- Applies the same explicit queue following to Skip, Previous, queue-row selection, and return-to-progress navigation.
- Displays the running Scene Descriptor Review UI version in the page header for cache and deployment verification.

## 0.9.4 - 2026-07-20

- Makes automatic queue following independent of the queue panel and paging-arrow DOM lifecycle.
- Recenters the Editing row again whenever dynamic sidebar sizing settles after a scene change.

## 0.9.3 - 2026-07-20

- Automatically advances the visible queue window when the selected Editing scene crosses its upper or lower edge.
- Keeps the queue paging footer visible when editor content changes the available sidebar height.
- Recenters the Editing row after an automatic page change without stealing keyboard focus from Save & Next.

## 0.9.2 - 2026-07-20

- Sized the scene queue to the exact visible height remaining in the Descriptor Review sidebar.
- Moved queue-row scrolling inside the list so the lower paging arrow remains at the bottom of the screen.
- Recalculated the available height when the window or outer sidebar changes size or scroll position.
- Centered the selected Editing row when a scene is loaded without moving the outer page.

## 0.9.1 - 2026-07-20

- Prevented queue paging from changing the Descriptor Review sidebar or document scroll position.
- Preserved the clicked arrow's viewport position and keyboard focus through the queue list replacement.
- Made repeated arrow navigation continuous without requiring manual scrolling back to the control.

## 0.9.0 - 2026-07-20

- Separated the overall queue Progress checkpoint from the scene currently selected for Editing.
- Added distinct teal Progress and gold Editing highlights, with an Editing state badge on the loaded scene.
- Made Save & Next advance from any edited scene to the next absolute scene in canonical queue order, including already processed scenes.
- Kept Progress fixed while reviewing or saving historical and out-of-order queue entries.
- Unified processed and pending row selection under the same editing workflow.
- Persisted the Progress checkpoint instead of the temporary Editing selection when the review page closes.
- Kept Undo synchronized with temporary historical rows after global queue advancement.

## 0.8.2 - 2026-07-20

- Replaced the pinned current-scene layout with one continuous 21-scene queue window.
- Made up and down controls scroll the window by ten real scenes while preserving canonical queue order.
- Kept the current marker only at its actual queue position, allowing it to scroll naturally out of view.
- Removed all empty placeholder slots; the first and last windows remain filled whenever at least 21 scenes exist.
- Disabled upward and downward navigation exactly at the beginning and end of the queue.

## 0.8.1 - 2026-07-20

- Fixed the current-scene marker shifting upward when the oldest processed page contained fewer than ten scenes.
- Reserved ten stable processed-scene slots above the current marker so it remains a consistent visual queue boundary.
- Added a subtle Start of queue boundary in unused leading slots and stabilized row heights across descriptor counts.

## 0.8.0 - 2026-07-20

- Replaced the timestamp-sorted Processed History page with a canonical Scene Queue & History view.
- Added absolute `Queue X / Y` positions to processed, current, and pending scene rows.
- Placed processed scenes above the pinned current scene and unprocessed scenes below it in scan order.
- Moved the up-page control above the current scene flow for intuitive backward navigation through processed batches; the down control advances through pending batches.
- Fixed the top-right pending total by deriving it from canonical scene statuses instead of the temporary review display array.
- Kept Save & Next and Undo Last Save synchronized with queue positions, pending counts, and row states without rescanning Stash.
- Made pending queue rows directly navigable while preserving unsaved descriptor drafts.

## 0.7.1 - 2026-07-20

- Added a pinned Current Scene row above Processed History.
- Changed the row to Return to Current Scene while browsing a processed item, providing a stable route back regardless of history pagination.
- Preserved unsaved act/position and ending selections on the current queue scene while history is open.
- Replaced the temporary history scene when another history result is selected instead of accumulating processed rows in the pending queue.

## 0.7.0 - 2026-07-20

- Added a Processed History page in the sidebar region shared with Keyboard Shortcuts.
- Added left and right arrow controls for swapping between the two sidebar pages.
- Added newest-first history sourced from scenes already marked reviewed or not applicable in plugin custom fields.
- Added ten-scene history pages with up and down controls for loading the previous newer or next older batch.
- Added Stash screenshot thumbnails, scene titles, and saved act/position and ending descriptors to every history row.
- Made history rows reopen processed scenes without undoing saved metadata or discarding the current pending scene.
- Kept the history list synchronized immediately after Save & Next and Undo Last Save.

## 0.6.3 - 2026-07-20

- Fixed Previous remaining disabled after Save & Next removed the current row from the pending queue.
- Added separate in-session navigation history so saved scenes can be revisited without undoing their metadata.
- Routed the button, configurable Previous shortcut, and native player Previous action through the same corrected navigation path.
- Kept Previous available after the final pending scene is saved and prevented Undo Last Save from duplicating a reopened scene.

## 0.6.2 - 2026-07-20

- Linked the scene title beneath Descriptor Review's frame overview directly to the scene's normal Stash playback page.
- Added visible hover and keyboard-focus styling without changing the overview layout.

## 0.6.1 - 2026-07-20

- Added pixel-level quality inspection for the eighteen-frame Scene Overview.
- Rejected near-black, transparent, overexposed-uniform, and otherwise empty storyboard crops.
- Selected the highest-quality usable frame within each timeline region while preserving chronological coverage.
- Avoided filling an overview slot with a rejected frame when fewer than eighteen usable frames exist.

## 0.6.0 - 2026-07-20

- Added a compact Keyboard Shortcuts cheat sheet beneath Save & Next in Descriptor Review.
- Added persistent rebinding for 21 playback, seeking, and review actions, including multi-key combinations.
- Added direct review bindings for Previous, Skip, Save & Next, Not Applicable, and Undo Last Save.
- Added capture feedback, Escape-to-cancel, Delete/Backspace-to-clear, conflict resolution, and Reset Defaults.
- Kept native `0-9` timeline-percentage seeking available and identified separately in the shortcut panel.

## 0.5.4 - 2026-07-20

- Added centered, fading player feedback for keyboard seeks, percentage seeks, overview-frame jumps, and native timeline or scrubber seeks.
- Added `Ctrl+Plus` and `Ctrl+Minus` to increase or decrease the `A`/`D` seek interval by one second.
- Persisted the adjustable seek interval between Descriptor Review sessions, bounded from one to sixty seconds.

## 0.5.3 - 2026-07-20

- Assigned `A` and `D` as the dedicated five-second seek backward and forward shortcuts throughout Descriptor Review.
- Kept ordinary Left/Right seeking at ten seconds and Ctrl/Alt-modified seeking at sixty seconds.
- Expanded Scene Overview from six frames to eighteen evenly distributed frames in three rows of six.

## 0.5.2 - 2026-07-20

- Promoted newly entered descriptor values into the shared category picker immediately.
- Kept custom Sex Acts & Positions and Endings available while moving between scenes and after reopening Descriptor Review.
- Merged descriptor values already saved across the Rule34 library into the appropriate picker vocabulary.
- Preserved explicit Save behavior: adding a vocabulary value does not alter scene metadata until the scene is saved.

## 0.5.1 - 2026-07-20

- Made Stash player keyboard shortcuts work from anywhere on the Descriptor Review page, including after clicking review controls.
- Preserved native Stash seek increments and modifier behavior for arrow keys, playback, mute, fullscreen, loop, volume, percentage seek, and bracket seek shortcuts.
- Removed the conflicting `Alt+Left/Right` scene-navigation override and prevented shortcuts originating inside the player from firing twice.
- Kept descriptor text fields editable while forwarding supported player shortcuts.

## 0.5.0 - 2026-07-20

- Rebuilt Descriptor Review as a native Stash plugin route so it can use Stash's real `ScenePlayer` within the required React and GraphQL contexts.
- Added the normal Stash player controls, playback-rate options, timeline hover thumbnails, markers, source selection, and generated frame scrubber beneath the timeline.
- Added a six-frame Scene Overview sampled from the beginning, middle, and end of Stash's existing VTT storyboard.
- Made overview frames seek the native player when clicked, with timestamp labels and a basic-player fallback if the native component cannot load.
- Kept descriptor Save, Not Applicable, Undo, review progress, and custom-field isolation unchanged.

## 0.4.0 - 2026-07-20

- Added a top-level **Descriptors** navigation entry beside **Characters**.
- Added a dedicated searchable descriptor browser with separate Sex Acts & Positions and Endings sections.
- Added distinct-scene counts for every saved descriptor value.
- Selecting a value now loads matching scenes directly on the Descriptors page using a real server-side custom-field filter.
- Added a two-pane browser with persistent descriptor selection, native Stash scene cards, hover previews, metadata indicators, direct navigation, and 40-scene pagination.

## 0.3.2 - 2026-07-20

- Made the scene-card descriptor count a keyboard-accessible button.
- Clicking the indicator now opens a viewport-aware categorized list of every saved descriptor on the scene.
- Added outside-click, Escape, scroll, resize, route-change, and second-click dismissal.

## 0.3.1 - 2026-07-20

- Added a scene-card descriptor indicator beside the existing metadata counts on the Scenes browsing page.
- The indicator shows the combined unique descriptor count and lists both custom-field categories in its tooltip.
- Batched visible-scene queries avoid one GraphQL request per card.
- Save and Undo now refresh any visible scene-card indicator immediately.

## 0.3.0 - 2026-07-20

- Added a full-screen one-scene-at-a-time Scene Descriptor Review queue.
- Added separate custom-field-backed Sex Acts & Positions and Endings categories.
- Added controlled filename detection for the reviewed Organizer ordering, including compound terms such as `Anal Doggystyle`, `POV Cowgirl`, and `Prone Bone`.
- Added searchable multi-select chips, custom value entry, Save & Next, Skip, Previous, Not Applicable, and field-scoped undo.
- Kept descriptor writes completely separate from Stash Tags/Characters and all unrelated scene metadata.
- Added persistent review progress and Rule34-only discovery with holding-folder exclusions.

## [0.2.2] - 2026-07-19

### Character-Only Tag Guard

- Prevented title fallback from creating a second tag when a known character alias already appears inside the same title segment.
- Restricted unknown character creation to clean atomic names of at most three tokens.
- Rejected action, subtitle, variant, franchise, creator, organization, and collective names before character Tag creation.
- Added regression coverage for the malformed title patterns found during the live Characters hierarchy cleanup.

## [0.2.1] - 2026-07-18

### Browse-Page Teaching

- Added **Apply & Teach Auto-Tagger** beside Stash's Apply button when editing exactly one selected scene from the main scene browser.
- The action first uses Stash's native Apply flow, waits for a successful modal close, and only then previews lessons from the saved metadata.
- Multi-scene bulk edits intentionally do not expose teaching because one correction cannot be mapped safely to several filenames.
- Kept browse-page teaching route-aware so its correction preview closes on navigation and cannot leak into another page.

## [0.2.0] - 2026-07-18

### Human-Taught Corrections

- Added a route-safe **Teach Auto-Tagger** action to scene player pages with rule-by-rule preview and explicit confirmation.
- Added persistent, versioned character aliases, artist aliases, ignored tokens, and high-priority character-to-Studio rules stored through Stash plugin configuration.
- Added a learned-corrections manager with source-scene audit details, target validation, disable, and undo support.
- Added separately confirmed matching-scene repair previews. Repairs re-check scene snapshots and preserve unrelated metadata.
- Renamed the manifest to `scene-auto-tagger.yml`, establishing the stable plugin ID `scene-auto-tagger` while retaining settings-free Stash v0.30.x compatibility.
- Added mocked Tina Armstrong coverage proving a confirmed Dead or Alive lesson outranks an Original Character folder without affecting unrelated scenes.
- Accepted JSON-encoded `scene_ids` in task argument maps so targeted scripted tasks resolve each ID correctly.

## [0.1.28] - 2026-07-18

### Ambiguous Character Names

- Added canonical `Gwen Tennyson` / `Ben 10` mappings while preserving `Gwen Stacy` / `Marvel` for explicit Gwen Stacy filenames.
- Longer character aliases now suppress overlapping short aliases at the same title position, preventing `Gwen Tennyson` from also matching the broad `gwen -> Gwen Stacy` alias.
- Confirmed bare `Raven` remains the Teen Titans character; `Raven (Stellar Blade)` is no longer selected for the affected Redmoa titles.

## [0.1.27] - 2026-07-18

### Safe Missing Character Creation

- Enabled strict title-derived character candidates for the visible bulk task so clean new character names can be created when no matching Stash Tag exists.
- Limited fallback parsing to the first title segment before subtitle dashes while preserving comma, `x`, and `vs` multi-character splitting.
- Allowed fallback under trusted existing creator Groups, including `Original Character` and `Artist OC` paths, while blocking generic title values such as `Operation`, `Succubus`, and `Bunnygirl Catwalk`.
- Added compact existing-tag aliases so filename forms such as `Helenparr` reuse `Helen Parr` instead of creating a duplicate.
- Added `OBJECT_CREATED` log lines for newly created Studios, Groups, and Tags.
- Suppressed raw title fallback under `Rule34 Pictures` and expanded variant/action trimming after a full-library candidate audit.
- Added compact crossover splitting and canonical reuse for forms such as `Jillxclaire`, plus safe canonical aliases for `Brig`, `Fia Baldachin`, and `Yshtola`.

## [0.1.22] - 2026-06-08

### Character Disambiguation

- Prefer the character tag linked to the current Rule34 franchise folder when multiple existing tags share the same base name.
- Prevented same-base cross-franchise double-tagging, such as applying both `Raven` and `Raven (Stellar Blade)` to Stellar Blade scenes.

## [0.1.21] - 2026-06-08

### Full Backlog Runs

- Changed the task button from a bounded 100-scene batch to a high-limit discovery pass intended to process every actionable scene in the configured Rule34 scope.
- Raised discovery page size and scan limits so the task stops because Stash has no more actionable pages, not because the plugin hit a small batch cap.

### Character Inference

- Added safe single-token runtime character aliases for existing Stash tags such as `Pyra`, `Yuna`, `Quiet`, and `Palutena`.
- Added conservative franchise-folder title inference for scenes where the artist/group is known but the character tag is missing.
- Inferred title characters still go through normal existing-tag lookup, compare-before-write, and additive update handling before any tag is created.

## [0.1.20] - 2026-05-30

### Run Visibility

- Added end-of-run user-facing task output summarizing untagged scenes, partially tagged scenes, successfully tagged scenes, Groups/Tags detected, and Groups/Tags added.
- Added detailed per-scene `CSV_ROW` accounting columns for pre-run metadata state, detected Group/Tag counts, missing Group/Tag counts, added Group/Tag counts, and metadata gaps.
- Added `METADATA_GAP` diagnostics when apply-level metadata was detected but could not be fully matched or written.
- Added a final library audit that logs remaining untagged and partially tagged scenes in the configured discovery scope after every task run.

## [0.1.19] - 2026-05-30

### Existing-First Character Matching

- Added safe runtime indexing for top-level, full-name character tags so existing tags such as `Yuffie Kisaragi` can be detected even when they have no aliases.
- Added unique first-name runtime aliases for multi-token character tags, only when the first name is not ambiguous in the scanned Stash tag set.
- Prefer a better descriptive existing tag, such as `Juri Han`, over a short exact helper tag such as `Juri` when close matching finds a safer full-name object.
- Corrected embedded aliases for `Juri Han`, `Aerith Gainsborough`, and `Yuffie Kisaragi`.

## [0.1.18] - 2026-05-28

### Stash-First Matching

- Added conservative close-match reuse before creating missing Studios, Groups, or Tags.
- Added `preferExistingCloseMatches` and `closeMatchMinConfidence`.
- Added explicit `Nodu` -> `NoduSFM` Group alias fallback and close-match support for safe suffix cases such as `SFM`.
- Suspicious fallback Group names such as comma-separated lists and `A x B` titles are no longer created as new Groups.

### Discovery Scope

- The UI task button now defaults discovery to paths containing `Rule34`.
- The UI task button excludes `Regular Porn|Hentai` paths by default.
- Discovery logs include path include/exclude filters and skipped path counts.

## [0.1.17] - 2026-05-28

### Alias Learning

- Added guarded auto-alias learning for matched Stash Studios, Groups, and Tags.
- Added `autoAliasMode` with `off`, `suggest`, and `apply` modes. Core defaults to `suggest`; the UI task button uses `apply`.
- Alias updates are additive only and preserve existing aliases.
- Alias update failures are logged as `ALIAS_UPDATE_FAILED` without aborting scene tagging.

### Discovery And Creation

- Clean `Artist - Title` filenames now produce apply-confidence Group candidates, allowing new creator Groups to be created when `createMissingGroups` is enabled.
- Bulk task logging now includes `autoAliasMode` so task logs clearly show whether alias learning is suggesting or applying.

## [0.1.1] - 2026-05-27

### Safety Fixes

- Changed default `dryRun` from `false` to `true`.
- Reordered processing so dry-run never calls create/update mutations.
- Removed `Scene.Create.Post` from `plugin.yml`.
- Restored the 8 plugin settings in `plugin.yml`.
- Normalized `confidenceThreshold` so `90` and `0.9` both mean 90 percent.
- Prevented review-confidence matches from applying inferred Studio/Group/Character metadata.
- Added `Needs Review` as the only optional real-run action for review-confidence scenes.
- Preserved existing Groups and Tags by unioning current IDs with proposed IDs.
- Preserved existing Studio unless `allowOverwriteExistingMetadata` is true.

### Matching Fixes

- Embedded a runtime alias fallback generated from `aliases.json`.
- Added `characterStudios` support for HydraFXX-style generic folders.
- Extracted artist/group from the basename prefix before dash separators.
- Ignored generic folders such as `Animations`, `HydraFXX`, `Downloads`, and `Rule34` as Studio candidates.
- Normalized alias keys and candidates through the same normalization path.
- Improved handling for punctuation and numeric aliases such as `D.Va`, `2B`, and `A2`.

### Testing

- Replaced duplicated helper tests with tests importing production code.
- Added mocked GraphQL coverage for dry-run mutation safety, review behavior, additive updates, overwrite guard, threshold normalization, args-map handling, alias normalization, and HydraFXX inference.

## [0.1.0] - 2026-05-27

- Initial embedded JavaScript implementation.
# 0.9.24 — 2026-10-20

- Extend the exact scene-tag recurrence guard to six additional user-confirmed
  Franchise identities; retain Overwatch protection, existing scene assignments,
  image behavior, Character classification and Descriptor semantics.
- Expose the read-only guarded-identity map to Stash AI's bounded tag reader.

# 0.9.26 — reviewed identity registry

- Embed 66 source-backed fictional identity records with narrowly reviewed aliases and provenance.
- Preserve all existing eligibility, association, ignored-tag and duplicate safeguards. No production tagging or cleanup migration.
- Add registry and alias-collision regressions; keep legacy Character/Descriptor contracts compatible.

# 0.9.27

- Add an optional private, exact-ID/name reviewed identity layer without changing native metadata.
- Separate safe association terms and explicit review holds from identity eligibility.
- Support approved fictional mascot/avatar, collective, shared-mantle and female-form categories.
- Preserve ignore preferences, duplicate guards, adult-performer verification and additive-only writes.
- Keep research/decisions private; public packages rebuild without local bindings.

