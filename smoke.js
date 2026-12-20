// Minimal DOM stand-in for exercising the actual page handlers in Node.
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const html=fs.readFileSync(__dirname+'/index.html','utf8');
let download;
class Element {
  children=[];
  textContent='';
  append(x){this.children.push(x)}
  replaceChildren(){this.children=[]}
  click(){download=this.href}
  get text(){return this.textContent+this.children.map(e=>e.text??e).join(' ')}
}
const dom=Object.fromEntries([...html.matchAll(/id="([^"]+)"/g)].map(m=>[m[1],new Element()]));
const ctx=vm.createContext({document:{getElementById:id=>dom[id],createElement:()=>new Element()},URL,Blob,setTimeout});
vm.runInContext(fs.readFileSync(__dirname+'/solver.js','utf8'),ctx);
vm.runInContext(html.split('<script>')[1].split('</script>')[0],ctx);
assert.match(dom.out.text,/2 section changes/);
assert.match(dom.out.text,/3 feasible plans/);
dom.export.onclick();
assert.ok(require('node:buffer').resolveObjectURL(download));
const check=dom.choices.children[0].children[1].children[0].children[0];
check.checked=false;check.onchange();assert.match(dom.out.text,/0 section changes/);
dom.data.value='X|A|Thu 09:00-10:00\nY|A|Thu 10:00-11:00';
dom.apply.onclick();dom.gap.value='10';dom.gap.onchange();
assert.match(dom.out.text,/No plan/);
dom.data.value='bad';dom.apply.onclick();assert.match(dom.error.textContent,/Line 1/);
dom.reset.onclick();assert.match(dom.out.text,/2 section changes/);
console.log('Demo, export object, closures, input, travel, validation and reset passed.');
