// ---------- Mermaid: apply ----------
function applyCode(){ const txt=$('code').value, lines=txt.split('\n'); const m=S.mode; $('err').textContent='';
  const pos={};
  try{
    lines.forEach(l=>{ const p=l.match(/^\s*%%\s*pos\s+(\S+)\s+(-?\d+(?:\.\d+)?)\s+(-?\d+(?:\.\d+)?)/); if(p) pos[p[1]]=[+p[2],+p[3]]; });
    if(m==='bst'||m==='avl'){
      let root=null; const seen=new Set();
      lines.forEach(l=>{ if(/^\s*%%/.test(l)) return;
        for(const x of l.matchAll(/\(\((-?\d+(?:\.\d+)?)\)\)/g)){ const k=+x[1]; if(!seen.has(k)){ seen.add(k); root = m==='bst'?bstIns(root,k):avlIns(root,k);} } });
      S[m]=root;
    } else if(m==='mway'){
      const mm=txt.match(/%%\s*m\s+(\d+)/); if(mm){ const v=+mm[1]; if(v<2) throw 'm must be at least 2'; S.mway.m=v; }
      S.mway.root=null; S.mway.c=0; const seen=new Set();
      lines.forEach(l=>{ if(/^\s*%%/.test(l)) return; const x=l.match(/\["([^"]*)"\]/); if(!x) return;
        x[1].split('|').map(s=>s.trim()).filter(s=>s!=='').forEach(s=>{ const k=+s; if(isNaN(k)) throw `invalid key: ${s}`;
          if(!seen.has(k)){ seen.add(k); S.mway.root=mwIns(S.mway.root,k);} }); });
    } else {
      const V=[], E=[]; let dir=false, w=false; const addV=v=>{ if(!V.includes(v)) V.push(v); };
      lines.forEach(l=>{ if(/^\s*%%/.test(l)||/^\s*graph\b/.test(l)||!l.trim()) return;
        const e=l.match(/^\s*(\w+)(?:\(\([^)]*\)\))?\s*(-->|---)\s*(?:\|([^|]*)\|\s*)?(\w+)(?:\(\([^)]*\)\))?\s*$/);
        if(e){ addV(e[1]); addV(e[4]); if(e[2]==='-->') dir=true; if(e[3]!==undefined){ w=true; }
          E.push({u:e[1],v:e[4],w:e[3]!==undefined?e[3].trim():''}); return; }
        const n=l.match(/^\s*(\w+)(?:\(\([^)]*\)\))?\s*$/); if(n){ addV(n[1]); return; }
        throw `unrecognized line: "${l.trim()}"`; });
      Object.assign(S.graph,{V,E,directed:dir,weighted:w});
    }
    stopAnim(); S.anim=null; S.pos[m]=pos; S.log=['text applied']; S.hl=null; $('code').blur(); buildPanel(); render();
  }catch(err){ $('err').textContent = typeof err==='string'?err:'Could not read the text.'; }
}

