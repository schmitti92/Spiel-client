import {SNOW_TIMING,snowStagger,snowImpactAt} from './mission-4-snow-camera.mjs?v=1';
// Portal soldiers are distinct from boss and ranged units. Coordinates are unchanged.
export function soldier(el,txt,p,id,parent,detail=''){
 const g=el('g',{'data-detail':detail||'Portalgegner G'+id,role:'button',tabindex:0,'aria-label':detail||'Portalgegner G'+id,class:'m4-enemy-token'},parent);
 el('circle',{cx:p.x,cy:p.y,r:20,fill:'#461e2a','fill-opacity':.65,stroke:'#ff765d','stroke-width':1.5,class:'m4-enemy-aura'},g);
 el('path',{d:'M'+p.x+' '+(p.y-17)+' l15 7 v17 l-15 9 -15 -9 v-17 Z',fill:'#431b26',stroke:'#ffae70','stroke-width':2.3},g);
 const face=el('g',{transform:'translate('+p.x+' '+p.y+')','pointer-events':'none'},g);
 el('path',{d:'M-9 -3 L-7 -11 7 -11 9 -3 Z',fill:'#b84939',stroke:'#ffbb7e','stroke-width':1},face);
 el('rect',{x:-9,y:-4,width:18,height:3,rx:1,fill:'#efb86d'},face);
 el('rect',{x:-7,y:-1,width:14,height:9,rx:2,fill:'#f4d2aa'},face);
 el('path',{d:'M-5 1 L-1 3 M5 1 L1 3',stroke:'#642d35','stroke-width':2,'stroke-linecap':'round'},face);
 el('path',{d:'M-4 6 H4',stroke:'#642d35','stroke-width':1.7},face);
 el('rect',{x:p.x-11,y:p.y+13,width:22,height:12,rx:4,fill:'#311925',stroke:'#f4a86c','stroke-width':1},g);
 txt({x:p.x,y:p.y+19},'G'+id,9,'#fff2cf',g);return g;
}
export function portalMarker(el,txt,p,closed,parent,winter=false){
 const g=el('g',{'data-detail':closed?'Portal 1 · geschlossen':'Portal 1 · Spielzeugsoldaten',role:'button',tabindex:0,'aria-label':closed?'Portal 1 geschlossen':'Portal 1 aktiv'},parent);
 if(winter&&!closed){const a=el('g',{transform:'translate('+p.x+' '+p.y+')','pointer-events':'none','data-forest-portal':'true'},g);el('circle',{cx:p.x,cy:p.y,r:24,fill:'transparent'},g);el('ellipse',{cx:0,cy:12,rx:27,ry:13,fill:'#101d2b','fill-opacity':.75},a);el('circle',{cx:0,cy:0,r:25,fill:'#24694e','fill-opacity':.24,stroke:'#a0edaa','stroke-opacity':.7,class:'m4-portal-aura'},a);el('circle',{cx:0,cy:0,r:21,fill:'#354f54',stroke:'#b1c6cb','stroke-width':3},a);for(let i=0;i<8;i++){const t=i*Math.PI/4;const x=19*Math.cos(t),y=19*Math.sin(t);el('rect',{x:x-1.6,y:y-3,width:3.2,height:6,rx:1,fill:'#c5f8ac',transform:'rotate('+(i*45+90)+' '+x+' '+y+')'},a);}el('circle',{cx:0,cy:0,r:15.5,fill:'#0d302b',stroke:'#83dfaa','stroke-width':2},a);const spin=el('g',{},a);el('path',{d:'M0 -12 C15 -12 16 11 0 12 C-14 12 -14 -7 -1 -7 C7 -7 8 5 0 5 C-5 5 -5 0 0 0',fill:'none',stroke:'#a9ffd0','stroke-width':2.8,'stroke-linecap':'round'},spin);el('path',{d:'M-9 -8 Q-1 -14 9 -8 M-10 8 Q0 16 10 7',fill:'none',stroke:'#e8f4aa','stroke-width':1.7,'stroke-linecap':'round'},spin);if(!globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches)el('animateTransform',{attributeName:'transform',type:'rotate',from:'0',to:'360',dur:'3.2s',repeatCount:'indefinite'},spin);return g;}
 el('circle',{cx:p.x,cy:p.y,r:22,fill:closed?'#263b47':'#682c46','fill-opacity':.55,stroke:closed?'#84969d':'#fc9270','stroke-width':2,class:closed?'':'m4-portal-aura'},g);
 el('circle',{cx:p.x,cy:p.y,r:14,fill:closed?'#2d3f49':'#34172c',stroke:closed?'#81939c':'#ffb578','stroke-width':2.5},g);
 if(closed)txt(p,'🔒',15,'#ddd',g);else{const spin=el('g',{transform:'translate('+p.x+' '+p.y+')'},g);el('path',{d:'M0 -10 C12 -10 14 9 0 10 C-12 10 -12 -5 0 -5 C6 -5 7 4 0 4 C-3 4 -3 0 0 0',fill:'none',stroke:'#ff9b76','stroke-width':2.4,'stroke-linecap':'round'},spin);const rot=el('animateTransform',{attributeName:'transform',type:'rotate',from:'0 0 0',to:'360 0 0',dur:'3s',repeatCount:'indefinite',additive:'sum'},spin);if(globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches)rot.remove();}
 txt({x:p.x,y:p.y+30},'P1',11,'#ffe3bc',g);return g;
}
export function portalSummary(state,turn,cap=8){
 const enemies=state.pieces.filter(p=>p.color==='enemy'&&!p.cave);
 return {count:enemies.length,remaining:state.portal1.closed?null:3-(turn%3),closed:state.portal1.closed,full:enemies.length>=cap,enemies:enemies.map(p=>({id:p.id,field:p.field}))};
}

