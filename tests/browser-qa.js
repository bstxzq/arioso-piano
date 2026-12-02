async (page) => {
  const results=[];
  const check=(ok,msg)=>{if(!ok)throw Error(msg);results.push(msg);};
  const errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.goto('http://127.0.0.1:8765/index.html');
  await page.evaluate(()=>{localStorage.clear();});await page.reload();
  await page.setViewportSize({width:844,height:390});
  await page.screenshot({path:'output/playwright/home-844.png'});
  await page.getByRole('button',{name:'开始第一句',exact:true}).click();if(await page.locator('#practiceHands').isEnabled())await page.locator('#practiceHands').selectOption('right');
  for(const [width,height]of [[844,390],[844,320],[667,375],[932,430],[1024,768],[1440,900]]){
    await page.setViewportSize({width,height});
    const fit=await page.evaluate(()=>['header','.lesson-top','.score-panel','#staff','.transport','#playButton','#demoButton','#rangeStart','#rangeEnd','#loopButton','#tempoValue'].map(s=>{const e=document.querySelector(s),r=e.getBoundingClientRect();return {s,x:r.x,y:r.y,right:r.right,bottom:r.bottom,width:r.width,height:r.height};}));
    check(fit.every(r=>r.x>=-.5&&r.y>=-.5&&r.right<=width+.5&&r.bottom<=height+.5&&r.height>0),`all essential regions fit ${width}×${height}`);
    await page.screenshot({path:`output/playwright/lesson-${width}.png`});
  }
  await page.setViewportSize({width:390,height:844});check(await page.locator('#rotate').isVisible(),'portrait shows rotation guide');
  await page.setViewportSize({width:844,height:390});
  await page.getByRole('button',{name:'↻ 循环 ×3',exact:true}).click();check(await page.locator('#noteCounter').innerText()==='0 / 36','loop repeats three passes');
  await page.getByRole('button',{name:'↻ 循环 ×3',exact:true}).click();check(await page.locator('#noteCounter').innerText()==='0 / 12','loop toggle restores one pass');
  await page.locator('#tempo').fill('50');check(await page.locator('#tempoValue').innerText()==='50 BPM','speed updates one shared tempo');
  await page.locator('#tempo').fill('72');
  await page.getByRole('button',{name:'右手示范',exact:true}).click();check(await page.getByRole('button',{name:'停止示范',exact:true}).isVisible(),'demo can be stopped');
  await page.setViewportSize({width:932,height:430});check(errors.length===0,'resizing during demo has no error');
  await page.getByRole('button',{name:'停止示范',exact:true}).click();check(await page.getByRole('button',{name:'右手示范',exact:true}).isVisible(),'stopping demo resets interface');
  await page.getByRole('button',{name:'右手示范',exact:true}).click();await page.getByRole('button',{name:'退出练习',exact:true}).click();
  await page.waitForTimeout(1000);await page.getByRole('button',{name:'LESSON 06 温柔收尾 60 BPM —',exact:true}).click();
  check((await page.locator('#measurePosition').innerText()).startsWith('第 19 小节'),'later phrase opens at its own source bars');
  await page.locator('#rangeStart').selectOption({value:'20'});check((await page.locator('#measurePosition').innerText()).startsWith('第 21 小节'),'later phrase pages to bars twenty-one and twenty-two');
  check(await page.locator('#keyboard').count()===0,'screen keyboard removed');
  await page.getByRole('button',{name:'练习设置',exact:true}).click();
  await page.locator('#showNames').uncheck();check(!(await page.locator('#staff').innerText()).includes('G4'),'note names hide');
  await page.locator('#showNames').check();await page.locator('#latency').fill('80');check(await page.locator('#latencyValue').innerText()==='80 ms','latency setting updates');
  await page.locator('#threshold').fill('8');await page.getByRole('button',{name:'关闭设置',exact:true}).click();
  await page.getByRole('button',{name:'节奏游戏',exact:true}).click();check(await page.locator('#rhythmMode').getAttribute('aria-pressed')==='true','rhythm mode activates');
  await page.getByRole('button',{name:'等音练习',exact:true}).click();
  // Replace only the microphone provider; exercise application controls and actual analyser/pitch pipeline.
  await page.addInitScript(()=>{
    window.__qaInput={kind:'tones',stream:null,context:null};
    Object.defineProperty(navigator.mediaDevices,'getUserMedia',{configurable:true,value:async()=>{
      if(window.__qaInput.kind==='deny')throw new DOMException('denied','NotAllowedError');
      const ctx=new AudioContext();await ctx.resume();const dest=ctx.createMediaStreamDestination();window.__qaInput.context=ctx;window.__qaInput.dest=dest;window.__qaInput.stream=dest.stream;
      if(window.__qaInput.kind==='pending')await new Promise(r=>window.__qaInput.resolve=r);
      return dest.stream;
    }});
    window.__qaTone=(m,offset=0,d=.2)=>{const {context:ctx,dest}=window.__qaInput,t=ctx.currentTime+.05+offset,o=ctx.createOscillator(),g=ctx.createGain();o.frequency.value=440*2**((m-69)/12);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.18,t+.012);g.gain.setValueAtTime(.18,t+d-.03);g.gain.linearRampToValueAtTime(0,t+d);o.connect(g);g.connect(dest);o.start(t);o.stop(t+d);};
  });
  await page.reload();await page.setViewportSize({width:844,height:390});await page.getByRole('button',{name:'开始第一句',exact:true}).click();if(await page.locator('#practiceHands').isEnabled())await page.locator('#practiceHands').selectOption('right');
  await page.evaluate(()=>window.__qaInput.kind='deny');await page.getByRole('button',{name:'开始练习',exact:true}).click();
  await page.waitForFunction(()=>document.querySelector('#feedback').textContent.includes('麦克风授权未获允许'));
  check(await page.getByRole('button',{name:'开始练习',exact:true}).isEnabled(),'permission refusal permits retry');
  await page.evaluate(()=>window.__qaInput.kind='pending');await page.getByRole('button',{name:'开始练习',exact:true}).click();
  await page.waitForFunction(()=>window.__qaInput.resolve);await page.getByRole('button',{name:'退出练习',exact:true}).click();await page.evaluate(()=>window.__qaInput.resolve());await page.waitForTimeout(100);
  check(await page.evaluate(()=>window.__qaInput.stream.getTracks().every(t=>t.readyState==='ended')),'late microphone authorization releases stream after exit');
  await page.getByRole('button',{name:'开始第一句',exact:true}).click();if(await page.locator('#practiceHands').isEnabled())await page.locator('#practiceHands').selectOption('right');await page.getByRole('button',{name:'等音练习',exact:true}).click();await page.evaluate(()=>window.__qaInput.kind='tones');await page.getByRole('button',{name:'开始练习',exact:true}).click();await page.waitForFunction(()=>document.querySelector('#playText').textContent==='暂停');
  await page.evaluate(()=>[71,72,74,76,69,71,72,74,67,79,76,72].forEach((m,i)=>window.__qaTone(m,i*.45,.22)));
  await page.waitForFunction(()=>!document.querySelector('#result').classList.contains('hidden'),null,{timeout:10000});
  check(await page.locator('#accuracyStat').innerText()==='100%','full analyser-to-results melody flow hits all standard tones');
  check(await page.locator('#resultStars').innerText()==='★★★','perfect microphone practice gets three stars');
  await page.screenshot({path:'output/playwright/result-perfect.png'});
  await page.getByRole('button',{name:'回首页',exact:true}).click();check((await page.locator('#completion').innerText()).startsWith('1 /'),'progress persisted');
  await page.getByRole('button',{name:'LESSON 01 开篇旋律 60 BPM ★★★',exact:true}).click();
  await page.getByRole('button',{name:'节奏游戏',exact:true}).click();await page.getByRole('button',{name:'开始练习',exact:true}).click();await page.waitForFunction(()=>document.querySelector('#playText').textContent==='暂停');
  check(await page.locator('#countdown').isVisible(),'rhythm starts with visible count-in');
  await page.getByRole('button',{name:'暂停',exact:true}).click();check(await page.locator('#playText').innerText()==='继续练习','pause releases microphone and offers resume');
  check(await page.evaluate(()=>window.__qaInput.stream.getTracks().every(t=>t.readyState==='ended')),'pause releases microphone tracks');
  await page.getByRole('button',{name:'继续练习',exact:true}).click();await page.waitForFunction(()=>document.querySelector('#playText').textContent==='暂停');
  await page.evaluate(()=>{Object.defineProperty(document,'hidden',{configurable:true,value:true});document.dispatchEvent(new Event('visibilitychange'));});
  check(await page.locator('#playText').innerText()==='继续练习','background event pauses rather than misses notes');
  await page.evaluate(()=>Object.defineProperty(document,'hidden',{configurable:true,value:false}));
  await page.getByRole('button',{name:'继续练习',exact:true}).click();await page.waitForFunction(()=>document.querySelector('#playText').textContent==='暂停');
  await page.waitForFunction(()=>!document.querySelector('#result').classList.contains('hidden'),null,{timeout:18000});
  check(await page.locator('#accuracyStat').innerText()==='0%','silence counts misses');check(await page.locator('#resultStars').innerText()==='☆☆☆','zero hits shows zero stars');
  await page.getByRole('button',{name:'再练一次',exact:true}).click();await page.getByRole('button',{name:'等音练习',exact:true}).click();await page.locator('#rangeEnd').selectOption({value:'0'});await page.getByRole('button',{name:'开始练习',exact:true}).click();await page.waitForFunction(()=>document.querySelector('#playText').textContent==='暂停');await page.evaluate(()=>[71,72,74,76].forEach((m,i)=>window.__qaTone(m,i*.45)));
  await page.waitForFunction(()=>!document.querySelector('#result').classList.contains('hidden'),null,{timeout:7000});check(await page.locator('#resultNote').innerText().then(t=>t.includes('片段练习')),'fragment completion does not award whole-level progress');
  await page.getByRole('button',{name:'回首页',exact:true}).click();await page.getByRole('button',{name:'练习设置',exact:true}).click();
  const importJSON=JSON.stringify({title:'安全测试 <img src=x onerror=alert(1)>',composer:'QA',meter:[3,8],fifths:-3,source:'QA fixture',bars:[[{p:41,b:0,d:.75},{p:46,b:.75,d:.75}]]});
  await page.locator('#scoreFile').setInputFiles({name:'score.json',mimeType:'application/json',buffer:Buffer.from(importJSON)});await page.waitForFunction(()=>document.querySelector('#headerSong').textContent.includes('安全测试'));
  check(await page.locator('#headerSong img').count()===0,'imported titles are treated as text');await page.getByRole('button',{name:'开始第一句',exact:true}).click();if(await page.locator('#practiceHands').isEnabled())await page.locator('#practiceHands').selectOption('right');check((await page.locator('#staff').innerText()).includes('F2'),'imported low notes and labels render');await page.screenshot({path:'output/playwright/imported-low-notes.png'});
  await page.getByRole('button',{name:'练习设置',exact:true}).click();await page.getByRole('button',{name:'恢复 Arioso 曲谱',exact:true}).click();check(await page.locator('#levels button').count()===8,'restore built-in score works');
  // Offline cache has installed before network is disabled.
  await page.evaluate(()=>navigator.serviceWorker.ready);await page.waitForFunction(()=>navigator.serviceWorker.controller);
  await page.context().setOffline(true);await page.reload();check(await page.getByRole('heading',{name:'你的练习旅程',exact:true}).isVisible(),'offline reload restores application');await page.context().setOffline(false);
  check(errors.length===0,'no JavaScript errors: '+errors.join('; '));
  return {passed:results.length,checks:results,errors};
}
