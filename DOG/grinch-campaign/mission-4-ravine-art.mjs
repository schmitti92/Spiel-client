// Area 2: ice ravine, gun emplacements and cave entrance. Pure SVG decoration.
const pts=a=>a.map(p=>p.x+','+p.y).join(' ');
const local=(el,parent,p)=>el('g',{transform:'translate('+p.x+' '+p.y+')','pointer-events':'none'},parent);
export function ravineDefinitions(el,defs){
 const gradient=(id,stops,radial=false)=>{const g=el(radial?'radialGradient':'linearGradient',radial?{id,cx:'48%',cy:'46%',r:'55%'}:{id,x1:'0%',y1:'0%',x2:'90%',y2:'100%'},defs);for(const [offset,color,opacity] of stops)el('stop',{offset,'stop-color':color,'stop-opacity':opacity??1},g);};
 gradient('m4-ravine-depth',[['0%','#071522'],['65%','#112b46'],['100%','#477b98']],true);
 gradient('m4-ravine-wall',[['0%','#d1f4ff'],['24%','#739cb5'],['65%','#344e69'],['100%','#152b43']]);
 gradient('m4-ravine-ice',[['0%','#e0faff'],['47%','#78c9e6'],['100%','#35658c']]);
 gradient('m4-ravine-glow',[['0%','#a7eeff',.4],['100%','#a7eeff',0]],true);
}
// Choose open ground away from all playable geometry, including the prison.
export function ravineBasins(board,inside){
 const z=board.sections[1],avoid=[...board.fields.map(f=>f.position),...board.source.sideFields.map(f=>f.position),...board.source.enemies,...board.source.wall.points].filter(Boolean);
 const candidates=[];
 for(let y=530;y<960;y+=24)for(let x=45;x<940;x+=24){const p={x,y};if(!inside(p,z.polygon))continue;const clearance=Math.min(...avoid.map(q=>Math.hypot(x-q.x,y-q.y)));const radius=Math.min(64,clearance-23);if(radius<25||!Array.from({length:8},(_,i)=>({x:x+radius*Math.cos(i*Math.PI/4),y:y+radius*Math.sin(i*Math.PI/4)})).every(q=>inside(q,z.polygon)))continue;candidates.push({...p,radius});}
 const result=[];for(const p of candidates.sort((a,b)=>b.radius-a.radius||a.y-b.y||a.x-b.x)){if(result.every(q=>Math.hypot(p.x-q.x,p.y-q.y)>p.radius+q.radius+15))result.push(p);if(result.length===7)break;}return result;
}
export function ravineTerrain(el,layer,basins){
 const g=el('g',{'pointer-events':'none','aria-hidden':'true','data-ravine-terrain':'true'},layer);
 for(const p of basins){
  const r=p.radius,a=local(el,g,p),shape='M'+(-r*.93)+' '+(-r*.26)+' L'+(-r*.58)+' '+(-r*.88)+' '+(r*.29)+' '+(-r*.79)+' '+(r*.91)+' '+(-r*.21)+' '+(r*.79)+' '+(r*.65)+' '+(-r*.13)+' '+(r*.91)+' '+(-r*.84)+' '+(r*.41)+' Z';
  el('path',{d:shape,fill:'url(#m4-ravine-depth)',stroke:'#1b3d58','stroke-width':6,'stroke-linejoin':'round'},a);
  el('path',{d:shape,fill:'none',stroke:'#9cc9dd','stroke-width':2,'stroke-opacity':.8,'stroke-linejoin':'round'},a);
  el('path',{d:'M'+(-r*.58)+' '+(-r*.88)+' L'+(-r*.38)+' '+(-r*.42)+' '+(r*.19)+' '+(-r*.51)+' '+(r*.91)+' '+(-r*.21)+' '+(r*.29)+' '+(-r*.79)+' Z',fill:'#8ebbd0','fill-opacity':.65},a);
  el('path',{d:'M'+(-r*.84)+' '+(r*.41)+' L'+(-r*.13)+' '+(r*.91)+' '+(r*.79)+' '+(r*.65)+' '+(r*.37)+' '+(r*.35)+' '+(-r*.13)+' '+(r*.58)+' Z',fill:'#365b78'},a);
  for(let i=0;i<3;i++){const y=r*(-.25+i*.24);el('path',{d:'M'+(-r*.42)+' '+y+' Q0 '+(y-r*.18)+' '+(r*.45)+' '+(y+r*.12),fill:'none',stroke:'#88cde4','stroke-width':1.2,'stroke-opacity':.25},a);}
 }
}
export function ravineDefense(el,layer,board,state){
 const g=el('g',{'pointer-events':'none','aria-hidden':'true','data-ravine-defense':'true'},layer);
 const wall=board.source.wall.points;
 for(const [dy,width,stroke] of [[6,30,'#10233a'],[2,23,'#405c76'],[-4,13,'#85adc5'],[-8,4,'#d7f0fa']])el('polyline',{points:pts(wall.map(p=>({x:p.x,y:p.y+dy}))),fill:'none',stroke,'stroke-width':width,'stroke-linecap':'round','stroke-linejoin':'round'},g);
 // Distinct emplacements centered on the unchanged six snowman positions.
 for(const [i,p] of board.source.enemies.entries()){if(!p)continue;const a=local(el,g,p),dead=state.defeatedArchers.includes(i+1);
  a.setAttribute('data-snow-platform',String(i+1));el('ellipse',{cx:0,cy:14,rx:23,ry:12,fill:'#091f34','fill-opacity':.7},a);
  el('path',{d:'M-19 0 L-12 -11 H12 L19 0 V15 L12 23 H-12 L-19 15Z',fill:'url(#m4-ravine-wall)',stroke:'#b4daec','stroke-width':1.6},a);
  el('ellipse',{cx:0,cy:3,rx:18,ry:11,fill:dead?'#526879':'url(#m4-ravine-ice)',stroke:dead?'#8a9da9':'#d7f8ff','stroke-width':1.5},a);
  for(const x of [-15,15])el('circle',{cx:x,cy:12,r:2.5,fill:dead?'#758692':'#e4faff'},a);
 }
 for(const f of board.source.sideFields.filter(f=>f.type==='lever'&&board.fields[f.anchor]?.section===2)){
  const a=local(el,g,f.position),active=state.leverActive.includes(f.id);
  a.setAttribute('data-ravine-lever',String(f.id));el('circle',{cx:0,cy:0,r:23,fill:'url(#m4-ravine-glow)'},a);
  el('path',{d:'M-19 -5 L-12 -16 H12 L19 -5 V12 L12 19 H-12 L-19 12Z',fill:'#233f55',stroke:active?'#a6f7bd':'#8fc9e3','stroke-width':2},a);
  el('circle',{cx:0,cy:0,r:17,fill:'none',stroke:active?'#a6f7bd':'#d2e8ee','stroke-width':active?2.5:1,'stroke-dasharray':active?'none':'3 4'},a);
 }
 const p=board.fields[126].position,a=local(el,g,p),open=state.section>=3;
 a.setAttribute('data-ravine-gate',open?'open':'closed');
 el('path',{d:'M-24 13 V-10 L-17 -25 0 -33 17 -25 24 -10 V13',fill:'none',stroke:'#132a40','stroke-width':12,'stroke-linejoin':'round'},a);
 el('path',{d:'M-24 13 V-10 L-17 -25 0 -33 17 -25 24 -10 V13',fill:'none',stroke:'#a4d8ee','stroke-width':6,'stroke-linejoin':'round'},a);
 for(const x of [-24,24]){el('path',{d:'M'+x+' -18 l-5 -7 5 -10 5 10 Z',fill:open?'#a7f4bf':'#b2ecff',stroke:'#e1faff'},a);}
}
export function ravineShield(el,g,p){const a=local(el,g,p);el('circle',{cx:0,cy:0,r:17,fill:'none',stroke:'#a9eaff','stroke-width':1.8,'stroke-opacity':.9},a);for(let i=0;i<4;i++){const t=i*Math.PI/2+Math.PI/4,x=16*Math.cos(t),y=16*Math.sin(t);el('circle',{cx:x,cy:y,r:1.6,fill:'#e5fbff'},a);}}
export function ravineCountdown(el,txt,svg,p,count,attacking){
 const g=el('g',{'pointer-events':'none','data-ravine-countdown':'true'},svg),warn=attacking||count===1,edge=warn?'#ff8b79':'#9de9ff';
 el('rect',{x:p.x-100,y:p.y-20,width:200,height:40,rx:10,fill:'#0e2035',stroke:edge,'stroke-width':2,class:!attacking&&count===1?'m4-snow-warning':''},g);
 txt({x:p.x,y:p.y-5},attacking?'❄ SCHNEEBALL-SALVE!':'❄ Angriff in '+(count??'–')+' Zügen',14,'#e6faff',g);
 for(let i=0;i<5;i++)el('rect',{x:p.x-49+i*20,y:p.y+9,width:16,height:4,rx:2,fill:i<(attacking?0:count??0)?edge:'#32475b'},g);
 return g;
}
