// Area 1 artwork: all decoration lies beneath the interactive fields.
const transform=(p,scale=1)=>'translate('+p.x+' '+p.y+') scale('+scale+')';
export const forestCampContains=p=>p.x>=805&&p.x<=990&&p.y<=110;
export function forestDefinitions(el,defs){
 const gradient=(id,stops,radial=false)=>{const g=el(radial?'radialGradient':'linearGradient',radial?{id,cx:'48%',cy:'40%',r:'60%'}:{id,x1:'10%',y1:'0%',x2:'90%',y2:'100%'},defs);for(const [offset,color,opacity] of stops)el('stop',{offset,'stop-color':color,'stop-opacity':opacity??1},g);};
 gradient('m4-forest-fir',[['0%','#65988d'],['45%','#2e675d'],['100%','#123c3b']]);
 gradient('m4-forest-rock',[['0%','#a1b4be'],['100%','#445b6b']]);
 gradient('m4-forest-snow',[['0%','#f4faff'],['100%','#a2c6d5']]);
 gradient('m4-forest-lantern',[['0%','#fff0a5',.9],['40%','#efb758',.45],['100%','#efb758',0]],true);
}
export function forestTree(el,g,variant){
 el('ellipse',{cx:6,cy:12,rx:22,ry:8,fill:'#071f29','fill-opacity':.53},g);
 el('rect',{x:-3,y:7,width:6,height:13,rx:1,fill:'#70574b'},g);
 for(const [y,w] of [[-26,10],[-15,15],[-3,20]]){
  el('path',{d:'M0 '+y+' L'+(-w)+' '+(y+22)+' Q0 '+(y+27)+' '+w+' '+(y+22)+' Z',fill:'url(#m4-forest-fir)',stroke:'#183f3b','stroke-width':.8},g);
  el('path',{d:'M0 '+y+' L'+(-w*.8)+' '+(y+17)+' Q'+(-w*.42)+' '+(y+15)+' -2 '+(y+19)+' Q'+(w*.22)+' '+(y+15)+' '+(w*.75)+' '+(y+18)+' Z',fill:'url(#m4-forest-snow)'},g);
 }
 if(variant>.72){for(const [x,y] of [[-8,3],[6,-8],[11,13],[-12,14]]){el('circle',{cx:x,cy:y,r:3.4,fill:'#e5b55c','fill-opacity':.22},g);el('circle',{cx:x,cy:y,r:1.55,fill:'#fff0af'},g);}}
}
export function forestRock(el,g,variant){
 el('ellipse',{cx:3,cy:9,rx:23,ry:9,fill:'#122c38','fill-opacity':.5},g);
 el('path',{d:'M-21 7 L-14 -12 -3 -20 11 -16 22 4 15 13 -9 15 Z',fill:'url(#m4-forest-rock)',stroke:'#334d5c','stroke-width':1},g);
 el('path',{d:'M-14 -12 L-3 -20 11 -16 4 -5 -8 -4 Z',fill:'url(#m4-forest-snow)'},g);
 el('path',{d:'M-8 -4 L4 -5 15 13 -9 15 Z',fill:'#69808d'},g);
 el('path',{d:'M4 -5 L11 -16 22 4 15 13 Z',fill:'#425868'},g);
 if(variant>.55)el('path',{d:'M-18 5 Q-11 0 -7 5 L-3 9 -9 13 -20 10Z',fill:'#d9eaf1'},g);
}
function lantern(el,g,p){const a=el('g',{transform:transform(p)},g);el('circle',{cx:0,cy:0,r:23,fill:'url(#m4-forest-lantern)'},a);el('path',{d:'M0 10 V-8 M-5 -7 H5 L4 3 H-4 Z',fill:'#7c694d',stroke:'#c3a577','stroke-width':1.4},a);el('rect',{x:-3,y:-5,width:6,height:7,rx:1,fill:'#ffe49c'},a);}
export function forestCamp(el,layer,board){
 const g=el('g',{'pointer-events':'none','aria-hidden':'true','data-forest-camp':'true'},layer);
 el('rect',{x:812,y:12,width:176,height:91,rx:24,fill:'#122e37','fill-opacity':.85,stroke:'#b1c8cc','stroke-width':1.8},g);
 el('rect',{x:817,y:17,width:166,height:81,rx:20,fill:'#698b91','fill-opacity':.38,stroke:'#dbe9e9','stroke-opacity':.36,'stroke-dasharray':'4 5'},g);
 for(const [color,points] of Object.entries(board.source.starts))for(const p of points){el('circle',{cx:p.x,cy:p.y,r:18,fill:'#1b3543',stroke:({red:'#ee827a',blue:'#7fc3ff',green:'#91e7b0'})[color],'stroke-width':2,'stroke-opacity':.8},g);}
 const fire=el('g',{transform:'translate(900 83)'},g);el('circle',{cx:0,cy:0,r:23,fill:'url(#m4-forest-lantern)'},fire);el('ellipse',{cx:0,cy:4,rx:10,ry:5,fill:'#27343c',stroke:'#c7b9a2','stroke-width':2},fire);el('path',{d:'M-7 3 Q-11 -5 -2 -12 Q-3 -5 0 -4 Q7 -11 8 -4 Q11 3 2 7 Q-5 8 -7 3Z',fill:'#f6aa52'},fire);el('path',{d:'M-3 4 Q-4 -1 1 -6 Q5 1 4 5 Z',fill:'#fff2a1'},fire);
 lantern(el,g,{x:822,y:100});lantern(el,g,{x:978,y:100});
}
export function forestStations(el,layer,board,state){
 const g=el('g',{'pointer-events':'none','aria-hidden':'true','data-forest-station':'true'},layer);
 for(const f of board.source.sideFields.filter(f=>f.type==='lever'&&board.fields[f.anchor]?.section===1)){
  const p=f.position,active=state.leverActive.includes(f.id),color=({red:'#ed8075',blue:'#80caff',green:'#8ce7ac'})[f.owner];
  el('ellipse',{cx:p.x,cy:p.y+4,rx:23,ry:17,fill:'#162e38',stroke:'#859eaa','stroke-width':2},g);
  el('circle',{cx:p.x,cy:p.y,r:19,fill:'none',stroke:active?'#a1f7b7':color,'stroke-width':active?3:1.8,'stroke-dasharray':active?'none':'3 4'},g);
  if(active)el('circle',{cx:p.x,cy:p.y,r:23,fill:'#9cf8bd','fill-opacity':.09,stroke:'#a1f7b7','stroke-opacity':.55,class:'m4-forest-glow'},g);
 }
 const p=board.fields[39].position,open=state.section>=2;
 // Decorative gate arch placed around the actual door field, never over the hit target.
 const a=el('g',{transform:transform(p),'data-forest-gate':open?'open':'closed'},g);
 el('path',{d:'M-24 13 V-11 Q-24 -31 0 -31 Q24 -31 24 -11 V13',fill:'none',stroke:'#142b37','stroke-width':11},a);
 el('path',{d:'M-24 13 V-11 Q-24 -31 0 -31 Q24 -31 24 -11 V13',fill:'none',stroke:'#92a8b4','stroke-width':7},a);
 el('path',{d:'M-26 -12 Q-25 -33 0 -34 Q25 -33 26 -12',fill:'none',stroke:'#deedf2','stroke-width':4,'stroke-linecap':'round'},a);
 for(const x of [-24,24]){el('rect',{x:x-5,y:9,width:10,height:7,rx:2,fill:'#b1c7ce',stroke:'#526c79'},a);el('circle',{cx:x,cy:-8,r:3.5,fill:open?'#a3f7b8':'#e5bf7c'},a);}
}
