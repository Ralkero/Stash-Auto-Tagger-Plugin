// Owner-controlled policy v1. No network, model output, learned rules or taxonomy
// parent can confer eligibility. Seed evidence: explicit user policy examples.
// Registry changes require source review; no runtime registry mutation API exists.
// verifiedRegistry is embedded from identity-registry.json by build-ai-read.cjs.
// Source URLs are provenance only: the deployed plugin never fetches them.
function normalizeIdentity(value) {
  return String(value || '').normalize('NFKC').toLowerCase()
    // Avoid Unicode property escapes: Stash's embedded engine accepts them but
    // does not implement the same matching semantics as Node. Preserve Unicode
    // letters conservatively; unsupported spellings therefore fail closed.
    .replace(/[\s_\-\u2010-\u2015\u2018-\u201f]+/g, ' ').replace(/[^a-z0-9\u0080-\uffff ]/g, ' ')
    .replace(/\s+/g, ' ').trim();
}
const records = [
  ['Mercy','female'], ['Widowmaker','female'], ['Tifa Lockhart','female'],
  ['Aerith Gainsborough','female'], ['Kiriko','female'], ['Wonder Woman','female'],
  ['Supergirl','female'], ['Batgirl','female'], ['Chainsaw Man','male'],
  ['Spider-Man','male'], ['Iron Man','male'], ['Batman','male'],
  ['Superman','male'], ['Hellboy','male'], ['Reinhardt','male'], ['Baymax','genderless']
].map(function(r) { return { canonical: r[0], aliases: [], category: 'character',
  gender: r[1], evidence: 'reviewed-policy-examples-v1' }; }).concat(
  ['Overwatch','Soul Calibur','Stellar Blade','Resident Evil','Street Fighter',
   'League of Legends','Elden Ring','Dead or Alive'].map(function(name) {
    return { canonical:name, aliases:[], category:'franchise', evidence:'reviewed-policy-examples-v1' };
  })
).concat(verifiedRegistry.records.map(function(r) {
  return {...r, evidence:'reviewed-public-registry-' + verifiedRegistry.revision,
    registryRevision:verifiedRegistry.revision};
}));
function genderSignal(name) {
  const n = normalizeIdentity(name), tokens = n.split(' ');
  const male = tokens.some(t => ['man','boy','sir','mister'].includes(t)) ||
    ['batman','superman','hellboy'].includes(n);
  const female = tokens.some(t => ['woman','girl','lady'].includes(t)) ||
    ['supergirl','batgirl'].includes(n);
  return male && female ? 'conflict' : male ? 'male' : female ? 'female' : null;
}
function result(status, reason, record) {
  const message = status === 'eligible' ? 'Verified female identity. Assignment also requires evidence in this scene.' :
    reason === 'unresolved-scene-association' ? 'This identity was not verified in the scene title or filename.' :
    reason === 'unresolved-conflicting-evidence' ? 'Identity information and established name signals conflict. Review is needed.' :
    reason === 'unresolved-alias-collision' ? 'This name resolves to more than one identity or Tag. Review is needed.' :
    reason === 'unresolved-gender' ? 'Female identity has not been verified.' :
    status === 'ineligible' && record && record.category === 'franchise' ? 'This is a Franchise, not an individual Character.' :
    status === 'ineligible' ? 'This identity does not meet the female-only identity policy.' :
    'Identity eligibility could not be verified. No automatic assignment is permitted; this is not proof of incorrect metadata.';
  return {status, reason, policyVersion:1, canonical:record ? record.canonical : null,
    category:record ? record.category : null, gender:record ? record.gender || null : null,
    evidence:record ? record.evidence : null,
    evidenceSources:record && record.sources ? record.sources.slice() : [],
    registryRevision:record ? record.registryRevision || null : null, message,
    associationRequirement: record ? record.associationMode || 'exact-phrase' : null,
    decisionSource: record ? record.decisionSource || null : null};
}
function resolve(tag, registry) {
  if (!tag || typeof tag.name !== 'string') return [];
  if (!registry && typeof localReview !== 'undefined') {
    const bound = localReview.records.filter(r => r.tagId === String(tag.id));
    // A reviewed native binding never falls through to broad name inference.
    if (bound.length) return bound.filter(r => r.nativeName === tag.name);
  }
  return (registry || records).filter(r =>
    [r.canonical].concat(r.aliases || []).some(n => normalizeIdentity(n) === normalizeIdentity(tag.name)) &&
    (!r.tagId || String(r.tagId) === String(tag.id)));
}
function classify(tag, registry) {
  const matches = resolve(tag, registry);
  if (!matches.length) return result('unresolved','unresolved-identity');
  if (matches.length !== 1) return result('unresolved','unresolved-alias-collision');
  const r = matches[0];
  if (r.eligibilityHold) return result('unresolved', r.eligibilityHold, r);
  if (r.canonical === 'Chainsaw Man' && (tag.parents || []).some(p =>
      normalizeIdentity(p.name) === 'franchises'))
    return result('ineligible','ineligible-franchise',{...r,category:'franchise',gender:null});
  if (!r.evidence) return result('unresolved','unresolved-identity',r);
  const approvedSpecial = ['fictional-mascot','fictional-avatar','collective','shared-mantle','female-form'].includes(r.category) && r.policyApproval === true;
  if (!['character','adult-performer'].includes(r.category) && !approvedSpecial)
    return result('ineligible','ineligible-' + r.category,r);
  if (r.category === 'adult-performer' && r.adultVerified !== true)
    return result('unresolved','unresolved-adult-performer',r);
  const signals = [r.canonical].concat(r.aliases || []).map(genderSignal).filter(Boolean);
  if (signals.includes('conflict') || (signals.includes('male') && signals.includes('female')) ||
      (r.gender === 'female' && signals.includes('male')) ||
      (r.gender === 'male' && signals.includes('female')))
    return result('unresolved','unresolved-conflicting-evidence',r);
  const gender = r.gender || (signals.includes('male') ? 'male' : null);
  if (!gender || gender === 'unknown') return result('unresolved','unresolved-gender',r);
  if (gender !== 'female') return result('ineligible','ineligible-' + gender + '-' + r.category,r);
  if (tag.ignore_auto_tag) return result('unresolved','unresolved-ignored',r);
  if ((tag.parents || []).some(p => normalizeIdentity(p.name) !== 'characters'))
    return result('unresolved','unresolved-conflicting-taxonomy',r);
  return result('eligible','eligible-known-female-' + r.category,r);
}
// Folders, details, Studio and Author never establish scene presence. An exact
// bounded identity phrase in title/basename is required in addition to eligibility.
function foldKey(value) {
  return String(value || '').normalize('NFKD').replace(/[\u0300-\u036f]/g, '').toLowerCase()
    .replace(/^the\s+/, '').replace(/[^a-z0-9]+/g, '');
}
// Franchise labels differ between folders and reviewed records ("Final Fantasy"
// vs "Final Fantasy VII", "DC Comics" vs "DC / Teen Titans"). Mixed labels never match.
function franchisesMatch(a, b) {
  const split = function(v) { return String(v || '').split('/').map(foldKey)
    .filter(function(k) { return k.length >= 2 && k.indexOf('mixed') !== 0; }); };
  const A = split(a), B = split(b);
  return A.some(function(x) { return B.some(function(y) {
    return x === y || y.indexOf(x) === 0 || x.indexOf(y) === 0; }); });
}
function sceneFranchise(scene) {
  const files = (scene && scene.files) || [];
  for (let i = 0; i < files.length; i++) {
    const parts = String((files[i] && files[i].path) || '').split(/[\\/]/).filter(Boolean);
    for (let j = 0; j < parts.length - 2; j++) {
      const n = normalizeIdentity(parts[j]);
      if (n === 'rule34' || n === 'rule34 pictures') return parts[j + 1];
    }
  }
  return '';
}
const SHORT_FORM_STOP = ['the','a','an','princess','queen','king','lady','lord','miss','mr','mrs','ms','dr','doctor',
  'captain','commander','sister','mother','aunt','female','male','little','big','girl','woman','black','white','dark',
  'red','blue','green','pink','fire','ice','mad','one','super','power','star','night','moon','sun'];
