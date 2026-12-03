# Female identity assignment policy (0.9.27)

## Private reviewed identity layer

An optional `identity-local-review.json` contains explicitly reviewed native Tag
ID/name bindings. The builder embeds it locally; it is git-ignored and must never
be included in public bundles, diffs or source hashes. Public integration packages
rebuild with an empty private layer. Keep a protected backup before rebuilding or
installing. A native ID or exact name mismatch fails closed rather than falling
back to unrelated canonical aliases.

Identity categories include female fictional characters and verified female adult
performers, plus explicitly approved fictional mascots, avatars, female forms,
shared mantles and collectives. A fictionalized mascot is not its brand/company or
the real person who inspired it. No real performer qualifies without independent
adult verification. Provenance distinguishes supplied research, user decisions and
the public registry. Research is not claimed to have been independently rechecked.

`matchNames` is separate from native binding names and presentation aliases.
Mislabels must not become match terms. Short identifiers require explicit opt-in
and whole-token boundaries. `associationMode: review-required` always blocks new
automatic additions even when identity eligibility is positive. It is used for
mixed tags, uncertain depiction, form restrictions and generic names. No stored
review marker, Studio, Group, model response or file folder can bypass that hold.
Existing associations remain untouched. This release has no new mutation endpoint.

Canonical collisions are checked across separate local bindings, not just shared
record-object identity. Collision read results retain recognized identity evidence;
ineligible and ignored decisions are not overwritten by duplicate uncertainty.
Private decisions do not alter the historical Character taxonomy API.

Run the full public fixture suite in a staging copy without the private binding
file, then run the local-policy fixtures and compare every native Tag against the
installed read API. Old unit fixture IDs intentionally do not match a real private
inventory. Never run a live tagging task as a test.

Native scene Tags added by this owner must identify a verified female fictional
character or verified female adult performer, with independent scene evidence.
Taxonomy membership, existing assignments, learned corrections, creator credits,
franchise relationships and feminine-looking names do not establish eligibility.

`identity-eligibility-source.js` is an owner-reviewed registry and pure policy
module embedded by `node build-ai-read.cjs`. The initial evidence is the explicit
identity examples in the requested policy. There are no verified real-performer
records in this initial registry. The performer schema requires explicit adult
verification. Additional records require reviewed source changes; there is no
model-accessible registry writer. Removing a record reverses its future eligibility
without changing any existing assignments or saved learned rules.

Names use NFKC, case folding, separator normalization and complete phrase matching.
Man/Boy and Woman/Girl/Lady are separate tokens. Batman, Superman, Hellboy,
Supergirl and Batgirl are curated compound forms. Unknown feminine names remain
unresolved. Established conflicting gender signals make a known identity unresolved.
Chainsaw Man has a separate Franchise rejection when explicitly categorized under
Franchises. Otherwise its reviewed character identity is male. No blind `man`
substring matching is used.

The existing parser/confidence thresholds still nominate candidates. The new gate
additionally requires an exact canonical name or reviewed alias in the title or
file basename. Folder names, descriptions, Studio and Author links do not count.
This is textual association, not proof from video content; title ambiguity remains
a limitation. Runtime aliases cannot independently confer eligibility.

Every embedded `sceneUpdate` carrying `tag_ids` goes through `guardSceneIdentityWrite`
in `doGraphQL`. It rereads current assignments and a complete bounded tag inventory,
rejects collisions and unverified identities, preserves every existing Tag, and
rejects requested removals. Inputs built from a previous scene snapshot reject
changed Tag/Studio/Group state. Stash does not provide atomic compare-and-swap here;
an external writer racing after the last read is a remaining platform limitation.
Inventories above 10,000 Tags fail closed. The inventory is read per proposed write;
no persistent identity cache can become stale.

Bulk tagging previews filter blocked candidates and log exact Tag IDs and reason
codes. The final boundary rechecks accepted candidates. Manual learned repairs
cannot bypass it: incompatible assignments or Tag removals return errors and
require explicit handling outside Auto-Tagger. Learned records remain unchanged.
Scene tagging no longer creates global Character Tags or assigns/removes the
Needs Review marker. Review remains visible in task results. Independent native
Stash editing and descriptor custom-field transactions keep their ownership and
semantics. Since 0.9.28 the legacy image-folder task can use an existing Tag but
cannot create native definitions from Franchise folder names. Missing definitions
are counted as `blockedCreation` in both preview and apply; no misleading
`wouldUpdate` is reported. The legacy create helper and final GraphQL transport
both reject automatic `tagCreate`. This does not edit existing image assignments,
native aliases, registry bindings or the saved creation preference. Definitions
must be reviewed and created through separately authorized native workflows.

This owner is not a global Stash write interceptor. Native Stash auto-tagging,
manual editing and other plugins do not pass through its guard. Unsafe native
aliases remain a separate review concern; removal of an existing scene Tag alone
does not establish permanent library-wide recurrence prevention.

The separate read-only `identity_eligibility_v1` operation accepts either
`{kind:"capabilities"}` or `{kind:"tags",tagIds:["..."]}` (1–50 distinct IDs).
It returns policyVersion 1, ownerVersion, eligible/ineligible/unresolved, fixed
reasons, explanatory text and evidence provenance. It never evaluates scene
association on a Tag-only read. `character_identity_v1`, detailSchema 1, and
present/absent/unknown retain their taxonomy meanings. Eligibility never authorizes
cleanup; exact approved cleanup manifests and environment drift checks still apply.

Validation: `node --test tests/*.test.js`, the four `verify_scene_*.mjs` scripts,
`node build-ai-read.cjs --check`, and the Stash AI regression suite.
# Registry expansion: 0.9.26

`identity-registry.json` contains 66 manually reviewed public fictional-identity records, with canonical names, deliberately limited aliases, franchise context, source URLs, review date and factual decision basis. `build-ai-read.cjs` embeds this data into the existing eligibility module. There is no runtime network dependency or registry writer.

Publisher biographies are preferred. Explicit encyclopedic character classifications corroborate established identities where publisher evidence is limited. These are reviewed factual assertions, not copied biographies, images, scraped databases, appearance inference or pronoun-only inference. URLs are attribution/provenance, not instructions. Existing MIT code licensing is unchanged; source publications and character rights retain their respective ownership. Future changes require another source review and regression tests; source availability and references may change.

An eligibility record does not assert scene presence. The existing filename/title association, ignored-tag, taxonomy-conflict, duplicate-native-alias, fresh-state and additive-only gates are unchanged. In particular, multiple native Tags for Lili/Emilie De Rochefort or Sue/Susan Storm remain blocked even though the canonical identities are documented. No tag merge, rename, removal, ignore-preference change or metadata repair is performed.

Read results add `evidenceSources` and `registryRevision` when available. Existing policy/API version 1 and legacy `character_identity_v1` semantics remain unchanged. Classification uncertainty is not a metadata deletion recommendation. Names not corroborated sufficiently remain unresolved, including short/shared labels and gender ambiguity; this does not prove those identities are ineligible. Real performer verification is not expanded.


## 0.9.29: franchise-scoped short forms

Folder names still never establish scene presence on their own. From 0.9.29 a
short form found in the title or file basename (the native Tag name, a compact
form such as "Dva" for D.Va, or a first name that is unique among reviewed
identities of the same Franchise) counts as association **only** when the scene
sits in a `Rule34/<Franchise>` or `Rule34 Pictures/<Franchise>` folder that matches
the reviewed Franchise of that identity. `review-required` identities, gender and
category eligibility, ignore flags and alias-collision checks are unchanged.