// Motion plans are explicit and independent of rendering. No game mutations.
export function combatVisuals(board,before,after,visual=null){
 const motions=[],bursts=[];const spawnPoint=board.source.spawnPoints[0],move=visual?.action;
 const previous=new Map(before.map(p=>[p.id,p]));const next=new Map(after.map(p=>[p.id,p]));
 for(const p of before)if(p.color==='enemy'&&!next.has(p.id))bursts.push({kind:'defeat',position:p.position,id:p.id});
 for(const p of after){const old=previous.get(p.id);
  if(p.color==='enemy'){
   const fresh=!old,entry=p.cave?board.source.spawnPoints[1]:spawnPoint;if(fresh)bursts.push({kind:'spawn',position:entry,id:p.id});
   if(move?.id===p.id){const start=board.fields[move.from-1].position;const route=move.path.length?move.path.map(f=>board.fields[f-1].position):[p.position];motions.push({id:p.id,points:[...(fresh?[spawnPoint]:[]),start,...route],kind:'enemy'});}
   else if(fresh)motions.push({id:p.id,points:[entry,p.position],kind:'enemy'});
   else if(old.field!==p.field)motions.push({id:p.id,points:[old.position,p.position],kind:'enemy'});
  }else if(old&&move&&(move.hits.includes(p.id)||move.targetId===p.id)){
   if(move.hits.includes(p.id))bursts.push({kind:'hit',position:old.position,id:p.id});
   if(old.field!==p.field)motions.push({id:p.id,points:[old.position,p.position],kind:'return'});
  }
 }
 return {motions,bursts};
}
export const motionSeconds=motion=>Math.max(.38,Math.min(3.2,(motion.points.length-1)*.24));
export function drawCombatBurst(el,txt,svg,burst,delay=0){
 const p=burst.position,g=el('g',{'pointer-events':'none','aria-hidden':'true',opacity:0},svg),color=burst.kind==='spawn'?'#ffc183':burst.kind==='hit'?'#ff695e':burst.kind==='regroup'?'#8fe6ff':'#ffdb9e';
 const ring=el('circle',{cx:p.x,cy:p.y,r:12,fill:'none',stroke:color,'stroke-width':4},g);
 el('animate',{attributeName:'r',values:'9;32;46',dur:'.65s',begin:delay+'s',fill:'freeze'},ring);
 el('animate',{attributeName:'opacity',values:'0;1;1;0',keyTimes:'0;.12;.45;1',dur:'.75s',begin:delay+'s',fill:'freeze'},g);
 for(let i=0;i<8;i++){const a=i*Math.PI/4;el('line',{x1:p.x+Math.cos(a)*18,y1:p.y+Math.sin(a)*18,x2:p.x+Math.cos(a)*33,y2:p.y+Math.sin(a)*33,stroke:color,'stroke-width':3,'stroke-linecap':'round'},g);}
 txt({x:p.x,y:p.y-35},burst.kind==='spawn'?'NEU':burst.kind==='hit'?'TREFFER':burst.kind==='portal-destroyed'?'PORTAL ZERSTÖRT':burst.kind==='regroup'?'TELEPORT':'BESIEGT',12,color,g);
}
export function animateCombatMotion(el,g,p,motion,delay=0){
 const points=motion.points,seconds=motionSeconds(motion),path='M'+points.map(q=>(q.x-p.x)+','+(q.y-p.y)).join(' L');
 // Explicit key points equalize time per field despite unequal field spacing.
 const lengths=[0];for(let i=1;i<points.length;i++)lengths.push(lengths.at(-1)+Math.hypot(points[i].x-points[i-1].x,points[i].y-points[i-1].y));
 const total=lengths.at(-1);if(!total)return;
 el('animateMotion',{path,dur:seconds+'s',begin:delay+'s',fill:'freeze',calcMode:'linear',keyPoints:lengths.map(n=>n/total).join(';'),keyTimes:lengths.map((_,i)=>i/(lengths.length-1)).join(';')},g);
 // Hold at previous location until the scheduled motion begins.
 if(delay>0)el('animateTransform',{attributeName:'transform',type:'translate',from:(points[0].x-p.x)+' '+(points[0].y-p.y),to:(points[0].x-p.x)+' '+(points[0].y-p.y),begin:'0s',dur:delay+'s',fill:'remove'},g);
}

