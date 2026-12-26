# 《千万别倒！》STAY-UP v0.1 · AI 接手文档

给下一位 AI 的任务是接手一个已经能在浏览器中运行的原创 3D 物理闯关游戏。请在现有成果上修正第一关，并保留随时可玩的版本。用户仅通过 iPhone 操作云端，不要让用户在电脑上装依赖、操作终端或手改文件。

[GitHub 源码](https://github.com/tanghaitian04-debug/stay-up) · [在线试玩](https://tanghaitian04-debug.github.io/stay-up/)

接手时先检查仓库 `main` 最新提交。本文附录是 v0.1 快照，不要用它覆盖更新的代码。线上试玩由 `gh-pages` 分支独立部署。

## 交付状态

- 已实现第一关「地铁惊魂」30 秒挑战。首页、玩法说明、暂停、失败报告、成功星级、重开、离线缓存适配和合成音效已连通。测试在普通 Chromium 完成。
- 用户尚未验收。只做第一关和通用系统。后续原规划有餐厅、办公室、婚礼、举重、飞机、超市、演出，另有月球、泰坦和无尽模式，全部暂缓。
- 禁止未经明确授权登录、上传、送审、对外发布、付费、调用收费服务或执行破坏性操作。别把普通浏览器结果说成平台或真机通过。保持中文竖屏、单指相对施力、实时三维人物、无外网运行。不引入远程资源、WASM、商业歌曲或参考站资源。
- 当前工程原位置为 /workspace，正式交付目录为 /workspace/output。新会话可能看不到这些目录。下方附录可以独立恢复源码。若同时拿到 STAY-UP-Source-v0.1.zip，优先解压使用其中的工程。生成包 STAY-UP-XHS-v0.1.zip 与 STAY-UP-Web-v0.1.zip 不能替代源码。
- 照片与视频另行交付。附录含回放与采集程序。当前没有平台凭据、付费资源、已获审核资格或真机性能承诺。

## 只有这一份 Markdown 时如何还原

请由接手的 AI 在云端新建空目录，保存收到的文件为 AI-HANDOFF.md。先核对文件清单，再用 Python 3 执行以下代码。代码只写入新建目录，不覆盖旧项目。若收到的是被聊天界面截断的文字，请索取完整附件或源码 ZIP。

```python
from pathlib import Path
import re
doc = Path('AI-HANDOFF.md').read_text(encoding='utf-8')
files = re.findall(r'^### 文件 ([^\n]+)\n\n~~~~~\w*\n(.*?)^~~~~~$', doc, re.M | re.S)
assert {'src/main.js', 'package-lock.json', 'public/index.html', 'tests/verify.js', 'tools/package.py'} <= {k for k,v in files}
out = Path('STAY-UP')
out.mkdir(exist_ok=False)
for name, body in files:
    rel = Path(name)
    assert not rel.is_absolute() and '..' not in rel.parts and '\\' not in name and ':' not in name
    dst = out / rel
    dst.parent.mkdir(parents=True, exist_ok=True)
    with dst.open('x',encoding='utf-8') as f:
        f.write(body)
(out/'handoff-intro.md').write_text(doc.split('\n### 文件 ',1)[0],encoding='utf-8')
```

进入还原的项目，核对 package.json、package-lock.json 及脚本，再执行 npm ci、npm run build、npm run lab。测试需要可用的系统 Chromium，路径见 tests/open.js、tests/smoke.js。仅在回环地址用 python3 -m http.server 3123 --bind 127.0.0.1 启动工程目录的测试服务。另一进程执行 npm test，再执行 node tests/context.js 和 node tests/artifact.js。截图前创建 output/shots。正式交付仅开放 web 目录。不要开放工程根目录或含实验接口的 dist。

## 关键代码与复现

- src/main.js 的 begin 清状态，tick 处理 1/60 秒物理，loop 负责时间累积和事故慢动作。调试构建在 window.lab 提供 stop、begin、tick、draw 和 data。只在测试构建调用。生产包没有自动过关接口。
- src/balance.js 以弧度计算。输入范围为负一到正一。角加速度综合重力矩、支撑脚、阻尼、疲劳、列车推力和咖啡重量。危险累计及极限角保护共同决定失败。调参后同时测无输入、左右反打和弱输入到站。
- src/person.js 的 0 到 4 号节点依次为骨盆、腰、胸、颈、头。5 和 11 是两侧下肢起点。每侧顺序为髋、膝、踝、肩、肘、腕。17 和 18 为手掌。motion 生成主动姿势，ragdoll 转到世界坐标做 Verlet 积分及约束，再转回局部空间。render 在初始化时把几何烘到最近的骨骼，运行时要动的几何应挂在 joint 下。
- tests/capture.js 种子 17 前 225 步无输入，此后持续左推，第 293 步观察飞溅，第 327 步观察连锁。种子 19 的反馈控制可到站。tests/verify.js 对种子 1 到 20 做两侧跌倒及重置断言。evidence 保存本轮原始输出。
- 生产构建用 esbuild 打经典脚本。仅在 XHS 构建中走容器 Storage。更新后需重新审计构建目录和最终 ZIP。官方技能不附带分发。在原工作区可从 .codex/skills/minitool-zip-builder/scripts/audit_artifact.py 运行。新环境先核对 https://miniapp-sandbox.xiaohongshu.com/minitool/doc 与 https://miniapp-sandbox.xiaohongshu.com/minitool/guide 。用户原指定技能源如下，安装时先检查实际格式、越界、链接和完整性。

1. https://fe-static.xhscdn.com/minitool/20261117152455/minitool-zip-builder-1.11.1.skill
2. https://fe-video-qc.xhscdn.com/fe-platform-file/104101b83291h1agjko06b6titltg0000000003dj8a7f0

## 接下来优先做什么

1. 先读 TEST-REPORT.md 和 XHS-AUDIT.md。软件渲染只有约 6.30 FPS。单独记录 CPU 物理、GPU 绘制、初始化和首次输入延迟。验证实际移动设备后再调整质量策略，保留八位乘客和核心反馈。不要用逐帧编码 MP4 推算帧率。
2. 回放极端场景，优先检查手指与杯身、手肘与扶手、弯膝与脚底、布娃娃堆叠和道具穿插。细化乘客避让、接住主角、通关放松表现和事故镜头。核对末段急刹可救回性及三星难度。
3. 把单关常量、镜头策略、胜负规则和道具配置从主循环解耦。先写回归再改，暂不制作第二关。
4. 有明确授权后再做平台模拟器及两端真机验证。特别复查原生顶部按钮、音效恢复、WebGL 丢失、存储失败提示和 20 次连续重开后的内存曲线。

## 可还原的文本文件

每节使用五个波浪号分隔，路径相对于项目根目录。附录未包含依赖安装目录、第三方技能文件、生成的二进制媒体或压缩包。
