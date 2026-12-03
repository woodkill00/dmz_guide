import data from './boss-intel.json' with {type:'json'};
import type {BossSource} from './checklist.ts';
export function bossIntel(source:BossSource|null){return source?data.entries.find(row=>row.sourceId===source.sourceId&&row.recordId===source.recordId)||null:null;}
export function bossCoverage(sources:(BossSource|null)[]){const keys=new Set(sources.filter(Boolean).map(s=>s!.sourceId+':'+s!.recordId));return {matched:data.entries.filter(r=>keys.has(r.sourceId+':'+r.recordId)),unmatched:data.entries.filter(r=>!keys.has(r.sourceId+':'+r.recordId)),observed:data.dmzhubRoster};}
export const bossIntelSource=data.sourceURL;
