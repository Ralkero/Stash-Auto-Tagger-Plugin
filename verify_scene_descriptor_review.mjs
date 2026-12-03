import assert from "assert";
import fs from "fs";
import vm from "vm";

const source = fs.readFileSync("./ui/scene-descriptor-review.js", "utf8");
const cssSource = fs.readFileSync("./ui/scene-descriptor-review.css", "utf8");
const badgeSource = fs.readFileSync("./ui/scene-descriptor-card-badges.js", "utf8");
const browserSource = fs.readFileSync("./ui/scene-descriptor-browser.js", "utf8");
const windowObject = {};
const context = {
  console,
  window: windowObject,
  document: {
    readyState: "loading",
    querySelector() { return null; },
    addEventListener() {},
  },
  localStorage: {
    getItem() { return null; },
    setItem() {},
  },
  MutationObserver: function () { this.observe = function () {}; },
  fetch() { throw new Error("Network access is not expected in parser verification"); },
  setTimeout,
  clearTimeout,
};
vm.createContext(context);
vm.runInContext(source, context);

const api = windowObject.SceneDescriptorReview;
assert.ok(api, "review API should be exposed for integration and verification");
assert.strictEqual(api.isTextEntryTarget({ tagName: "INPUT", type: "text" }), true, "text inputs should suspend global shortcuts");
assert.strictEqual(api.isTextEntryTarget({ tagName: "INPUT", type: "search" }), true, "search inputs should suspend global shortcuts");
assert.strictEqual(api.isTextEntryTarget({ tagName: "TEXTAREA" }), true, "textareas should suspend global shortcuts");
assert.strictEqual(api.isTextEntryTarget({ tagName: "DIV", isContentEditable: true }), true, "editable regions should suspend global shortcuts");
assert.strictEqual(api.isTextEntryTarget({ tagName: "INPUT", type: "checkbox" }), false, "non-text inputs should retain shortcuts");
assert.strictEqual(api.isTextEntryTarget({ tagName: "BUTTON" }), false, "keybind capture buttons should retain shortcut handling");
const descriptorSortFixture = ["Missionary", "Cowgirl", "Anal Cowgirl", "Reverse Cowgirl", "Anal Missionary", "Loop"];
assert.deepStrictEqual(JSON.parse(JSON.stringify(api.sortDescriptorValues(descriptorSortFixture, "alphabetical", ""))), ["Anal Cowgirl", "Anal Missionary", "Cowgirl", "Loop", "Missionary", "Reverse Cowgirl"]);
assert.deepStrictEqual(JSON.parse(JSON.stringify(api.sortDescriptorValues(descriptorSortFixture, "reverse_alphabetical", ""))), ["Reverse Cowgirl", "Missionary", "Loop", "Cowgirl", "Anal Missionary", "Anal Cowgirl"]);
assert.deepStrictEqual(JSON.parse(JSON.stringify(api.sortDescriptorValues(descriptorSortFixture, "similar", "").slice(0, 3))), ["Anal Cowgirl", "Cowgirl", "Reverse Cowgirl"], "similar sorting should keep shared descriptor words together");
assert.strictEqual(api.sortDescriptorValues(descriptorSortFixture, "similar", "Missionary")[0], "Missionary", "similar sorting should prioritize an exact scene or search match");
assert.deepStrictEqual(
  JSON.parse(JSON.stringify(api.parse("Prone Bone - Nude, Creampie"))),
  { acts: ["Prone Bone"], endings: ["Creampie"] },
);
assert.deepStrictEqual(
  JSON.parse(JSON.stringify(api.parse("V2, Anal Doggystyle, Loop"))),
  { acts: ["Anal Doggystyle"], endings: ["Loop"] },
);
assert.deepStrictEqual(
  JSON.parse(JSON.stringify(api.parse("Blowjob, Swallow"))),
  { acts: ["Blowjob"], endings: ["Swallow"] },
);
assert.deepStrictEqual(
  JSON.parse(JSON.stringify(api.parse("POV Cowgirl, Loop"))),
  { acts: ["POV Cowgirl"], endings: ["Loop"] },
);
assert.strictEqual(api.fields.acts, "r34_sex_acts_positions");
assert.strictEqual(api.fields.endings, "r34_ending_descriptors");
assert.strictEqual(api.fields.status, "r34_scene_descriptor_status");

