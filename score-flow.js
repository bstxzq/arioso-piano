/* Arioso grand-staff display: original two-hand engraving, audio-clock camera.
   One DOM build per layout; animation updates one transform, never innerHTML per frame. */
(function(global){
'use strict';
const SOURCE={"height":260,"trebleTop":54,"bassTop":166,"source":"https://www.tanqin123.com/qiyue/gangqin/614995.html","bars":[{"width":311,"image":"scores/ribbon/bar-01.png","anchors":[23,154,195,235,276]},{"width":313,"image":"scores/ribbon/bar-02.png","anchors":[34,157,199,240,280]},{"width":290,"image":"scores/ribbon/bar-03.png","anchors":[42,87,128,169]},{"width":339,"image":"scores/ribbon/bar-04.png","anchors":[17,60,101,141,181,260,300]},{"width":316,"image":"scores/ribbon/bar-05.png","anchors":[16,66,106]},{"width":339,"image":"scores/ribbon/bar-06.png","anchors":[30,159,199,239,279]},{"width":349,"image":"scores/ribbon/bar-07.png","anchors":[34,184,230,274,318]},{"width":322,"image":"scores/ribbon/bar-08.png","anchors":[30,160,203,245,286]},{"width":323,"image":"scores/ribbon/bar-09.png","anchors":[31,162,204,246,288]},{"width":320,"image":"scores/ribbon/bar-10.png","anchors":[33,163,204,245,287]},{"width":336,"image":"scores/ribbon/bar-11.png","anchors":[35,80,123,167,211]},{"width":338,"image":"scores/ribbon/bar-12.png","anchors":[29,72,115,157,200,314]},{"width":310,"image":"scores/ribbon/bar-13.png","anchors":[18]},{"width":341,"image":"scores/ribbon/bar-14.png","anchors":[36,180,224,268,312]},{"width":343,"image":"scores/ribbon/bar-15.png","anchors":[33,163,206,249,293]},{"width":305,"image":"scores/ribbon/bar-16.png","anchors":[17,87,130,172]},{"width":336,"image":"scores/ribbon/bar-17.png","anchors":[25,67,109,152,194,259,302]},{"width":353,"image":"scores/ribbon/bar-18.png","anchors":[22,64,106,148,190,274,316]},{"width":274,"image":"scores/ribbon/bar-19.png","anchors":[22,58,93,129,169]},{"width":290,"image":"scores/ribbon/bar-20.png","anchors":[46,82,119,156,192,266]},{"width":265,"image":"scores/ribbon/bar-21.png","anchors":[26]},{"width":165,"image":"scores/ribbon/bar-22.png","anchors":[26]}]};
const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
const safe=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function plan(score,start,end,repeat=1){
  const segments=[],points=[],markers=[],barBeats=score.meter[0]*4/score.meter[1];let offset=0;
  for(let lap=0;lap<repeat;lap++)for(let bar=start;bar<=end;bar++){
    const layout=SOURCE.bars[bar],beat=(lap*(end-start+1)+bar-start)*barBeats;
    segments.push({...layout,bar,lap,x:offset,beat});
    score.bars[bar].forEach((n,index)=>{const x=offset+layout.anchors[index];points.push({beat:beat+n.b,x});markers.push({...n,index,bar,lap,x,beat:beat+n.b});});offset+=layout.width;
  }
  const duration=(end-start+1)*barBeats*repeat;points.push({beat:duration,x:offset+12});
  return {segments,points,markers,width:offset,duration,barBeats,start,end,repeat};
}
function atBeat(p,beat){const a=p.points;if(beat<=a[0].beat){const slope=(a[1].x-a[0].x)/(a[1].beat-a[0].beat);return a[0].x+(beat-a[0].beat)*slope;}let lo=0,hi=a.length-1;while(lo+1<hi){const mid=(lo+hi)>>1;if(a[mid].beat<=beat)lo=mid;else hi=mid;}const first=a[lo],last=a[hi];return first.x+(last.x-first.x)*clamp((beat-first.beat)/(last.beat-first.beat),0,1);}
const steps={C:0,D:1,E:2,F:3,G:4,A:5,B:6};
function noteName(n){return n.spelling||['C','C♯','D','D♯','E','F','F♯','G','G♯','A','A♯','B'][n.p%12]+(Math.floor(n.p/12)-1);}
function noteY(n){const name=noteName(n),step=steps[name[0]]+7*Number(name.at(-1));return SOURCE.trebleTop+(38-step)*5.9;}
class View{
  constructor(root,score,start,end,repeat,names){this.root=root;this.score=score;this.plan=plan(score,start,end,repeat);this.names=names;this.beat=0;this.render();}
  render(){
    const w=Math.max(300,this.root.clientWidth),h=Math.max(60,this.root.clientHeight);this.scale=Math.min(1.65,(h-4)/SOURCE.height);this.y=(h-SOURCE.height*this.scale)/2;
    this.left=18+105*this.scale;this.line=Math.max(this.left+58,Math.min(w*.29,w*.43));
    const p=this.plan,scale=this.scale,top=this.y;let svg='<svg id="flowScore" viewBox="0 0 '+w+' '+h+'" role="img" aria-label="Arioso 左右手双行五线谱，音符流向固定演奏线" xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink">';
    svg+='<defs><clipPath id="scoreLaneClip"><rect x="'+this.left+'" y="0" width="'+(w-this.left)+'" height="'+h+'"/></clipPath><linearGradient id="scorePast"><stop stop-color="#faf8f2" stop-opacity=".96"/><stop offset="1" stop-color="#faf8f2" stop-opacity=".18"/></linearGradient><linearGradient id="scoreRightFade"><stop stop-color="#faf8f2" stop-opacity="0"/><stop offset="1" stop-color="#faf8f2"/></linearGradient></defs>';
    // Continuous staff lines also fill the lead-in and trailing empty lane.
    for(const y of [SOURCE.trebleTop,SOURCE.bassTop])for(let i=0;i<5;i++)svg+='<path d="M18 '+(top+(y+i*11.8)*scale)+'H'+w+'" stroke="#b4bfb5" stroke-width=".65"/>';
    svg+='<g clip-path="url(#scoreLaneClip)"><g id="scoreRibbon" transform="translate(0 '+top+') scale('+scale+')">';
    for(const seg of p.segments){svg+='<g class="score-measure" data-bar="'+seg.bar+'" data-lap="'+seg.lap+'"><image href="'+seg.image+'" xlink:href="'+seg.image+'" x="'+seg.x+'" y="0" width="'+seg.width+'" height="'+SOURCE.height+'"/><text x="'+(seg.x+8)+'" y="11" font-size="10" fill="#8c9c90" font-family="sans-serif">'+String(seg.bar+1).padStart(2,'0')+(seg.lap?' / '+(seg.lap+1):'')+'</text></g>';}
    for(const n of p.markers){svg+='<g class="flow-note" id="note-'+n.lap+'-'+n.bar+'-'+n.index+'" data-x="'+n.x+'" data-beat="'+n.beat+'"><ellipse class="note-halo" cx="'+n.x+'" cy="'+noteY(n)+'" rx="12" ry="11"/>';if(this.names)svg+='<text class="flow-note-name" x="'+n.x+'" y="128" text-anchor="middle">'+safe(noteName(n))+'</text>';svg+='</g>';}
    if(typeof PianoHands!=='undefined'&&PianoHands.available(this.score))for(const seg of p.segments){for(const track of [['L',PianoHands.DATA.left[seg.bar]],['I',PianoHands.DATA.rightInner[seg.bar]]]){const kind=track[0];(track[1]||[]).forEach((n,index)=>{const name=noteName(n),step=steps[name[0]]+7*Number(name.at(-1)),y=kind==='L'?SOURCE.bassTop+(26-step)*5.9:noteY(n),x=atBeat(p,seg.beat+n.b);svg+='<g class="flow-note hand-'+(kind==='L'?'left':'right')+'" id="note-'+kind+'-'+seg.lap+'-'+seg.bar+'-'+index+'"><ellipse class="note-halo" cx="'+x+'" cy="'+y+'" rx="12" ry="11"/></g>';});}}
    svg+='</g><rect x="'+this.left+'" y="0" width="'+Math.max(0,this.line-this.left-8)+'" height="'+h+'" fill="url(#scorePast)"/><rect x="'+(w-25)+'" y="0" width="25" height="'+h+'" fill="url(#scoreRightFade)"/></g>';
    svg+='<g class="fixed-clefs"><rect x="0" y="0" width="'+this.left+'" height="'+h+'" fill="#faf8f2"/><image href="scores/ribbon/clefs.png" xlink:href="scores/ribbon/clefs.png" x="18" y="'+top+'" width="'+(105*scale)+'" height="'+(SOURCE.height*scale)+'"/><text x="18" y="'+(top+14*scale)+'" class="hand-label">右手</text><text x="18" y="'+(top+145*scale)+'" class="hand-label">左手</text></g>';
    const y1=top+28*scale,y2=top+235*scale;svg+='<g id="playLine" data-x="'+this.line+'"><rect x="'+(this.line-12)+'" y="'+y1+'" width="24" height="'+(y2-y1)+'" rx="12" fill="#8ed5b5" opacity=".13"/><path d="M'+this.line+' '+y1+'V'+y2+'" stroke="#3f9f79" stroke-width="2"/><path d="m'+(this.line-5)+' '+(y1-5)+'h10l-5 6Z" fill="#3f9f79"/><circle id="hitPulse" cx="'+this.line+'" cy="'+(top+76*scale)+'" r="11" fill="none" stroke="#5ab590" stroke-width="2"/><text x="'+this.line+'" y="'+(top+254*scale)+'" text-anchor="middle" class="play-line-label">演奏线</text></g></svg>';
    this.root.innerHTML=svg;this.ribbon=this.root.querySelector('#scoreRibbon');this.root.dataset.staffGap=String(11.8*scale);this.root.dataset.staffMode='grand';this.setBeat(this.beat);
  }
  setBeat(beat){this.beat=beat;this.ribbon.setAttribute('transform','translate('+(this.line-atBeat(this.plan,beat)*this.scale)+' '+this.y+') scale('+this.scale+')');this.root.dataset.flowBeat=beat.toFixed(4);}
  active(n){this.root.querySelectorAll('.flow-note.active').forEach(e=>e.classList.remove('active'));if(n){const events=n.events||[n];for(const event of events){const key=event.key||('note-'+(event.lap||0)+'-'+event.bar+'-'+event.index);this.root.querySelector('#'+key)?.classList.add('active');}}}
  mark(n,status){const key=n.key||('note-'+(n.lap||0)+'-'+n.bar+'-'+n.index),e=this.root.querySelector('#'+key);if(e){e.classList.remove('hit','miss','wrong');e.classList.add(status);}}
  restore(session){if(session?.status)session.notes.forEach((n,i)=>{if(session.status[i]!=='pending'){for(const event of n.events||[n])this.mark(event,session.status[i]);}});}
  pulse(ok){const line=this.root.querySelector('#playLine');line.classList.remove('hit-good','hit-bad');void line.getBoundingClientRect();line.classList.add(ok?'hit-good':'hit-bad');}
}
global.PianoFlow={SOURCE,plan,atBeat,noteY,View};
if(typeof module!=='undefined'&&module.exports)module.exports=global.PianoFlow;
})(globalThis);