/** Shaded 3D-look SVG snowmen on the six original enemy positions. */
export function snowman(el,txt,p,id,parent,throwing=false,delay=0){
 const g=el('g',{'data-detail':'Schneemann '+id,role:'button',tabindex:0,'aria-label':'Schneemann '+id},parent);
 const local=el('g',{transform:'translate('+p.x+' '+p.y+')'},g),defs=el('defs',{},local),gradient=el('radialGradient',{id:'snowman-ice-'+id,cx:'30%',cy:'23%',r:'80%'},defs);
 for(const [offset,color] of [['0%','#ffffff'],['48%','#e9f8ff'],['100%','#648eb4']])el('stop',{offset,'stop-color':color},gradient);
 const fill='url(#snowman-ice-'+id+')';
 el('ellipse',{cx:0,cy:15,rx:17,ry:5,fill:'#132a44','fill-opacity':.6},local);
 el('circle',{cx:0,cy:4,r:15,fill,stroke:'#b9e8ff','stroke-width':1},local);
 el('circle',{cx:0,cy:-12,r:12,fill,stroke:'#b9e8ff','stroke-width':1},local);
 el('path',{d:'M-10 -25 H10 L8 -34 H-8 Z M-15 -25 H15 V-21 H-15 Z',fill:'#263042',stroke:'#9baac0','stroke-width':1},local);
 el('path',{d:'M-10 -4 Q0 3 10 -4 L10 1 Q0 7 -10 1 Z M7 1 L12 10 L5 10 Z',fill:'#bf334c'},local);
 for(const x of [-4,4])el('circle',{cx:x,cy:-14,r:1.9,fill:'#263042'},local);
 el('path',{d:'M0 -12 L8 -9 L0 -9 Z',fill:'#f99736'},local);
 for(const y of [5,11])el('circle',{cx:0,cy:y,r:1.8,fill:'#43516b'},local);
 for(const side of [-1,1]){
  const arm=el('g',{},local),pivot=side*11,ball=el('circle',{cx:side*21,cy:-11,r:5.7,fill:'#f6fcff',stroke:'#89cde9','stroke-width':1},arm);
  el('path',{d:'M'+pivot+' 0 L'+side*19+' -9 L'+side*23+' -8',stroke:'#88634b','stroke-width':2.5,'stroke-linecap':'round'},arm);
  el('circle',{cx:side*19.7,cy:-12.7,r:1.8,fill:'white'},arm);
  if(throwing){const stagger=snowStagger(id);
   el('animateTransform',{attributeName:'transform',type:'rotate',values:'0 '+pivot+' 0;'+(-side*58)+' '+pivot+' 0;'+(side*76)+' '+pivot+' 0;0 '+pivot+' 0',keyTimes:'0;.49;.72;1',begin:(delay+SNOW_TIMING.windup+stagger)+'s',dur:'.75s',fill:'freeze'},arm);
   el('animate',{attributeName:'opacity',values:'1;0;0;1',keyTimes:'0;.03;.9;1',begin:(delay+SNOW_TIMING.release+stagger)+'s',dur:'1.4s',fill:'freeze'},ball);
  }
 }
 if(throwing)el('animateTransform',{attributeName:'transform',type:'translate',additive:'sum',values:'0 0;0 -5;0 2;0 0',keyTimes:'0;.4;.7;1',begin:(delay+SNOW_TIMING.windup+snowStagger(id))+'s',dur:'.8s',fill:'remove'},local);
 return g;
}
// Two long visible flights per snowman, plus a short falling snowball and
// a powder puff at each remaining vulnerable field. No protected target is supplied.
export function primarySnowShots(shots){
 const grouped=new Map();
 for(const shot of shots){if(shot.protected)continue;if(!grouped.has(shot.enemyId))grouped.set(shot.enemyId,[]);grouped.get(shot.enemyId).push(shot);}
 const primary=[];
 for(const group of grouped.values()){
  const ordered=[...group].sort((a,b)=>Math.hypot(a.to.x-a.from.x,a.to.y-a.from.y)-Math.hypot(b.to.x-b.from.x,b.to.y-b.from.y));
  primary.push({...ordered[0],hand:-1});if(ordered.length>1)primary.push({...ordered.at(-1),hand:1});
 }
 return primary;
}
export function drawSnowVolley(el,txt,svg,fx){
 const primary=new Map(primarySnowShots(fx.shots).map(s=>[s.field,s]));
 const layer=el('g',{'pointer-events':'none','aria-hidden':'true'},svg);
 for(const shot of fx.shots){
  if(shot.protected)continue;
  const z=shot.to,impact=fx.delay+snowImpactAt(shot.field),lead=primary.get(shot.field),start=lead?fx.delay+SNOW_TIMING.release+snowStagger(shot.enemyId):impact-.28;
  const a=lead?{x:shot.from.x+lead.hand*21,y:shot.from.y-11}:{x:z.x-9,y:z.y-40};
  const dur=Math.max(.12,impact-start),ball=el('g',{opacity:0},layer);
  el('circle',{cx:0,cy:0,r:lead?5.8:4.1,fill:'#f8fdff',stroke:'#9cddff','stroke-width':1.2},ball);
  el('circle',{cx:-1.6,cy:-1.6,r:1.7,fill:'white'},ball);
  el('animateMotion',{path:'M'+a.x+','+a.y+' Q'+((a.x+z.x)/2)+','+(Math.min(a.y,z.y)-(lead?65:10))+' '+z.x+','+z.y,begin:start+'s',dur:dur+'s',fill:'freeze'},ball);
  el('animate',{attributeName:'opacity',values:'0;1;1;0',keyTimes:'0;.06;.94;1',begin:start+'s',dur:dur+'s',fill:'freeze'},ball);
  const puff=el('g',{opacity:0},layer);
  el('circle',{cx:z.x,cy:z.y,r:4,fill:'none',stroke:'#d5f3ff','stroke-width':2},puff);
  for(let k=0;k<5;k++){const a=k*Math.PI*2/5;el('circle',{cx:z.x+Math.cos(a)*7,cy:z.y+Math.sin(a)*7,r:3.3,fill:'#f5fcff'},puff);}
  el('animate',{attributeName:'opacity',values:'0;1;.7;0',keyTimes:'0;.14;.5;1',begin:impact+'s',dur:'.45s',fill:'freeze'},puff);
  el('animateTransform',{attributeName:'transform',type:'translate',values:'0 0;0 -4;0 -10',begin:impact+'s',dur:'.45s',fill:'freeze'},puff);
  const ring=el('circle',{cx:z.x,cy:z.y,r:4,fill:'none',stroke:'#b6eaff','stroke-width':2,opacity:0},layer);
  el('animate',{attributeName:'opacity',values:'0;1;0',begin:impact+'s',dur:'.42s',fill:'freeze'},ring);el('animate',{attributeName:'r',values:'4;13;18',begin:impact+'s',dur:'.42s',fill:'freeze'},ring);
 }
}