// ---------- Panel ----------
function buildPanel(){ const p=$('panel'), m=S.mode;
  if(m==='bst'||m==='avl'){
    p.innerHTML=`<h1>${m==='bst'?'Binary search tree':'AVL tree'}</h1>
      <label class="field"><span class="field-label">Values</span><input class="input" type="text" id="val" placeholder="e.g. 50 30 70 20"></label>
      <div class="actions"><button class="btn btn-primary" id="ins">Insert</button><button class="btn" id="del">Delete</button><button class="btn" id="find">Search</button><button class="btn" id="rnd">Random</button><button class="btn" id="clr">Clear</button></div>
      <p class="hint">Separate numbers with spaces or commas. Search uses the first one. Drag nodes to rearrange.</p>
      <h2>Traversals</h2>
      <div class="actions"><button class="btn" data-w="pre">Pre-order</button><button class="btn" data-w="in">In-order</button><button class="btn" data-w="post">Post-order</button><button class="btn" data-w="level">Level-order</button></div>
      <div class="status" id="info"></div><h2>History</h2><div class="log" id="log"></div>`;
  } else if(m==='mway'){
    p.innerHTML=`<h1>m-way search tree</h1>
      <label class="field"><span class="field-label">Order m (2 to 10)</span><input class="input" type="number" id="mval" min="2" max="10" value="${S.mway.m}"></label>
      <label class="field"><span class="field-label">Values</span><input class="input" type="text" id="val" placeholder="e.g. 40 10 80 25"></label>
      <div class="actions"><button class="btn btn-primary" id="ins">Insert</button><button class="btn" id="find">Search</button><button class="btn" id="rnd">Random</button><button class="btn" id="clr">Clear</button></div>
      <p class="hint">Each node holds up to m−1 keys. When a node is full, the key goes down to the child between its neighboring keys. Changing m rebuilds the tree.</p>
      <div class="status" id="info"></div><h2>History</h2><div class="log" id="log"></div>`;
  } else { const G=S.graph;
    p.innerHTML=`<h1>Graph</h1>
      <label class="check"><input type="checkbox" id="gdir" ${G.directed?'checked':''}> Directed</label>
      <label class="check"><input type="checkbox" id="gw" ${G.weighted?'checked':''}> Weighted</label>
      <h2>Vertices</h2>
      <label class="field"><span class="field-label">Vertex names</span><input class="input" type="text" id="vv" placeholder="e.g. A B C"></label>
      <div class="actions"><button class="btn" id="addv">Add</button><button class="btn" id="delv">Remove</button></div>
      <h2>Edges</h2>
      <div class="inputs"><label class="field"><span class="field-label">From</span><input class="input" type="text" id="eu" placeholder="A"></label><label class="field"><span class="field-label">To</span><input class="input" type="text" id="ev" placeholder="B"></label></div>
      <label class="field"><span class="field-label">Weight (default 1)</span><input class="input" type="text" id="ew" placeholder="1"></label>
      <div class="actions"><button class="btn btn-primary" id="adde">Connect</button><button class="btn" id="dele">Disconnect</button><button class="btn" id="clr">Clear graph</button></div>
      <p class="hint">Vertex names accept letters, numbers and _. Connecting a new vertex creates it automatically.</p>
      <h2>Searches</h2>
      <div class="inputs"><label class="field"><span class="field-label">Source</span><input class="input" type="text" id="src" placeholder="A"></label><label class="field"><span class="field-label">Target (optional)</span><input class="input" type="text" id="dst" placeholder="D"></label></div>
      <div class="actions"><button class="btn" id="bfs">BFS</button><button class="btn" id="dfs">DFS</button><button class="btn" id="dij">Dijkstra</button><button class="btn" id="bf">Bellman-Ford</button></div>
      <p class="hint">The target is only used by Dijkstra and Bellman-Ford, to highlight the shortest path. Bellman-Ford accepts negative weights. In unweighted graphs, each edge counts as 1.</p>
      <div class="status" id="info"></div><h2>History</h2><div class="log" id="log"></div>`;
  }
  wirePanel();
}
const nums = s => s.split(/[\s,;]+/).filter(Boolean).map(Number).filter(x=>!isNaN(x));
const names = s => s.split(/[\s,;]+/).filter(x=>/^\w+$/.test(x));
function wirePanel(){ const m=S.mode, on=(id,f)=>{ const e=$(id); if(e) e.onclick=()=>{ stopAnim(); S.anim=null; f(); }; };
  const val=$('val'); if(val) val.onkeydown=e=>{ if(e.key==='Enter') $('ins').click(); };
  on('ins',()=>{ const ks=nums(val.value); if(!ks.length) return; ks.forEach(k=>{ log(`insert ${k}`);
      if(m==='bst') S.bst=bstIns(S.bst,k); else if(m==='avl') S.avl=avlIns(S.avl,k); else S.mway.root=mwIns(S.mway.root,k); });
    S.hl=ks[ks.length-1]; val.value=''; S.pos[m]={}; render(); });
  on('del',()=>{ nums(val.value).forEach(k=>{ log(`delete ${k}`); S[m]= m==='bst'?bstDel(S[m],k):avlDel(S[m],k); }); S.hl=null; val.value=''; S.pos[m]={}; render(); });
  on('find',()=>{ const k=nums(val.value)[0]; if(k===undefined) return; treeSearch(k); });
  document.querySelectorAll('[data-w]').forEach(b=>b.onclick=()=>{ if(S[m]) treeWalk(b.dataset.w); });
  on('rnd',()=>{ const k=Math.floor(Math.random()*99)+1; val.value=k; $('ins').click(); });
  on('clr',()=>{ if(m==='graph'){ S.graph.V=[]; S.graph.E=[]; } else if(m==='mway'){ S.mway.root=null; S.mway.c=0; } else S[m]=null;
    S.pos[m]={}; S.log=[]; S.hl=null; render(); });
  const mv=$('mval'); if(mv) mv.onchange=()=>{ const v=Math.max(2,Math.min(10,+mv.value||3)); mv.value=v;
    const ks=[]; const walk=n=>{ if(!n) return; ks.push(...n.keys); n.ch.forEach(walk); }; walk(S.mway.root);
    S.mway.m=v; S.mway.root=null; S.mway.c=0; S.log=[]; ks.forEach(k=>S.mway.root=mwIns(S.mway.root,k)); log(`order changed to m = ${v}`); S.pos.mway={}; render(); };
  if(m==='graph'){ const G=S.graph;
    $('gdir').onchange=e=>{ G.directed=e.target.checked; render(true); };
    $('gw').onchange=e=>{ G.weighted=e.target.checked; render(true); };
    $('vv').onkeydown=e=>{ if(e.key==='Enter') $('addv').click(); };
    on('addv',()=>{ names($('vv').value).forEach(v=>{ if(!G.V.includes(v)){ G.V.push(v); log(`vertex ${v}`);} }); $('vv').value=''; render(); });
    on('delv',()=>{ names($('vv').value).forEach(v=>{ G.V=G.V.filter(x=>x!==v); G.E=G.E.filter(e=>e.u!==v&&e.v!==v); delete S.pos.graph[v]; log(`remove vertex ${v}`); }); $('vv').value=''; render(); });
    const edgeIn=()=>{ const u=$('eu').value.trim(), v=$('ev').value.trim(); return (/^\w+$/.test(u)&&/^\w+$/.test(v))?[u,v]:null; };
    const same=(e,u,v)=>(e.u===u&&e.v===v)||(!G.directed&&e.u===v&&e.v===u);
    on('adde',()=>{ const p=edgeIn(); if(!p) return; const [u,v]=p; [u,v].forEach(x=>{ if(!G.V.includes(x)) G.V.push(x); });
      const w=$('ew').value.trim()||'1'; const ex=G.E.find(e=>same(e,u,v));
      if(ex){ ex.w=w; log(`weight of ${u}–${v} = ${w}`);} else { G.E.push({u,v,w}); log(`connect ${u} ${G.directed?'→':'–'} ${v}${G.weighted?` (${w})`:''}`); }
      $('eu').value=$('ev').value=$('ew').value=''; $('eu').focus(); render(true); });
    on('dele',()=>{ const p=edgeIn(); if(!p) return; G.E=G.E.filter(e=>!same(e,p[0],p[1])); log(`disconnect ${p[0]}–${p[1]}`); render(true); });
    ['eu','ev','ew'].forEach(id=>$(id).onkeydown=e=>{ if(e.key==='Enter') $('adde').click(); });
    const src=()=>{ const v=$('src').value.trim(); if(!G.V.includes(v)){ S.log=[]; log(v?`vertex ${v} does not exist`:'enter a source vertex'); render(true); return null; } return v; };
    on('bfs',()=>{ const v=src(); if(v) graphWalk('bfs',v); });
    on('dfs',()=>{ const v=src(); if(v) graphWalk('dfs',v); });
    on('dij',()=>{ const v=src(); if(!v) return; const t=$('dst').value.trim();
      if(t&&!G.V.includes(t)){ S.log=[]; log(`vertex ${t} does not exist`); render(true); return; } dijkstra(v,t||null); });
    on('bf',()=>{ const v=src(); if(!v) return; const t=$('dst').value.trim();
      if(t&&!G.V.includes(t)){ S.log=[]; log(`vertex ${t} does not exist`); render(true); return; } bellmanFord(v,t||null); });
  }
}
function renderPanelInfo(){ const i=$('info'), lg=$('log'); if(!i) return; const m=S.mode;
  if(m==='graph'){ const G=S.graph; i.innerHTML=`${G.V.length} vertices, ${G.E.length} edges<br>Status: <b>${connInfo()}</b>`; }
  else if(m==='mway'){ let n=0,k=0,d=0; const w=(x,l)=>{ if(!x) return; n++; k+=x.keys.length; d=Math.max(d,l); x.ch.forEach(c=>w(c,l+1)); }; w(S.mway.root,1);
    i.innerHTML=`m = ${S.mway.m}: ${n} nodes, ${k} keys, height ${d}`; }
  else { const t=S[m]; let n=0; const c=x=>{ if(x){ n++; c(x.l); c(x.r);} }; c(t);
    const hh=x=>x?1+Math.max(hh(x.l),hh(x.r)):0;
    const ino=[]; const io=x=>{ if(x){ io(x.l); ino.push(x.k); io(x.r);} }; io(t);
    i.innerHTML=`${n} nodes, height ${hh(t)}<br>In-order: ${ino.join(', ')||'—'}`; }
  lg.innerHTML=S.log.map(x=>`<div>${x}</div>`).join('');
}

