// Board-only navigation: no game state changes and no SVG rebuilds during gestures.
export const BOARD_SIZE=1000,MIN_ZOOM=1,MAX_ZOOM=6;
const clamp=(v,min,max)=>Math.max(min,Math.min(max,v));
export function constrainView(v){
 const scale=clamp(v.scale,MIN_ZOOM,MAX_ZOOM),side=BOARD_SIZE/scale;
 return {scale,x:clamp(v.x,0,BOARD_SIZE-side),y:clamp(v.y,0,BOARD_SIZE-side)};
}
// SVG uses xMidYMid meet: account for the unused space in a nonsquare viewport.
export function screenFraction(rect,p){
 const side=Math.max(1,Math.min(rect.width,rect.height));
 return {x:(p.x-rect.left-(rect.width-side)/2)/side,y:(p.y-rect.top-(rect.height-side)/2)/side};
}
export function anchoredZoom(view,next,from,to=from){
 const scale=clamp(next,MIN_ZOOM,MAX_ZOOM),before=BOARD_SIZE/view.scale,after=BOARD_SIZE/scale;
 return constrainView({scale,x:view.x+from.x*before-to.x*after,y:view.y+from.y*before-to.y*after});
}
export function createTouchViewport(svg,out,inside,reset,{slider=null,locked=()=>false,raf=fn=>requestAnimationFrame(fn),caf=id=>cancelAnimationFrame(id),now=()=>performance.now()}={}){
 let view={scale:1,x:0,y:0},gesture=null,dragged=false,frame=null,suppressUntil=0;
 const pointers=new Map(),point=e=>({x:e.clientX,y:e.clientY});
 const rect=()=>{const r=svg.getBoundingClientRect(),width=svg.clientWidth||r.width,height=svg.clientHeight||r.height;return {left:r.left+(r.width-width)/2,top:r.top+(r.height-height)/2,width,height};};
 const fraction=p=>screenFraction(rect(),p);
 const pair=()=>{const [a,b]=pointers.values();return {center:{x:(a.x+b.x)/2,y:(a.y+b.y)/2},distance:Math.max(1,Math.hypot(a.x-b.x,a.y-b.y))};};
 const render=()=>{frame=null;const side=BOARD_SIZE/view.scale;svg.setAttribute('viewBox',[view.x,view.y,side,side].join(' '));const percent=Math.round(view.scale*100);reset.textContent=percent+' %';out.disabled=view.scale<=MIN_ZOOM;inside.disabled=view.scale>=MAX_ZOOM;if(slider){slider.value=String(percent);slider.setAttribute('aria-valuetext',percent+' Prozent');}svg.classList.toggle('m4-can-pan',view.scale>MIN_ZOOM);};
 const flush=()=>{if(frame!==null){caf(frame);frame=null;render();}};
 const schedule=()=>{if(frame===null)frame=raf(render);};
 const set=v=>{view=constrainView(v);schedule();};
 const zoom=(next,p={x:.5,y:.5})=>{if(locked())return;set(anchoredZoom(view,next,p));};
 const capture=id=>{try{svg.setPointerCapture(id);}catch{}};
 const markDrag=()=>{dragged=true;svg.classList.add('m4-panning');for(const id of pointers.keys())capture(id);};
 const rebase=()=>{if(pointers.size>=2){const p=pair();gesture={kind:'pinch',view:{...view},anchor:fraction(p.center),distance:p.distance};}else if(pointers.size===1){const p=[...pointers.values()][0];gesture={kind:'pan',view:{...view},start:{...p},anchor:fraction(p)};}else gesture=null;};
 const cancel=()=>{flush();if(pointers.size||dragged)suppressUntil=now()+700;const ids=[...pointers.keys()];pointers.clear();gesture=null;dragged=false;svg.classList.remove('m4-panning');for(const id of ids){try{if(svg.hasPointerCapture(id))svg.releasePointerCapture(id);}catch{}}};
 out.onclick=()=>zoom(view.scale/1.2);inside.onclick=()=>zoom(view.scale*1.2);reset.onclick=()=>{if(!locked()){cancel();set({scale:1,x:0,y:0});}};
 if(slider)slider.oninput=()=>zoom(Number(slider.value)/100);
 svg.addEventListener('pointerdown',e=>{
  if(locked()||e.pointerType==='mouse'&&e.button!==0||pointers.size>=2)return;
  if(!pointers.size){dragged=false;suppressUntil=0;}
  pointers.set(e.pointerId,point(e));rebase();
  if(pointers.size===2)markDrag();
 });
 svg.addEventListener('pointermove',e=>{
  if(locked()||!pointers.has(e.pointerId)||!gesture)return;
  pointers.set(e.pointerId,point(e));
  if(gesture.kind==='pinch'&&pointers.size===2){const p=pair();set(anchoredZoom(gesture.view,gesture.view.scale*p.distance/gesture.distance,gesture.anchor,fraction(p.center)));e.preventDefault();}
  else if(gesture.kind==='pan'&&pointers.size===1){
   const p=point(e);if(!dragged&&Math.hypot(p.x-gesture.start.x,p.y-gesture.start.y)<5)return;
   if(!dragged)markDrag();
   set(anchoredZoom(gesture.view,gesture.view.scale,gesture.anchor,fraction(p)));e.preventDefault();
  }
 },{passive:false});
 const end=e=>{if(!pointers.has(e.pointerId))return;const wasDrag=dragged; pointers.delete(e.pointerId);if(wasDrag||e.type==='pointercancel')suppressUntil=now()+700;rebase();if(!pointers.size){dragged=false;svg.classList.remove('m4-panning');flush();}};
 svg.addEventListener('pointerup',end);svg.addEventListener('pointercancel',end);
 svg.addEventListener('lostpointercapture',e=>{if(e.target===svg)end(e);});
 svg.addEventListener('pointerleave',e=>{if(e.pointerType==='mouse'&&!dragged)end(e);});
 // Capture phase runs before the existing board-selection handler. A drag is never a move.
 svg.addEventListener('click',e=>{if(locked()||e.detail!==0&&(dragged||now()<suppressUntil)){e.preventDefault();e.stopImmediatePropagation();}},true);
 svg.addEventListener('wheel',e=>{if(locked())return;e.preventDefault();const delta=e.deltaY*(e.deltaMode===1?16:e.deltaMode===2?Math.max(1,rect().height):1);zoom(view.scale*Math.exp(clamp(-delta*.0018,-.35,.35)),fraction(point(e)));},{passive:false});
 svg.addEventListener('contextmenu',e=>e.preventDefault());
 // Arrow keys pan only when the board itself has focus, not a game control.
 svg.addEventListener('keydown',e=>{if(locked()||e.target!==svg)return;const d=BOARD_SIZE/view.scale*.12,dir={ArrowLeft:[-d,0],ArrowRight:[d,0],ArrowUp:[0,-d],ArrowDown:[0,d]}[e.key];if(dir){e.preventDefault();set({...view,x:view.x+dir[0],y:view.y+dir[1]});}else if(e.key==='+'||e.key==='-'||e.key==='0'){e.preventDefault();if(e.key==='0')reset.onclick();else zoom(view.scale*(e.key==='+'?1.2:1/1.2));}});
 render();
 return {flush,cancel,getView:()=>({...view})};
}
