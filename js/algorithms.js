// ---------- State ----------
const S = {
  mode:'bst', bst:null, avl:null,
  mway:{m:3, root:null, c:0},
  graph:{V:[], E:[], directed:false, weighted:true},
  pos:{bst:{},avl:{},mway:{},graph:{}},
  log:[], hl:null, anim:null
};
let timer=null;
const delay=()=>1600-(+$('spd').value);
function stopAnim(){ clearTimeout(timer); timer=null; }
function play(steps, done){ stopAnim(); S.hl=null;
  S.anim={vis:new Set(), cur:null, edges:new Set(), dist:null}; let i=0;
  const tick=()=>{ if(i>=steps.length){ S.anim.cur=null; if(done) done(S.anim); render(true); return; }
    steps[i++](S.anim); render(true); timer=setTimeout(tick, delay()); };
  tick(); }
const $ = id => document.getElementById(id);
const nid = k => 'n' + (k<0 ? 'm'+(-k) : String(k).replace('.','_'));
function log(msg){ S.log.unshift(msg); S.log = S.log.slice(0,60); }

// ---------- BST ----------
function bstIns(n,k){ if(!n) return {k,l:null,r:null};
  if(k<n.k) n.l=bstIns(n.l,k); else if(k>n.k) n.r=bstIns(n.r,k); else log(`${k} already exists`); return n; }
function bstDel(n,k){ if(!n){ log(`${k} not found`); return null; }
  if(k<n.k) n.l=bstDel(n.l,k); else if(k>n.k) n.r=bstDel(n.r,k);
  else { if(!n.l) return n.r; if(!n.r) return n.l;
    let s=n.r; while(s.l) s=s.l; log(`delete ${k}: replaced by successor ${s.k}`); n.k=s.k; n.r=bstDel(n.r,s.k); }
  return n; }

// ---------- AVL ----------
const h = n => n?n.h:0;
const upd = n => { n.h = 1+Math.max(h(n.l),h(n.r)); };
const bf = n => n? h(n.l)-h(n.r) : 0;
function rotR(y){ const x=y.l; y.l=x.r; x.r=y; upd(y); upd(x); return x; }
function rotL(x){ const y=x.r; x.r=y.l; y.l=x; upd(x); upd(y); return y; }
function bal(n){ upd(n); const b=bf(n);
  if(b>1){ if(bf(n.l)<0){ log(`left-right double rotation at ${n.k}`); n.l=rotL(n.l);} else log(`single right rotation at ${n.k}`); return rotR(n); }
  if(b<-1){ if(bf(n.r)>0){ log(`right-left double rotation at ${n.k}`); n.r=rotR(n.r);} else log(`single left rotation at ${n.k}`); return rotL(n); }
  return n; }
function avlIns(n,k){ if(!n) return {k,l:null,r:null,h:1};
  if(k<n.k) n.l=avlIns(n.l,k); else if(k>n.k) n.r=avlIns(n.r,k); else { log(`${k} already exists`); return n; }
  return bal(n); }
function avlDel(n,k){ if(!n){ log(`${k} not found`); return null; }
  if(k<n.k) n.l=avlDel(n.l,k); else if(k>n.k) n.r=avlDel(n.r,k);
  else { if(!n.l||!n.r) return n.l||n.r; let s=n.r; while(s.l) s=s.l; n.k=s.k; n.r=avlDel(n.r,s.k); }
  return bal(n); }

// ---------- m-way search tree ----------
function mwIns(n,k){ const M=S.mway;
  if(!n){ return {id:++M.c, keys:[k], ch:[null,null]}; }
  let i=0; while(i<n.keys.length && k>n.keys[i]) i++;
  if(n.keys[i]===k){ log(`${k} already exists`); return n; }
  if(n.keys.length < M.m-1){ n.keys.splice(i,0,k); n.ch.splice(i,0,null); log(`${k} goes into node [${n.keys.join(', ')}]`); }
  else n.ch[i]=mwIns(n.ch[i],k);
  return n; }

// ---------- Graph ----------
function connInfo(){ const G=S.graph; const V=G.V; if(!V.length) return '—';
  const adj={}, radj={}; V.forEach(v=>{adj[v]=[];radj[v]=[];});
  G.E.forEach(e=>{ adj[e.u].push(e.v); radj[e.v].push(e.u); if(!G.directed){ adj[e.v].push(e.u); radj[e.u].push(e.v);} });
  const reach=(s,A)=>{ const seen=new Set([s]), q=[s]; while(q.length){ const x=q.shift(); A[x].forEach(y=>{ if(!seen.has(y)){seen.add(y);q.push(y);} }); } return seen.size; };
  if(!G.directed) return reach(V[0],adj)===V.length ? 'connected' : 'disconnected';
  if(reach(V[0],adj)===V.length && reach(V[0],radj)===V.length) return 'strongly connected';
  const und={}; V.forEach(v=>und[v]=adj[v].concat(radj[v]));
  return reach(V[0],und)===V.length ? 'weakly connected' : 'disconnected'; }

