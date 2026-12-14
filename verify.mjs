/* Run with Node.js in the project folder. No network or dependencies. */
import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
import vm from 'node:vm'
const html=readFileSync(new URL('./index.html',import.meta.url),'utf8')
const js=html.match(/<script>([\s\S]*?)<\/script>/)[1]
const node={setAttribute(){},innerHTML:''}
const ctx=vm.createContext({window:{},document:{querySelector:()=>node,querySelectorAll:()=>[],addEventListener(){}},location:{hash:''},URLSearchParams})
vm.runInContext(js,ctx)
const run=s=>vm.runInContext(s,ctx)
const {rows,meets,opponents}=run('({rows:data,meets,opponents})')
const checkedScores=[[[119,167],[129,157]],[[142,144],[194,87]],[[122,164],[170,116]]]
const official=[[[127,182],[136,178]],[[156,153],[211,99]],[[136,176],[185,124]]]
const diving=[[[8,15],[7,21]],[[14,9],[17,12]],[[14,12],[15,8]]]
const keys=new Set()
for(const r of rows){
 const key=[r.m,r.e,r.lane].join('/')
 assert(!keys.has(key),key)
 keys.add(key)
 assert(meets[r.m]&&r.e>=1&&r.e<=24&&![9,10].includes(r.e))
 assert(r.lane>=1&&r.lane<=8)
 assert.equal(r.names.length,[1,2,17,18,23,24].includes(r.e)?4:1)
 assert.equal(new Set(r.names).size,r.names.length)
 for(const name of r.names)assert.match(name,/^\p{L}+ (?:[\p{L}’'-]+ )*[\p{L}’'-]{2,}$/u)
 if(r.cs===null){
  assert(['DQ','DNS','NS'].includes(r.time))
  assert.equal(r.points,0)
  assert.equal(r.place,null)
 }else{
  assert(r.cs>0&&r.place>=1&&r.place<=8)
 }
}
const open=h=>{ctx.location.hash='#'+h;run('render()');assert(!/undefined|NaN|\[object Object\]/.test(node.innerHTML));return node.innerHTML}
for(const [g,team] of ['Girls','Boys'].entries()){
 open('team='+team)
 const swimmers=run('people[g]')
 for(const [m,meet] of meets.entries()){
  const a=rows.filter(r=>r.g===g&&r.m===m)
  const events=[...new Set(a.map(r=>r.e))]
  assert.equal(events.length,11)
  for(const e of events)assert(Number.isFinite(opponents[m][e]))
  const total=Array.from(run('score('+m+',1)'))
  if(checkedScores[m])assert.deepEqual(total,checkedScores[m][g])
  const pair=Array.from(run('score('+m+',0)'))
  const dives=Array.from(run('score('+m+',2)'))
  assert.deepEqual(pair,official[m][g])
  assert.deepEqual(dives,diving[m][g])
  console.log(team,meet.name,pair.join(' - '),'Swim',total.join(' - '),'Dive',dives.join(' - '))
  for(const [k,scope] of ['overall','swim','dive'].entries()){
   const dashboard=open(new URLSearchParams({team,view:'Overview',scope}))
   assert(dashboard.includes([pair,total,dives][k].join(' - '))||dashboard.includes('Yorktown '+[pair,total,dives][k][0]+', '+meet.name+' '+[pair,total,dives][k][1]))
   if(k===0)assert(dashboard.includes(g?'2–1':'1–2'))
   const view=open(new URLSearchParams({team,view:'Meets',scope,meet:meet.name}))
   assert.equal((view.match(/class="resultTitle"/g)||[]).length,[12,11,1][k])
   assert.equal(view.includes('Dive score'),k!==1)
   assert.equal(view.includes('100 Butterfly'),k!==2)
  }
  for(const e of events){
   const content=open(new URLSearchParams({team,view:'Meets',meet:meet.name,event:e}))
   for(const r of a.filter(r=>r.e===e))assert(content.includes(r.time))
   if(a.find(r=>r.e===e).relay)open(new URLSearchParams({team,view:'Relays',meet:meet.name,event:e}))
   else open(new URLSearchParams({team,view:'Swimmers',event:e}))
  }
 }
 for(const swimmer of swimmers){
  const h=new URLSearchParams({team,view:'Swimmers',swimmer})
  assert(open(h).includes(swimmer))
  for(const r of rows.filter(t=>t.g===g&&t.names.includes(swimmer))){
   if(!r.relay)h.set('event',r.e)
   assert(open(h).includes(r.time))
  }
 }
 const names=run('diveNames[g]')
 for(const diver of names){
  const card=open(new URLSearchParams({team,view:'Divers',diver,scope:'dive'}))
  for(const d of run('diveRows').filter(r=>r.n===diver)){
   assert.equal(d.points,[0,8,6,5,4,3,2,1,0][d.place])
   assert(card.includes(d.mark.toFixed(2)))
  }
 }
 assert(open(new URLSearchParams({team,view:'Divers'})).includes('Diving leaders'))
 console.log(swimmers.length,'swimmers and',names.length,'diver profiles checked')
}
const svg=run('chart([{m:0,cs:6403,time:"1:04.03"},{m:1,cs:6395,time:"1:03.95"}])')
const yy=[...svg.matchAll(/cy="([\d.]+)"/g)].map(a=>+a[1])
assert(yy[0]>yy[1]&&yy[0]-yy[1]<6)
assert.equal(run('clock("1:03.95")'),6395)
assert.equal(run('clock("DQ")'),null)
console.log('Verified',rows.length,'entries including',rows.filter(r=>r.relay).length,'relays.')

const aliases=run('legacyNames')
for(const [short,full] of Object.entries(aliases)){
 const a=run('directory').filter(d=>d.n===full)
 assert.equal(a.length,1,short)
 const {g,k}=a[0]
 const h=new URLSearchParams({team:g?'Boys':'Girls',view:k?'Divers':'Swimmers',[k?'diver':'swimmer']:short})
 const legacy=open(h)
 assert(legacy.includes(full+' · '),short)
 h.set(k?'diver':'swimmer',full)
 assert.equal(open(h),legacy)
}
assert.equal(run('searchKey("Joaquín Erráez")'),'joaquin erraez')
assert.equal(run('searchKey("O’Reilly")'),'oreilly')
console.log('Checked display names and legacy links for',new Set(Object.values(aliases)).size,'profiles.')

// Check every leg after resolving roster variants. Two different relay teams
// must never list the same swimmer in the same event at the same meet.
const starts=new Set(), profiles=new Set()
const normalize=n=>n.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,'')
for(const {n} of run('directory')){
 const key=normalize(n)
 assert(key&&!profiles.has(key),'Check athlete identity: '+n)
 profiles.add(key)
}
for(const {m,e,names} of [...rows,...run('divers')]){
 for(const name of names){
  const key=[m,e,normalize(name)].join('/')
  assert(!starts.has(key),'Duplicate appearance: '+key)
  starts.add(key)
 }
}
for(const [variant,n] of Object.entries(run('nameVariants'))){
 const variantJS=JSON.stringify(variant),nameJS=JSON.stringify(n)
 assert.equal(run('resolveName('+variantJS+')'),n)
 assert(run('matchesName('+nameJS+',searchKey('+variantJS+'))'))
 assert.equal(run('directory').filter(d=>d.n===n).length,1)
 assert(!run('directory').some(d=>d.n===variant))
}
console.log('Checked',starts.size,'individual starts, relay legs and diving performances across',profiles.size,'profiles.')