const storyboardVtt = ["WEBVTT", ""];
for (let index = 0; index < 30; index += 1) {
  const start = String(index * 10).padStart(2, "0");
  const end = String((index + 1) * 10).padStart(2, "0");
  storyboardVtt.push(`00:00:${start}.000 --> 00:00:${end}.000`);
  storyboardVtt.push(`sprite.jpg#xywh=${index * 160},0,160,90`, "");
}
const storyboardCues = JSON.parse(JSON.stringify(api.parseStoryboardVtt(storyboardVtt.join("\n"))));
assert.strictEqual(storyboardCues.length, 30, "all VTT sprite cues should be parsed");
assert.deepStrictEqual(storyboardCues[2], {
  start: 20,
  end: 30,
  image: "sprite.jpg",
  x: 320,
  y: 0,
  width: 160,
  height: 90,
});
const selectedStoryboard = JSON.parse(JSON.stringify(api.selectStoryboardCues(storyboardCues)));
assert.strictEqual(selectedStoryboard.length, 18, "the overview should select three rows of six distinct frames when available");
assert.strictEqual(selectedStoryboard[0].start, 0);
assert.strictEqual(selectedStoryboard.at(-1).start, 290);
assert.strictEqual(api.storyboardRatios.length, 18);
assert.ok(api.storyboardRatios[0] > 0 && api.storyboardRatios.at(-1) < 1);
function solidFrame(value, alpha = 255) {
  const pixels = new Uint8ClampedArray(48 * 27 * 4);
  for (let index = 0; index < pixels.length; index += 4) {
    pixels[index] = value;
    pixels[index + 1] = value;
    pixels[index + 2] = value;
    pixels[index + 3] = alpha;
  }
  return pixels;
}
const detailedFrame = solidFrame(0);
for (let row = 0; row < 27; row += 1) {
  for (let column = 0; column < 48; column += 1) {
    const offset = (row * 48 + column) * 4;
    const value = (row + column) % 2 ? 210 : 45;
    detailedFrame[offset] = value;
    detailedFrame[offset + 1] = Math.min(255, value + 20);
    detailedFrame[offset + 2] = Math.max(0, value - 20);
  }
}
assert.strictEqual(api.storyboardFrameMetrics(solidFrame(0)).usable, false, "black frames should be rejected");
assert.strictEqual(api.storyboardFrameMetrics(solidFrame(255)).usable, false, "uniform white frames should be rejected");
assert.strictEqual(api.storyboardFrameMetrics(solidFrame(80, 0)).usable, false, "transparent frames should be rejected");
assert.strictEqual(api.storyboardFrameMetrics(detailedFrame).usable, true, "frames with visible detail should remain eligible");
const scoredStoryboard = storyboardCues.map((cue, index) => ({
  cue,
  metrics: { usable: index !== 0, quality: index % 4 },
}));
const qualitySelected = JSON.parse(JSON.stringify(api.selectScoredStoryboardCues(scoredStoryboard)));
assert.strictEqual(qualitySelected.length, 18);
assert.ok(!qualitySelected.some((cue) => cue.start === 0), "rejected empty cues must never be backfilled into the overview");
assert.strictEqual(api.isPlayerShortcut({ key: " ", code: "Space" }), true);
assert.strictEqual(api.isPlayerShortcut({ key: "ArrowRight" }), true);
assert.strictEqual(api.isPlayerShortcut({ key: "ArrowLeft", ctrlKey: true }), true);
assert.strictEqual(api.isPlayerShortcut({ key: "a" }), true);
assert.strictEqual(api.isPlayerShortcut({ key: "d" }), true);
assert.strictEqual(api.isPlayerShortcut({ key: "+", ctrlKey: true, shiftKey: true }), true);
assert.strictEqual(api.isPlayerShortcut({ key: "-", ctrlKey: true }), true);
assert.strictEqual(api.isPlayerShortcut({ key: "m" }), true);
assert.strictEqual(api.isPlayerShortcut({ key: "l", shiftKey: true }), true);
assert.strictEqual(api.isPlayerShortcut({ key: "s", ctrlKey: true }), false);
assert.strictEqual(api.eventToBinding({ key: " ", code: "Space" }), "Space");
assert.strictEqual(api.eventToBinding({ key: "+", code: "Equal", ctrlKey: true, shiftKey: true }), "Ctrl+Plus");
assert.strictEqual(api.eventToBinding({ key: "N", ctrlKey: true, shiftKey: true }), "Ctrl+Shift+N");
assert.strictEqual(api.eventToBinding({ key: "p", altKey: true }), "Alt+P");
assert.strictEqual(api.eventToBinding({ key: "Control", ctrlKey: true }), "");
const defaults = JSON.parse(JSON.stringify(api.defaultKeybinds()));
assert.strictEqual(defaults.review_save, "Ctrl+Enter");
assert.strictEqual(defaults.review_undo, "Alt+U", "undo must not default to the browser's text-undo shortcut");

// Typing in a descriptor field must not trigger playback, seeking or undo.
assert.strictEqual(api.isEditableTarget({ tagName: "INPUT" }), true);
assert.strictEqual(api.isEditableTarget({ tagName: "DIV", isContentEditable: false }), false);
assert.strictEqual(api.allowedWhileTyping("fullscreen", { key: "f" }), false, "plain letters stay with the text field");
assert.strictEqual(api.allowedWhileTyping("seek_back", { key: "a" }), false);
assert.strictEqual(api.allowedWhileTyping(null, { key: "6" }), false, "digits must not percentage-seek while typing");
assert.strictEqual(api.allowedWhileTyping("review_undo", { key: "z", ctrlKey: true }), false, "undo must never fire from a text field");
assert.strictEqual(api.allowedWhileTyping("seek_back_minute", { key: "ArrowLeft", ctrlKey: true }), false, "Ctrl+Arrow is word navigation in text");
assert.strictEqual(api.allowedWhileTyping("review_save", { key: "Enter", ctrlKey: true }), true, "Ctrl+Enter still saves from the search box");
assert.strictEqual(api.allowedWhileTyping("review_save", { key: "s" }), false, "a rebinding to a plain key must not fire while typing");

