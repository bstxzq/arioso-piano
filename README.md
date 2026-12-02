# Piano · Arioso BWV 156

手机横屏优先的钢琴练习网页，采用放大的双手五线谱、固定演奏线和横向流动谱带，参考 Flowkey / Simply Piano 的练习布局。无框架、无外部运行依赖，支持离线缓存。JavaScript 发布包编译到 Safari / iOS 12 目标，并补齐旧版运行时缺失的方法。

在线使用：https://bstxzq.github.io/arioso-piano/

iPhone 用 Safari 打开后横放，允许麦克风；可通过分享菜单“添加到主屏幕”。

## 自动发布

推送到 `main` 后，GitHub Actions 运行识音和谱带检查，并通过 GitHub Pages 发布运行文件。工作流位于 `.github/workflows/pages.yml`。测试脚本、开发文档和本地截图不进入站点发布包。

## 启动

在此目录运行：

```sh
python3 -m http.server 8765 --bind 127.0.0.1
```

电脑打开 http://127.0.0.1:8765 。手机访问时，应把整个目录部署到 HTTPS 静态站点；手机访问电脑的局域网 HTTP 地址无法获得麦克风权限。可以添加到主屏幕；iPhone Safari 不保证支持通过网页强制横屏，请关闭系统竖屏锁定并手动横放。

直接打开 index.html 可查看界面和听示范；麦克风和安装/离线能力取决于浏览器、安全上下文。

## 曲目和练习范围

- 曲目：J. S. Bach，Arioso（BWV 156）。
- 用户指定谱源：https://www.tanqin123.com/qiyue/gangqin/614995.html
- 22 小节，G 大调调号，4/4 拍。按页面两张谱图手工转录右手主旋律为 88 个独立起音；同音延音线合并起音，但在谱面中保留。左右手数据分别按原谱转录，左手和弦按同时发声的多个音保存。
- 双手模式包含第 21–22 小节右手内声部及左手伴奏；“右手”模式保留原来的主旋律练习，便于分步学习。踏板、力度和原谱指法请通过顶部“查看双手原谱”参照。
- 练习页直接显示原谱的左右手大谱表，保留左手和弦、内声部、指法及踏板。默认双手示范与双手跟弹，可在“练习声部”中选择右手、左手或双手。键盘左手蓝色、右手绿色；同时持续的低音、和弦与旋律都按各自时值显示。
- 原图保留在 scores/；scores/ribbon/ 的双手分小节谱图由 scripts/build_score_ribbon.py 从原谱生成，未根据单声部数据臆造左手。scores/arioso-ribbon.json 与 score-flow.js 保存谱面坐标，用于对齐音频时钟。
- 右手主旋律在 scores/arioso-right-hand.json / piano-core.js，左手及右手内声部在 scores/arioso-hands.json / piano-hands.js。更换数据后运行 npm run build。
- 默认 60–68 BPM 为教学速度，原谱只标 Andante moderato，没有印刷具体 BPM。

## 功能

- 手机隐藏参考键盘，保留大谱面。iPad（含桌面网站标识模式）默认显示 C2–C6 参考键盘，跟随当前目标和示范高亮；可在设置中隐藏。键盘仅作参考，不接收触屏弹奏。
- 右手、左手和双手成绩分别保存，单手成绩不会误算为双手通过。
- 默认节奏游戏：音符从右向左流经固定绿色演奏线；长音期间持续平滑流动。
- 等音练习：不评节奏，等待当前音；弹对后谱带平滑前进，错音不推进。
- 命中后高亮对应音符，显示命中/完美提示与连续命中计数，错音或漏音中断连击。
- 节奏练习：一小节预备拍。右手主旋律按音高 ±50 cents、起音 ±140ms 判定；左手/双手用频谱谐波拟合检查整组必弹音与起音（±180ms），不能只弹和弦中的一个音。长音保持长度不评分。
- 和弦模式统计谱内音符组命中和漏弹，不把额外频率直接计为错音，以减少踏板与谐波造成的误扣分。真实钢琴、重踏板、较弱旋律声部及噪声可能影响多音识别，建议戴耳机并先分手练习。
- 同一速度控制用于示范与跟弹。示范可停止，离开或切后台会停止；练习切后台或转竖屏自动暂停。
- 暂停后恢复会重新给预备拍，暂停期间不记漏音。
- 任选连续小节，循环 3 遍；结果页可点击错误小节复练。片段练习不会误记为整个关卡通过。
- 通过线：准确率至少 80%，综合分至少 70。未通过零星；完整关卡成绩按最高星保存。
- 自动与手动输入延迟校准；设置的正延迟从检测时间中减去。自动校准包含个人跟拍偏差，建议戴耳机。
- 监听时关闭对错音效，减少音频回灌。节拍器外放仍可能影响识别，节奏练习建议佩戴耳机。
- 导入单声部 JSON / 未压缩 MusicXML。支持高/低音谱号，C2–C6；不支持变拍、变调、多声部、连音组、反复展开；MusicXML 延音目前需预先整理。JSON 内置转录支持 tieIn。
- 练习数据导出、恢复。本版使用独立存储键，不继承旧版不可靠星级。

## 构建与验证

```sh
npm ci
npm run build
npm test
```

修改 browser-compat.js、piano-core.js、piano-app.js、score-flow.js 、piano-hands.js、chord-detector.js 或 tablet-keyboard.js 后需要重新构建 app-compat.js。发布包和开发源码都保存在仓库中，工作流会重新构建并检查一致性。

旧版适配包括 100vh / 实际可视高度回退、无 flex-gap 间距回退、SVG 图片 xlink 引用、dialog 弹窗回退、Array/String.at / flat / Object.fromEntries / Blob.text / globalThis 补齐，以及 optional chaining 等语法转换。

Playwright CLI 启动本地服务器后：

```sh
playwright-cli -s=piano open http://127.0.0.1:8765/index.html
playwright-cli -s=piano run-code --filename tests/browser-qa.js --raw
playwright-cli -s=piano run-code --filename tests/browser-extra.js --raw
playwright-cli -s=piano run-code --filename tests/browser-flow.js --raw
playwright-cli -s=piano run-code --filename tests/browser-ipad.js --raw
playwright-cli -s=piano run-code --filename tests/browser-hands.js --raw
```

浏览器测试用合成麦克风输入，覆盖真实 AnalyserNode → YIN → 起音 → 判定 → 结果流程，不是直接调用命中函数。请勿把浏览器模拟验证视为 iOS 真机或真钢琴验证。

当前验证记录见 QA.md。UI 原截图和原始 HTML 备份位于 output/，不属于部署运行文件。

## 部署文件

部署 index.html、app-compat.js、score-flow.js、manifest.webmanifest、sw.js、icons/、scores/ 即可。页面不使用 CDN，不上传音频。服务工作线程在成功在线加载后缓存本应用与原谱，首次访问需要联网。

自定义单声部导入谱沿用单声部谱面显示。Arioso 的双手谱带取自指定原谱，不会将任意单声部导入内容伪装成双手谱。
