// Area 3 visual layer. No changes to movement, goal, capture or reward rules.
const local=(el,parent,p)=>el('g',{transform:'translate('+p.x+' '+p.y+')','pointer-events':'none'},parent);
export function caveDefinitions(el,defs){
 const gradient=(id,stops,radial=false)=>{const g=el(radial?'radialGradient':'linearGradient',radial?{id,cx:'48%',cy:'46%',r:'58%'}:{id,x1:'10%',y1:'0%',x2:'90%',y2:'100%'},defs);for(const [offset,color,opacity] of stops)el('stop',{offset,'stop-color':color,'stop-opacity':opacity??1},g);};
 gradient('m4-cave-rock',[['0%','#60717e'],['45%','#334459'],['100%','#172536']]);
 gradient('m4-cave-crystal',[['0%','#d1f6fc'],['45%','#7daec4'],['100%','#40546e']]);
 gradient('m4-cave-mist',[['0%','#afc6db',.18],['100%','#afc6db',0]],true);
 gradient('m4-cave-magic',[['0%','#c4bcff'],['35%','#7759c7'],['100%','#261e48']],true);
 gradient('m4-cave-gold',[['0%','#fff0ad',.75],['100%','#ffd77b',0]],true);
 gradient('m4-cave-prison',[['0%','#566776'],['100%','#172431']]);
}
export function caveTerrain(el,layer,board){
 const g=el('g',{'pointer-events':'none','aria-hidden':'true','data-cave-terrain':'true'},layer);
 // Broad shadow facets and low-contrast mist stay underneath all actual fields.
 for(let i=0;i<26;i++){const x=38+(i*137.1)%570,y=12+(i*97.3)%435;el('path',{d:'M'+x+' '+y+' l35 -17 45 14 -14 27 -42 9 Z',fill:i%2?'#152436':'#708397','fill-opacity':i%2?.28:.12},g);}
 for(let i=0;i<10;i++){const x=50+(i*113.7)%550,y=30+(i*163.1)%400;el('ellipse',{cx:x,cy:y,rx:70,ry:22,fill:'url(#m4-cave-mist)'},g);}
}
export function caveRock(el,g,variant){
 el('path',{d:'M-24 9 L-17 -12 -3 -20 16 -14 23 8 11 17 -13 16Z',fill:'url(#m4-cave-rock)',stroke:'#1b2c3e','stroke-width':1.4},g);
 el('path',{d:'M-17 -12 L-3 -20 16 -14 6 -4 -10 1 Z',fill:'#718493','fill-opacity':.65},g);
 if(variant>.34)for(const [x,y,w] of [[-8,3,5],[2,-3,7],[12,7,4]]){el('path',{d:'M'+x+' '+(y-19)+' l'+(-w)+' 12 2 14 '+(w*2-2)+' -2 '+w/3+' -12 Z',fill:'url(#m4-cave-crystal)',stroke:'#a4c7d7','stroke-width':.8},g);}
}
export function cavePortal(el,txt,svg,p,animate=true){
 const g=el('g',{'data-detail':'Gegnerportal P2 · Höhle',role:'button',tabindex:0,'aria-label':'Höhlenportal aktiv','data-cave-portal':'true'},svg);
 el('circle',{cx:p.x,cy:p.y,r:22,fill:'transparent'},g);
 const a=local(el,g,p);el('circle',{cx:0,cy:0,r:25,fill:'#856ac9','fill-opacity':.15,stroke:'#bba1ff','stroke-opacity':.65,class:'m4-portal-aura'},a);
 el('circle',{cx:0,cy:0,r:20,fill:'#233044',stroke:'#9ba4c2','stroke-width':3},a);
 for(let i=0;i<8;i++){const t=i*Math.PI/4,x=19*Math.cos(t),y=19*Math.sin(t);el('path',{d:'M'+x+' '+(y-3)+' l2 3 -2 3 -2 -3Z',fill:'#d1bdff'},a);}
 el('circle',{cx:0,cy:0,r:15,fill:'url(#m4-cave-magic)',stroke:'#c3aeff','stroke-width':1.5},a);
 const swirl=el('g',{},a);el('path',{d:'M0 -12 C16 -12 16 11 0 12 C-14 12 -14 -7 0 -7 C8 -7 8 5 0 5 C-5 5 -5 0 0 0',fill:'none',stroke:'#eee2ff','stroke-width':2,'stroke-linecap':'round'},swirl);
 if(animate)el('animateTransform',{attributeName:'transform',type:'rotate',from:'0',to:'360',dur:'2.8s',repeatCount:'indefinite'},swirl);
 txt({x:p.x,y:p.y+29},'PORTAL',9,'#ddd1ff',g);return g;
}
export function caveGoalArt(el,g,p,complete){
 const a=local(el,g,p);el('circle',{cx:0,cy:0,r:23,fill:'url(#m4-cave-gold)'},a);
 el('circle',{cx:0,cy:0,r:19,fill:'none',stroke:complete?'#a7f4b7':'#ffe6a0','stroke-width':2.8,'stroke-dasharray':'5 3'},a);
 for(let i=0;i<4;i++){const t=i*Math.PI/2, x=19*Math.cos(t),y=19*Math.sin(t);el('circle',{cx:x,cy:y,r:2.5,fill:complete?'#b8ffbd':'#fff1c1'},a);}
}
export function rescuePositions(prison,figures){
 const p=prison.position;return figures.map((c,i)=>({...c,position:{x:p.x+(i%3-1)*30,y:p.y+prison.size/2+20+Math.floor(i/3)*25}}));
}
export const RESCUE_DURATION=3.1;
export function cavePrison(el,txt,svg,prison,captives,rescued,complete,animate,palette,delay=0){
 const q=prison,z=q.size,x=q.position.x-z/2,y=q.position.y-z/2,g=el('g',{'data-detail':complete?'Kerker geöffnet · neun gerettet':'Eiskerker · neun Gefangene','data-cave-prison':complete?'open':'closed'},svg);
 const a=el('g',{'pointer-events':'none'},g);
 el('rect',{x:x-5,y:y-5,width:z+10,height:z+13,rx:13,fill:'#101e2b',stroke:'#728ca2','stroke-width':4},a);
 el('rect',{x,y,width:z,height:z,rx:10,fill:'url(#m4-cave-prison)',stroke:'#b4cedc','stroke-width':2.6},a);
 for(const xx of [x+5,x+z-5]){el('rect',{x:xx-5,y:y+4,width:10,height:z-7,rx:3,fill:'url(#m4-cave-rock)',stroke:'#9cb0bc'},a);el('path',{d:'M'+xx+' '+(y+5)+' l-5 -7 5 -8 5 8Z',fill:'#a6e2eb',stroke:'#d6f9ff'},a);}
 // Nine individually visible captive positions, three per team color.
 const figures=complete?rescued:captives,ends=rescuePositions(prison,figures);
 for(const [i,c] of figures.entries()){const p=complete?ends[i].position:c.position,pawn=el('g',{'data-rescued-pawn':c.id},a);
  el('ellipse',{cx:p.x,cy:p.y+6,rx:10,ry:4,fill:'#091b2b','fill-opacity':.65},pawn);
  el('circle',{cx:p.x,cy:p.y,r:9.5,fill:palette[c.color],stroke:'#edf7ff','stroke-width':1.7},pawn);
  el('circle',{cx:p.x-2.5,cy:p.y-3,r:2,fill:'#fff','fill-opacity':.68},pawn);
  if(complete&&animate){const from=c.position,begin=delay+.95+i*.085;el('animateMotion',{path:'M'+(from.x-p.x)+','+(from.y-p.y)+' L0,0',begin:begin+'s',dur:'.65s',fill:'freeze'},pawn);el('animateTransform',{attributeName:'transform',type:'translate',from:(from.x-p.x)+' '+(from.y-p.y),to:(from.x-p.x)+' '+(from.y-p.y),begin:'0s',dur:begin+'s',fill:'remove'},pawn);}
 }
 if(!complete||animate){
  const bars=el('g',{'data-prison-bars':'true'},a);
  for(let i=1;i<8;i++){const bx=x+i*z/8;el('line',{x1:bx,x2:bx,y1:y+12,y2:y+z-5,stroke:'#bacdd9','stroke-width':3.3,'stroke-opacity':.92},bars);}
  el('path',{d:'M'+(x+10)+' '+(y+12)+' H'+(x+z-10)+' M'+(x+10)+' '+(y+z-5)+' H'+(x+z-10),stroke:'#8fa7b8','stroke-width':4},bars);
  if(complete)el('animateTransform',{attributeName:'transform',type:'translate',from:'0 0',to:'0 '+(-z-15),begin:(delay+.2)+'s',dur:'.7s',fill:'freeze'},bars);
 }
 if(!complete){el('rect',{x:q.position.x-8,y:y+z-18,width:16,height:12,rx:3,fill:'#c8ab72',stroke:'#f9dc9b'},a);txt({x:q.position.x,y:y-12},'9 GEFANGENE',12,'#e1e9f4',a);}
 else{const glow=el('circle',{cx:q.position.x,cy:q.position.y,r:68,fill:'url(#m4-cave-gold)',opacity:animate?0:.45},a);if(animate)el('animate',{attributeName:'opacity',values:'0;1;.65;0',begin:(delay+.2)+'s',dur:'1.4s',fill:'freeze'},glow);txt({x:q.position.x,y:y-12},'9 / 9 BEFREIT',13,'#baffc8',a);}
 return g;
}
