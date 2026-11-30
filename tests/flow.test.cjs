const assert=require('node:assert/strict'),fs=require('fs'),vm=require('vm');
const F=require('../score-flow.js'),score=JSON.parse(fs.readFileSync('scores/arioso-right-hand.json','utf8'));
let count=0;function test(label,f){f();count++;console.log('✓ '+label);}
test('all 22 engraved measures and fixed clefs exist',()=>{assert.equal(F.SOURCE.bars.length,22);for(const s of F.SOURCE.bars)assert.ok(fs.existsSync(s.image));assert.ok(fs.existsSync('scores/ribbon/clefs.png'));});
test('every original right-hand note has a display anchor within its measure',()=>{for(let b=0;b<22;b++){const m=F.SOURCE.bars[b];assert.equal(m.anchors.length,score.bars[b].length);assert.ok(m.anchors.every((x,i)=>x>=0&&x<m.width&&(!i||x>m.anchors[i-1])));}});
test('camera is continuous and strictly increasing through all measure and system joins',()=>{const p=F.plan(score,0,21);let prev=-Infinity;for(let t=-4;t<=88;t+=.005){const x=F.atBeat(p,t);assert.ok(Number.isFinite(x)&&x>prev,t);prev=x;}assert.equal(p.duration,88);});
test('fractional beat changes move the score between onsets',()=>{const p=F.plan(score,0,2);assert.ok(F.atBeat(p,.5)>F.atBeat(p,.25));assert.ok(F.atBeat(p,.5)<F.atBeat(p,.75));});
test('later phrases and loops retain source measures but use local monotonic camera beats',()=>{const p=F.plan(score,18,21,3);assert.equal(p.segments.length,12);assert.equal(p.segments[0].bar,18);assert.equal(p.markers[0].beat,0);assert.equal(p.segments[4].lap,1);assert.equal(p.segments[4].beat,16);assert.ok(F.atBeat(p,16)>F.atBeat(p,15.99));});
test('treble overlays match source staff spacing',()=>{assert.ok(Math.abs(F.noteY({p:71})-77.6)<.001);assert.ok(Math.abs(F.noteY({p:64})-101.2)<.001);});
console.log(count+' flow checks passed');
