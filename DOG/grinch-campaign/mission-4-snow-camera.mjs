// Cinematic viewBox only: ordinary zoom/pan state is never modified.
export const SNOW_TIMING=Object.freeze({focusEnd:.78,windup:.82,release:1.34,wideStart:1.43,wideEnd:2.13,impact:2.25,impactSpan:.42,returnStart:3.26,end:3.95});
const clamp=(v,min,max)=>Math.max(min,Math.min(max,v));
const smooth=t=>{t=clamp(t,0,1);return t*t*(3-2*t);};
const mix=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*smooth(t));
export function snowCameraBounds(points,padding=40,minSide=250){
 const xs=points.map(p=>p.x),ys=points.map(p=>p.y);
 const left=Math.min(...xs),right=Math.max(...xs),top=Math.min(...ys),bottom=Math.max(...ys);
 const side=clamp(Math.max(right-left,bottom-top)+padding*2,minSide,1000);
 return [clamp((left+right-side)/2,0,1000-side),clamp((top+bottom-side)/2,0,1000-side),side,side];
}
export function snowCameraPlan(board){
 const enemies=board.source.enemies.filter(Boolean);
 const focus=snowCameraBounds(enemies.flatMap(p=>[{x:p.x-23,y:p.y-64},{x:p.x+23,y:p.y+25}]),25,400);
 const wide=snowCameraBounds([...enemies,...board.fields.filter(f=>f.section===2&&f.position).map(f=>f.position)],28,800);
 return {focus,wide};
}
export function snowCameraFrame(plan,home,t){
 const a=SNOW_TIMING;
 if(t<=0||t>=a.end)return home.slice();
 if(t<a.focusEnd)return mix(home,plan.focus,t/a.focusEnd);
 if(t<a.wideStart)return plan.focus.slice();
 if(t<a.wideEnd)return mix(plan.focus,plan.wide,(t-a.wideStart)/(a.wideEnd-a.wideStart));
 if(t<a.returnStart){const v=plan.wide.slice();if(t>=a.impact&&t<a.impact+.35){const q=(t-a.impact)/.35;v[0]=clamp(v[0]+Math.sin(q*24)*(1-q)*3,0,1000-v[2]);v[1]=clamp(v[1]+Math.sin(q*31)*(1-q)*2,0,1000-v[3]);}return v;}
 return mix(plan.wide,home,(t-a.returnStart)/(a.end-a.returnStart));
}
export function snowPhase(t){const a=SNOW_TIMING;return t<a.windup?'focus':t<a.release?'windup':t<a.impact?'throw':t<a.returnStart?'impact':'return';}
export const snowStagger=id=>Math.floor((id-1)/2)*.055;
export const snowImpactAt=field=>SNOW_TIMING.impact+SNOW_TIMING.impactSpan*clamp((127-field)/86,0,1);
export function createSnowCamera(svg,board,clock={}){
 const raf=clock.raf||requestAnimationFrame,caf=clock.caf||cancelAnimationFrame,now=clock.now||(()=>performance.now());
 const plan=snowCameraPlan(board);let frame=null,home=null;
 function cancel(){if(frame!==null)caf(frame);frame=null;if(home!==null)svg.setAttribute('viewBox',home);home=null;}
 function start(delay=0,onPhase=()=>{}){
  cancel();home=svg.getAttribute('viewBox')||'0 0 1000 1000';
  const original=home.split(/\s+/).map(Number),startTime=now()+delay*1000;
  let previous=null;
  function tick(stamp){
   if(home===null)return;
   const t=(stamp-startTime)/1000;
   if(t>=SNOW_TIMING.end){cancel();return;}
   if(t>=0){const phase=snowPhase(t);if(phase!==previous){previous=phase;onPhase(phase);}
    svg.setAttribute('viewBox',snowCameraFrame(plan,original,t).join(' '));
   }
   frame=raf(tick);
  }
  frame=raf(tick);
 }
 return {start,cancel};
}