// A stored legacy Ctrl+Z undo binding migrates to the new default.
const originalGetItem = context.localStorage.getItem;
context.localStorage.getItem = key => (key === "scene-auto-tagger:descriptor-keybinds:v1"
  ? JSON.stringify({ ...defaults, review_undo: "Ctrl+Z" })
  : null);
assert.strictEqual(api.loadKeybinds().review_undo, "Alt+U");
context.localStorage.getItem = key => (key === "scene-auto-tagger:descriptor-keybinds:v1"
  ? JSON.stringify({ ...defaults, review_undo: "Ctrl+Z", review_skip: "Alt+U" })
  : null);
assert.strictEqual(api.loadKeybinds().review_undo, "", "migration must not create a duplicate binding");
context.localStorage.getItem = originalGetItem;
assert.strictEqual(api.keybindActions.length, 21);
assert.strictEqual(api.actionForEvent({ key: "k", ctrlKey: true }, { seek_forward: "Ctrl+K" }), "seek_forward");
const reassigned = JSON.parse(JSON.stringify(api.assignKeybind(defaults, "seek_back", "D")));
assert.strictEqual(reassigned.keybinds.seek_back, "D");
assert.strictEqual(reassigned.keybinds.seek_forward, "");
assert.strictEqual(reassigned.displacedActionId, "seek_forward");
const reopenedPrevious = JSON.parse(JSON.stringify(api.previousNavigationState(
  [{ id: "next" }],
  0,
  [{ id: "saved" }],
)));
assert.deepStrictEqual(reopenedPrevious, {
  scenes: [{ id: "saved" }, { id: "next" }],
  index: 0,
  previousScenes: [],
  reopened: true,
});
const indexedPrevious = JSON.parse(JSON.stringify(api.previousNavigationState(
  [{ id: "first" }, { id: "second" }],
  1,
  [{ id: "saved" }],
)));
assert.deepStrictEqual(indexedPrevious, {
  scenes: [{ id: "first" }, { id: "second" }],
  index: 0,
  previousScenes: [{ id: "saved" }],
  reopened: false,
});
const processedHistory = JSON.parse(JSON.stringify(api.processedSceneHistory([
  { id: "1", updated_at: "2026-07-20T10:00:00Z", custom_fields: { r34_scene_descriptor_status: "reviewed" } },
  { id: "2", updated_at: "2026-07-20T12:00:00Z", custom_fields: { r34_scene_descriptor_status: "not_applicable" } },
  { id: "3", updated_at: "2026-07-20T13:00:00Z", custom_fields: {} },
])));
assert.deepStrictEqual(processedHistory.map((scene) => scene.id), ["2", "1"], "history should contain only processed scenes in newest-first order");
const pagedHistory = JSON.parse(JSON.stringify(api.historyPageData(
  Array.from({ length: 23 }, (_, index) => ({ id: String(index + 1) })),
  1,
  10,
)));
assert.deepStrictEqual({ page: pagedHistory.page, maxPage: pagedHistory.maxPage, start: pagedHistory.start, end: pagedHistory.end, total: pagedHistory.total }, {
  page: 1,
  maxPage: 2,
  start: 11,
  end: 20,
  total: 23,
});
assert.deepStrictEqual(pagedHistory.scenes.map((scene) => scene.id), ["11", "12", "13", "14", "15", "16", "17", "18", "19", "20"]);
const canonicalQueue = Array.from({ length: 56 }, (_, index) => ({
  id: String(index + 1),
  custom_fields: index < 25 ? { r34_scene_descriptor_status: "reviewed" } : {},
}));
const centeredStart = api.centeredQueueStart(canonicalQueue, "26", 21);
assert.strictEqual(centeredStart, 15, "the initial queue window should place the current scene in its true middle position");
const centeredQueue = JSON.parse(JSON.stringify(api.queueListWindow(canonicalQueue, "26", centeredStart, 21, 10)));
assert.deepStrictEqual(centeredQueue.entries.map((item) => item.position), Array.from({ length: 21 }, (_, index) => index + 16));
assert.deepStrictEqual({
  currentPosition: centeredQueue.currentPosition,
  total: centeredQueue.total,
  processedCount: centeredQueue.processedCount,
  pendingCount: centeredQueue.pendingCount,
  canGoUp: centeredQueue.canGoUp,
  canGoDown: centeredQueue.canGoDown,
}, {
  currentPosition: 26,
  total: 56,
  processedCount: 25,
  pendingCount: 31,
  canGoUp: true,
  canGoDown: true,
});
const olderQueue = JSON.parse(JSON.stringify(api.queueListWindow(canonicalQueue, "26", centeredQueue.previousStart, 21, 10)));
assert.deepStrictEqual(olderQueue.entries.map((item) => item.position), Array.from({ length: 21 }, (_, index) => index + 6));
assert.strictEqual(olderQueue.entries[20].position, 26, "one upward page should move the current row to its true position at the bottom of the window");
const oldestQueue = JSON.parse(JSON.stringify(api.queueListWindow(canonicalQueue, "26", olderQueue.previousStart, 21, 10)));
assert.deepStrictEqual(oldestQueue.entries.map((item) => item.position), Array.from({ length: 21 }, (_, index) => index + 1));
assert.strictEqual(oldestQueue.entries.some((item) => item.position === 26), false, "the current row should scroll out of view when its queue position is outside the window");
assert.strictEqual(oldestQueue.canGoUp, false, "up should disable at the first full queue window");
assert.strictEqual(oldestQueue.canGoDown, true);
const lastQueue = JSON.parse(JSON.stringify(api.queueListWindow(canonicalQueue, "26", 999, 21, 10)));
assert.deepStrictEqual(lastQueue.entries.map((item) => item.position), Array.from({ length: 21 }, (_, index) => index + 36));
assert.strictEqual(lastQueue.canGoDown, false, "down should disable at the last full queue window");
assert.strictEqual(lastQueue.entries.length, 21, "the final queue window should remain filled without empty slots");
assert.strictEqual(api.queueSceneAfter(canonicalQueue, "25").id, "26", "global Save & Next should resolve the following absolute queue scene");
assert.strictEqual(api.queueSceneAfter(canonicalQueue, "56"), null, "global Save & Next should stop at the queue boundary");
assert.strictEqual(api.queueWindowStartForScene(canonicalQueue, "36", 15, 21, 10), 15, "an Editing scene at the visible lower edge should not page early");
assert.strictEqual(api.queueWindowStartForScene(canonicalQueue, "37", 15, 21, 10), 25, "an Editing scene below the visible window should advance one page");
assert.strictEqual(api.queueWindowStartForScene(canonicalQueue, "1", 25, 21, 10), 0, "an Editing scene above the visible window should page backward far enough to reveal it");
assert.strictEqual(api.queueWindowStartForScene(canonicalQueue, "56", 15, 21, 10), 35, "automatic following should clamp to the final full queue window");
const shortcutMedia = {
  currentTime: 5,
  duration: 100,
  volume: 0.5,
  muted: false,
  loop: false,
  paused: true,
  play() { return Promise.resolve(); },
  pause() {},
};
const shortcutPlayer = {
  querySelector(selector) { return selector === "video" ? shortcutMedia : null; },
};
assert.strictEqual(api.applyPlayerShortcut({ key: "ArrowRight" }, shortcutPlayer), true);
assert.strictEqual(shortcutMedia.currentTime, 15);
assert.strictEqual(api.applyPlayerShortcut({ key: "ArrowLeft", ctrlKey: true }, shortcutPlayer), true);
assert.strictEqual(shortcutMedia.currentTime, 0);
shortcutMedia.currentTime = 20;
const seekFeedback = [];
const seekOptions = { seekStep: 7, onFeedback(message) { seekFeedback.push(message); } };
assert.strictEqual(api.applyPlayerShortcut({ key: "d" }, shortcutPlayer, seekOptions), true);
assert.strictEqual(shortcutMedia.currentTime, 27);
assert.strictEqual(api.applyPlayerShortcut({ key: "a" }, shortcutPlayer, seekOptions), true);
assert.strictEqual(shortcutMedia.currentTime, 20);
assert.deepStrictEqual(seekFeedback, ["+7s", "-7s"]);
assert.strictEqual(api.applyPlayerShortcut({ key: "m" }, shortcutPlayer), true);
assert.strictEqual(shortcutMedia.muted, true);
assert.strictEqual(api.applyPlayerShortcut({ key: "l", shiftKey: true }, shortcutPlayer), true);
assert.strictEqual(shortcutMedia.loop, true);
shortcutMedia.currentTime = 20;
assert.strictEqual(api.applyPlayerAction("seek_forward", shortcutPlayer, seekOptions), true);
assert.strictEqual(shortcutMedia.currentTime, 27);
assert.strictEqual(api.seekStepAdjustment({ key: "+", ctrlKey: true, shiftKey: true }), 1);
assert.strictEqual(api.seekStepAdjustment({ key: "-", ctrlKey: true }), -1);
assert.strictEqual(api.seekStepAdjustment({ key: "+" }), 0);
assert.strictEqual(api.clampSeekStep(0), 1);
assert.strictEqual(api.clampSeekStep(1), 1);
assert.strictEqual(api.clampSeekStep(61), 60);
assert.deepStrictEqual(
  JSON.parse(JSON.stringify(api.vocabularyFromScenes([
    { custom_fields: { r34_sex_acts_positions: '["Cowgirl","Custom Position"]', r34_ending_descriptors: '["Loop"]' } },
    { custom_fields: { r34_sex_acts_positions: '["Custom Position","Standing"]', r34_ending_descriptors: '["Custom Ending"]' } },
  ]))),
  { acts: ["Cowgirl", "Custom Position", "Standing"], endings: ["Loop", "Custom Ending"] },
);

