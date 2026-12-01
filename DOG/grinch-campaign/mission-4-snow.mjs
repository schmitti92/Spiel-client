// Area 2: one deterministic turn tick; only unprotected track fields receive snowballs.
import {isProtected,enemyHit} from './mission-4-protection.mjs?v=2';
const interval=rng=>1+Math.min(4,Math.max(0,Math.floor(rng()*5)));
export function initSnow(board,state,turn,rng=Math.random){
 if(state.section<2||state.counterattack||state.snow2?.remaining!=null)return state;
 return {...state,snow2:{remaining:interval(rng),lastTurn:turn,attacks:state.snow2?.attacks||0}};
}
export function snowAttack(board,state,turn,rng=Math.random){
 if(state.section<2||state.counterattack)return {state,event:null};
 const enemies=(board.source.enemies||[]).map((p,i)=>({id:i+1,position:p})).filter(x=>x.position&&!state.defeatedArchers.includes(x.id));
 if(!enemies.length)return {state,event:null};
 const fields=board.fields.filter(f=>f.section===2&&f.position&&!f.safe&&!board.safeFields.includes(f.number));
 const shots=fields.map((f,i)=>({enemyId:enemies[i%enemies.length].id,from:enemies[i%enemies.length].position,to:f.position,field:f.number}));
 const victims=state.pieces.filter(p=>p.color!=='enemy'&&fields.some(f=>f.number===p.field)&&!isProtected(board,p));
 let pieces=state.pieces;const hits=[];
 for(const p of victims){const result=enemyHit(board,pieces,p.id,state.section);if(!result.event.blocked){pieces=result.pieces;hits.push({id:p.id,from:p.position,to:pieces.find(q=>q.id===p.id).position,field:p.field});}}
 return {state:{...state,pieces,snow2:{remaining:interval(rng),lastTurn:turn,attacks:(state.snow2?.attacks||0)+1}},event:{shots,hits}};
}
export function snowTick(board,state,turn,rng=Math.random){
 if(state.section<2||state.counterattack)return {state,event:null};
 const n=initSnow(board,state,turn,rng);
 if(n.snow2.lastTurn>=turn)return {state:n,event:null};
 if(n.snow2.remaining>1)return {state:{...n,snow2:{...n.snow2,remaining:n.snow2.remaining-1,lastTurn:turn}},event:null};
 return snowAttack(board,n,turn,rng);
}
