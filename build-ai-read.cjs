// Stash's embedded JS loader accepts a single file. Generate only a small read
// module into that entrypoint, reusing the UI owner's exact pure review rules.
const fs = require('node:fs');
const path = require('node:path');
const ui = fs.readFileSync(path.join(__dirname, 'ui/scene-descriptor-review.js'), 'utf8');
const read = fs.readFileSync(path.join(__dirname, 'ai-read-source.js'), 'utf8');
const names = ['normalize', 'uniq', 'readList', 'scenePath', 'isRule34Scene', 'isProcessedScene'];
const rules = names.map(name => {
  const start = ui.indexOf('  function ' + name + '(');
  const end = ui.indexOf('\n  }', start) + 4;
  if (start < 0 || end < start) throw Error('Owner rule missing: ' + name);
  return ui.slice(start, end);
}).join('\n');
const block = '// BEGIN GENERATED AI READ\nvar SceneAutoTaggerAIRead = (function () {\n' +
  'var FIELD_ACTS="r34_sex_acts_positions", FIELD_ENDINGS="r34_ending_descriptors", FIELD_STATUS="r34_scene_descriptor_status";\n' +
  rules + '\n' + read + '\n})();\n// END GENERATED AI READ\n';
const file = path.join(__dirname, 'scene-auto-tagger.js');
const tx = fs.readFileSync(path.join(__dirname, 'descriptor-transactions-source.js'), 'utf8');
const constants = ['ACT_ALIASES','ENDING_ALIASES'].map(name => {
  const start = ui.indexOf('  var ' + name + ' = {');
  const end = ui.indexOf('\n  };',start)+5;
  if(start<0 || end<start) throw Error('Missing owner vocabulary');
  return ui.slice(start,end);
}).join('\n');
const helperStart = ui.indexOf('  function descriptorAssignmentFields(');
const helperEnd = ui.indexOf('\n  }',helperStart)+4;
if(helperStart<0 || helperEnd<helperStart) throw Error('Missing owner save helper');
const transaction = '// BEGIN GENERATED DESCRIPTOR TRANSACTIONS\nvar SceneDescriptorTransactions = (function(){\n'+
  'var FIELD_ACTS="r34_sex_acts_positions", FIELD_ENDINGS="r34_ending_descriptors", FIELD_STATUS="r34_scene_descriptor_status", FIELD_SOURCE="r34_scene_descriptor_source";\n'+
  rules+'\n'+constants+'\n'+ui.slice(helperStart,helperEnd)+'\n'+tx+'\n})();\n// END GENERATED DESCRIPTOR TRANSACTIONS\n';
const character = '// BEGIN GENERATED CHARACTER IDENTITY\nvar SceneCharacterIdentity = (function(){\n' +
  fs.readFileSync(path.join(__dirname, 'character-identity-source.js'), 'utf8') +
  '\n})();\n// END GENERATED CHARACTER IDENTITY\n';
const original = fs.readFileSync(file, 'utf8').replace(/\/\/ BEGIN GENERATED AI READ[\s\S]*?\/\/ END GENERATED AI READ\r?\n/, '').replace(/\/\/ BEGIN GENERATED DESCRIPTOR TRANSACTIONS[\s\S]*?\/\/ END GENERATED DESCRIPTOR TRANSACTIONS\r?\n/, '').replace(/\/\/ BEGIN GENERATED CHARACTER IDENTITY[\s\S]*?\/\/ END GENERATED CHARACTER IDENTITY\r?\n/, '');
const localPath = path.join(__dirname, 'identity-local-review.json');
const localReview = fs.existsSync(localPath) ? JSON.parse(fs.readFileSync(localPath,'utf8')) : {schemaVersion:1,revision:null,records:[]};
if (localReview.schemaVersion !== 1 || !Array.isArray(localReview.records) || localReview.records.length > 10000)
  throw Error('Invalid local identity review');
const localIds = new Set();
for (const r of localReview.records) {
  if (!/^[1-9][0-9]{0,15}$/.test(r.tagId) || localIds.has(r.tagId) || typeof r.nativeName !== 'string' || !r.nativeName ||
      typeof r.canonical !== 'string' || !r.canonical || !r.evidence || typeof r.category !== 'string' ||
      !['exact-phrase','review-required'].includes(r.associationMode) ||
      !Array.isArray(r.matchNames) || r.matchNames.some(n=>typeof n!=='string'||!n.trim()) ||
      !Array.isArray(r.sources) || r.sources.some(u=>!/^https:\/\//.test(u))) throw Error('Invalid local identity binding');
  localIds.add(r.tagId);
}
const eligibility = '// BEGIN GENERATED IDENTITY ELIGIBILITY\nvar SceneIdentityEligibility = (function(){\n' +
  'const localReview = ' + JSON.stringify(localReview) + ';\n' +
  'const verifiedRegistry = ' + JSON.stringify(JSON.parse(fs.readFileSync(path.join(__dirname, 'identity-registry.json'), 'utf8'))) + ';\n' +
  fs.readFileSync(path.join(__dirname, 'identity-eligibility-source.js'), 'utf8') +
  '\n})();\n// END GENERATED IDENTITY ELIGIBILITY\n';
const output = block + transaction + character + eligibility + original.replace(/\/\/ BEGIN GENERATED IDENTITY ELIGIBILITY[\s\S]*?\/\/ END GENERATED IDENTITY ELIGIBILITY\r?\n/, '');
if (process.argv.includes('--check')) {
  if (fs.readFileSync(file, 'utf8') !== output) throw Error('Generated read module is stale');
} else fs.writeFileSync(file, output);