assert.ok(source.includes("custom_fields: { partial: partial }"), "saves must use partial custom fields");
assert.ok(!source.includes("tag_ids:"), "descriptor review must not write Stash character tags");
assert.ok(source.includes("custom.remove = remove"), "undo must remove fields that were previously absent");
assert.ok(source.includes("scene-auto-tagger:descriptors-changed"), "save and undo must announce card badge updates");
assert.ok(source.includes("api.loadableComponents && api.loadableComponents.ScenePlayer"), "descriptor review should use Stash's native loadable ScenePlayer");
assert.ok(source.includes("api.register.route(REVIEW_ROUTE, DescriptorReviewPage)"), "native player review must run inside Stash's React route context");
assert.ok(source.includes('api.patch.before("MainNavBar.MenuItems"'), "Descriptor Review should register in Stash's native main toolbar");
assert.ok(source.includes('className: "nav-item col-4 col-sm-3 col-md-2 col-lg-auto sat-descriptor-review-nav"'), "Descriptor Review should use the native navigation item layout");
assert.ok(source.includes('h("span", null, "Descriptor Review")'), "the navigation item should retain the Descriptor Review label");
assert.ok(source.includes('"aria-label": "Descriptor Review. " + tooltip'), "the navigation item should expose its explanatory tooltip to assistive technology");
assert.ok(!source.includes("setupLauncher"), "the old floating scene-page launcher should be removed");
assert.ok(!cssSource.includes(".sat-descriptor-launch"), "the old fixed launcher styling should be removed");
assert.ok(cssSource.includes(".sat-descriptor-review-nav") && cssSource.includes("order: 998"), "Descriptor Review should be ordered at the end of the content navigation");
assert.ok(cssSource.includes(".stash-quick-tasks-nav") && cssSource.includes("order: 999"), "Tasks should remain immediately after Descriptor Review");
assert.ok(source.includes("sceneStreams { url mime_type label }"), "the detailed query should load native player stream options");
assert.ok(source.includes("paths { screenshot preview stream vtt sprite"), "the detailed query should load Stash player and storyboard paths");
assert.ok(source.includes("selectUsableStoryboardCues(parsed, props.vttUrl)"), "the quick overview should inspect Stash's VTT storyboard frames before selection");
assert.ok(source.includes('context.getImageData(0, 0, canvas.width, canvas.height)'), "storyboard crops should be evaluated from their actual pixels");
assert.ok(source.includes('darkRatio < 0.86'), "near-black overview frames should be rejected");
assert.ok(source.includes('"No usable overview frames found"'), "the UI should not backfill rejected blank frames");
assert.ok(source.includes('href: baseURL.replace(/\\/?$/, "/") + "scenes/" + detail.id'), "the overview title should link to the normal Stash scene page");
assert.ok(source.includes('title: "Open this scene\'s normal playback page"'), "the scene-title link should explain its destination");
assert.ok(source.includes('window.addEventListener("keydown", onKeyDown, true)'), "review shortcuts should be captured regardless of the focused review control");
assert.ok(source.includes('if (isTextEntryTarget(event.target))'), "global shortcuts should be bypassed while a text-entry control has focus");
assert.ok(source.includes('var descriptorSortModeState = React.useState("similar")'), "descriptor tag lists should default to one shared similar sorting mode");
assert.ok(source.includes('sortMode: descriptorSortMode, onSortModeChange: setDescriptorSortMode'), "both descriptor tag lists should share the same sort state");
assert.ok(source.includes('value: "reverse_alphabetical"'), "descriptor tag lists should offer reverse alphabetical sorting");
assert.ok(source.includes('applyReviewPlayerShortcut(event, player, { seekStep: preciseSeekStep'), "review shortcuts should control Stash's native media element");
assert.ok(source.includes('media.currentTime = Math.max'), "review shortcuts should seek directly and reliably");
assert.ok(!source.includes('player.contains(event.target)'), "A and D shortcuts should also work while focus is inside the native player");
assert.ok(source.includes('className: "sat-descriptor-seek-feedback"'), "seek actions should render visible player feedback");
assert.ok(source.includes('media.addEventListener("seeking", onSeeking)'), "timeline and scrubber seeks should also show feedback");
assert.ok(source.includes('"Seek step: " + nextStep + "s"'), "seek-step adjustments should report the new interval");
assert.ok(source.includes('scene-auto-tagger:descriptor-seek-step:v1'), "the adjustable A and D seek interval should persist");
assert.ok(source.includes('scene-auto-tagger:descriptor-keybinds:v1'), "custom keybindings should persist");
assert.ok(source.includes('className: "sat-descriptor-keybind-panel"'), "the sidebar should include the shortcut configuration panel");
assert.ok(source.includes('recording ? "Press keys..." : binding'), "binding buttons should visibly enter capture mode");
assert.ok(source.includes('capturedKey === "Backspace" || capturedKey === "Delete"'), "captured shortcuts should support clearing a binding");
assert.ok(source.includes('displacedActionId'), "conflicting shortcuts should be resolved explicitly");
assert.ok(source.includes('actionId === "review_save"'), "the global dispatcher should support Save & Next");
assert.ok(source.includes('actionId === "review_undo"'), "the global dispatcher should support Undo Last Save");
assert.ok(source.includes('onPrevious: goPrevious'), "the native player Previous control should use session history");
assert.ok(source.includes('index <= 0 && !previousScenes.length'), "the Previous button should enable when a saved scene exists in session history");
assert.ok(source.includes('existing.filter(function (scene) { return String(scene.id) !== String(current.id); }).concat([current])'), "successful saves should retain navigation history without duplicates");
assert.ok(source.includes('id title updated_at custom_fields paths { stream screenshot preview }'), "history discovery should load timestamps and thumbnail paths");
assert.ok(source.includes('className: "sat-descriptor-utility-panel"'), "keyboard bindings and history should share one paged sidebar region");
assert.ok(source.includes('historyVisible ? "Scene Queue & History" : "Keyboard Shortcuts"'), "left and right controls should swap the sidebar pages");
assert.ok(source.includes('var utilityPageState = React.useState(1)'), "Scene Queue & History should be the default sidebar page");
assert.ok(source.includes('queueListWindow(props.scenes, props.progressScene && props.progressScene.id, props.windowStart, 21, 10)'), "queue history should render one continuous 21-scene window around overall progress");
assert.ok(source.includes('title: "Scroll up 10 scenes"'), "the upper control should scroll backward through the queue");
assert.ok(source.includes('title: "Scroll down 10 scenes"'), "the lower control should scroll forward through the queue");
assert.ok(source.includes('props.onWindowStartChange(pageData.nextStart, event.currentTarget)'), "queue paging should retain the clicked arrow as a scroll anchor");
assert.ok(source.includes('React.useLayoutEffect(function ()') && source.includes('queueScrollRestore.current'), "queue scroll restoration should run immediately after the list layout changes");
assert.ok(source.includes('item.element.scrollTop = item.scrollTop'), "queue paging should restore every scrollable ancestor");
assert.ok(source.includes('saved.anchor.focus({ preventScroll: true })'), "the queue arrow should retain focus without triggering another browser scroll");
assert.ok(source.includes('if (saved.focusAnchor)'), "automatic queue following should preserve the active editor control instead of focusing an arrow");
assert.ok(source.includes('Math.min(window.innerHeight, controls.getBoundingClientRect().bottom)'), "queue height should stop at the visible sidebar boundary");
assert.ok(source.includes('list.style.height = Math.max(96, available) + "px"'), "queue height should consume the exact remaining viewport space");
assert.ok(source.includes('controls.scrollTop += 96 - available'), "the queue footer should be brought back into view when editor content leaves too little list space");
assert.ok(source.includes('controls.addEventListener("scroll", scheduleResize'), "queue height should follow outer-sidebar scrolling without overflowing the viewport");
assert.ok(source.includes('list.scrollTop + rowRect.top - listRect.top - Math.max(0, (list.clientHeight - rowRect.height) / 2)'), "the selected editing row should center inside the queue's own viewport using the correct scroll ancestor");
assert.ok(source.includes('props.editingScene && props.editingScene.id, props.windowStart'), "Editing should recenter after an automatic queue page change");
assert.ok(cssSource.includes('.sat-descriptor-history-list.is-queue') && cssSource.includes('overflow-y: auto'), "queue rows should scroll internally while paging arrows remain visible");
assert.ok(source.includes('className: "sat-descriptor-history-item"'), "history entries should be selectable scene rows");
assert.ok(source.includes('src: screenshot'), "history entries should show Stash screenshot thumbnails");
assert.ok(source.includes('"Queue " + props.position + " / " + props.total'), "every queue row should print its absolute queue position");
assert.ok(source.includes('queueWindow.pendingCount + " pending"'), "the top-right pending count should use canonical scene statuses");
assert.ok(source.includes('className: "sat-descriptor-history-list is-queue"'), "processed, current, and pending scenes should share one continuous ordered list");
assert.ok(!source.includes('sat-descriptor-history-slot'), "the queue should not render empty placeholder slots");
assert.ok(cssSource.includes('height: 66px'), "queue rows should retain a stable height while scrolling");
assert.ok(source.includes('stateLabel: isEditing ? "Editing" : processed ? "Processed" : "Pending"'), "the selected row should identify itself as Editing instead of Current");
assert.ok(source.includes('props.progress && h("span", { className: "sat-descriptor-history-progress-badge" }, "Progress")'), "overall queue progress should retain a separate visible indicator");
assert.ok(source.includes('progressScene: progressScene') && source.includes('editingScene: current'), "queue progress and the selected editing scene should use separate state inputs");
assert.ok(source.includes('setStatus("Selected queue scene " + scene.id + " for editing.")'), "processed and pending rows should share one non-mutating editing selection path");
assert.ok(source.includes('var nextAbsoluteScene = editingAwayFromProgress ? queueSceneAfter(allQueueScenes, current.id) : null'), "Save & Next should advance from the edited scene using canonical queue order");
assert.ok(source.includes('function followEditingScene(scene)') && source.includes('followEditingScene(nextTarget)'), "historical Save & Next should explicitly move the queue window to its next editing scene");
assert.ok(source.includes('followEditingScene(nextScenes[nextIndex])'), "ordinary Save & Next should explicitly move the queue window to its next scene");
assert.ok(source.includes('queueWindowStartForScene(allQueueScenes, current.id, currentStart, 21, 10)'), "the visible queue window should automatically follow Editing across page boundaries");
assert.ok(source.includes('setQueueWindowStart(function (currentStart)'), "automatic queue following should update state even while the queue panel is unmounted or rerendering");
assert.ok(source.includes('centerEditingRow();'), "dynamic queue resizing should keep the selected Editing row visible");
assert.ok(source.includes('"v" + UI_VERSION'), "the review header should expose its running UI version for deployment verification");
assert.ok(source.includes('"data-stash-vocabulary-preserve": "true"'), "descriptor controls should opt out of visual category-word rewriting");
assert.ok(source.includes('" Editing next queue scene " + nextTarget.id + "."'), "historical saves should report the next absolute queue scene loaded for editing");
assert.ok(source.includes('sceneId: progressScene.id'), "persisted review state should follow overall progress instead of the temporary editing scene");
assert.ok(source.includes('activeSceneId: String(item.sceneId)') && source.includes('activeInserted: isProcessedScene'), "Undo should restore the prior editing row without leaving the advanced temporary row behind");
assert.ok(cssSource.includes('#65cdb8') && cssSource.includes('#e0b44c'), "Progress and Editing should use visibly different teal and gold highlights");
assert.ok(source.includes('draftSelections.current[String(current.id)] = { acts: acts.slice(), endings: endings.slice() }'), "leaving for history should preserve unsaved descriptor selections");
assert.ok(source.includes('setStatus("Returned to the current queue scene.")'), "the progress row should provide a clear return action while another scene is being edited");
assert.ok(source.includes('nextScenes = nextScenes.filter(function (item) { return String(item.id) !== String(navigation.activeSceneId); })'), "opening another history item should replace the temporary history scene instead of accumulating rows");
assert.ok(source.includes('scene-auto-tagger:descriptor-vocabulary:v1'), "custom descriptor values should persist across review sessions");
assert.ok(source.includes('descriptorVocabularyFromScenes(allScenes)'), "saved descriptor values should be learned from all Rule34 scenes");
assert.ok(source.includes('props.onAddValue(value)'), "new values should be promoted immediately into the shared picker vocabulary");

