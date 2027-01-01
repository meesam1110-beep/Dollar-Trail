// Run before every push:  node tests/check.mjs
// Guards one promise: if the game marks a tile right, that tile never moves afterwards. Also checks every day's numbers.
import fs from 'node:fs';
const t=fs.readFileSync(process.argv[2]||new URL('../index.html',import.meta.url),'utf8');
const P=JSON.parse(t.match(/id="data">([\s\S]*?)<\/script>/)[1]);
const line=n=>{const m=t.match(new RegExp('^function '+n+'\\(.*$','m'));if(!m)throw Error('missing '+n);return m[0]};
const accepted=new Function(line('tieAcc')+line('accepted')+'return accepted')();
const perms=a=>a.length<2?[a]:a.flatMap((x,i)=>perms([...a.slice(0,i),...a.slice(i+1)]).map(r=>[x,...r]));
const bad=[];let runs=0;const must=(ok,p,msg)=>{if(!ok)bad.push(`Day ${p.n} (${p.item}): ${msg}`)};
for(const p of P){
  const s=p.slices,n=s.length,acc=accepted(p);
  for(const o of perms([...Array(n).keys()])){runs++;
    const green=o.map((x,pos)=>acc[pos].has(x));
    o.forEach((x,pos)=>{if(green[pos])must(x===pos,p,`"${s[x].who}" goes green in spot ${pos+1} but belongs in spot ${x+1}`)});
    must(!green.every(Boolean)||o.every((x,i)=>x===i),p,'a wrong order counts as perfect')}
  for(let i=1;i<n;i++)must(s[i-1].amt>s[i].amt,p,`"${s[i-1].who}" (${s[i-1].amt}) is ranked above "${s[i].who}" (${s[i].amt})`);
  const sum=s.reduce((a,x)=>a+x.amt,0)+(p.rest||0);must(Math.abs(sum-p.price)<.02,p,`parts add to ${sum.toFixed(2)}, price is ${p.price}`);
  s.forEach(x=>must(x.amt>0&&(x.lo==null||(x.lo<=x.amt&&x.amt<=x.hi)),p,`"${x.who}" is outside its own range`));
  must(s[p.ask||0],p,'the Size it question points at nobody');
  if(p.call)must(Number.isInteger(p.call.ans)&&p.call.opts[p.call.ans]&&new Set(p.call.opts).size===p.call.opts.length,p,'Make the call has no valid right answer');
}
must(new Set(P.map(p=>p.id)).size===P.length&&P.every((p,i)=>p.n===i+1),P[0],'day numbers or ids are out of order');
const u=[...new Set(bad)];if(u.length){console.error('FAILED\n'+u.join('\n'));process.exit(1)}
console.log(`OK: ${P.length} days, ${runs} possible orders checked`);
