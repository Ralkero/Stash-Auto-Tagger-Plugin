// Read-only, explicit subset of the owner's existing Character rules.
// Intentionally does NOT call runtime alias inference, learning or configuration
// loaders. Rootless/unregistered tags and indirect ancestry remain unknown.
function validId(v) { return typeof v === "string" && /^[1-9][0-9]{0,15}$/.test(v); }
function classify(tag) {
  if (!tag || !validId(tag.id) || typeof tag.name !== "string" ||
      typeof tag.ignore_auto_tag !== "boolean" || !Array.isArray(tag.parents) ||
      tag.parents.some(function(p) { return !p || !validId(p.id) || typeof p.name !== "string"; }))
    return "unknown";
  // Opting out of inference does not assert that this is a non-Character.
  if (tag.ignore_auto_tag) return "unknown";
  var excluded = !!NON_CHARACTER_TAG_NAMES[normalize(tag.name)] ||
    normalize(tag.name) === normalize(DEFAULT_CONFIG.characterParentTag);
  var positive = isCurrentCharacterTag(tag, DEFAULT_CONFIG, EMBEDDED_ALIASES);
  var explicitParent = tagHasParentNamed(tag, DEFAULT_CONFIG.characterParentTag);
  var otherParent = tag.parents.some(function(p) {
    return normalize(p.name) !== normalize(DEFAULT_CONFIG.characterParentTag);
  });
  // Conflicting parent categories or positive/exclusion rules cannot prove absence.
  if (otherParent || (positive && excluded)) return "unknown";
  if (positive) return explicitParent ? "character-parent" : "registered-character";
  return excluded ? "owner-excluded" : "unknown";
}
function summary(scene, requestedId) {
  if (!scene) return { sceneId: requestedId, status: "not_found" };
  if (String(scene.id) !== requestedId || typeof scene.updated_at !== "string" ||
      !Number.isFinite(Date.parse(scene.updated_at)) || !Array.isArray(scene.tags))
    return { sceneId: requestedId, status: "unavailable", reason: "invalid_scene" };
  var result = { sceneId: requestedId, status: "available", updatedAt: scene.updated_at,
    presence: "unknown", completeness: "partial", characterTagIds: [],
    characterCount: 0, nonCharacterCount: 0, unclassifiedCount: 0,
    assignedTagCount: scene.tags.length, evidence: { parent: 0, registered: 0 },
    truncated: scene.tags.length > 100,
    unclassifiedTags: [], unclassifiedDetailsTruncated: false };
  // A bounded response never silently drops unknown assignments.
  if (result.truncated) {
    result.unclassifiedCount = scene.tags.length;
    result.unclassifiedDetailsTruncated = true;
    return result;
  }
  var seen = {};
  if (scene.tags.some(function(t) {
    if (!t || !validId(t.id) || seen[t.id]) return true;
    seen[t.id] = true; return false;
  })) {
    result.unclassifiedCount = scene.tags.length;
    result.unclassifiedDetailsTruncated = true;
    return result;
  }
  scene.tags.forEach(function(tag) {
    var kind = classify(tag);
    if (kind === "character-parent" || kind === "registered-character") {
      result.characterTagIds.push(tag.id);
      result.evidence[kind === "character-parent" ? "parent" : "registered"]++;
    } else if (kind === "owner-excluded") result.nonCharacterCount++;
    else {
      result.unclassifiedCount++;
      if (result.unclassifiedTags.length < 4) result.unclassifiedTags.push({
        id: tag.id, name: typeof tag.name === "string" ? tag.name.slice(0,120) : "",
        nameTruncated: typeof tag.name === "string" && tag.name.length > 120,
        reason: explainUnknown(tag)
      });
    }
  });
  result.characterCount = result.characterTagIds.length;
  result.presence = result.characterCount ? "present" : result.unclassifiedCount ? "unknown" : "absent";
  result.completeness = result.unclassifiedCount ? "partial" : "complete";
  result.unclassifiedDetailsTruncated = result.unclassifiedTags.length < result.unclassifiedCount;
  return result;
}
// Explains only the unchanged classifier's unknown branches. Never reclassifies
// tags or treats a conflicting rule/hierarchy as proof of incorrect metadata.
function explainUnknown(tag) {
  if (typeof tag.name !== "string" || typeof tag.ignore_auto_tag !== "boolean" ||
      !Array.isArray(tag.parents) || tag.parents.some(function(p) {
        return !p || !validId(p.id) || typeof p.name !== "string";
      })) return "invalid-reference";
  if (tag.ignore_auto_tag) return "ignored";
  var explicitParent = tagHasParentNamed(tag, DEFAULT_CONFIG.characterParentTag);
  var otherParent = tag.parents.some(function(p) {
    return normalize(p.name) !== normalize(DEFAULT_CONFIG.characterParentTag);
  });
  if (otherParent) return explicitParent ? "conflicting-parents" : "other-parent";
  var excluded = !!NON_CHARACTER_TAG_NAMES[normalize(tag.name)] ||
    normalize(tag.name) === normalize(DEFAULT_CONFIG.characterParentTag);
  if (isCurrentCharacterTag(tag, DEFAULT_CONFIG, EMBEDDED_ALIASES) && excluded)
    return "conflicting-rules";
  return "unregistered";
}
function run(args, runtime) {
  if (!args || typeof args !== "object" || Array.isArray(args) ||
      Object.keys(args).some(function(k) { return ["mode","kind","sceneIds","tagIds"].indexOf(k) < 0; }))
    throw Error("CHARACTER_IDENTITY_INVALID_ARGUMENT");
  var result = { apiVersion: 1, owner: "scene-auto-tagger", ownerVersion: "0.9.29",
    readOnly: true, observedAt: new Date().toISOString(),
    authority: "explicit-character-rules-v1", taxonomyComplete: false,
    definition: "Existing direct Character parent / builtin canonical Character registry; explicit owner exclusions. Other, ignored, conflicting and indirect tags remain unknown.",
    maxScenes: 20, maxTagsPerScene: 100, detailSchema: 1, maxUnclassifiedDetails: 4 };
  if (args.kind === "capabilities") {
    if (args.sceneIds !== undefined || args.tagIds !== undefined) throw Error("CHARACTER_IDENTITY_INVALID_ARGUMENT");
    result.tagDetailSchema = 1; result.maxTagIds = 50;
    result.sceneTagPolicy = {schema:1, blockedNewAssignments:SCENE_NON_CHARACTER_TAGS};
    return result;
  }
  // Bounded distinct-identity projection for library audits. Uses the unchanged
  // classifier; does not initialize configuration, infer aliases or write tags.
  if (args.kind === "tags") {
    if (args.sceneIds !== undefined || !Array.isArray(args.tagIds) || !args.tagIds.length ||
        args.tagIds.length > 50 || !args.tagIds.every(validId) ||
        args.tagIds.some(function(v,i,a){return a.indexOf(v)!==i;}))
      throw Error("CHARACTER_IDENTITY_INVALID_IDS");
    var tv = {}, td = [], tq = [];
    args.tagIds.forEach(function(v,i){tv["id"+i]=v;td.push("$id"+i+":ID!");
      tq.push("t"+i+":findTag(id:$id"+i+"){id name ignore_auto_tag parents{id name}}");});
    var tags = doGraphQL("query("+td.join(",")+"){"+tq.join(" ")+"}",tv,runtime,"CharacterTagIdentityRead");
    result.tagDetailSchema = 1;
    result.sceneTagPolicy = {schema:1, blockedNewAssignments:SCENE_NON_CHARACTER_TAGS};
    result.tags = args.tagIds.map(function(v,i){
      var t=tags["t"+i];
      if(!t || String(t.id)!==v) return {id:v,status:"unavailable"};
      var c=classify(t);
      // Bind classification to the exact bounded native evidence read here.
      // The caller rejects a native/owner read race instead of guessing.
      if(typeof t.name!=="string" || t.name.length>500 || !Array.isArray(t.parents) ||
          t.parents.length>100 || t.parents.some(function(p){return !p || typeof p.name!=="string" || p.name.length>500;}))
        return {id:v,status:"unavailable"};
      return {id:v,status:"available",classification:c,reason:c==="unknown"?explainUnknown(t):c,
        evidence:{id:t.id,name:t.name,ignore_auto_tag:t.ignore_auto_tag,parents:t.parents}};
    });
    return result;
  }
  if (args.tagIds !== undefined) throw Error("CHARACTER_IDENTITY_INVALID_ARGUMENT");
  if (args.kind !== "scenes" || !Array.isArray(args.sceneIds) || !args.sceneIds.length ||
      args.sceneIds.length > 20 || !args.sceneIds.every(validId))
    throw Error("CHARACTER_IDENTITY_INVALID_IDS");
  var ids = args.sceneIds.filter(function(id, i, list) { return list.indexOf(id) === i; });
  var variables = {}, definitions = [], queries = [];
  ids.forEach(function(id, i) {
    variables["id" + i] = id; definitions.push("$id" + i + ":ID!");
    queries.push("s" + i + ":findScene(id:$id" + i + "){id updated_at tags{id name ignore_auto_tag parents{id name}}}");
  });
  var data = doGraphQL("query(" + definitions.join(",") + "){" + queries.join(" ") + "}", variables, runtime, "CharacterIdentityRead");
  result.scenes = ids.map(function(id, i) {
    return Object.prototype.hasOwnProperty.call(data, "s" + i)
      ? summary(data["s" + i], id)
      : { sceneId: id, status: "unavailable", reason: "missing_response" };
  });
  return result;
}
return { run: run, classify: classify, summary: summary };
