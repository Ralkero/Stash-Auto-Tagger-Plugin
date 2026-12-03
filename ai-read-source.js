// Body of the generated owner module. No inference, writes, learning or localStorage.
function validId(value) { return typeof value === "string" && /^[1-9][0-9]{0,15}$/.test(value); }
function summary(scene) {
  if (!scene) return null;
  var fields = scene.custom_fields || {};
  var rawStatus = fields[FIELD_STATUS];
  var status = typeof rawStatus === "string" ? rawStatus : null;
  return {
    sceneId: String(scene.id), updatedAt: scene.updated_at,
    eligible: isRule34Scene(scene), processed: isProcessedScene(scene),
    needsDescriptorReview: isRule34Scene(scene) && !isProcessedScene(scene),
    persistedStatus: status, statusEvidence: rawStatus == null ? "missing" : "persisted",
    descriptors: { acts: readList(fields, FIELD_ACTS).slice(0, 100), endings: readList(fields, FIELD_ENDINGS).slice(0, 100) },
    descriptorsTruncated: readList(fields, FIELD_ACTS).length > 100 || readList(fields, FIELD_ENDINGS).length > 100,
    autoTaggerNeedsReview: (scene.tags || []).some(function (t) { return String(t.name).toLowerCase() === "needs review"; }),
    autoTaggerCompletion: "unknown",
    reviewProgress: "browser-only"
  };
}
function run(args, runtime) {
  var allowed = ["mode", "kind", "sceneIds", "page", "limit"];
  Object.keys(args).forEach(function (k) { if (allowed.indexOf(k) < 0) throw Error("AI_READ_INVALID_ARGUMENT"); });
  var result = { apiVersion: 1, owner: "scene-auto-tagger", ownerVersion: "0.9.29", readOnly: true,
    source: "persisted scene custom fields; owner-derived eligibility", observedAt: new Date().toISOString(),
    categories: [{ id: "acts", name: "Sex Acts & Positions" }, { id: "endings", name: "Endings" }] };
  if (args.kind === "capabilities") return result;
  var fields = "id updated_at custom_fields files{path} tags{id name}";
  if (args.kind === "scenes") {
    var ids = args.sceneIds;
    if (!Array.isArray(ids) || !ids.length || ids.length > 20 || !ids.every(validId) || uniq(ids).length !== ids.length) throw Error("AI_READ_INVALID_IDS");
    var variables = {}, definitions = [], queries = [];
    ids.forEach(function (id, i) { variables["id" + i] = id; definitions.push("$id" + i + ":ID!"); queries.push("s" + i + ":findScene(id:$id" + i + "){" + fields + "}"); });
    var data = doGraphQL("query(" + definitions.join(",") + "){" + queries.join(" ") + "}", variables, runtime, "AIReadDescriptors");
    result.scenes = ids.map(function (id, i) { return summary(data["s" + i]) || { sceneId: id, status: "not_found" }; });
    return result;
  }
  if (args.kind !== "pending") throw Error("AI_READ_INVALID_KIND");
  // Stash's Map operation bridge presents numeric arguments as numeric strings.
  var page = args.page == null ? 1 : Number(args.page), limit = args.limit == null ? 20 : Number(args.limit);
  if (!Number.isInteger(page) || page < 1 || page > 10000 || !Number.isInteger(limit) || limit < 1 || limit > 30) throw Error("AI_READ_INVALID_PAGE");
  var found = doGraphQL("query($filter:FindFilterType){findScenes(filter:$filter){count scenes{" + fields + "}}}", { filter: { page: page, per_page: limit, sort: "id", direction: "ASC" } }, runtime, "AIReadDescriptorPage").findScenes;
  result.scenes = found.scenes.map(summary).filter(function (s) { return s.needsDescriptorReview; });
  result.page = page; result.limit = limit; result.scanned = found.scenes.length;
  result.candidateCount = found.count; result.matchingCount = null;
  result.hasMore = page * limit < found.count;
  result.completeness = "candidate-page-only";
  result.note = "Owner eligibility evaluated only on this ID-sorted page. Missing review state is pending in the owner workflow, not proof Auto-Tagger failed or completed. No full-library backlog count.";
  return result;
}
return { run: run, summary: summary };
