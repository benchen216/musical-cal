const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');const ctx={window:{}};vm.runInNewContext(fs.readFileSync('dist/events.js','utf8'),ctx);const data=ctx.window.STAGE_DATA,M=require('./dist/model.js'),all=M.sessions(data);
assert.match(data.start,/^\d{4}-\d{2}-\d{2}$/);assert.match(data.end,/^\d{4}-\d{2}-\d{2}$/);assert.ok(data.start<data.end);assert.ok(all.length);assert.equal(new Set(data.productions.map(p=>p.id)).size,data.productions.length);
assert.equal(M.sessions(data,{format:'reading'}).every(s=>s.production.category.includes('讀劇')),true);assert.equal(['musical','reading','other'].reduce((sum,format)=>sum+M.sessions(data,{format}).length,0),all.length);
for(const region of ['north','central','south'])assert.equal(M.sessions(data,{region}).length,all.filter(s=>s.production.region===region).length);
for(const city of new Set(data.productions.map(p=>p.city)))assert.equal(M.sessions(data,{city}).length,all.filter(s=>s.production.city===city).length);
assert.equal(M.sessions(data,{query:'__nothing_matches_this__'}).length,0);assert.equal(M.taipeiToday(new Date('2026-10-22T16:30:00Z')),'2026-10-23');assert.equal(M.taipeiToday(new Date('2026-10-22T15:30:00Z')),'2026-10-22');assert.equal(M.monthCells(2026,9).filter(c=>c.inMonth).length,31);assert.equal(M.monthCells(2027,0).filter(c=>c.inMonth).length,31);assert.equal(M.monthCells(2026,9)[0].key,'2026-09-27');
for(const p of data.productions){for(const field of ['id','productionId','title','city','venue','summary','sourceUrl','ticketUrl'])assert.ok(p[field],`${p.id}: ${field}`);assert.ok(['north','central','south'].includes(p.region));assert.equal(new URL(p.sourceUrl).protocol,'https:');assert.equal(new URL(p.ticketUrl).protocol,'https:');assert.ok(p.sessions.length);const seen=new Set();for(const s of p.sessions){assert.ok(s.date>=data.start&&s.date<=data.end);assert.equal(M.dateKey(M.parseDate(s.date)),s.date);assert.match(s.time,/^(?:[01]\d|2[0-3]):[0-5]\d$/);const key=s.date+'T'+s.time;assert.ok(!seen.has(key),`Duplicate ${p.id} ${key}`);seen.add(key)}}
for(const g of M.groupSessions(all)){assert.equal(g.times.length,all.filter(s=>s.production.id===g.production.id&&s.date===g.date).length)}
assert.equal(M.sessions(data,{query:'愛就愛吧'}).length,11);assert.equal(M.sessions(data,{query:'Love Any Way'}).length,11);assert.equal(M.sessions(data,{query:'愛就愛吧'}).filter(s=>s.date==='2026-10-25'&&s.time==='12:00').length,0);

assert.equal(M.defaultCity,'臺北市');
const writeMusical=M.sessions(data,{query:'大家都怎麼做音樂劇'});
assert.equal(writeMusical.length,4);assert.equal(M.sessions(data,{query:'大家都怎么做音乐剧'}).length,4);
assert.deepEqual(Array.from(writeMusical,s=>s.date+'T'+s.time),['2026-11-06T19:30','2026-11-07T14:30','2026-11-07T19:30','2026-11-08T14:30']);
assert.ok(writeMusical.every(s=>s.production.city==='臺北市'&&M.performanceFormat(s.production)==='musical'));
for(let i=1;i<all.length;i++)assert.ok(all[i-1].date+'T'+all[i-1].time<=all[i].date+'T'+all[i].time,'Sessions must be chronological, with no pinned titles');
const reversed={...data,productions:[...data.productions].reverse()};assert.deepEqual(Array.from(M.sessions(reversed),s=>s.date+'T'+s.time),Array.from(all,s=>s.date+'T'+s.time));

const footer=fs.readFileSync('dist/index.html','utf8').split('<footer>')[1].split('</footer>')[0];
for(const url of ['https://github.com/benchen216','https://www.instagram.com/benchen216/']){assert.ok(footer.includes(`href="${url}" target="_blank" rel="noopener noreferrer"`),'Creator links must use exact approved destinations with safe new-tab attributes');}
assert.match(footer,/aria-label="創作者連結"/);
console.log(`PASS: ${all.length} verified sessions; ${new Set(data.productions.map(p=>p.productionId)).size} works; required data, dates, unique sessions, region/city filters, timezone, month grid and grouping checks.`);
assert.equal(all.length,232);assert.equal(new Set(data.productions.map(p=>p.productionId)).size,52);
assert.equal(M.sessions(data,{query:'Do Re Mi'}).length,12);assert.ok(M.sessions(data,{query:'Do Re Mi'}).every(s=>M.performanceFormat(s.production)==='other'));
assert.equal(M.sessions(data,{city:'宜蘭縣'}).length,2);assert.equal(M.cityRegions['宜蘭縣'],'north');
for(const title of ['找死俱樂部','On Air','暗戀對象加入了邪教該怎麼辦','刻在你心底的名字','反攻！反攻！下一位偉人請就位'])assert.ok(M.sessions(data,{query:title}).every(s=>M.performanceFormat(s.production)==='reading'));
assert.equal(M.sessions(data,{query:'烏秋'}).length,8);assert.equal(M.sessions(data,{query:'烏秋'})[0].date,'2027-01-22');
assert.equal(M.sessions(data,{query:'海象莫雷',city:'臺中市'}).length,4);
assert.equal(M.sessions(data,{query:'轟吧'}).some(s=>s.date==='2026-10-25'&&s.time==='10:30'),false);

// November 1 official additions and postponement regression checks.
assert.equal(M.sessions(data,{query:"Crash",city:"臺北市"}).some(s=>s.date==="2026-10-24"),false);
assert.ok(M.sessions(data,{query:"Crash",city:"臺北市"}).some(s=>s.date==="2026-11-01"&&s.time==="19:30"));
assert.equal(M.sessions(data,{query:"富都青年",format:"reading"}).length,4);
assert.equal(M.sessions(data,{query:"海角七號"}).find(s=>s.date==="2026-11-08").time,"14:00");
const cross=new Set();for(const s of all){const k=[s.production.productionId,s.production.city,s.production.venue,s.date,s.time].join("|");assert.ok(!cross.has(k),k);cross.add(k);}

// December 1: verify new runs, geographic filters and February coverage.
assert.equal(data.end,'2027-02-28');
assert.equal(M.sessions(data,{query:'Annie',city:'臺北市'}).length,1);
assert.equal(M.sessions(data,{query:'恐龍復活了',city:'臺北市'}).length,3);
assert.equal(M.sessions(data,{query:'部落英雄',city:'臺中市'}).length,2);
assert.equal(M.sessions(data,{query:'重生',city:'嘉義縣'}).length,1);
assert.equal(M.sessions(data,{query:'海底歷險記',city:'高雄市'}).length,2);
assert.equal(M.sessions(data,{query:'海底歷險記'}).length,6);