const badgeWindow = {};
const badgeContext = {
  console,
  window: badgeWindow,
  document: {
    readyState: "loading",
    querySelector() { return null; },
    addEventListener() {},
  },
  MutationObserver: function () { this.observe = function () {}; },
  fetch() { throw new Error("Network access is not expected in badge verification"); },
  setTimeout,
  clearTimeout,
};
vm.createContext(badgeContext);
vm.runInContext(badgeSource, badgeContext);
const badges = badgeWindow.SceneDescriptorCardBadges;
assert.ok(badges, "scene card badge API should be exposed for verification");
const summary = JSON.parse(JSON.stringify(badges.summarize({
  r34_sex_acts_positions: '["Blowjob","Reverse Cowgirl","Blowjob"]',
  r34_ending_descriptors: '["Swallow","Creampie"]',
})));
assert.deepStrictEqual(summary, {
  acts: ["Blowjob", "Reverse Cowgirl"],
  endings: ["Swallow", "Creampie"],
  count: 4,
});
assert.strictEqual(
  badges.tooltip(summary),
  "4 scene descriptors\nSex Acts & Positions: Blowjob, Reverse Cowgirl\nEndings: Swallow, Creampie",
);
assert.ok(badgeSource.includes("findScenes(ids: $ids"), "visible scene custom fields should load in a batch");
assert.ok(badgeSource.includes(".smv-card-variant-menu"), "descriptor badges should align with variant counts when present");
assert.ok(badgeSource.includes('document.createElement("button")'), "descriptor counts should be clickable buttons");
assert.ok(badgeSource.includes('popover.setAttribute("role", "dialog")'), "clicking a badge should open an accessible descriptor list");
assert.ok(badgeSource.includes('appendDescriptorSection(popover, "Sex Acts & Positions"'), "the list should separate acts and positions");
assert.ok(badgeSource.includes('appendDescriptorSection(popover, "Endings"'), "the list should separate endings");

