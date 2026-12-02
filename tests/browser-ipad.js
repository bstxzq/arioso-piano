async (page)=>{
 const results=[],errors=[];const check=(ok,m)=>{if(!ok)throw Error(m);results.push(m);};
 const browser=page.context().browser();
 const context=await browser.newContext({viewport:{width:1024,height:768},isMobile:true,hasTouch:true,userAgent:'Mozilla/5.0 (iPad; CPU OS 12_5_7 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/12.1.2 Mobile/15E148 Safari/604.1',serviceWorkers:'block'});
 const p=await context.newPage();p.on('pageerror',e=>errors.push(e.message));
 try{
  // Remove APIs not available in Safari 12. The actual shipped bundle must restore them.
  await p.addInitScript(()=>{const scroll=Object.getOwnPropertyDescriptor(Element.prototype,'scrollHeight');Object.defineProperty(HTMLElement.prototype,'scrollHeight',{get:function(){return this.style.rowGap==='1px'&&this.style.visibility==='hidden'?2:scroll.get.call(this);},configurable:true});Array.prototype.at=undefined;String.prototype.at=undefined;Array.prototype.flat=undefined;Object.fromEntries=undefined;Blob.prototype.text=undefined;Object.defineProperty(window,'globalThis',{value:undefined,configurable:true,writable:true});HTMLDialogElement.prototype.showModal=undefined;HTMLDialogElement.prototype.close=undefined;});
  // Simulate unsupported CSS by dropping newer declarations; leave explicit fallbacks in effect.
  await p.route('**/index.html*',async route=>{const response=await route.fetch();let html=await response.text();html=html.replace('@supports(height:100dvh){#app{height:100dvh}}','').replace(/(?<![\w-])(?:gap|row-gap):[^;}]+;?/g,'').replace(/(?:padding|font-size|max-width):(?:clamp|min|max)\([^;}]+\);/g,'');await route.fulfill({response,body:html});});
  await p.goto('http://127.0.0.1:8765/index.html');
  check(await p.locator('#levels button').count()===8,'startup works without modern Array/String/global APIs');
  check(await p.locator('html').getAttribute('class').then(s=>s.includes('is-tablet')&&s.includes('no-flex-gap')),'old iPad and missing flex-gap are detected');
  await p.getByRole('button',{name:'开始第一句',exact:true}).click();await p.waitForSelector('#flowScore');
  check(await p.locator('#tabletKeys').isVisible(),'iPad keyboard is shown by default');
  check(await p.locator('#tabletKeyboard [data-midi]').count()===25,'keyboard displays full C4–C6 range');
  check(await p.locator('#tabletKeyboard .target').getAttribute('data-midi')==='71','current B4 target is highlighted');
  for(const [width,height]of [[1024,768],[1024,708],[1024,600],[768,1024],[768,884],[744,1000]]){
    await p.setViewportSize({width,height});await p.waitForTimeout(80);
    const regions=await p.evaluate(()=>['header','.lesson-top','.score-panel','#staff','#playLine','#tabletKeys','#tabletKeyboard','.transport','#playButton','#demoButton','#rangeStart','#rangeEnd'].map(s=>{const r=document.querySelector(s).getBoundingClientRect();return {s,x:r.x,y:r.y,right:r.right,bottom:r.bottom,h:r.height};}));
    check(regions.every(r=>r.x>=-.5&&r.y>=-.5&&r.right<=width+.5&&r.bottom<=height+.5&&r.h>0),'legacy layout fits '+width+'×'+height);
    check(await p.locator('#staff').getAttribute('data-staff-gap').then(n=>+n>=7),'grand staff remains legible at '+width+'×'+height);
    check(await p.locator('#app').evaluate(e=>Math.abs(e.getBoundingClientRect().height-innerHeight)<2),'app height follows browser viewport at '+height);
    await p.screenshot({path:`output/playwright/ipad-legacy-${width}x${height}.png`});
  }
  await p.setViewportSize({width:1024,height:768});
  await p.getByRole('button',{name:'练习设置',exact:true}).click();check(await p.locator('#settingsDialog[open]').isVisible(),'settings open without native showModal');
  check(await p.locator('#compatBackdrop').isVisible(),'legacy dialog has a backdrop');
  await p.locator('#showTabletKeys').uncheck();await p.getByRole('button',{name:'关闭设置',exact:true}).click();check(!(await p.locator('#tabletKeys').isVisible()),'keyboard can be hidden in settings');
  await p.getByRole('button',{name:'练习设置',exact:true}).click();await p.locator('#showTabletKeys').check();await p.keyboard.press('Escape');check(!(await p.locator('#settingsDialog').isVisible()),'Escape closes fallback modal');check(await p.locator('#tabletKeys').isVisible(),'keyboard can be restored');
  await p.getByRole('button',{name:'旋律示范',exact:true}).click();await p.waitForTimeout(350);const beat1=+(await p.locator('#staff').getAttribute('data-flow-beat'));await p.waitForTimeout(200);check(+(await p.locator('#staff').getAttribute('data-flow-beat'))>beat1,'flowing score works with legacy API fallbacks');
  await p.waitForTimeout(2200);check(await p.locator('#tabletKeyboard .target').getAttribute('data-midi')==='72','reference keyboard follows demo C5');await p.screenshot({path:'output/playwright/ipad-demo-keys.png'});await p.getByRole('button',{name:'停止示范',exact:true}).click();check(await p.locator('#tabletKeyboard .target').getAttribute('data-midi')==='71','demo stop restores first target');
  await p.getByRole('button',{name:'查看双手原谱',exact:true}).click();check(await p.locator('#originalScoreDialog[open]').isVisible(),'original score opens in fallback dialog');await p.getByRole('button',{name:'关闭原谱',exact:true}).click();
  await p.getByRole('button',{name:'练习设置',exact:true}).click();
  const json=JSON.stringify({title:'旧 iPad 导入',meter:[3,8],fifths:0,bars:[[{p:71,b:0,d:.5},{p:72,b:.5,d:.5},{p:74,b:1,d:.5}]]});await p.locator('#scoreFile').setInputFiles({name:'score.json',mimeType:'application/json',buffer:Buffer.from(json)});await p.waitForFunction(()=>document.querySelector('#headerSong').textContent.includes('旧 iPad 导入'));check(!(await p.locator('#settingsDialog').isVisible()),'FileReader fallback imports and closes legacy modal');
  await p.getByRole('button',{name:'练习设置',exact:true}).click();await p.getByRole('button',{name:'恢复 Arioso 曲谱',exact:true}).click();await p.getByRole('button',{name:'开始第一句',exact:true}).click();
  // Exercise the input pipeline, result scoring, and key highlighting with missing APIs.
  const installInput=()=>{window.__input={};document.addEventListener('click',()=>{if(!window.__input.c){const c=new AudioContext(),dest=c.createMediaStreamDestination();window.__input={c,dest};c.resume();}},{capture:true,once:true});const provider={getUserMedia:async()=>{window.__mockCalled=true;try{const {c,dest}=window.__input;window.__mockStage='resume';await c.resume();window.__mockStage='stream';const stream=dest.stream;window.__mockStage='return';return stream;}catch(e){window.__mockError=e.name+':'+e.message;throw e;}}};Object.defineProperty(navigator,'mediaDevices',{configurable:true,get:()=>provider});window.__tone=(m,offset)=>{const {c,dest}=window.__input,t=c.currentTime+.05+offset,o=c.createOscillator(),g=c.createGain();o.frequency.value=440*2**((m-69)/12);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.2,t+.01);g.gain.setValueAtTime(.2,t+.17);g.gain.linearRampToValueAtTime(0,t+.22);o.connect(g);g.connect(dest);o.start(t);o.stop(t+.23);};};
  await p.reload();await p.addScriptTag({content:"("+installInput.toString()+")();"});await p.getByRole('button',{name:'开始第一句',exact:true}).click();await p.getByRole('button',{name:'等音练习',exact:true}).click();await p.locator('#rangeEnd').selectOption({value:'0'});await p.getByRole('button',{name:'开始练习',exact:true}).click();await p.waitForFunction(()=>document.querySelector('#playText').textContent==='暂停',null,{timeout:5000});await p.addScriptTag({content:'[71,72,74,76].forEach((m,i)=>window.__tone(m,i*.45));'});await p.waitForFunction(()=>!document.querySelector('#result').classList.contains('hidden'),null,{timeout:6000});check(await p.locator('#accuracyStat').innerText()==='100%','legacy runtime completes real analyser-to-score input');
  await p.getByRole('button',{name:'再练一次',exact:true}).click();await p.screenshot({path:'output/playwright/ipad-fixed-final.png'});
  check(errors.length===0,'no JavaScript errors in legacy iPad scenarios: '+errors.join('; '));
 }catch(e){await p.screenshot({path:'output/playwright/ipad-webkit-failure.png'});throw Error('After '+results[results.length-1]+': '+e.message+'; '+await p.evaluate(()=>JSON.stringify({feedback:document.querySelector('#feedback').textContent,toast:document.querySelector('#toast').textContent,title:document.querySelector('#headerSong').textContent,errors:document.querySelector('#playText').textContent,mockCalled:window.__mockCalled,mockStage:window.__mockStage,mockError:window.__mockError})));}finally{await context.close();}
 // iPadOS desktop user agent should still receive its keyboard; phones should not.
 const modern=await browser.newContext({viewport:{width:1024,height:768},hasTouch:true,userAgent:'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15) AppleWebKit/605.1.15 Version/15.0 Safari/605.1.15'});
 try{await modern.addInitScript(()=>Object.defineProperty(navigator,'maxTouchPoints',{get:()=>5}));const t=await modern.newPage();await t.goto('http://127.0.0.1:8765/index.html');await t.getByRole('button',{name:'开始第一句',exact:true}).click();check(await t.locator('#tabletKeys').isVisible(),'desktop-style iPadOS user agent still shows keyboard');}finally{await modern.close();}
 await page.goto('http://127.0.0.1:8765/index.html');await page.setViewportSize({width:844,height:390});await page.getByRole('button',{name:'开始第一句',exact:true}).click();check(!(await page.locator('#tabletKeys').isVisible()),'phone landscape keeps keyboard hidden');
 return {passed:results.length,checks:results,errors};
}
