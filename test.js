const {parse,solve}=require('./solver'),assert=require('node:assert/strict'),test=require('node:test');
const g=parse('X|A|Mon 08:00-09:00, Tue 10:00-11:00\nY|A|Tue 11:00-12:00');
test('touching endpoints',()=>assert.equal(solve(g).cost,0));
test('travel buffer across second meeting',()=>assert.equal(solve(g,new Set(),10).count,0));
test('no open section',()=>assert.deepEqual(solve(g,new Set([0])).blocked,['X']));
test('infeasible overlap',()=>assert.equal(solve(parse('X|A|Mon 08:00-09:00\nY|B|Mon 08:15-08:40')).best,null));
test('chooses later but cheaper alternative',()=>{
 const r=solve(parse('X|A|Mon 08:00-09:00\nX|B|Tue 08:00-09:00\nY|A|Mon 08:00-09:00\nY|B|Wed 08:00-09:00\nY|C|Fri 08:00-09:00\nZ|A|Wed 08:00-09:00\nZ|B|Sun 08:00-09:00'),new Set([1]));
 assert.equal(r.cost,1);assert.equal(r.best[1].section,'C');assert.equal(r.count,3)
});
for(const s of ['', 'X|A|Mon 09:00-08:00','X|A|Tue 10:00-25:00','X|A|Sat 09:00-10:00\nX|A|Sun 09:00-10:00'])test('reject '+s,()=>assert.throws(()=>parse(s)));
test('search limit',()=>assert.throws(()=>parse(Array.from({length:17},(_,i)=>['A','B'].map(n=>i+'|'+n+'|Sun 10:00-11:00').join('\n')).join('\n'))));
