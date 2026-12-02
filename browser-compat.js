/* Runtime fallbacks used by iOS 12 Safari; kept local for offline use. */
(function(root){
'use strict';
if(!root.globalThis)root.globalThis=root;
if(!Array.prototype.at)Object.defineProperty(Array.prototype,'at',{value:function(i){i=Math.trunc(i)||0;return this[i<0?this.length+i:i];},configurable:true,writable:true});
if(!String.prototype.at)Object.defineProperty(String.prototype,'at',{value:function(i){i=Math.trunc(i)||0;var s=String(this);return s[i<0?s.length+i:i];},configurable:true,writable:true});
if(!Array.prototype.flat)Object.defineProperty(Array.prototype,'flat',{value:function(depth){var out=[],n=depth===undefined?1:Math.max(0,Math.trunc(depth));function add(a,d){for(var i=0;i<a.length;i++)if(i in a){if(d>0&&Array.isArray(a[i]))add(a[i],d-1);else out.push(a[i]);}}add(this,n);return out;},configurable:true,writable:true});
if(!Object.fromEntries)Object.fromEntries=function(entries){var out={};Array.from(entries).forEach(function(p){Object.defineProperty(out,p[0],{value:p[1],writable:true,enumerable:true,configurable:true});});return out;};
if(root.Blob&&!root.Blob.prototype.text)root.Blob.prototype.text=function(){var blob=this;return new Promise(function(resolve,reject){var r=new FileReader();r.onload=function(){resolve(String(r.result));};r.onerror=function(){reject(r.error);};r.readAsText(blob);});};
function viewport(){var height=Math.round(root.visualViewport?Math.min(root.innerHeight,root.visualViewport.height):root.innerHeight);document.documentElement.style.setProperty('--app-height',height+'px');}
var tablet=/iPad/.test(navigator.userAgent)||(/Macintosh/.test(navigator.userAgent)&&navigator.maxTouchPoints>1)||(/Android/.test(navigator.userAgent)&&!/Mobile/.test(navigator.userAgent));
document.documentElement.classList.toggle('is-tablet',tablet);
root.PianoCompat={tablet:tablet};
viewport();root.addEventListener('resize',viewport);root.addEventListener('orientationchange',function(){viewport();setTimeout(viewport,250);});if(root.visualViewport)root.visualViewport.addEventListener('resize',viewport);
var probe=document.createElement('div');probe.style.cssText='position:absolute;visibility:hidden;display:flex;flex-direction:column;row-gap:1px';probe.innerHTML='<i style="height:1px;flex:none"></i><i style="height:1px;flex:none"></i>';document.body.appendChild(probe);document.documentElement.classList.toggle('no-flex-gap',probe.scrollHeight!==3);probe.remove();
// Safari <15.4 has no HTMLDialogElement.showModal(). Add modal semantics and focus handling.
var modal=null,previousFocus=null,backdrop=null,appState=null;
function focusables(el){return Array.prototype.filter.call(el.querySelectorAll('button,input,select,a[href],[tabindex]'),function(e){return !e.disabled&&e.tabIndex!==-1&&e.getClientRects().length;});}
Array.prototype.forEach.call(document.querySelectorAll('dialog'),function(el){
 if(typeof el.showModal==='function')return;
 el.classList.add('compat-dialog');el.setAttribute('role','dialog');el.setAttribute('aria-modal','true');el.tabIndex=-1;
 if(!('open'in el))Object.defineProperty(el,'open',{get:function(){return el.hasAttribute('open');},set:function(v){if(v)el.setAttribute('open','');else el.removeAttribute('open');}});
 el.showModal=function(){if(el.open)return;if(modal)modal.close();previousFocus=document.activeElement;modal=el;el.open=true;backdrop=document.createElement('div');backdrop.id='compatBackdrop';document.body.appendChild(backdrop);var app=document.getElementById('app');appState=app.getAttribute('aria-hidden');app.setAttribute('aria-hidden','true');var list=focusables(el);(list[0]||el).focus();};
 el.close=function(){if(!el.open)return;el.open=false;if(backdrop){backdrop.remove();backdrop=null;}modal=null;var app=document.getElementById('app');if(appState===null)app.removeAttribute('aria-hidden');else app.setAttribute('aria-hidden',appState);if(previousFocus&&previousFocus.focus)previousFocus.focus();el.dispatchEvent(new Event('close'));};
});
document.addEventListener('keydown',function(e){if(!modal)return;if(e.key==='Escape'){e.preventDefault();var cancel=document.createEvent('Event');cancel.initEvent('cancel',false,true);if(modal.dispatchEvent(cancel))modal.close();}else if(e.key==='Tab'){var list=focusables(modal);if(!list.length){e.preventDefault();modal.focus();return;}var first=list[0],last=list[list.length-1];if(e.shiftKey&&(document.activeElement===first||!modal.contains(document.activeElement))){e.preventDefault();last.focus();}else if(!e.shiftKey&&(document.activeElement===last||!modal.contains(document.activeElement))){e.preventDefault();first.focus();}}});
})(window);
