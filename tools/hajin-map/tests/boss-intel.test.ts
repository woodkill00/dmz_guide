import {test} from 'node:test';import assert from 'node:assert/strict';
import {bossIntel,bossCoverage} from '../src/workspace/boss-intel.ts';
test('source-bound boss intelligence uses exact identities without matching custom names',()=>{
 assert.equal(bossIntel(null),null);
 const source={sourceId:'dmztracker-bosses',recordId:'39c1faa5cebd311eddbf94aa5dcd308e201491b2e183d4cbdd37dd5d5f0ddde8',recordDigest:'a'.repeat(64),captureDigest:'b'.repeat(64)};
 const before=JSON.stringify(source);assert.equal(bossIntel(source)?.name,'Colossus');assert.equal(bossIntel({...source,sourceId:'other'}),null);
 const result=bossCoverage([source]);assert.equal(result.matched.length,1);assert.equal(result.unmatched.length,12);assert.equal(result.observed.length,18);assert.equal(JSON.stringify(source),before);
});
