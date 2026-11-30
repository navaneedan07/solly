import test from 'node:test';
import assert from 'node:assert/strict';
import {groupPassages,lookupLesson} from '../public/tutorials.js';
import {retrievePlaybook} from '../public/knowledge.js';

test('retrieves a late caption with the source video time after reload',()=>{
  const passages=groupPassages([{seconds:0,text:'Introduction to this class. '.repeat(95)},{seconds:360,text:'Use Depth Merge for the embossed label.'}]);
  const library=JSON.parse(JSON.stringify([{app:'GIMP',title:'Layer practice',videoId:'abcdefghijk',passages}]));
  const hit=lookupLesson('Where is Depth Merge in GIMP?',library);
  assert.match(hit.text,/Depth Merge/);
  assert.match(hit.url,/t=360s$/);
});
test('explicit app prevents unrelated playbooks from winning on shared tools',()=>{
  assert.equal(retrievePlaybook('In Figma how do I export a Canva style design?').app,'Figma');
  assert.equal(lookupLesson('adjust my font',[],'Photoshop'),null);
});