const browserWindow = {};
const browserContext = {
  console,
  window: browserWindow,
  document: {
    readyState: "loading",
    querySelector() { return null; },
    addEventListener() {},
  },
  MutationObserver: function () { this.observe = function () {}; },
  fetch() { throw new Error("Network access is not expected in descriptor browser verification"); },
  URLSearchParams,
  URL,
  setTimeout,
  clearTimeout,
};
vm.createContext(browserContext);
vm.runInContext(browserSource, browserContext);
const browser = browserWindow.SceneDescriptorBrowser;
assert.ok(browser, "descriptor browser API should be exposed for verification");
const descriptorIndex = JSON.parse(JSON.stringify(browser.aggregateScenes([
  { custom_fields: { r34_sex_acts_positions: '["Blowjob","Blowjob","Cowgirl"]', r34_ending_descriptors: '["Swallow"]' } },
  { custom_fields: { r34_sex_acts_positions: '["Blowjob"]', r34_ending_descriptors: '["Creampie"]' } },
  { custom_fields: {} },
])));
assert.deepStrictEqual(descriptorIndex, {
  acts: [{ name: "Blowjob", count: 2 }, { name: "Cowgirl", count: 1 }],
  endings: [{ name: "Creampie", count: 1 }, { name: "Swallow", count: 1 }],
  taggedScenes: 2,
  totalScenes: 3,
});
const sceneFilter = JSON.parse(JSON.stringify(browser.matchingSceneFilter("r34_sex_acts_positions", "Blowjob")));
assert.deepStrictEqual(sceneFilter, {
  custom_fields: [{ field: "r34_sex_acts_positions", value: ["Blowjob"], modifier: "INCLUDES" }],
});
const combinedSceneFilter = JSON.parse(JSON.stringify(browser.matchingSceneFilters([
  { field: "r34_sex_acts_positions", name: "Blowjob" },
  { field: "r34_ending_descriptors", name: "Creampie" },
])));
assert.deepStrictEqual(combinedSceneFilter, {
  custom_fields: [
    { field: "r34_sex_acts_positions", value: ["Blowjob"], modifier: "INCLUDES" },
    { field: "r34_ending_descriptors", value: ["Creampie"], modifier: "INCLUDES" },
  ],
});
assert.strictEqual(
  browser.selectionPath({ field: "r34_sex_acts_positions", name: "Reverse Cowgirl" }),
  "/plugins/scene-descriptors?field=r34_sex_acts_positions&value=Reverse+Cowgirl",
);
assert.strictEqual(
  browser.selectionsPath([
    { field: "r34_sex_acts_positions", name: "Blowjob" },
    { field: "r34_ending_descriptors", name: "Creampie" },
  ]),
  "/plugins/scene-descriptors?field=r34_sex_acts_positions&value=Blowjob&field=r34_ending_descriptors&value=Creampie",
);
assert.deepStrictEqual(JSON.parse(JSON.stringify(browser.selectionsFromQuery("?field=r34_sex_acts_positions&value=Blowjob&field=r34_ending_descriptors&value=Creampie"))), [
  { field: "r34_sex_acts_positions", name: "Blowjob", count: 0, category: "Sex Acts & Positions" },
  { field: "r34_ending_descriptors", name: "Creampie", count: 0, category: "Endings" },
]);
assert.ok(browserSource.includes("api.register.route(ROUTE, DescriptorBrowserPage)"), "the descriptor browser should register a Stash route");
assert.ok(browserSource.includes('pathname === "/tags"'), "the navigation entry should anchor beside Characters/Tags");
assert.ok(browserSource.includes("wrapper.nextSibling"), "the navigation entry should be inserted directly after Characters");
assert.ok(browserSource.includes("api.components.SceneCard()"), "filtered results should use native Stash scene cards");
assert.ok(browserSource.includes("loadMatchingScenesForSelections(selections, page, perPage)"), "descriptor selections should load matching scenes on the page");
assert.ok(browserSource.includes('className: "sat-descriptor-browser-value-add"'), "each descriptor row should expose a separate add control");
assert.ok(browserSource.includes('onClick: function () { props.onSelect(descriptor); }'), "the main descriptor button should replace the current search");
assert.ok(browserSource.includes('onClick: function () { props.onAdd(descriptor); }'), "the add control should preserve the existing selections");
assert.ok(browserSource.includes('title: "Clear all selected descriptors"'), "the selected descriptor summary should provide a clear action");
assert.ok(cssSource.includes('.sat-descriptor-browser-value:hover .sat-descriptor-browser-value-add'), "the add control should appear when its descriptor row is hovered");
assert.ok(cssSource.includes("max-width: 2200px"), "the descriptor browser should use substantially more wide-screen space");
assert.ok(cssSource.includes("grid-template-columns: clamp(280px, 18vw, 380px) minmax(0, 1fr)"), "the descriptor list should retain a bounded sidebar while results receive remaining width");
assert.ok(cssSource.includes("repeat(auto-fill, minmax(240px, 1fr))"), "the result grid should add scene-card columns as width becomes available");
assert.ok(cssSource.includes(".sat-descriptor-browser-workspace { grid-template-columns: 1fr; }"), "the descriptor browser should retain its stacked small-screen layout");
assert.ok(!browserSource.includes('return "/scenes?"'), "descriptor selection must not redirect to the generic Scenes page");

console.log("scene descriptor review verification passed");
