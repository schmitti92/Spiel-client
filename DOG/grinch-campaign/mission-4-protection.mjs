// Mission 4 checkpoint and protection rules, no network or random state.
import {fieldAccessible,checkpointReserveOrigin,checkpointReservePosition} from './mission-4-board.mjs?v=8';
import {placeTestPiece} from './mission-4-cards.mjs?v=7';
// Every player shares the highest committed checkpoint; enemy pieces never earn one.
export function teamCheckpoint(board,pieces,section=3){
 return Math.max(0,...pieces.filter(p=>p.color!=='enemy').flatMap(p=>p.reachedCheckpoints||[]).filter(n=>board.checkpoints.includes(n)&&fieldAccessible(board,section,n)));
}
export function recordCheckpoints(board,pieces,id,fields){
 if(!pieces.some(p=>p.id===id&&p.color!=='enemy'))return pieces;
 const reached=[...new Set([...pieces.filter(p=>p.color!=='enemy').flatMap(p=>p.reachedCheckpoints||[]),...fields.filter(n=>board.checkpoints.includes(n))])].filter(n=>board.checkpoints.includes(n)).sort((a,b)=>a-b);
 if(!reached.length)return pieces;
 return pieces.map(p=>p.color==='enemy'||JSON.stringify(p.reachedCheckpoints||[])===JSON.stringify(reached)?p:{...p,reachedCheckpoints:reached.slice()});
}
// A pawn standing on an actual side lever is immune, even before activation.
export const isLeverProtected=(board,piece)=>!!piece?.field&&piece.color!=='enemy'&&board.source.sideFields.some(f=>f.type==='lever'&&1000+f.id===piece.field);
export const isProtected=(board,piece)=>isLeverProtected(board,piece)||!!piece?.field&&(board.safeFields.includes(piece.field)||!!checkpointReserveOrigin(board,piece.field));
export function respawnCaptured(board,pieces,id,section){
 const p=pieces.find(q=>q.id===id);if(!p)throw Error('Unbekannte Figur.');
 const floor=teamCheckpoint(board,pieces,section);
 if(!floor)return placeTestPiece(board,pieces,id,null);
 const free=(field,pos)=>pos&&!pieces.some(q=>q.id!==id&&(q.field===field||(q.position.x===pos.x&&q.position.y===pos.y)));
 for(const f of board.fields){if(f.number>=floor&&f.number!==156&&fieldAccessible(board,section,f.number)&&free(f.number,f.position))return placeTestPiece(board,pieces,id,f.number);}
 for(let slot=1;slot<=6;slot++){const field=2000+floor*10+slot;if(free(field,checkpointReservePosition(board,field)))return placeTestPiece(board,pieces,id,field);}
 throw Error('Kein freier Checkpoint-Warteplatz.');
}
export function enemyHit(board,pieces,id,section){
 const p=pieces.find(q=>q.id===id);if(!p)throw Error('Unbekannte Figur.');
 if(!p.field)return {pieces,event:{type:'enemy-hit',id,blocked:true,reason:'home',to:null}};
 if(isProtected(board,p))return {pieces,event:{type:'enemy-hit',id,blocked:true,reason:isLeverProtected(board,p)?'lever':'shield',to:p.field}};
 const next=respawnCaptured(board,pieces,id,section);
 return {pieces:next,event:{type:'enemy-hit',id,blocked:false,from:p.field,to:next.find(q=>q.id===id).field}};
}