// ---------- Searches and traversals ----------
function treeSearch(k){ const m=S.mode, steps=[]; let found=false;
  if(m==='mway'){ let n=S.mway.root, p=null;
    while(n){ const id='m'+n.id, pid=p, keys=n.keys.slice();
      let i=0; while(i<keys.length&&k>keys[i]) i++;
      const hit=keys[i]===k;
      steps.push(a=>{ a.cur=id; a.vis.add(id); if(pid) a.edges.add(pid+'>'+id);
        log(hit?`[${keys.join(', ')}]: ${k} found at position ${i}`:`[${keys.join(', ')}]: follow pointer ${i}`); });
      if(hit){ found=true; break; } p=id; n=n.ch[i]; }
  } else { let n=S[m], p=null;
    while(n){ const id=nid(n.k), pid=p, v=n.k;
      steps.push(a=>{ a.cur=id; a.vis.add(id); if(pid) a.edges.add(pid+'>'+id);
        log(k===v?`${k} = ${v}: found`:`${k} ${k<v?'<':'>'} ${v}: go ${k<v?'left':'right'}`); });
      if(k===n.k){ found=true; break; } p=id; n=k<n.k?n.l:n.r; } }
  S.log=[]; log(`search for ${k}`);
  play(steps, ()=>{ log(found?`${k} found after ${steps.length} comparison(s)`:`${k} is not in the tree (${steps.length} comparison(s))`); if(found) S.hl=k; }); }

function treeWalk(kind){ const t=S[S.mode], seq=[];
  const go=(n,p)=>{ if(!n) return; const it={id:nid(n.k),k:n.k,p};
    if(kind==='pre') seq.push(it); go(n.l,it.id); if(kind==='in') seq.push(it); go(n.r,it.id); if(kind==='post') seq.push(it); };
  if(kind==='level'){ const q=t?[[t,null]]:[]; while(q.length){ const [n,p]=q.shift(); seq.push({id:nid(n.k),k:n.k,p}); if(n.l) q.push([n.l,nid(n.k)]); if(n.r) q.push([n.r,nid(n.k)]); } }
  else go(t,null);
  const name={pre:'pre-order',in:'in-order',post:'post-order',level:'level-order'}[kind]; const acc=[];
  S.log=[]; log(`${name} traversal`);
  play(seq.map(it=>a=>{ a.cur=it.id; a.vis.add(it.id); if(it.p) a.edges.add(it.p+'>'+it.id); acc.push(it.k); log(`visit ${it.k}`); }),
    ()=>log(`${name}: ${acc.join(', ')}`)); }

function adjList(){ const G=S.graph, adj={}; G.V.forEach(v=>adj[v]=[]);
  G.E.forEach(e=>{ const w=G.weighted?parseFloat(e.w):1;
    adj[e.u].push({to:e.v,w}); if(!G.directed&&e.u!==e.v) adj[e.v].push({to:e.u,w}); });
  Object.values(adj).forEach(l=>l.sort((a,b)=>a.to.localeCompare(b.to,undefined,{numeric:true}))); return adj; }

function graphWalk(kind, s){ const adj=adjList(), steps=[], order=[];
  if(kind==='bfs'){ const seen=new Set([s]), q=[s];
    steps.push(a=>{ a.vis.add(s); log(`start at ${s}; queue: ${s}`); });
    while(q.length){ const x=q.shift(); order.push(x); const snapQ=q.slice();
      steps.push(a=>{ a.cur=x; log(`dequeue ${x}`); });
      adj[x].forEach(({to})=>{ if(!seen.has(to)){ seen.add(to); q.push(to); const qq=q.slice();
        steps.push(a=>{ a.vis.add(to); a.edges.add(x+'>'+to); log(`discover ${to}; queue: ${qq.join(', ')}`); }); } }); }
  } else { const seen=new Set();
    const dfs=(x,p)=>{ seen.add(x); order.push(x);
      steps.push(a=>{ a.cur=x; a.vis.add(x); if(p) a.edges.add(p+'>'+x); log(p?`go down ${p} → ${x}`:`start at ${x}`); });
      adj[x].forEach(({to})=>{ if(!seen.has(to)) dfs(to,x); });
      if(p) steps.push(a=>{ a.cur=p; log(`backtrack from ${x} to ${p}`); }); };
    dfs(s,null); }
  const name=kind==='bfs'?'BFS (breadth-first)':'DFS (depth-first)';
  S.log=[]; log(`${name} from ${s}`);
  play(steps, ()=>{ log(`visit order: ${order.join(', ')}`);
    const missed=S.graph.V.filter(v=>!order.includes(v)); if(missed.length) log(`unreached: ${missed.join(', ')}`); }); }

