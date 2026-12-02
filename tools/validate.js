const fs=require('fs'),vm=require('vm'),path=require('path');
const root=process.argv[2];
const ctx={window:{matchMedia:()=>({matches:false})},console};ctx.window.window=ctx.window;
vm.createContext(ctx);
const run=f=>vm.runInContext(fs.readFileSync(path.join(root,f),'utf8')+'\n',ctx,{filename:f});
run('js/highlight.js'.replace('highlight','highlight'));
// stage.js needs document only in class; V helper fine
ctx.document={};run('js/stage.js');
vm.runInContext('var R=window.R;',ctx);
run('js/course.js');
vm.runInContext('var COURSE=window.COURSE, addTopics=window.addTopics, V=window.V, R=window.R;',ctx);
for(const f of ['core','pythonic','async','pydantic','tooling','extras']) run('js/content/'+f+'.js');
try{run('js/quiz-data.js')}catch(e){console.log('quiz',e.message)}
const CH=8.4, autoW=(l,k)=>{const L=String(l).split('\n').reduce((a,s)=>Math.max(a,s.length),0);return Math.max(k==='chip'?30:44,Math.round(L*CH+(k==='chip'?16:24)))};
let issues=0;const seen=new Set();const warn=(...a)=>{issues++;console.log(...a)};
const T=ctx.window.COURSE.topics;
for(const t of T){
  for(const k of ['id','title','summary','minutes','idea','exercises']) if(!t[k]) warn(t.id,'missing',k);
  const scs=[...(t.viz||[]).map(s=>['viz',s]),...((t.behind&&t.behind.viz)||[]).map(s=>['behind',s])];
  for(const [kind,sc] of scs){
    const nlines=sc.code.replace(/\n$/,'').split('\n').length;
    const n={};
    const ap=(op,si)=>{ if(Array.isArray(op[0])){op.forEach(o=>ap(o,si));return;}
      const [ty,...a]=op;const tag=`${t.id}/${sc.name}/step${si+1}`;
      if(['box','var','chip'].includes(ty)){const w=Math.max(a[3]||0,autoW(a[3+0]===undefined?'':a[3],ty));const ww=Math.max(a[4]||0,autoW(a[3],ty));n[a[0]]={x:a[1],y:a[2],w:ww,k:ty};}
      else if(ty==='note')n[a[0]]={label:a[3],x:a[1],y:a[2],w:String(a[3]).split('\n').reduce((m,s)=>Math.max(m,s.length),0)*7.2,k:'note'};
      else if(ty==='frame')n[a[0]]={x:a[1],y:a[2],w:a[3],h:a[4],k:'frame'};
      else if(ty==='set'){if(!n[a[0]])warn(tag,'set missing',a[0]);else{Object.assign(n[a[0]],a[1]);if(a[1].label!=null&&n[a[0]].k!=='frame'&&n[a[0]].k!=='note'&&a[1].w==null)n[a[0]].w=autoW(a[1].label,n[a[0]].k);}}
      else if(ty==='move'){if(!n[a[0]])warn(tag,'move missing',a[0]);else{n[a[0]].x=a[1];n[a[0]].y=a[2];}}
      else if(ty==='del'){String(a[0]).split(' ').forEach(id=>{if(!n[id])warn(tag,'del missing',id);delete n[id];});}
      else if(ty==='link'){if(!n[a[0]]||!n[a[1]])warn(tag,'link missing',a[0],a[1]);}
      else if(ty==='unlink'){}
      else if(ty==='cls'){String(a[0]).split(' ').forEach(id=>{if(!n[id])warn(tag,'cls missing',id)});}
      else if(ty==='clear'){for(const k in n)delete n[k];}
      else warn(tag,'unknown op',ty);
    };
    sc.steps.forEach((st,si)=>{(st.do||[]).forEach(o=>ap(o,si));
      const tag=`${t.id}/${sc.name}/step${si+1}`;
      const ls=Array.isArray(st.line)?st.line:[st.line];ls.forEach(l=>{if(l&&(l<1||l>nlines))warn(tag,'line out of range',l,nlines)});
      (st.hl||'').split(' ').filter(Boolean).forEach(id=>{if(!n[id])warn(tag,'hl missing',id)});
      for(const id in n){const v=n[id];const right=v.x+(v.w||0);if(right>680||v.x<0||v.y<0||v.y>410)warn(tag,'overflow',id,Math.round(v.x),v.y,Math.round(right));}
      if(process.env.OVERLAP){const ids=Object.keys(n).filter(i=>n[i].k!=='frame');
        const H=v=>v.k==='chip'?26:v.k==='note'?16*(String(v.label||'').split('\n').length||1):38;
        for(let i=0;i<ids.length;i++)for(let j=i+1;j<ids.length;j++){const a=n[ids[i]],b=n[ids[j]];
          if(a.x<b.x+b.w-2&&b.x<a.x+a.w-2&&a.y<b.y+H(b)-2&&b.y<a.y+H(a)-2){const key=tag.replace(/step\d+$/,'')+ids[i]+'/'+ids[j]; if(!seen.has(key)){seen.add(key);warn(tag,'overlap',ids[i],ids[j]);}}}}
    });
  }
}
const Q=ctx.window.QUIZ;
if(Q){for(const k of ['course','scenario','interview']){const L=Q[k]||[];console.log('quiz',k,L.length);L.forEach((q,i)=>{if(!q.q||!q.options||q.options.length!==4||!(q.a>=0&&q.a<4)||!q.why||!q.level)warn('quiz bad',k,i)})}}
console.log('topics',T.length,'issues',issues);
