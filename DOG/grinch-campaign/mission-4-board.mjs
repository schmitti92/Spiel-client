// Mission 4: geometry and local inspection only. No movement or reward rules.
export const SECTION_NAMES=['Der letzte Bergpfad','Die bewachte Schlucht','Die Höhle der Gefangenen'];
export const COLORS=['red','blue','green'];
export const COLOR_NAMES={red:'Rot',blue:'Blau',green:'Grün'};
export function compileBoard(raw){
 if(!raw||raw.schema!=='dog-grinch-board-v1'||raw.part!==2||raw.size!==1000||!Array.isArray(raw.track))throw Error('Ungültiger Mission-4-Entwurf.');
 const b=JSON.parse(JSON.stringify(raw));
 const validPoint=p=>p&&Number.isFinite(p.x)&&Number.isFinite(p.y)&&p.x>=0&&p.x<=1000&&p.y>=0&&p.y<=1000;
 const doors=b.features.filter(f=>f.type==='door').map(f=>f.trackIndex).sort((a,b)=>a-b);
 if(doors.length!==2||doors[0]>=doors[1]||!b.areas.slice(0,3).every(a=>Array.isArray(a.polygon)&&a.polygon.length>=3))throw Error('Drei gezeichnete Abschnitte und zwei Türen erforderlich.');
 const ends=[doors[0],doors[1],b.track.length-1];
 const sections=ends.map((end,i)=>({id:i+1,name:SECTION_NAMES[i],from:i===0?0:ends[i-1]+1,to:end,polygon:b.areas[i].polygon}));
 const fields=b.track.map((position,index)=>{const feature=b.features.find(f=>f.trackIndex===index)||null;return {index,number:index+1,position,section:sections.find(s=>index<=s.to).id,feature,checkpoint:feature?.type==='checkpoint'||feature?.checkpoint===true,safe:feature?.type==='safe'};});
 if(fields.some(f=>f.position!==null&&!validPoint(f.position)))throw Error('Ungültige Feldposition.');
 if(!COLORS.every(c=>b.starts[c]?.length===2&&b.starts[c].every(validPoint)))throw Error('Sechs Startplätze erforderlich.');
 if(!b.prison||b.prison.cells?.length!==9||!b.prison.cells.every(c=>validPoint(c.position))||!COLORS.every(c=>b.prison.cells.filter(p=>p.color===c).length===3))throw Error('Neun Gefangene erforderlich.');
 if(!b.wall?.points?.length||!b.wall.points.every(validPoint))throw Error('Höhleneingang fehlt.');
 const missing=fields.filter(f=>!f.position).map(f=>f.number);
 return {source:b,sections,fields,checkpoints:fields.filter(f=>f.checkpoint).map(f=>f.number),safeFields:fields.filter(f=>f.safe).map(f=>f.number),missing,ready:missing.length===0&&!!b.strike,notes:[...(missing.length?['Offene Lauffelder: '+missing.join(', ')]:[]),...(!b.strike?['Gemeinsames Schlagfeld noch nicht gesetzt.']:[]),'Alle drei Gebiete lokal spielbar; Feld 156 ist das Ziel.']};
}
export function createInspection(board){
 return {section:1,revealAll:false,selected:null,leverActive:[],counterattack:null,defeatedArchers:[],snow2:{remaining:null,lastTurn:null,attacks:0},cave3:{lastTurn:null,nextId:1,completed:false,winner:null,lastAction:'Die Höhle ist noch gesperrt.'},rescued:[],portal1:{closed:false,nextId:1,lastTurn:0,lastAction:'Noch kein Gegner erschienen.'},pieces:COLORS.flatMap(color=>board.source.starts[color].map((position,i)=>({id:color+'-'+(i+1),color,position,reachedCheckpoints:[]}))),captives:board.source.prison.cells.map(c=>({...c})),mode:'local-mission-test'};
}
export function visibleField(board,state,f){return !!f.position&&(state.revealAll||f.section<=state.section);}

/** Shared mission progression; preview is visual only, never grants access. */
export function sectionOpen(state,id){return Number.isInteger(id)&&id>=1&&id<=3&&id<=state.section;}
export function fieldAccessible(board,section,number){const f=board.fields[number-1];return Number.isInteger(number)&&!!f?.position&&Number.isInteger(section)&&section>=1&&section<=3&&f.section<=section;}
export function unlockSection(state,id,{test=false}={}){
 if(!Number.isInteger(id)||id<1||id>3)throw Error('Ungültiges Gebiet.');
 if(!test&&id>state.section+1)throw Error('Gebiete müssen der Reihe nach geöffnet werden.');
 return {...state,section:Math.max(state.section,id)};
}
export function testPlaceAllowed(board,state,field){return field===null||fieldAccessible(board,state.section,field);}

// Virtual safe waiting positions, only used if all available track fields at/after
// the team checkpoint are occupied. They never alter the original track geometry.
export function checkpointReserveOrigin(board,field){
 if(!Number.isInteger(field)||field<2000)return null;
 const n=Math.floor((field-2000)/10),slot=(field-2000)%10;
 return board.checkpoints.includes(n)&&slot>=1&&slot<=6?n:null;
}
export function checkpointReservePosition(board,field){
 const n=checkpointReserveOrigin(board,field);if(!n)return null;
 const slot=(field-2000)%10,center=board.fields[n-1].position;
 const reserved=[...board.fields.map(f=>f.position),...board.source.sideFields.map(f=>f.position),...Object.values(board.source.starts).flat(),...(board.source.enemies||[]),...(board.source.spawnPoints||[]),...board.source.prison.cells.map(c=>c.position)].filter(Boolean);
 const candidates=[];
 for(let y=24;y<=976;y+=32)for(let x=24;x<=976;x+=32){if(reserved.every(p=>Math.hypot(x-p.x,y-p.y)>=30))candidates.push({x,y});}
 candidates.sort((a,b)=>Math.hypot(a.x-center.x,a.y-center.y)-Math.hypot(b.x-center.x,b.y-center.y)||a.y-b.y||a.x-b.x);
 return candidates[slot-1]||null;
}
