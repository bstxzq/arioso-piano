/* Hand-tagged polyphonic score events. Melody data remains compatible with existing imports. */
(function(root){
'use strict';
const DATA={"version":1,"source":"https://www.tanqin123.com/qiyue/gangqin/614995.html","left":[[{"p":55,"b":0,"d":3},{"p":59,"b":1,"d":1},{"p":62,"b":1,"d":1},{"p":59,"b":2,"d":1},{"p":62,"b":2,"d":1},{"p":55,"b":3,"d":1}],[{"p":54,"b":0,"d":3},{"p":57,"b":1,"d":1},{"p":62,"b":1,"d":1},{"p":57,"b":2,"d":1},{"p":62,"b":2,"d":1},{"p":54,"b":3,"d":1}],[{"p":52,"b":0,"d":3},{"p":55,"b":1,"d":1},{"p":60,"b":1,"d":1},{"p":55,"b":2,"d":1},{"p":60,"b":2,"d":1},{"p":52,"b":3,"d":1}],[{"p":50,"b":0,"d":3},{"p":54,"b":1,"d":1},{"p":57,"b":1,"d":1},{"p":54,"b":2,"d":1},{"p":57,"b":2,"d":1},{"p":50,"b":3,"d":1}],[{"p":55,"b":0,"d":3},{"p":59,"b":1,"d":1},{"p":62,"b":1,"d":1},{"p":59,"b":2,"d":2},{"p":62,"b":2,"d":2},{"p":54,"b":3,"d":1}],[{"p":52,"b":0,"d":3},{"p":55,"b":1,"d":1},{"p":59,"b":1,"d":1},{"p":55,"b":2,"d":2},{"p":59,"b":2,"d":2},{"p":50,"b":3,"d":1}],[{"p":49,"b":0,"d":4},{"p":52,"b":1,"d":1},{"p":57,"b":1,"d":1},{"p":52,"b":2,"d":2},{"p":57,"b":2,"d":2}],[{"p":50,"b":0,"d":4},{"p":54,"b":1,"d":1},{"p":57,"b":1,"d":1},{"p":54,"b":2,"d":2},{"p":57,"b":2,"d":2}],[{"p":47,"b":0,"d":4},{"p":50,"b":1,"d":1},{"p":55,"b":1,"d":1},{"p":50,"b":2,"d":2},{"p":55,"b":2,"d":2}],[{"p":49,"b":0,"d":4},{"p":52,"b":1,"d":1},{"p":57,"b":1,"d":1},{"p":52,"b":2,"d":2},{"p":57,"b":2,"d":2}],[{"p":50,"b":0,"d":1},{"p":57,"b":0,"d":1},{"p":52,"b":1,"d":1},{"p":55,"b":1,"d":1},{"p":54,"b":2,"d":2},{"p":57,"b":2,"d":1},{"p":61,"b":3,"d":1}],[{"p":55,"b":0,"d":1},{"p":59,"b":0,"d":1},{"p":52,"b":1,"d":1},{"p":57,"b":2,"d":1},{"p":45,"b":3,"d":1},{"p":55,"b":3,"d":1}],[{"p":50,"b":0,"d":4},{"p":54,"b":0,"d":4},{"p":57,"b":1,"d":1},{"p":59,"b":2,"d":1},{"p":60,"b":3,"d":1}],[{"p":55,"b":0,"d":3},{"p":59,"b":1,"d":1},{"p":62,"b":1,"d":1},{"p":59,"b":2,"d":1},{"p":62,"b":2,"d":1},{"p":55,"b":3,"d":1}],[{"p":54,"b":0,"d":3},{"p":57,"b":1,"d":1},{"p":62,"b":1,"d":1},{"p":57,"b":2,"d":1},{"p":62,"b":2,"d":1},{"p":54,"b":3,"d":1}],[{"p":52,"b":0,"d":3},{"p":55,"b":1,"d":1},{"p":60,"b":1,"d":1},{"p":55,"b":2,"d":1},{"p":60,"b":2,"d":1},{"p":52,"b":3,"d":1}],[{"p":50,"b":0,"d":3},{"p":54,"b":1,"d":1},{"p":57,"b":1,"d":1},{"p":54,"b":2,"d":1},{"p":57,"b":2,"d":1},{"p":50,"b":3,"d":1}],[{"p":55,"b":0,"d":1},{"p":50,"b":1,"d":1},{"p":47,"b":2,"d":1},{"p":43,"b":3,"d":1}],[{"p":48,"b":0,"d":2},{"p":49,"b":2,"d":2},{"p":55,"b":0,"d":1},{"p":57,"b":1,"d":1},{"p":58,"b":2,"d":1},{"p":52,"b":3,"d":1}],[{"p":50,"b":0,"d":2},{"p":50,"b":2,"d":2},{"p":59,"b":0,"d":2},{"p":60,"b":2,"d":2}],[{"p":55,"b":0,"d":4},{"p":59,"b":0,"d":1},{"p":60,"b":1,"d":1},{"p":59,"b":2,"d":1},{"p":57,"b":3,"d":1}],[{"p":55,"b":0,"d":4,"tieIn":true},{"p":59,"b":0,"d":4}]],"rightInner":[[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[{"p":62,"b":1,"d":0.5},{"p":64,"b":1.5,"d":0.5},{"p":62,"b":2,"d":0.5},{"p":64,"b":2.5,"d":0.5},{"p":60,"b":3,"d":1}],[{"p":62,"b":0,"d":4}]]};
function available(score){return score.id===PianoCore.defaultScore.id&&JSON.stringify(score.bars)===JSON.stringify(PianoCore.validateScore(PianoCore.defaultScore).bars);}
function events(score,start,end,repeat=1,part='both'){
 const out=[],span=(end-start+1)*score.meter[0]*4/score.meter[1];
 for(let lap=0;lap<repeat;lap++)for(let bar=start;bar<=end;bar++){
  const tracks=part==='right'?[['R',score.bars[bar]]]:part==='left'?[['L',DATA.left[bar]]]:[['R',score.bars[bar]],['L',DATA.left[bar]],['I',DATA.rightInner[bar]]];
  for(const track of tracks){const hand=track[0]==='L'?'left':'right',kind=track[0];(track[1]||[]).forEach((n,index)=>{
   const beat=lap*span+(bar-start)*4+n.b,key=kind==='R'?'note-'+lap+'-'+bar+'-'+index:'note-'+kind+'-'+lap+'-'+bar+'-'+index;
   const previous=out.filter(e=>e.hand===hand&&e.p===n.p&&e.lap===lap&&Math.abs(e.beat+e.d-beat)<.005).at(-1);
   if(n.tieIn&&previous)previous.d+=n.d;else out.push({...n,hand,kind,index,bar,lap,beat,key});
  });}
 }
 return out.sort((a,b)=>a.beat-b.beat||((a.hand==='right'?0:1)-(b.hand==='right'?0:1))||a.p-b.p);
}
function groups(score,start,end,repeat=1,part='both'){
 if(!available(score)||part==='right')return PianoCore.flatten(score,start,end,repeat).map(n=>({...n,pitches:[n.p],right:[n.p],left:[],events:[{...n,hand:'right',kind:'R',key:'note-'+n.lap+'-'+n.bar+'-'+n.index}]}));
 const out=[];for(const e of events(score,start,end,repeat,part)){
  let group=out.at(-1);if(!group||Math.abs(group.beat-e.beat)>.005){group={p:e.p,beat:e.beat,d:e.d,bar:e.bar,index:e.index,lap:e.lap,pitches:[],right:[],left:[],events:[]};out.push(group);}
  if(!group.pitches.includes(e.p))group.pitches.push(e.p);if(!group[e.hand].includes(e.p))group[e.hand].push(e.p);group.events.push(e);group.d=Math.max(group.d,e.d);
 }
 return out;
}
function sounding(list,beat){const right=[],left=[];for(const e of list)if(beat>=e.beat-.001&&beat<e.beat+e.d-.001){const hand=e.hand==='left'?left:right;if(!hand.includes(e.p))hand.push(e.p);}return {right:right.sort((a,b)=>a-b),left:left.sort((a,b)=>a-b)};}
function keyRange(list){const pitches=list.map(n=>n.p);return {min:Math.max(36,Math.floor(Math.min(...pitches)/12)*12),max:Math.min(84,Math.ceil((Math.max(...pitches)+1)/12)*12)};}
root.PianoHands={DATA,available,events,groups,sounding,keyRange};
})(globalThis);