// ---------- Global events ----------
function selectMode(){
  const links=[...document.querySelectorAll('.tab')];
  const link=links.find(x=>x.hash===location.hash)||links[0];
  links.forEach(x=>x===link?x.setAttribute('aria-current','page'):x.removeAttribute('aria-current'));
  stopAnim(); S.anim=null;
  const home=link.hash==='#home'; $('homePage').hidden=!home; $('workspace').hidden=home; window.scrollTo(0,0);
  if(home) return;
  S.mode=link.hash.slice(1); S.log=[]; S.hl=null; $('err').textContent=''; buildPanel(); render(); }
window.addEventListener('hashchange', selectMode);
$('apply').onclick=applyCode;
$('copy').onclick=async()=>{ try{ await navigator.clipboard.writeText($('code').value); $('copy').textContent='Copied'; }catch{ $('code').select(); document.execCommand('copy'); $('copy').textContent='Copied'; }
  setTimeout(()=>$('copy').textContent='Copy',1200); };
$('resetLayout').onclick=()=>{ S.pos[S.mode]={}; render(); };
$('fit').onclick=()=>fit();
// The exported file has no stylesheet, so each element carries its computed style
const SVG_PROPS=['fill','stroke','stroke-width','font-family','font-size','font-weight','text-anchor','dominant-baseline','paint-order'];
$('dlsvg').onclick=()=>{ const src=$('cv'), s=src.cloneNode(true);
  const from=src.querySelectorAll('*'), to=s.querySelectorAll('*');
  from.forEach((node,i)=>{ const cs=getComputedStyle(node); SVG_PROPS.forEach(k=>to[i].style.setProperty(k,cs.getPropertyValue(k))); });
  const bg=el('rect',{x:view[0]-view[2],y:view[1]-view[3],width:view[2]*3,height:view[3]*3});
  bg.style.fill=getComputedStyle(document.body).backgroundColor; s.insertBefore(bg,s.firstChild); s.setAttribute('xmlns',NS);
  const a=document.createElement('a'); a.href=URL.createObjectURL(new Blob([new XMLSerializer().serializeToString(s)],{type:'image/svg+xml'})); a.download=`adt-${S.mode}.svg`; a.click(); };
// wheel zoom and background panning
$('cv').addEventListener('wheel',e=>{ e.preventDefault(); const p=svgPt(e), f=e.deltaY>0?1.1:1/1.1;
  view=[p.x-(p.x-view[0])*f, p.y-(p.y-view[1])*f, view[2]*f, view[3]*f]; applyView(); },{passive:false});
$('cv').addEventListener('pointerdown',e=>{ if(e.target.closest('g.node')) return; const s=$('cv'); s.setPointerCapture(e.pointerId);
  const p0=svgPt(e); const mv=ev=>{ const p=svgPt(ev); view[0]-=p.x-p0.x; view[1]-=p.y-p0.y; applyView(); };
  const up=()=>{ s.removeEventListener('pointermove',mv); s.removeEventListener('pointerup',up); };
  s.addEventListener('pointermove',mv); s.addEventListener('pointerup',up); });

selectMode();
