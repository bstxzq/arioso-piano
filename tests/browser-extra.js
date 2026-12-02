async (page) => {
  const checks=[],check=(ok,msg)=>{if(!ok)throw Error(msg);checks.push(msg);};const errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.context().setOffline(false);
  await page.addInitScript(()=>{
    window.__qaInput={kind:'tones'};
    Object.defineProperty(navigator.mediaDevices,'getUserMedia',{configurable:true,value:async()=>{const ctx=new AudioContext();await ctx.resume();const dest=ctx.createMediaStreamDestination();window.__qaInput.context=ctx;window.__qaInput.dest=dest;window.__qaInput.stream=dest.stream;if(window.__qaInput.rhythm){const ns=[[71,0,2.5],[72,2.5,.5],[74,3,.5],[76,3.5,.5],[69,4,2.5],[71,6.5,.5],[72,7,.5],[74,7.5,.5],[67,8,1],[79,9,.5],[76,9.5,.5],[72,10,2]];for(const [m,b,d]of ns){const t=ctx.currentTime+.14+2.4+b*.6,o=ctx.createOscillator(),g=ctx.createGain();o.frequency.value=440*2**((m-69)/12);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.18,t+.01);g.gain.setValueAtTime(.18,t+d*.6-.06);g.gain.linearRampToValueAtTime(0,t+d*.6-.02);o.connect(g);g.connect(dest);o.start(t);o.stop(t+d*.6);}}return dest.stream;}});
    window.__qaTone=(m,offset=0,d=.2)=>{const {context:ctx,dest}=window.__qaInput,t=ctx.currentTime+.04+offset,o=ctx.createOscillator(),g=ctx.createGain();o.frequency.value=440*2**((m-69)/12);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.18,t+.012);g.gain.setValueAtTime(.18,t+d-.03);g.gain.linearRampToValueAtTime(0,t+d);o.connect(g);g.connect(dest);o.start(t);o.stop(t+d);};
  });
  await page.goto('http://127.0.0.1:8765/index.html');await page.evaluate(()=>localStorage.clear());await page.reload();await page.setViewportSize({width:844,height:390});
  await page.getByRole('button',{name:'开始第一句',exact:true}).click();if(await page.locator('#practiceHands').isEnabled())await page.locator('#practiceHands').selectOption('right');
  check(await page.locator('#staff .flow-note.active').count()===1,'initial current note is highlighted');
  await page.setViewportSize({width:667,height:375});check(await page.locator('#staff .flow-note.active').count()===1,'resize preserves current note highlight');
  await page.getByRole('button',{name:'练习设置',exact:true}).click();await page.locator('#latency').fill('0');await page.locator('#threshold').fill('8');await page.getByRole('button',{name:'关闭设置',exact:true}).click();
  await page.getByRole('button',{name:'节奏游戏',exact:true}).click();await page.evaluate(()=>window.__qaInput.rhythm=true);await page.locator('#tempo').fill('100');await page.getByRole('button',{name:'开始练习',exact:true}).click();
  await page.waitForFunction(()=>document.querySelector('#playText').textContent==='暂停');
  await page.waitForFunction(()=>!document.querySelector('#result').classList.contains('hidden'),null,{timeout:14000});
  check(await page.locator('#accuracyStat').innerText()==='100%','rhythm mode hits all twelve tones through actual analyser');
  check(parseInt(await page.locator('#rhythmStat').innerText())>=70,'rhythm timing is measured');check((await page.locator('#resultNote').innerText()).includes('额外起音 0 次'),'sustained tones do not add false extra onsets');
  await page.getByRole('button',{name:'回首页',exact:true}).click();await page.getByRole('button',{name:'练习设置',exact:true}).click();
  const xml=`<?xml version="1.0"?><score-partwise version="4.0"><work><work-title>XML 低音练习</work-title></work><part-list><score-part id="P1"><part-name>Piano</part-name></score-part></part-list><part id="P1"><measure number="1"><attributes><divisions>4</divisions><key><fifths>-3</fifths></key><time><beats>3</beats><beat-type>8</beat-type></time><clef><sign>F</sign><line>4</line></clef></attributes><note><rest/><duration>2</duration><type>eighth</type></note><note><pitch><step>F</step><octave>2</octave></pitch><duration>3</duration><type>eighth</type><dot/></note><note><rest/><duration>1</duration><type>16th</type></note></measure></part></score-partwise>`;
  await page.locator('#scoreFile').setInputFiles({name:'test.musicxml',mimeType:'application/xml',buffer:Buffer.from(xml)});await page.waitForFunction(()=>document.querySelector('#headerSong').textContent.includes('XML 低音练习'));
  await page.getByRole('button',{name:'开始第一句',exact:true}).click();if(await page.locator('#practiceHands').isEnabled())await page.locator('#practiceHands').selectOption('right');check((await page.locator('#staff').innerText()).includes('F2'),'MusicXML import retains pitch');
  check(await page.locator('#staff [fill="#69776c"]').count()>0,'silent spans display rest symbols');await page.screenshot({path:'output/playwright/musicxml-rests.png'});
  await page.getByRole('button',{name:'练习设置',exact:true}).click();
  const bad=xml.replace('<note><rest/>','<note><chord/><rest/>');await page.locator('#scoreFile').setInputFiles({name:'bad.musicxml',mimeType:'application/xml',buffer:Buffer.from(bad)});await page.waitForFunction(()=>document.querySelector('#toast').textContent.includes('无法导入'));check(await page.locator('#headerSong').innerText().then(t=>t.includes('XML 低音练习')),'invalid import preserves previous score');
  await page.getByRole('button',{name:'恢复 Arioso 曲谱',exact:true}).click();await page.getByRole('button',{name:'练习设置',exact:true}).click();
  await page.evaluate(()=>window.__qaInput.rhythm=false);await page.getByRole('button',{name:'开始校准',exact:true}).click();await page.waitForFunction(()=>window.__qaInput.context);
  check(await page.getByRole('button',{name:'取消校准',exact:true}).isVisible(),'calibration opens microphone and schedules beats');
  await page.getByRole('button',{name:'取消校准',exact:true}).click();check(await page.locator('#calibrationStatus').innerText()==='校准已取消。','calibration cancels cleanly');
  await page.evaluate(()=>window.__qaInput.rhythm=false);await page.getByRole('button',{name:'开始校准',exact:true}).click();await page.waitForFunction(()=>document.querySelector('#calibrateButton').textContent==='取消校准');
  // Feed known near-on-beat C3 input through the calibration microphone stream.
  await page.evaluate(()=>{for(let i=0;i<8;i++)window.__qaTone(48,1.08+i*.75,.2);});
  await page.waitForFunction(()=>document.querySelector('#calibrationStatus').textContent.includes('已按'),null,{timeout:10000});
  check(await page.locator('#calibrationStatus').innerText().then(t=>/已按 [4-8] 次/.test(t)),'automatic calibration records a median compensation');
  await page.screenshot({path:'output/playwright/settings-calibrated.png'});
  // Verify download, and use the same file schema for import/restore.
  const downloadPromise=page.waitForEvent('download');await page.getByRole('button',{name:'导出练习数据',exact:true}).click();const download=await downloadPromise;await download.saveAs('output/playwright/backup.json');check(download.suggestedFilename()==='piano-practice-backup.json','progress and settings export downloads');
  await page.locator('#scoreFile').setInputFiles('output/playwright/backup.json');await page.waitForFunction(()=>!document.querySelector('#settingsDialog').open);check(await page.locator('#levels button').count()===8,'exported backup imports successfully');
  await page.getByRole('button',{name:'全屏与横屏',exact:true}).click();check(await page.evaluate(()=>!!document.fullscreenElement||!document.querySelector('#toast').hidden),'fullscreen uses native capability or shows manual rotation fallback');await page.evaluate(()=>document.fullscreenElement&&document.exitFullscreen());
  await page.getByRole('button',{name:'查看双手原谱',exact:true}).click();check(await page.locator('#originalScoreDialog').isVisible(),'original two-hand score opens');await page.waitForFunction(()=>[...document.querySelectorAll('#originalScoreDialog img')].every(i=>i.complete&&i.naturalWidth>0));check(await page.locator('#originalScoreDialog img').count()===2,'both source pages load');await page.locator('.original-pages').evaluate(e=>e.scrollTop=e.scrollHeight);check(await page.locator('.original-pages').evaluate(e=>e.scrollTop>0),'source score can scroll to second page');await page.screenshot({path:'output/playwright/original-score-view.png'});await page.getByRole('button',{name:'关闭原谱',exact:true}).click();
  // Corrupt localStorage should never brick startup.
  await page.evaluate(()=>{localStorage.setItem('piano_v2_settings','null');localStorage.setItem('piano_v2_score','{"bars":null}');localStorage.setItem('piano_v2_progress_bach-arioso-bwv156-rh-v1','null');});await page.reload();check(await page.locator('#levels button').count()===8,'corrupt stored data falls back safely');
  await page.getByRole('button',{name:'LESSON 08 完整演奏 68 BPM —',exact:true}).click();await page.locator('#rangeStart').selectOption({value:'18'});await page.screenshot({path:'output/playwright/arioso-ending.png'});await page.getByRole('button',{name:'退出练习',exact:true}).click();await page.getByRole('button',{name:'开始第一句',exact:true}).click();if(await page.locator('#practiceHands').isEnabled())await page.locator('#practiceHands').selectOption('right');await page.setViewportSize({width:844,height:390});await page.screenshot({path:'output/playwright/arioso-final.png'});
  check(errors.length===0,'no script errors in additional scenarios');
  return {passed:checks.length,checks,errors};
}
