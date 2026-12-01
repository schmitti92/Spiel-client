// Read-only mission display model. Preview and developer unlocks do not count as victories.
export function missionOverview(state,checkpoint){
 const cleared=[!!state.portal1.closed,!!state.counterattack,!!state.cave3.completed],names=['Bergwald','Eisschlucht','Gefangenenhöhle'];
 const active=state.section;
 const stages=names.map((name,i)=>({name,id:i+1,status:cleared[i]?'done':i+1===active?'active':i+1<active?'open':'locked'}));
 const held1=state.leverActive.filter(id=>id>=1&&id<=3).length,held2=state.leverActive.filter(id=>id>=4&&id<=9).length;
 const free=state.pieces.filter(p=>p.color!=='enemy').length+state.rescued.length;
 const objective=cleared[2]?'Alle neun Gefangenen befreit!':active===1?'H1–H3 gleichzeitig besetzen ('+held1+'/3)':active===2?'H4–H9 gleichzeitig besetzen ('+held2+'/6)':'Feld 156 exakt erreichen';
 return {stages,cleared,active,objective,checkpoint,free,captive:state.captives.length};
}
export function playerOverview(state,cards,color){
 const seat=['red','blue','green'].indexOf(color),free=state.pieces.filter(p=>p.color===color).length+state.rescued.filter(p=>p.color===color).length,captive=state.captives.filter(p=>p.color===color).length;
 return {free,captive,onBoard:state.pieces.filter(p=>p.color===color&&p.field!=null).length,hand:cards.hands[seat].length,active:cards.current===seat&&!state.cave3.completed};
}
