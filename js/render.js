// ---------- Layout ----------
const LV=80, GAP=52;
function layout(){
  const nodes=[], edges=[]; const m=S.mode;
  if(m==='bst'||m==='avl'){
    let i=0; const walk=(n,d)=>{ if(!n) return; walk(n.l,d+1);
      nodes.push({id:nid(n.k), label:String(n.k), x:40+i++*GAP, y:40+d*LV, r:20, sub: m==='avl'?`bf ${bf(n)}`:'', ref:n}); walk(n.r,d+1); };
    walk(S[m],0);
    const e=(n)=>{ if(!n) return; [n.l,n.r].forEach(c=>{ if(c){ edges.push({from:nid(n.k), to:nid(c.k)}); e(c);} }); }; e(S[m]);
  } else if(m==='mway'){
    let slot=40; const W=k=>Math.max(1,k)*38;
    const walk=(n,d)=>{ const kids=n.ch.filter(Boolean); const w=W(n.keys.length);
      let x; if(!kids.length){ x=slot+w/2; slot+=w+24; }
      else { const xs=kids.map(c=>walk(c,d+1)); x=(xs[0]+xs[xs.length-1])/2; }
      nodes.push({id:'m'+n.id, label:n.keys, x, y:40+d*LV, w, h:34, ref:n}); return x; };
    if(S.mway.root) walk(S.mway.root,0);
    const e=n=>{ n.ch.forEach((c,i)=>{ if(c){ edges.push({from:'m'+n.id, to:'m'+c.id, slot:i}); e(c);} }); }; if(S.mway.root) e(S.mway.root);
  } else {
    const G=S.graph, N=G.V.length, R=Math.max(90, N*24);
    G.V.forEach((v,i)=>{ const a=-Math.PI/2+2*Math.PI*i/Math.max(N,1);
      nodes.push({id:v, label:v, x:R+60+R*Math.cos(a), y:R+60+R*Math.sin(a), r:20}); });
    G.E.forEach(e=>edges.push({from:e.u,to:e.v,w:e.w,dir:G.directed}));
  }
  const P=S.pos[m]; nodes.forEach(n=>{ if(P[n.id]){ n.x=P[n.id][0]; n.y=P[n.id][1]; } });
  return {nodes,edges};
}

// ---------- Render ----------
const NS='http://www.w3.org/2000/svg';
const el=(t,a={},p)=>{ const e=document.createElementNS(NS,t); for(const k in a) e.setAttribute(k,a[k]); if(p) p.appendChild(e); return e; };
let view=null, cur=null;

function render(keepView){
  cur=layout(); const {nodes,edges}=cur; const W=$('world'); W.innerHTML='';
  $('empty').hidden=nodes.length>0;
  const byId={}; nodes.forEach(n=>byId[n.id]=n);
  const A=S.anim;
  const ec=e=>'edge'+(A&&(A.edges.has(e.from+'>'+e.to)||(S.mode==='graph'&&!e.dir&&A.edges.has(e.to+'>'+e.from)))?' on':'');
  const eg=el('g',{},W);
  edges.forEach(e=>{ const a=byId[e.from], b=byId[e.to]; if(!a||!b) return;
    if(S.mode==='mway'){
      const sx=a.x-a.w/2 + a.w*e.slot/a.label.length;
      el('path',{class:ec(e),d:`M${sx},${a.y+a.h/2} L${b.x},${b.y-b.h/2}`},eg); return; }
    if(e.from===e.to){ // self-loop
      el('path',{class:ec(e),d:`M${a.x-10},${a.y-18} C${a.x-40},${a.y-70} ${a.x+40},${a.y-70} ${a.x+10},${a.y-18}`, 'marker-end':e.dir?'url(#arr)':''},eg);
      if(S.mode==='graph'&&S.graph.weighted) el('text',{class:'wlabel',x:a.x,y:a.y-60},eg).textContent=e.w; return; }
    const dx=b.x-a.x, dy=b.y-a.y, L=Math.hypot(dx,dy)||1, ux=dx/L, uy=dy/L;
    const twin = e.dir && edges.some(o=>o.from===e.to&&o.to===e.from);
    const off = twin?22:0, nx=-uy*off, ny=ux*off;
    const x1=a.x+ux*a.r, y1=a.y+uy*a.r, x2=b.x-ux*(b.r+2), y2=b.y-uy*(b.r+2);
    const cx=(x1+x2)/2+nx, cy=(y1+y2)/2+ny;
    el('path',{class:ec(e),d:`M${x1},${y1} Q${cx},${cy} ${x2},${y2}`,'marker-end':e.dir?'url(#arr)':''},eg);
    if(S.mode==='graph'&&S.graph.weighted&&e.w!==undefined&&e.w!=='')
      el('text',{class:'wlabel',x:(x1+x2)/2+nx/2+ny*0, y:(y1+y2)/2+ny/2},eg).textContent=e.w;
  });
  nodes.forEach(n=>{ const g=el('g',{class:'node',transform:`translate(${n.x},${n.y})`,'data-id':n.id},W);
    const hlRaw = S.hl!==null && (n.ref ? (n.ref.k===S.hl || (n.ref.keys||[]).includes(S.hl)) : n.id===S.hl);
    const hl=hlRaw; const vc=(A&&A.vis.has(n.id)?' vis':'')+(A&&A.cur===n.id?' cur':'');
    if(S.mode==='mway'){
      el('rect',{class:'nshape'+vc+(hl?' hl':''),x:-n.w/2,y:-n.h/2,width:n.w,height:n.h,rx:5},g);
      const cw=n.w/n.label.length;
      n.label.forEach((k,i)=>{ if(i) el('line',{x1:-n.w/2+i*cw,y1:-n.h/2,x2:-n.w/2+i*cw,y2:n.h/2,class:'divider'},g);
        el('text',{class:'ntext',x:-n.w/2+cw*(i+.5),y:0},g).textContent=k; });
    } else {
      el('circle',{class:'nshape'+vc+(hl?' hl':''),r:n.r},g);
      el('text',{class:'ntext'},g).textContent=n.label;
      if(n.sub) el('text',{class:'nsub',y:n.r+14},g).textContent=n.sub;
      if(A&&A.dist&&A.dist[n.id]!==undefined) el('text',{class:'nsub',y:n.r+14},g).textContent='d='+(A.dist[n.id]===Infinity?'∞':A.dist[n.id]);
    }
    g.addEventListener('pointerdown',ev=>startDrag(ev,g,n));
  });
  if(!keepView||!view) fit(); else applyView();
  writeCode(); renderPanelInfo();
}
function fit(){ const ns=cur?cur.nodes:[]; if(!ns.length){ view=[0,0,600,400]; return applyView(); }
  let x0=Infinity,y0=Infinity,x1=-Infinity,y1=-Infinity;
  ns.forEach(n=>{ const hw=(n.w||n.r*2)/2+30; x0=Math.min(x0,n.x-hw); x1=Math.max(x1,n.x+hw); y0=Math.min(y0,n.y-80); y1=Math.max(y1,n.y+50); });
  view=[x0,y0,Math.max(x1-x0,300),Math.max(y1-y0,240)]; applyView(); }
