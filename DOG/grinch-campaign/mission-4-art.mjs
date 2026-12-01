// Shared winter board artwork. Decorative children are noninteractive;
// all hit targets, board coordinates, rules and accessible names belong to the caller.
export const WINTER_PALETTE=Object.freeze({red:'#e95252',blue:'#429be8',green:'#43b66b',gold:'#e9c482',ice:'#a6e9ff',ink:'#142d40'});
export function winterDefinitions(el,defs){
 const gradient=(id,stops,radial=false)=>{const g=el(radial?'radialGradient':'linearGradient',radial?{id,cx:'29%',cy:'21%',r:'83%'}:{id,x1:'0%',y1:'0%',x2:'0%',y2:'100%'},defs);for(const [offset,color] of stops)el('stop',{offset,'stop-color':color},g);};
 gradient('m4-art-snow',[['0%','#fffdf4'],['48%','#e0eaf0'],['100%','#a5b8c5']]);
 gradient('m4-art-ice',[['0%','#b5f2ff'],['45%','#438eb3'],['100%','#18466b']]);
 gradient('m4-art-gold',[['0%','#fff0b5'],['45%','#d1ab61'],['100%','#79552d']]);
 gradient('m4-art-jade',[['0%','#a5f8c5'],['50%','#388f69'],['100%','#205039']]);
 gradient('m4-art-metal',[['0%','#aec0c8'],['48%','#576b7a'],['100%','#253b4d']]);
 for(const [color,stops] of Object.entries({red:['#ffbbb0','#e64b49','#772d3d'],blue:['#c3eeff','#388edc','#18446f'],green:['#c5ffcf','#3aaf69','#205441']}))gradient('m4-art-pawn-'+color,[['0%',stops[0]],['48%',stops[1]],['100%',stops[2]]],true);
}
export function winterTrail(el,parent,line){
 el('line',{...line,stroke:'#142b37','stroke-width':19,'stroke-opacity':.74},parent);
 el('line',{...line,stroke:'#819ba7','stroke-width':13},parent);
 el('line',{...line,stroke:'#d6e5e9','stroke-width':8},parent);
 el('line',{...line,stroke:'#fff8e6','stroke-width':2,'stroke-opacity':.65},parent);
}
const local=(el,g,p)=>el('g',{transform:'translate('+p.x+' '+p.y+')','pointer-events':'none'},g);
const disc=(el,g,r,fill,stroke,sw=1.5)=>el('circle',{cx:0,cy:0,r,fill,stroke,'stroke-width':sw},g);
function base(el,g,fill,edge){
 el('ellipse',{cx:1,cy:9,rx:14,ry:8,fill:'#091b2b','fill-opacity':.65},g);
 disc(el,g,13,fill,edge,2);el('path',{d:'M-10 -5 Q-8 -12 1 -11',stroke:'#fff','stroke-opacity':.6,'stroke-width':1.5,'stroke-linecap':'round',fill:'none'},g);
}
function shield(el,g){
 el('path',{d:'M0 -9 L8 -6 L7 2 Q5 8 0 11 Q-6 7 -7 2 L-8 -6 Z',fill:'#d7f7ff',stroke:'#f1feff','stroke-width':1},g);
 el('path',{d:'M0 -7 L6 -5 L5 2 Q3 6 0 8 Z',fill:'#6ab7db'},g);
 el('path',{d:'M-3 0 H3 M0 -3 V4',stroke:'#255579','stroke-width':1.5,'stroke-linecap':'round'},g);
}
function flag(el,g,secured){
 el('path',{d:'M-4 9 V-10',stroke:'#f8e9b7','stroke-width':2.2,'stroke-linecap':'round'},g);
 el('path',{d:'M-3 -9 Q2 -13 8 -8 L7 -1 Q1 -5 -3 0 Z',fill:secured?'#8ff5b2':'#f1cb79',stroke:'#fff1bc','stroke-width':.8},g);
 el('path',{d:'M-8 9 H1',stroke:'#f8e9b7','stroke-width':2,'stroke-linecap':'round'},g);
}
export function winterField(el,txt,g,p,{kind,secured=false,open=false,goal=false}={}){
 const a=local(el,g,p);
 if(goal){base(el,a,'url(#m4-art-gold)','#ffefaf');disc(el,a,8,'#385950','#fff0ac');el('path',{d:'M0 -6 L2 -2 6 0 2 2 0 6 -2 2 -6 0 -2 -2Z',fill:'#fff6ca'},a);return;}
 if(kind==='door'){
  base(el,a,open?'url(#m4-art-jade)':'url(#m4-art-metal)',open?'#a2efb9':'#e6c78c');
  el('path',{d:'M-10 9 V-2 Q-10 -13 0 -13 Q10 -13 10 -2 V9',fill:'#183342',stroke:'#c8dce2','stroke-width':2.6},a);
  if(open){el('path',{d:'M-8 8 V-4 L-12 -7 V8 Z M8 8 V-4 L12 -7 V8Z',fill:'#bca777',stroke:'#e9d4a0'},a);el('path',{d:'M-4 1 L0 5 6 -4',fill:'none',stroke:'#9ff9b2','stroke-width':2.5},a);}
  else{el('path',{d:'M-7 8 V-2 Q-7 -10 0 -10 Q7 -10 7 -2 V8Z',fill:'#47748e',stroke:'#a4d5e7'},a);for(const x of [-4,0,4])el('line',{x1:x,x2:x,y1:-5,y2:8,stroke:'#d0e7ef','stroke-width':1.6},a);el('rect',{x:-3,y:0,width:6,height:5,rx:1,fill:'#f1cb7b'},a);}
  return;
 }
 if(kind==='safe'){base(el,a,'url(#m4-art-ice)','#a6e9ff');shield(el,a);return;}
 if(kind==='checkpoint'){base(el,a,secured?'url(#m4-art-jade)':'url(#m4-art-metal)',secured?'#9df4b4':'#e9c482');flag(el,a,secured);return;}
 base(el,a,'url(#m4-art-snow)','#94aab9');
 if(kind==='spawn')el('path',{d:'M0 -8 C11 -8 12 9 0 9 C-10 9 -10 -4 -1 -4 C5 -4 5 3 0 3',fill:'none',stroke:'#604b79','stroke-width':2.6,'stroke-linecap':'round'},a);
}
export function winterLever(el,g,p,owner,active){
 const a=local(el,g,p),color=WINTER_PALETTE[owner]||WINTER_PALETTE.gold;
 base(el,a,active?'url(#m4-art-jade)':'url(#m4-art-metal)',active?'#a4f6b6':color);
 el('path',{d:'M-10 6 L-7 0 H7 L10 6 L7 10 H-7 Z',fill:'url(#m4-art-gold)',stroke:'#f1d99c','stroke-width':1},a);
 el('rect',{x:-5,y:-1,width:10,height:6,rx:2,fill:'#263c47'},a);
 const x=active?7:-7;
 el('path',{d:'M0 1 L'+x+' -10',stroke:'#eff8ff','stroke-width':3.3,'stroke-linecap':'round'},a);
 el('circle',{cx:x,cy:-10,r:4.2,fill:active?'#9cffb2':color,stroke:'#fff5da','stroke-width':1.3},a);
 if(active)el('path',{d:'M-5 -3 L-2 0 4 -6',stroke:'#b9ffca','stroke-width':1.7,fill:'none'},a);
}
export function winterPawn(el,txt,g,p,color,number){
 const a=local(el,g,p),edge=WINTER_PALETTE[color];
 el('ellipse',{cx:1,cy:10,rx:14,ry:7,fill:'#091b2b','fill-opacity':.75},a);
 el('ellipse',{cx:0,cy:7,rx:12.5,ry:6,fill:'url(#m4-art-pawn-'+color+')',stroke:'#f7f3df','stroke-width':1.5},a);
 el('path',{d:'M-9 5 Q-7 -2 -5 -5 H5 Q7 -2 9 5 Q0 11 -9 5Z',fill:'url(#m4-art-pawn-'+color+')',stroke:edge,'stroke-width':.8},a);
 el('circle',{cx:0,cy:-7,r:9,fill:'url(#m4-art-pawn-'+color+')',stroke:'#e5f4fb','stroke-width':1.6},a);
 txt({x:0,y:-7},String(number),10,'#fff',a);
}