function dijkstra(s, t){ const G=S.graph, adj=adjList();
  if(G.E.some(e=>G.weighted&&(isNaN(parseFloat(e.w))||parseFloat(e.w)<0))){ S.log=[]; log('Dijkstra needs numeric, non-negative weights'); render(true); return; }
  const dist={}, prev={}, done=new Set(), steps=[]; G.V.forEach(v=>dist[v]=Infinity); dist[s]=0;
  steps.push(a=>{ a.dist={}; G.V.forEach(v=>a.dist[v]=Infinity); a.dist[s]=0; log(`d(${s}) = 0, all others = ∞`); });
  while(true){ let u=null; G.V.forEach(v=>{ if(!done.has(v)&&dist[v]<Infinity&&(u===null||dist[v]<dist[u])) u=v; });
    if(u===null) break; done.add(u); const du=dist[u], pu=prev[u];
    steps.push(a=>{ a.cur=u; a.vis.add(u); if(pu) a.edges.add(pu+'>'+u); log(`settle ${u} with d = ${du}`); });
    adj[u].forEach(({to,w})=>{ if(done.has(to)) return; const nd=+(du+w).toFixed(6);
      if(nd<dist[to]){ const old=dist[to]; dist[to]=nd; prev[to]=u;
        steps.push(a=>{ a.dist[to]=nd; log(`relax ${u} → ${to}: ${old===Infinity?'∞':old} → ${nd}`); }); } }); }
  S.log=[]; log(`Dijkstra from ${s}`);
  play(steps, a=>{
    if(t){ if(dist[t]===Infinity){ log(`${t} is not reachable from ${s}`); return; }
      const path=[t]; while(path[0]!==s) path.unshift(prev[path[0]]);
      a.edges=new Set(); a.vis=new Set(path); for(let i=1;i<path.length;i++) a.edges.add(path[i-1]+'>'+path[i]);
      log(`shortest path ${s} → ${t}: ${path.join(' → ')} (cost ${dist[t]})`); }
    else log('distances: '+G.V.map(v=>`${v}=${dist[v]===Infinity?'∞':dist[v]}`).join(', ')); }); }

function bellmanFord(s, t){ const G=S.graph;
  if(G.weighted&&G.E.some(e=>isNaN(parseFloat(e.w)))){ S.log=[]; log('Bellman-Ford needs numeric weights'); render(true); return; }
  const E=[]; G.E.forEach(e=>{ const w=G.weighted?parseFloat(e.w):1; E.push({u:e.u,v:e.v,w}); if(!G.directed&&e.u!==e.v) E.push({u:e.v,v:e.u,w}); });
  const dist={}, prev={}, steps=[]; G.V.forEach(v=>dist[v]=Infinity); dist[s]=0;
  const fmt=x=>x===Infinity?'∞':x;
  steps.push(a=>{ a.dist={}; G.V.forEach(v=>a.dist[v]=Infinity); a.dist[s]=0; a.vis.add(s); log(`d(${s}) = 0, all others = ∞; up to ${G.V.length-1} iterations over ${E.length} edges`); });
  let it=0;
  for(it=1; it<G.V.length; it++){ let changed=false; const k=it;
    steps.push(a=>{ a.edges=new Set(); a.cur=null; log(`— iteration ${k} —`); });
    E.forEach(({u,v,w})=>{ if(dist[u]===Infinity) return; const nd=+(dist[u]+w).toFixed(6);
      if(nd<dist[v]){ const old=dist[v]; dist[v]=nd; prev[v]=u; changed=true;
        steps.push(a=>{ a.cur=v; a.vis.add(v); a.edges.add(u+'>'+v); a.dist[v]=nd; log(`relax ${u} → ${v} (weight ${w}): ${fmt(old)} → ${nd}`); }); } });
    if(!changed){ steps.push(a=>log(`no change in iteration ${k}: stopping early`)); break; } }
  // negative cycle check
  const bad=E.filter(({u,v,w})=>dist[u]!==Infinity&&dist[u]+w<dist[v]-1e-9);
  S.log=[]; log(`Bellman-Ford from ${s}`);
  play(steps, a=>{
    if(bad.length){ a.edges=new Set(bad.map(e=>e.u+'>'+e.v)); a.vis=new Set(bad.flatMap(e=>[e.u,e.v]));
      log(`reachable negative cycle: ${bad.map(e=>e.u+'→'+e.v).join(', ')} can still be relaxed. Distances are undefined.`);
      if(!G.directed) log('note: in an undirected graph, any negative edge already forms a negative cycle (there and back)'); return; }
    log('final check: no edge can be relaxed, so there is no negative cycle');
    if(t){ if(dist[t]===Infinity){ log(`${t} is not reachable from ${s}`); return; }
      const path=[t]; while(path[0]!==s) path.unshift(prev[path[0]]);
      a.edges=new Set(); a.vis=new Set(path); for(let i=1;i<path.length;i++) a.edges.add(path[i-1]+'>'+path[i]);
      log(`shortest path ${s} → ${t}: ${path.join(' → ')} (cost ${dist[t]})`); }
    else log('distances: '+G.V.map(v=>`${v}=${fmt(dist[v])}`).join(', ')); }); }