function applyView(){ $('cv').setAttribute('viewBox',view.join(' ')); }

// ---------- Drag nodes ----------
function svgPt(ev){ const s=$('cv'), p=s.createSVGPoint(); p.x=ev.clientX; p.y=ev.clientY; return p.matrixTransform(s.getScreenCTM().inverse()); }
function startDrag(ev,g,n){ ev.preventDefault(); g.classList.add('drag'); g.setPointerCapture(ev.pointerId);
  const p0=svgPt(ev), ox=n.x, oy=n.y;
  const mv=e=>{ const p=svgPt(e); S.pos[S.mode][n.id]=[Math.round(ox+p.x-p0.x), Math.round(oy+p.y-p0.y)]; render(true); };
  const up=()=>{ g.removeEventListener('pointermove',mv); g.removeEventListener('pointerup',up); render(true); };
  g.addEventListener('pointermove',mv); g.addEventListener('pointerup',up); }

// ---------- Mermaid: generate ----------
function writeCode(){ const m=S.mode, L=[]; 
  if(m==='bst'||m==='avl'){
    L.push(`%% ${m==='bst'?'BST':'AVL'} — nodes in pre-order`,'graph TD');
    const pre=n=>{ if(!n) return; L.push(`  ${nid(n.k)}((${n.k}))`); pre(n.l); pre(n.r); }; pre(S[m]);
    const ed=n=>{ if(!n) return; if(n.l) L.push(`  ${nid(n.k)} -->|left| ${nid(n.l.k)}`); if(n.r) L.push(`  ${nid(n.k)} -->|right| ${nid(n.r.k)}`); ed(n.l); ed(n.r); }; ed(S[m]);
  } else if(m==='mway'){
    L.push(`%% m ${S.mway.m}`,'graph TD');
    const pre=n=>{ if(!n) return; L.push(`  m${n.id}["${n.keys.join(' | ')}"]`); n.ch.forEach(pre); }; pre(S.mway.root);
    const ed=n=>{ if(!n) return; n.ch.forEach((c,i)=>{ if(c) L.push(`  m${n.id} -->|${i}| m${c.id}`); }); n.ch.forEach(ed); }; ed(S.mway.root);
  } else { const G=S.graph;
    L.push(`%% ${G.directed?'directed':'undirected'}, ${G.weighted?'weighted':'unweighted'} graph`,'graph LR');
    G.V.forEach(v=>L.push(`  ${v}((${v}))`));
    G.E.forEach(e=>{ const a=G.directed?'-->':'---'; L.push(`  ${e.u} ${a}${G.weighted?`|${e.w}|`:''} ${e.v}`); });
  }
  if(cur) cur.nodes.forEach(n=>L.push(`%% pos ${n.id} ${Math.round(n.x)} ${Math.round(n.y)}`));
  if(document.activeElement!==$('code')) $('code').value=L.join('\n');
}
