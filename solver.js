// Each row is one weekly section. The first section of a course is the current choice.
function parse(text) {
  const groups = new Map();
  for (const [i,line] of text.split(/\r?\n/).entries()) {
    if (!line.trim()) continue;
    const [course,section,slots,...more] = line.split('|').map(s=>s.trim());
    const fail = () => {throw Error('Line '+(i+1)+': check course, section and meeting times.')};
    if (!course || !section || !slots || more.length) fail();
    if (!groups.has(course)) groups.set(course,[]);
    const choices=groups.get(course);
    if (choices.some(c=>c.section===section)) fail();
    const times=[];
    for (const part of slots.split(',')) {
      const match=part.trim().match(/^(Mon|Tue|Wed|Thu|Fri|Sat|Sun) ([01]\d|2[0-3]):([0-5]\d)-([01]\d|2[0-3]):([0-5]\d)$/);
      if(!match) fail();
      const [,day,h,m,H,M]=match;
      const time={day,start:60*h + +m,end:60*H + +M};
      if(time.start>=time.end || times.some(t=>overlap(t,time,0))) fail();
      times.push(time);
    }
    choices.push({id:i,course,section,slots,times,changed:choices.length>0});
  }
  if(!groups.size) throw Error('Add at least one section.');
  if([...groups.values()].reduce((n,g)=>n*g.length,1)>100000 || groups.size>20)
    throw Error('Please reduce the input to 20 courses and 100,000 combinations or fewer.');
  return [...groups.values()];
}
function overlap(a,b,gap){
  return a.day===b.day && a.start<b.end+gap && b.start<a.end+gap;
}
function solve(groups,closed=new Set(),gap=0){
  let best=null, cost=Infinity, count=0;
  const picked=[];
  function search(i,changes){
    if(i===groups.length){
      count++;
      if(changes<cost){cost=changes;best=picked.slice()}
      return;
    }
    for(const c of groups[i]){
      if(closed.has(c.id)) continue;
      if(c.times.some(t=>picked.some(p=>p.times.some(u=>overlap(t,u,gap))))) continue;
      picked.push(c);
      search(i+1,changes+Number(c.changed));
      picked.pop();
    }
  }
  search(0,0);
  if(best) return {best,cost,count};
  return {best:null,count,blocked:groups.filter(g=>g.every(c=>closed.has(c.id))).map(g=>g[0].course)};
}
if(typeof module!=='undefined') module.exports={parse,solve};
