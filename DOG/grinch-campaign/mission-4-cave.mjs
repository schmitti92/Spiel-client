// Mission 4 final area: deterministic enemy march after completed cards only.
import {isProtected,respawnCaptured,recordCheckpoints} from './mission-4-protection.mjs?v=4';
export const CAVE_START=128,CAVE_GOAL=156;
export const caveEnemies=pieces=>pieces.filter(p=>p.color==='enemy'&&p.cave===true);
export function initCave(state,turn){
 if(state.section!==3||state.cave3.lastTurn!==null)return state;
 return {...state,cave3:{...state.cave3,lastTurn:turn}};
}
export function caveTick(board,state,turn,{test=false}={}){
 if(state.section!==3||state.cave3.completed)return {state,event:null};
 const winner=state.pieces.find(p=>p.color!=='enemy'&&p.field===CAVE_GOAL);
 if(winner&&state.cave3.lastTurn!==null&&(turn>state.cave3.lastTurn||test)){
  const enemies=state.pieces.filter(p=>p.color==='enemy'),rescued=state.captives.map(p=>({...p}));
  return {state:{...state,pieces:state.pieces.filter(p=>p.color!=='enemy'),captives:[],rescued,cave3:{...state.cave3,completed:true,lastTurn:turn,winner:winner.id,lastAction:'Alle neun Gefangenen befreit!'}},event:{type:'rescue',winner:winner.id,removed:enemies.map(p=>p.id),rescued,hits:[]}};
 }
 const n=initCave(state,turn);
 if(!test&&turn<=n.cave3.lastTurn)return {state:n,event:null};
 let pieces=n.pieces.slice(),hits=[],departed=[],nextId=n.cave3.nextId;
 // Frontmost enemy moves first, so each surviving enemy advances exactly one field unless blocked.
 for(const old of caveEnemies(n.pieces).sort((a,b)=>a.field-b.field)){
  const enemy=pieces.find(p=>p.id===old.id);if(!enemy)continue;
  const to=enemy.field-1;
  if(to<CAVE_START){pieces=pieces.filter(p=>p.id!==enemy.id);departed.push(enemy.id);continue;}
  const target=pieces.find(p=>p.field===to&&p.id!==enemy.id);
  if(target&&(target.color==='enemy'||isProtected(board,target)))continue;
  if(target){
   const from=target.position;pieces=pieces.map(p=>p.id===enemy.id?{...p,field:to,position:{...board.fields[to-1].position}}:p.id===target.id?{...p,field:null}:p);
   pieces=respawnCaptured(board,pieces,target.id,3);
   hits.push({id:target.id,from,to:pieces.find(p=>p.id===target.id).position,field:target.field});
  }else pieces=pieces.map(p=>p.id===enemy.id?{...p,field:to,position:{...board.fields[to-1].position}}:p);
 }
 let spawned=null;
 if(!pieces.some(p=>p.field===CAVE_GOAL)){
  spawned='enemy-cave-'+nextId++;pieces.push({id:spawned,color:'enemy',cave:true,field:CAVE_GOAL,position:{...board.fields[CAVE_GOAL-1].position}});
 }
 return {state:{...n,pieces,cave3:{...n.cave3,nextId,lastTurn:turn,lastAction:(spawned?'Ein neuer Gegner erscheint. ':'')+hits.length+' Treffer · '+caveEnemies(pieces).length+' Gegner.'}},event:{type:'march',spawned,hits,departed}};
}
