/* Score-aware polyphonic pitch presence. Sparse non-negative harmonic fit on native FFT bins. */
(function(root){
'use strict';
const weights=[1,.28,.12,.055,.025,.012];
class Chords{
 constructor(sampleRate,fftSize,min=43,max=83){
  this.sr=sampleRate;this.size=fftSize;this.min=min;this.max=max;this.templates=[];this.last=[];this.peak=[];this.armed=[];this.frames=[];this.seen=new Map();this.linear=new Float32Array(fftSize/2);this.residual=new Float32Array(fftSize/2);this.reset();
  for(let p=min;p<=max;p++){
   const sparse=new Map();for(let h=1;h<=weights.length;h++){const bin=440*2**((p-69)/12)*h/sampleRate*fftSize;if(bin>=fftSize/2-3)break;for(let k=Math.floor(bin)-2;k<=Math.ceil(bin)+2;k++){
    // Blackman main lobe, matching AnalyserNode's specified window.
    const x=k-bin;const sinc=z=>Math.abs(z)<1e-7?1:Math.sin(Math.PI*z)/(Math.PI*z);const value=Math.max(0,.42*sinc(x)+.25*(sinc(x-1)+sinc(x+1))+.04*(sinc(x-2)+sinc(x+2)))/.42*weights[h-1];if(k>0&&value>0)sparse.set(k,(sparse.get(k)||0)+value);
   }}const bins=Array.from(sparse.keys()),values=bins.map(k=>sparse.get(k));this.templates.push({p,bins,values,norm:values.reduce((s,v)=>s+v*v,0)});
  }
  this.coef=new Float32Array(this.templates.length);
 }
 reset(){this.seen.clear();this.last.fill(0);this.peak.fill(0);this.armed.fill(true);this.frames.fill(0);}
 fit(db){for(let k=0;k<db.length;k++)this.linear[k]=Number.isFinite(db[k])?10**(db[k]/20):0;this.residual.set(this.linear);this.coef.fill(0);
  for(let iter=0;iter<7;iter++)for(let j=0;j<this.templates.length;j++){const t=this.templates[j];let dot=0;for(let k=0;k<t.bins.length;k++)dot+=t.values[k]*this.residual[t.bins[k]];const old=this.coef[j],next=Math.max(0,old+dot/t.norm),change=next-old;if(Math.abs(change)<1e-7)continue;this.coef[j]=next;for(let k=0;k<t.bins.length;k++)this.residual[t.bins[k]]-=change*t.values[k];}
  return this.coef;
 }
 update(db,time,threshold){const amplitudes=this.fit(db),strongest=Math.max(...amplitudes),gate=Math.max(.001,threshold*.15,strongest*.075),attacks=[];
  for(let j=0;j<amplitudes.length;j++){let amp=amplitudes[j],p=this.min+j; // Harmonic-only octave leakage should not masquerade as a second key.
   const lower=p-12-this.min;if(lower>=0&&amp<amplitudes[lower]*.32)amp=0;
   this.peak[j]=Math.max(this.peak[j]||0,amp);if(amp<gate*.55||amp<this.peak[j]*.42){this.armed[j]=true;this.frames[j]=0;this.peak[j]=amp;}
   if(amp>gate){this.frames[j]=(this.frames[j]||0)+1;if(this.frames[j]>=2&&(this.armed[j]!==false)){this.seen.set(p,time);attacks.push(p);this.armed[j]=false;this.peak[j]=amp;}}this.last[j]=amp;
  }return attacks;
 }
 match(pitches,earliest,latest){const times=pitches.map(p=>this.seen.get(p));if(times.some(t=>t==null||t<earliest||t>latest)||Math.max(...times)-Math.min(...times)>.20)return null;return times.reduce((a,b)=>a+b,0)/times.length;}
 consume(){this.seen.clear();}
}
root.PianoChords=Chords;
})(globalThis);