function plainName(value) { return normalizeIdentity(String(value || '').replace(/\([^)]*\)/g, ' ')); }
// Short forms are only honoured together with a matching franchise folder. They never
// apply to review-required identities and never across franchises.
function scopedForms(record) {
  const forms = [];
  const names = [record.nativeName, record.canonical].map(plainName).filter(Boolean);
  names.forEach(function(n) {
    if (n.length >= 3) forms.push(n);
    const compact = n.replace(/ /g, '');
    if (compact !== n && compact.length >= 3 && n.split(' ').some(function(t) { return t.length === 1; })) forms.push(compact);
  });
  const first = names.length ? names[0].split(' ')[0] : '';
  if (first && names[0].indexOf(' ') > 0 && first.length >= 4 && SHORT_FORM_STOP.indexOf(first) < 0) {
    const pool = typeof localReview === 'undefined' ? [] : localReview.records;
    const clash = pool.some(function(other) {
      if (other === record || sameIdentity(other, record)) return false;
      if (!franchisesMatch(other.franchise, record.franchise)) return false;
      return [other.nativeName, other.canonical].map(plainName).some(function(n) { return n.split(' ')[0] === first; });
    });
    if (!clash) forms.push(first);
  }
  return forms.filter(function(f, i) { return forms.indexOf(f) === i; });
}
function associated(scene, record) {
  if (!scene || !record) return false;
  // Eligibility is not permission to infer a mascot, collective, form, persona,
  // mixed native binding or uncertain appearance from a generic title token.
  if (record.associationMode === 'review-required') return false;
  const texts = [scene.title || ''].concat((scene.files || []).map(f =>
    f.basename || String(f.path || '').split(/[\\/]/).pop() || ''));
  const padded = texts.map(function(t) { return ' ' + normalizeIdentity(t) + ' '; });
  const terms = Array.isArray(record.matchNames) ? record.matchNames : [record.canonical].concat(record.aliases || []);
  const exact = terms.some(alias => {
    const n = normalizeIdentity(alias);
    const minimum = record.allowShortIdentifier === true ? 2 : 3;
    return n.length >= minimum && padded.some(t => t.includes(' ' + n + ' '));
  });
  if (exact) return true;
  // 0.9.29: a title/basename short form counts only when the scene's franchise folder
  // matches the reviewed franchise of the identity. The folder alone proves nothing.
  const franchise = sceneFranchise(scene);
  if (!franchise || !record.franchise || !franchisesMatch(franchise, record.franchise)) return false;
  return scopedForms(record).some(function(form) { return padded.some(t => t.includes(' ' + form + ' ')); });
}
function sameIdentity(a,b) {
  return !!a && !!b && normalizeIdentity(a.identityKey || a.canonical) === normalizeIdentity(b.identityKey || b.canonical);
}
function authorize(tag, scene, registry) {
  const decision = classify(tag, registry);
  if (decision.status !== 'eligible') return decision;
  return associated(scene, resolve(tag,registry)[0]) ? decision :
    result('unresolved','unresolved-scene-association',resolve(tag,registry)[0]);
}
return { records, localRecords:typeof localReview === 'undefined' ? [] : localReview.records,
  localRevision:typeof localReview === 'undefined' ? null : localReview.revision,
  registryRevision:verifiedRegistry.revision, normalizeIdentity, genderSignal, resolve, classify, associated, authorize, sameIdentity, franchisesMatch, sceneFranchise, scopedForms };
