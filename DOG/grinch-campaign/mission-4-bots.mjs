// Cooperative local test bots: all decisions use the same legal move generator.
import {legalMoves,applyMove,trackOrigin,sideLever} from './mission-4-movement.mjs?v=11';
import {SEATS} from './mission-4-cards.mjs?v=7';
import {stations,syncFirstLevers,syncSecondLevers,heldFirstLever,heldSecondLever} from './mission-4-levers.mjs?v=8';
export function botExchange(cards){
 const value=t=>t==='joker'?50:t==='1/11'||t==='13'?25:t==='7'?20:t==='swap'?3:Number(t)||0;
 return [...cards.hands[cards.current]].sort((a,b)=>value(a.type)-value(b.type)||a.id-b.id)[0];
}
export function activateBotLevers(board,state,color){
 return syncSecondLevers(board,syncFirstLevers(board,state));
}

// Prefer a coordinated approach to the next lever, not simply the longest move.
// The potential accounts for *all* player colors, including swap consequences.
function goals(board,state,color){return stations(board).filter(st=>st.section<=state.section).flatMap(st=>st.levers).filter(f=>!state.leverActive.includes(f.id)&&(f.owner==='all'||f.owner===color)).map(f=>f.anchor+1);}
function secondArea(board,state){return state.section===2&&!state.counterattack;}
function snowPawnValue(board,state,pawn,field=pawn.field,path=[]){
 if(sideLever(board,field)?.owner==='all')return 3300;
 const n=trackOrigin(board,field),progress=125-Math.abs(125-n);
 let value=progress*12;
 if(board.safeFields.includes(field)||sideLever(board,field))return value+18;
 if(board.fields[field-1]?.section===2){
  const checkpoint=Math.max(0,...(pawn.reachedCheckpoints||[]),...path.filter(f=>board.checkpoints.includes(f)));
  const loss=Math.max(0,n-checkpoint);
  const countdown=state.snow2?.remaining??3;
  value-=loss===0?8:countdown<=3?60+loss*18:12+loss*3;
 }
 return value;
}
function snowMoveScore(board,state,p,m){
 let value=snowPawnValue(board,state,p,m.to,m.path||[])-snowPawnValue(board,state,p);
 for(const id of m.captures||[]){const q=state.pieces.find(x=>x.id===id);if(q&&q.color!=='enemy')value-=500+Math.max(0,trackOrigin(board,q.field))*5;}
 if(m.type==='swap'){
  const q=state.pieces.find(x=>x.id===m.targetId);
  if(q&&q.color!=='enemy')value+=snowPawnValue(board,state,q,p.field,[p.field])-snowPawnValue(board,state,q)-35;
 }
 return value;
}
function potential(board,state,pieces){
 if(state.section===3){const fields=pieces.filter(p=>p.color!=='enemy').map(p=>trackOrigin(board,p.field)).sort((a,b)=>b-a);return fields[0]*35+fields.slice(1).reduce((a,b)=>a+b,0)*2-pieces.filter(p=>p.cave).length*450-pieces.filter(p=>p.color!=='enemy'&&pieces.some(q=>q.cave&&q.field===p.field+1)).length*650+(fields[0]===156?100000:0);}
 if(secondArea(board,state))return pieces.filter(p=>p.color!=='enemy').reduce((sum,p)=>sum+snowPawnValue(board,state,p),0);
 let value=0;
 for(const color of SEATS){
  const pawns=pieces.filter(p=>p.color===color),targets=goals(board,state,color);
  if(targets.length){
   const ds=pawns.map(p=>Math.min(...targets.map(t=>Math.abs(t-trackOrigin(board,p.field))))).sort((a,b)=>a-b);
   value-=ds[0]*12+ds[1]*1.4;
   if(ds[0]===0)value+=320;
  }else{
   const pending=stations(board).filter(st=>st.section<=state.section).flatMap(st=>st.levers).filter(f=>!state.leverActive.includes(f.id)).map(f=>f.anchor+1);
   for(const p of pawns){value+=trackOrigin(board,p.field)*.7;if(pending.includes(p.field))value-=100;}
  }
 }
 value-=pieces.filter(p=>p.color==='enemy').length*40;
 if(!state.portal1.closed)value+=pieces.filter(p=>heldFirstLever(board,state,p)).length*1500;
 if(state.section>=2&&!state.counterattack)value+=pieces.filter(p=>heldSecondLever(board,state,p)).length*1800;
 return value;
}
function directScore(board,state,cards,m){
 if(['discard','discardDraw','emptySwap','hold'].includes(m.type))return -400;
 const p=state.pieces.find(q=>q.id===m.pieceId);if(!p)return -1000;
 if(secondArea(board,state))return snowMoveScore(board,state,p,m);
 if(state.section===3){if(m.to===156)return 100000;const origin=trackOrigin(board,p.field),dest=trackOrigin(board,m.to);let score=(dest-origin)*18+dest*.35;for(const id of m.captures||[]){const victim=state.pieces.find(q=>q.id===id);score+=victim?.color==='enemy'?450:-800;}if(m.type==='swap')score-=200;if(state.pieces.some(q=>q.cave&&q.field===dest+1))score-=650;const future=cards.hands[cards.current].filter(c=>c.id!==m.cardId);if(dest>=143&&future.some(c=>c.type==='joker'||c.type==='1/11'&&[1,11].includes(156-dest)||c.type==='4'&&156-dest===4||Number(c.type)===156-dest))score+=130;return score;}
 const color=SEATS[cards.current],targets=goals(board,state,color),origin=trackOrigin(board,p.field),destination=trackOrigin(board,m.to);
 let s=(destination-origin)*.6;if((heldFirstLever(board,state,p)||heldSecondLever(board,state,p))&&m.to!==p.field)s-=4000;const side=sideLever(board,m.to);if(side&&!state.leverActive.includes(side.id)&&(side.owner===color||side.owner==='all'))s+=900;
 if(m.type==='start')s+=4;
 if(targets.includes(destination))s+=500;
 if(targets.length){
  const dist=f=>Math.min(...targets.map(t=>Math.abs(t-f)));
  const other=state.pieces.filter(q=>q.color===color&&q.id!==p.id).map(q=>dist(trackOrigin(board,q.field)));
  const a=Math.min(dist(origin),...other),z=Math.min(dist(destination),...other);
  s+=(a-z)*15+(dist(origin)-dist(destination))*2;
  // A short reverse move or a split step can set up an exact landing.
  const rest=cards.hands[cards.current].filter(c=>c.id!==m.cardId);
  if(rest.some(c=>c.type==='joker'||(c.type==='1/11'&&[1,11].some(n=>targets.includes(destination+n)))||(c.type==='4'&&targets.includes(destination-4))||targets.includes(destination+Number(c.type))))s+=15;
 }else{
  const pending=stations(board).filter(st=>st.section<=state.section).flatMap(st=>st.levers).filter(f=>!state.leverActive.includes(f.id)).map(f=>f.anchor+1);
  if(pending.includes(origin)&&!pending.includes(destination))s+=100;
  if(pending.includes(destination))s-=130;
 }
 for(const id of m.captures||[]){const q=state.pieces.find(x=>x.id===id);if(q?.color==='enemy')s+=75;else if(q)s-=100+(q.field||0)*3;}
 if(m.type==='swap'){
  const q=state.pieces.find(x=>x.id===m.targetId);
  if(q?.color!=='enemy'){
   const targetGoals=goals(board,state,q.color);
   if(targetGoals.length){const dist=f=>Math.min(...targetGoals.map(t=>Math.abs(t-f)));s+=(dist(q.field)-dist(origin))*13;if(targetGoals.includes(q.field)&&!targetGoals.includes(origin))s-=450;}
   else s-=Math.max(0,q.field-origin)*2;
  }
 }
 return s;
}
function splitScore(board,state,cards,m){
 // Evaluate the best few legal continuations, not just the first step.
 const n=applyMove(board,state.pieces,cards,m,state.section);
 const next=legalMoves(board,n.pieces,n.cards,state.section);
 if(!next.length)return -1000;
 const ranked=next.map(x=>({m:x,s:directScore(board,state,n.cards,x)})).sort((a,b)=>b.s-a.s||b.m.steps-a.m.steps).slice(0,3);
 let best=-1000;
 for(const x of ranked){
  const result=applyMove(board,n.pieces,n.cards,x.m,state.section);
  const remaining=result.cards.seven?7-result.cards.seven.spent:0;
  let value=potential(board,state,result.pieces)-potential(board,state,state.pieces);
  if(remaining){
   const tail=legalMoves(board,result.pieces,result.cards,state.section);
   const whole=tail.filter(t=>t.steps===remaining||sideLever(board,t.to)?.owner==='all');
   for(const t of whole){const f=applyMove(board,result.pieces,result.cards,t,state.section);value=Math.max(value,potential(board,state,f.pieces)-potential(board,state,state.pieces));}
  }
  best=Math.max(best,value+(secondArea(board,state)?0:x.s*.35));
 }
 return best-1;
}
export function chooseBotMove(board,state,cards){
 const all=legalMoves(board,state.pieces,cards,state.section);
 if(state.section===3){const finish=all.find(m=>m.to===156&&(!cards.seven||m.steps===7-cards.seven.spent));if(finish)return finish;}
 const held=p=>heldFirstLever(board,state,p)||heldSecondLever(board,state,p);
 const staying=all.filter(m=>m.pieceId&&!held(state.pieces.find(p=>p.id===m.pieceId)));
 const moves=staying.length?all.filter(m=>!m.pieceId||!held(state.pieces.find(p=>p.id===m.pieceId))):all;
 const color=SEATS[cards.current],friendly=m=>!(m.captures||[]).some(id=>state.pieces.some(p=>p.id===id&&p.color!=='enemy'));
 const ready=m=>{const lever=sideLever(board,m.to);return lever&&(lever.owner===color||lever.owner==='all')&&!state.leverActive.includes(lever.id)&&friendly(m);};
 const direct=moves.filter(ready);
 if(direct.length)return direct.sort((a,b)=>directScore(board,state,cards,b)-directScore(board,state,cards,a))[0];
 if(state.section!==3&&!goals(board,state,color).length){
  const pending=stations(board).filter(st=>st.section<=state.section).flatMap(st=>st.levers).filter(f=>!state.leverActive.includes(f.id)).map(f=>f.anchor+1);
  const clearing=moves.filter(m=>m.pieceId&&pending.includes(state.pieces.find(p=>p.id===m.pieceId)?.field)&&!pending.includes(m.to)&&m.type!=='swap'&&friendly(m));
  if(clearing.length)return clearing.sort((a,b)=>directScore(board,state,cards,b)-directScore(board,state,cards,a))[0];
 }
 return moves.map(m=>({m,score:m.type==='seven'?splitScore(board,state,cards,m):directScore(board,state,cards,m)})).sort((a,b)=>b.score-a.score||a.m.cardId-b.m.cardId||((b.m.steps||0)-(a.m.steps||0)))[0]?.m??null;
}
