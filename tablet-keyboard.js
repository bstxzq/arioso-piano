/* Reference keyboard for iPad. Does not accept screen input or change scoring. */
(function(root){
'use strict';
class TabletKeyboard{
 constructor(container,caption){this.container=container;this.caption=caption;this.target=null;this.timer=0;this.build();}
 build(){const white=[];for(let n=60;n<=84;n++)if(!PianoCore.black(n))white.push(n);this.container.innerHTML=white.map(n=>'<div class="piano-white" data-midi="'+n+'"><span class="piano-key-name">'+(n%12===0?PianoCore.name(n):PianoCore.name(n).slice(0,-1))+'</span><i class="piano-key-dot"></i></div>').join('');for(let n=60;n<=84;n++)if(PianoCore.black(n)){const key=document.createElement('div'),before=white.filter(m=>m<n).length;key.className='piano-black';key.dataset.midi=n;key.style.width=(.62/white.length*100)+'%';key.style.left=((before-.31)/white.length*100)+'%';key.innerHTML='<i class="piano-key-dot"></i>';this.container.appendChild(key);}}
 setTarget(n){this.container.querySelectorAll('.target').forEach(e=>e.classList.remove('target'));this.target=n;if(n!=null){const key=this.container.querySelector('[data-midi="'+n+'"]');if(key)key.classList.add('target');}this.caption.textContent=n==null?'本次练习完成':'当前音 '+PianoCore.name(n);this.container.setAttribute('aria-label','C4 到 C6 参考键盘'+(n==null?'':'，当前音 '+PianoCore.name(n)));}
 flash(n,ok){this.clear();const key=this.container.querySelector('[data-midi="'+Math.round(n)+'"]');if(key){key.classList.add(ok?'played':'wrong');this.timer=setTimeout(()=>this.clear(),180);}}
 clear(){clearTimeout(this.timer);this.container.querySelectorAll('.played,.wrong').forEach(e=>e.classList.remove('played','wrong'));}
}
root.PianoTabletKeyboard=TabletKeyboard;
})(globalThis);