// Keep the provisional spelling merge reversible while protecting both meets.
const komis=rows.filter(r=>r.m<=2&&r.names.includes('Elaine Komis'))
assert.equal(komis.length,4)
assert.equal(komis.filter(r=>r.relay).length,2)
assert.equal(komis.filter(r=>!r.relay).map(r=>r.time).join(','),'1:12.56,1:16.93')
assert.equal(komis.reduce((a,r)=>a+r.points,0),2)
const profileFor=n=>open(new URLSearchParams({team:'Girls',view:'Swimmers',swimmer:n}))
assert.equal(profileFor('Laine Komis'),profileFor('Elaine Komis'))
assert.equal(profileFor('Laine K.'),profileFor('Elaine K.'))
const dq=rows.filter(r=>r.m<=2&&r.time==='DQ')
assert.equal(dq.filter(r=>!r.relay).length,4)
assert.equal(dq.filter(r=>r.relay).length,4)
console.log('Verified Komis profile, original links and disqualifications through Marshall.')

// Visit the unfiltered swimmer tables, not just profiles and event rankings.
for(const [g,team] of ['Girls','Boys'].entries()){
 const page=open(new URLSearchParams({team,view:'Swimmers'}))
 const teamRows=rows.filter(r=>r.g===g)
 const expected=new Map()
 for(const r of teamRows) for(const n of r.names){
  if(!expected.has(n))expected.set(n,[0,0])
  expected.get(n)[Number(r.names.length===4)]++
 }
 const checkTable=table=>{
  const seen=new Set(),counts=[]
  for(const row of table.matchAll(/<tr><td><button [^>]+>([^<]+)<\/button><\/td><td>\d+<\/td><td>(\d+)<\/td><td>(\d+)<\/td>/g)){
   const [,name,individual,relay]=row
   assert(!seen.has(name))
   seen.add(name)
   assert.deepEqual([+individual,+relay],expected.get(name),name)
   counts.push(+relay)
  }
  assert.equal(seen.size,expected.size)
  assert.equal(counts.reduce((a,b)=>a+b,0),4*teamRows.filter(r=>r.relay).length)
  return counts
 }
 const counts=checkTable(page)
 for(const direction of [1,-1]){
  const sorted=checkTable(run("sortKey='relay';asc="+(direction===1)+";roster()"))
  assert.deepEqual(sorted,counts.slice().sort((a,b)=>direction*(a-b)))
 }
 console.log(team,counts.length,'relay counts verified, including both sort orders.')
}