export function drawPrison(el,txt,svg,prison,captives,rescued,complete,animate,palette){
 const q=prison,z=q.size,x=q.position.x-z/2,y=q.position.y-z/2;
 const g=el('g',{'data-detail':complete?'Gefängnis geöffnet · alle neun befreit':'Gefängnis · neun Gefangene'},svg);
 el('rect',{x,y,width:z,height:z,rx:9,fill:complete?'#244d3b':'#18252e',stroke:complete?'#9df4b4':'#9eacb5','stroke-width':3},g);
 for(const c of (complete?rescued:captives)){
  const i=(complete?rescued:captives).indexOf(c),end={x:c.position.x+(i%3-1)*12,y:c.position.y+26},p=complete?end:c.position;
  const pawn=el('g',{},g);el('circle',{cx:p.x,cy:p.y,r:z*.075,fill:palette[c.color],stroke:'#e9f0f5','stroke-width':1.7},pawn);
  if(complete&&animate)el('animateMotion',{path:'M'+(c.position.x-p.x)+','+(c.position.y-p.y)+' L0,0',begin:'.65s',dur:'.9s',fill:'freeze'},pawn);
 }
 if(!complete||animate){const bars=el('g',{},g);for(let i=1;i<8;i++){const bx=x+i*z/8;el('line',{x1:bx,x2:bx,y1:y+12,y2:y+z-5,stroke:'#a1adb5','stroke-width':2.8,'pointer-events':'none'},bars);}if(complete)el('animateTransform',{attributeName:'transform',type:'translate',from:'0 0',to:'0 '+(-z),dur:'.7s',fill:'freeze'},bars);}
 if(complete){txt({x:q.position.x,y:y-12},'🔓 BEFREIT!',15,'#bcffbf',g);if(animate)drawCombatBurst(el,txt,svg,{kind:'regroup',position:q.position},.65);}
}
