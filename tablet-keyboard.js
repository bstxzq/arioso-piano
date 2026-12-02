/* Hand-coloured reference keyboard; input comes from the physical piano. */
(function(root){
'use strict';
class TabletKeyboard{
 constructor(container,caption){this.container=container;this.caption=caption;this.timer=0;this.signature='';this.min=0;this.max=0;this.setRange(36,84);}
 setRange(min,max){if(min===this.min&&max===this.max)return;this.min=min;this.max=max;this.signature='';const white=[];for(let n=min;n<=max;n++)if(!PianoCore.black(n))white.push(n);this.container.innerHTML=white.map(n=>'<div class="piano-white" data-midi="'+n+'"><span class="piano-key-name">'+(n%12===0?PianoCore.name(n):PianoCore.name(n).slice(0,-1))+'</span><i class="piano-key-dot right-dot"></i><i class="piano-key-dot left-dot"></i></div>').join('');for(let n=min;n<=max;n++)if(PianoCore.black(n)){const key=document.createElement('div'),before=white.filter(m=>m<n).length;key.className='piano-black';key.dataset.midi=n;key.style.width=(.62/white.length*100)+'%';key.style.left=((before-.31)/white.length*100)+'%';key.innerHTML='<i class="piano-key-dot right-dot"></i><i class="piano-key-dot left-dot"></i>';this.container.appendChild(key);}}
 setHands(hands){const signature=hands.left.join(',')+'|'+hands.right.join(',');if(signature===this.signature)return;this.signature=signature;this.container.querySelectorAll('.target').forEach(e=>e.classList.remove('target','hand-left','hand-right','hand-both'));for(const p of new Set(hands.left.concat(hands.right))){const key=this.container.querySelector('[data-midi="'+p+'"]');if(key)key.classList.add('target',hands.left.includes(p)&&hands.right.includes(p)?'hand-both':hands.left.includes(p)?'hand-left':'hand-right');}const names=a=>a.map(PianoCore.name).join(' + ');this.caption.textContent='左 '+(names(hands.left)||'休止')+'　右 '+(names(hands.right)||'休止');this.container.setAttribute('aria-label',PianoCore.name(this.min)+' 到 '+PianoCore.name(this.max)+' 双手参考键盘，'+this.caption.textContent);}
 setTarget(n){this.setHands({left:[],right:n==null?[]:[n]});}
 flash(n,ok){this.clear();const key=this.container.querySelector('[data-midi="'+Math.round(n)+'"]');if(key){key.classList.add(ok?'played':'wrong');this.timer=setTimeout(()=>this.clear(),180);}}
 clear(){clearTimeout(this.timer);this.container.querySelectorAll('.played,.wrong').forEach(e=>e.classList.remove('played','wrong'));}
}
root.PianoTabletKeyboard=TabletKeyboard;
})(globalThis);
