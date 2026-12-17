const fs = require('fs'), vm = require('vm');
const html = fs.readFileSync('index.html', 'utf8');
const js = html.split('<script>')[1].split('</script>')[0];
const stubEl = () => ({ innerHTML:'', textContent:'', dataset:{}, classList:{add(){},remove(){},toggle(){}}, addEventListener(){}, closest(){return null;} });
const els = {};
const document = { getElementById(id){ return els[id] || (els[id] = stubEl()); } };
const test = `
const res = {ling:[],bo:[],yue:[],heng:[]}; const errs=[]; let collapses={ling:0,bo:0,yue:0,heng:0};
for (const who of Object.keys(CHARS)) for (let g=0; g<3000; g++){
  try {
    newGame(who); renderStats(); renderTurn();
    let guard=0;
    while(true){
      if(++guard>500) throw new Error('loop');
      const opts = G.card.opts.map((o,i)=>[o,i]).filter(([o])=>!o.req||o.req(G));
      // optional policy: 'random' pick
      const pick = opts[Math.floor(Math.random()*opts.length)][1];
      choose(pick);
      if (G.over){ collapses[who]++; break; }
      onContinue();                 // may show annual
      if (G.season===0 && G.phase==='outcome') break; // unreachable guard
      if (G.season===3 && G.phase==='outcome') {}
      if (G.phase==='outcome') { /* annual was shown: next */ }
      if (G.season===0 && G.yearLog.length===0 && G.year===1 && false) break;
      // emulate annual modal click
      if (G.phase==='outcome' && G.season===3 && false) {}
      if (G.season===3 && G.year>0 && G.phase==='outcome') {
        nextYear();
      }
      if (G.year>YEARS) break;
    }
    if (!G.over) res[who].push(G.pop);
    else res[who].push(0);
  } catch(e){ errs.push(who+': '+e.message); }
}
const summary = {};
for (const w of Object.keys(res)){
  const a=res[w]; const alive=a.filter(x=>x>0);
  summary[w]={collapseRate:(collapses[w]/3000).toFixed(2), avgFinalPopAlive: alive.length? (alive.reduce((s,x)=>s+x,0)/alive.length).toFixed(1):'-'};
}
JSON.stringify({summary, errors: errs.slice(0,5), errorCount: errs.length});
`;
const ctx = { document, Math, console };
vm.createContext(ctx);
try {
  console.log(vm.runInContext(js + '\n' + test, ctx));
} catch(e){ console.log('ERR', e.stack); }
