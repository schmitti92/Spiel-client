import {sectionOpen,unlockSection,checkpointReserveOrigin} from './mission-4-board.mjs?v=8';
import {placeTestPiece} from './mission-4-cards.mjs?v=7';
import {recordCheckpoints} from './mission-4-protection.mjs?v=3';
// Station assignment by anchor area, not the duplicate editor group ID.
export function stations(board){return [1,2].map(section=>({section,door:board.sections[section-1].to+1,levers:board.source.sideFields.filter(f=>f.type==='lever'&&board.fields[f.anchor]?.section===section)}));}
export function firstLeverPawn(board,state,lever){return state.pieces.find(p=>p.color===lever.owner&&p.field===1000+lever.id);}
export function heldFirstLever(board,state,pawn){return !state.portal1.closed&&stations(board)[0].levers.some(f=>f.owner===pawn?.color&&pawn.field===1000+f.id);}
// Regroup only the trailing pawns, not the three lever holders or pawns already ahead.
export function regroupAtSecondArea(board,state){
 const station=stations(board)[0],held=new Set(station.levers.map(f=>firstLeverPawn(board,state,f)?.id).filter(Boolean));
 const trailing=state.pieces.filter(p=>p.color!=='enemy'&&!held.has(p.id)&&(!p.field||(checkpointReserveOrigin(board,p.field)||p.field)<=station.door)).sort((a,b)=>(b.field||0)-(a.field||0)||a.id.localeCompare(b.id));
 let pieces=recordCheckpoints(board,state.pieces,state.pieces.find(p=>p.color!=='enemy').id,[station.door-1]);
 for(const p of trailing){
  const destination=board.fields.find(f=>f.section===2&&f.position&&f.number>station.door&&!pieces.some(q=>q.field===f.number||(q.position.x===f.position.x&&q.position.y===f.position.y)));
  if(!destination)break;
  pieces=placeTestPiece(board,pieces,p.id,destination.number);
  // Treat the transition like reaching the preceding checkpoint; no card/turn changes.
  pieces=recordCheckpoints(board,pieces,p.id,board.checkpoints.filter(n=>n<station.door&&n>(p.field||0)));
 }
 return pieces===state.pieces?state:{...state,pieces};
}
export function syncFirstLevers(board,state){
 const first=stations(board)[0],ids=first.levers.map(f=>f.id);
 if(state.portal1.closed)return state;
 const active=first.levers.filter(f=>firstLeverPawn(board,state,f)).map(f=>f.id);
 const next=[...active,...state.leverActive.filter(id=>!ids.includes(id))];
 if(active.length===ids.length&&ids.length===3){
  const n=unlockSection({...state,leverActive:next},2),count=n.pieces.filter(p=>p.color==='enemy').length;
  return regroupAtSecondArea(board,{...n,pieces:n.pieces.filter(p=>p.color!=='enemy'),portal1:{...n.portal1,closed:true,lastAction:'Portal zerstört · '+count+' Gegner vernichtet.'}});
 }
 if(next.length===state.leverActive.length&&next.every((id,i)=>id===state.leverActive[i]))return state;
 return {...state,leverActive:next};
}
export function secondLeverPawn(board,state,lever){return state.pieces.find(p=>p.color!=='enemy'&&p.field===1000+lever.id);}
export function heldSecondLever(board,state,pawn){return state.section>=2&&!state.counterattack&&stations(board)[1].levers.some(f=>pawn?.field===1000+f.id);}
export function syncSecondLevers(board,state){
 if(state.section<2||state.counterattack)return state;
 const station=stations(board)[1],ids=station.levers.map(f=>f.id),active=station.levers.filter(f=>secondLeverPawn(board,state,f)).map(f=>f.id);
 const next=[...state.leverActive.filter(id=>!ids.includes(id)),...active];
 if(active.length===6&&new Set(station.levers.map(f=>secondLeverPawn(board,state,f)?.id)).size===6){
  const opened=unlockSection({...state,leverActive:next},3);
  const targets=(board.source.enemies||[]).map((position,i)=>position?{id:i+1,position}:null).filter(Boolean);
  const orderedLevers=[...station.levers].sort((a,b)=>a.position.x-b.position.x||a.position.y-b.position.y||a.id-b.id);
  const orderedTargets=[...targets].sort((a,b)=>a.position.x-b.position.x||a.position.y-b.position.y||a.id-b.id);
  const shots=orderedTargets.map((target,i)=>({targetId:target.id,leverId:orderedLevers[i%orderedLevers.length].id,origin:orderedLevers[i%orderedLevers.length].position}));
  return {...opened,pieces:recordCheckpoints(board,opened.pieces,opened.pieces.find(p=>p.color!=='enemy').id,[station.door]),defeatedArchers:targets.map(t=>t.id),counterattack:{type:'lever-counterattack',station:2,leverIds:ids,origins:station.levers.map(f=>f.position),targets,shots}};
 }
 return next.length===state.leverActive.length&&next.every((id,i)=>id===state.leverActive[i])?state:{...state,leverActive:next};
}
export function leverStatus(board,state,id){
 const station=stations(board).find(s=>s.levers.some(f=>f.id===id)),lever=station?.levers.find(f=>f.id===id);
 if(!lever)return {allowed:false,reason:'Unbekannter Hebel.'};
 if(!sectionOpen(state,station.section))return {allowed:false,reason:'Gebiet noch gesperrt.',lever,station};
 if(state.leverActive.includes(id))return {allowed:false,reason:'Hebel bereits aktiviert.',lever,station};
 const pawn=station.section===1?firstLeverPawn(board,state,lever):secondLeverPawn(board,state,lever);
 return {allowed:!!pawn,reason:pawn?'Hebel bereit.':'Figur muss auf H'+lever.id+' stehen.',pawn,lever,station};
}
export function activateLever(board,state,id,{test=false}={}){
 const v=leverStatus(board,state,id);if(!v.lever||!sectionOpen(state,v.station.section))throw Error(v.reason);
 if(v.station.section===1){if(state.portal1.closed)return state;if(!firstLeverPawn(board,state,v.lever))throw Error('Passende Figur muss auf H'+id+' stehen.');return syncFirstLevers(board,state);}
 if(state.counterattack)return state;
 if(!secondLeverPawn(board,state,v.lever))throw Error('Figur muss auf H'+id+' stehen.');
 return syncSecondLevers(board,state);
}
export function doorOpen(board,state,number){const station=stations(board).find(s=>s.door===number);return !!station&&sectionOpen(state,station.section+1);}
