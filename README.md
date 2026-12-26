# 千万别倒！ · Stay Upright! v0.1

代号 STAY-UP。当前仅包含第一关「地铁惊魂」。阿稳从上车到平安路要站稳 30 秒。

[AI 交接文档](AI-HANDOFF.md) · [测试结果](TEST-REPORT.md) · [小红书审计](XHS-AUDIT.md) · [素材许可](ASSET-LICENSES.md)

接手开发时先读 [交接摘要](handoff-intro.md)，然后以 `src/` 和 `public/` 为准。当前只开发第一关，真机性能与平台兼容性待验证。

<img src="media/01-home.png" alt="游戏首页" width="30%"> <img src="media/05-lean.png" alt="失衡" width="30%"> <img src="media/07-chain.png" alt="连锁碰撞" width="30%">

## 在手机上玩

[打开 GitHub Pages 试玩](https://tanghaitian04-debug.github.io/stay-up/)，点「开始挑战」。在画面中部按住，往倾倒的反方向滑动，接近直立时减力或松手。滑动距离决定力度。黄色提示中的箭头指向即将受到的推力方向。手指到边缘可松开重新按下。事故发生后轻触可跳过。也支持鼠标拖动、A / D 和左右方向键。

坚持到站得一星。咖啡至少剩一半得两星，至少剩九成且没人被撞倒得三星。杯子初始为 240 毫升。事故报告里的金额是游戏积分，按每毫升 0.1 元、每件物品 12 元和每位倒地乘客 35 元合计取整，不涉及支付。

## 工程

| 路径 | 职责 |
| --- | --- |
| public/ | 入口、中文界面、设备安全区和图标 |
| src/main.js | 状态切换、固定步长、画质和资源生命周期 |
| src/render.js、three.js、compat.js | Three.js 场景图、矩阵合批、WebGL 1 着色器和无 WebGL 时的 Canvas 简化视图 |
| src/person.js、face.js、motion.js | 程序化人体、表情和分段动作 |
| src/balance.js、ragdoll.js | 单指控制、倒立摆、关节约束和碰撞传递 |
| src/crowd.js、props.js | 乘客反应、携带物、咖啡和水渍 |
| src/train.js、level.js | 车厢、事件表及镜头 |
| src/platform.js、audio.js、ui.js | 平台存储、合成音效、结算 |
| tests/、tools/ | 自动回放、截图、性能采样和压缩 |
| web/、xhs/ | 已构建的两套可部署静态文件 |

Web 包用浏览器本地缓存。小红书包优先使用容器 Storage，SDK 不可用时仅保留本次会话成绩。两套产物都可用本地静态服务离线运行。不要把源码 ZIP 或 Web ZIP 当成小红书包。

## 后续开发者复现

以下仅是工程维护说明，手机玩家无需执行。云端使用 Node 24 和 npm 11。运行 npm ci 后以 npm run build 构建两个正式包，npm run lab 额外构建带测试入口的 dist。运行 python3 tools/package.py 生成交付压缩包。测试目录使用 Linux 系统 Chromium 和 Playwright。先在工程根目录以 python3 -m http.server 3123 --bind 127.0.0.1 提供本地测试服务，再运行 npm test。截图用 node tests/capture.js，录屏逐帧采样用 node tests/movie.js，帧序列用 FFmpeg 按 10 fps 编码为 H.264。正式包不包含 lab 测试接口。

关卡事件按起始秒、持续秒、横向推力峰值、提示文本排列。新关卡可复用平衡积分、关节、输入和存储层，换用独立的场景工厂、事件表、物件配置和成功判定。当前 30 秒结算与地铁镜头仍在主循环和 UI 中使用首关特定规则，增加关卡前要抽取这些条件。其余七关、隐藏关和无尽模式均未实现。

验收边界及已知问题见 TEST-REPORT.md 和 XHS-AUDIT.md。

## GitHub Pages

源码在 `main`。GitHub Pages 读取 `gh-pages` 分支根目录。更新源码后，先完成构建与测试，再将 `web/` 中的静态文件和空的 `.nojekyll` 文件部署到该分支。仅推送 `main` 不会更新试玩版。
