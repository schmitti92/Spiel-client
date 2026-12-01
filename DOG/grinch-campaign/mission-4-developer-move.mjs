// Local developer teleport: no card, turn, reward or network changes.
import {placeTestPiece} from './mission-4-cards.mjs?v=7';
import {unlockSection} from './mission-4-board.mjs?v=6';
import {recordCheckpoints} from './mission-4-protection.mjs?v=3';
import {sideLever,trackOrigin} from './mission-4-movement.mjs?v=10';
export function developerMove(board,state,id,field){
 const pawn=state.pieces.find(p=>p.id===id);
 if(!pawn)throw Error('Wähle zuerst eine Figur.');
 const lever=sideLever(board,field),target=board.fields[field-1],origin=board.fields[pawn.field-1];
 if(field===null&&pawn.color==='enemy')throw Error('Portalgegner haben keinen Startplatz.');
 if(field!==null&&!target?.position&&!lever)throw Error('Dieses Spielfeld ist nicht angelegt.');
 if(lever&&(pawn.color==='enemy'||(lever.owner!=='all'&&lever.owner!==pawn.color)))throw Error('Dieses Hebelfeld gehört einer anderen Farbe.');
 let pieces=state.pieces;
 const occupant=field===null?null:pieces.find(p=>p.id!==id&&p.field===field);
 if(occupant){
  if(!origin?.position||!target?.position)throw Error('Für diesen Tausch zuerst ein freies Lauffeld wählen.');
  pieces=pieces.map(p=>p.id===id?{...p,field,position:{...target.position}}:p.id===occupant.id?{...p,field:pawn.field,position:{...origin.position}}:p);
  if(occupant.color!=='enemy')pieces=recordCheckpoints(board,pieces,occupant.id,[pawn.field]);
 }else pieces=placeTestPiece(board,pieces,id,field);
 if(pawn.color!=='enemy'&&field!==null)pieces=recordCheckpoints(board,pieces,id,[field]);
 const section=field===null?state.section:board.fields[trackOrigin(board,field)-1].section;
 return {...unlockSection(state,Math.max(state.section,section),{test:true}),pieces};
}
