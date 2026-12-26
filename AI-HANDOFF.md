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

### 文件 package.json

~~~~~json
{
  "name": "stay-up",
  "version": "0.1.0",
  "description": "",
  "main": "index.js",
  "scripts": {
    "test": "node tests/physics.js && node tests/verify.js && node tests/smoke.js",
    "build": "node build.mjs",
    "lab": "node build.mjs --lab"
  },
  "keywords": [],
  "author": "",
  "license": "UNLICENSED",
  "type": "module",
  "dependencies": {
    "esbuild": "^0.28.2",
    "playwright": "^1.66.1",
    "prettier": "^3.10.3",
    "three": "^0.147.0"
  },
  "devDependencies": {
    "acorn": "^8.19.2"
  }
}
~~~~~

### 文件 package-lock.json

~~~~~json
{
  "name": "stay-up",
  "version": "0.1.0",
  "lockfileVersion": 3,
  "requires": true,
  "packages": {
    "": {
      "name": "stay-up",
      "version": "0.1.0",
      "license": "UNLICENSED",
      "dependencies": {
        "esbuild": "^0.28.2",
        "playwright": "^1.66.1",
        "prettier": "^3.10.3",
        "three": "^0.147.0"
      },
      "devDependencies": {
        "acorn": "^8.19.2"
      }
    },
    "node_modules/@esbuild/aix-ppc64": {
      "version": "0.28.2",
      "resolved": "https://registry.npmjs.org/@esbuild/aix-ppc64/-/aix-ppc64-0.28.2.tgz",
      "integrity": "sha512-XExcO+dvLKvVtNTibSTBej1NCAbaGhWn9Ww1ZPx80qsahhPFe/8jgWP0IchNe0F3HwkU7n8ejhH8bjonqht8mQ==",
      "cpu": [
        "ppc64"
      ],
      "license": "MIT",
      "optional": true,
      "os": [
        "aix"
      ],
      "engines": {
        "node": ">=18"
      }
    },
    "node_modules/@esbuild/android-arm": {
      "version": "0.28.2",
      "resolved": "https://registry.npmjs.org/@esbuild/android-arm/-/android-arm-0.28.2.tgz",
      "integrity": "sha512-kXXoiPVVGQcnIYGOeaovwOURpniDBpSq4A03qkQ+BMQqtGG6HYap3xne9C1O1yo4TR3qxlCX5IqqmX6fFo2Lqg==",
      "cpu": [
        "arm"
      ],
      "license": "MIT",
      "optional": true,
      "os": [
        "android"
      ],
      "engines": {
        "node": ">=18"
      }
    },
    "node_modules/@esbuild/android-arm64": {
      "version": "0.28.2",
      "resolved": "https://registry.npmjs.org/@esbuild/android-arm64/-/android-arm64-0.28.2.tgz",
      "integrity": "sha512-5YfKeeI8qWfBZIX+u2xZC3Zlb3Os/gLS2sbEKM+I4ZOcsWmHS2WLysCcQZDAFRslDUU5Oiq44gf6PYN1vGwG5A==",
      "cpu": [
        "arm64"
      ],
      "license": "MIT",
      "optional": true,
      "os": [
        "android"
      ],
      "engines": {
        "node": ">=18"
      }
    },
    "node_modules/@esbuild/android-x64": {
      "version": "0.28.2",
      "resolved": "https://registry.npmjs.org/@esbuild/android-x64/-/android-x64-0.28.2.tgz",
      "integrity": "sha512-O387ite7SzUyCcy3JQX4P4bLtEA7bLLkx+esve5JHnyYfNTxcVpXZo9jhdB0lTKN44gztELTdU7nS8Nr16Fs1Q==",
      "cpu": [
        "x64"
      ],
      "license": "MIT",
      "optional": true,
      "os": [
        "android"
      ],
      "engines": {
        "node": ">=18"
      }
    },
    "node_modules/@esbuild/darwin-arm64": {
      "version": "0.28.2",
      "resolved": "https://registry.npmjs.org/@esbuild/darwin-arm64/-/darwin-arm64-0.28.2.tgz",
      "integrity": "sha512-n4KqkOQrraxHJcgjM1RvwbigfQKIKJVpM7xp+KsxiyUSrRdIXnt73VhrPAx0fV44hgfmIVKjxMN9J1t5jySVkw==",
      "cpu": [
        "arm64"
      ],
      "license": "MIT",
      "optional": true,
      "os": [
        "darwin"
      ],
      "engines": {
        "node": ">=18"
      }
    },
    "node_modules/@esbuild/darwin-x64": {
      "version": "0.28.2",
      "resolved": "https://registry.npmjs.org/@esbuild/darwin-x64/-/darwin-x64-0.28.2.tgz",
      "integrity": "sha512-uq6suIWYP37qzGddBKPw5QEQPi6HiLGsO7UmkpfyaYNQ3D+rN6w6WfwH+nuqcGXWvawGwxOEroO4YGnFh95azw==",
      "cpu": [
        "x64"
      ],
      "license": "MIT",
      "optional": true,
      "os": [
        "darwin"
      ],
      "engines": {
        "node": ">=18"
      }
    },
    "node_modules/@esbuild/freebsd-arm64": {
      "version": "0.28.2",
      "resolved": "https://registry.npmjs.org/@esbuild/freebsd-arm64/-/freebsd-arm64-0.28.2.tgz",
      "integrity": "sha512-n+I0BTSRIoy+d6RPKnEVwql5UwBJolytvY4mAOIEJorKlqgPII8ix6slVVrfZ5Tnj7glIZvloylbB/EJPMWEXw==",
      "cpu": [
        "arm64"
      ],
      "license": "MIT",
      "optional": true,
      "os": [
        "freebsd"
      ],
      "engines": {
        "node": ">=18"
      }
    },
    "node_modules/@esbuild/freebsd-x64": {
      "version": "0.28.2",
      "resolved": "https://registry.npmjs.org/@esbuild/freebsd-x64/-/freebsd-x64-0.28.2.tgz",
      "integrity": "sha512-78XJTJkvPs0kz2w61301PJjXl4g7q3JqiYMZ/M/yVI73EHBrCRTgkhu9oqG7vPqq+a/yadEW8aD+agKlk5xrmg==",
      "cpu": [
        "x64"
      ],
      "license": "MIT",
      "optional": true,
      "os": [
        "freebsd"
      ],
      "engines": {
        "node": ">=18"
      }
    },
    "node_modules/@esbuild/linux-arm": {
      "version": "0.28.2",
      "resolved": "https://registry.npmjs.org/@esbuild/linux-arm/-/linux-arm-0.28.2.tgz",
      "integrity": "sha512-XlDnu2q5yoqems+xay6wSAcg9DDD7K9RLKZEBOMZm3ckNpJBvOX20tSfby8KfrrhINDyv9V2YVZKY/SpoGJI8w==",
      "cpu": [
        "arm"
      ],
      "license": "MIT",
      "optional": true,
      "os": [
        "linux"
      ],
      "engines": {
        "node": ">=18"
      }
    },
    "node_modules/@esbuild/linux-arm64": {
      "version": "0.28.2",
      "resolved": "https://registry.npmjs.org/@esbuild/linux-arm64/-/linux-arm64-0.28.2.tgz",
      "integrity": "sha512-pW4AC0P3it8c7do9MVM4p51FzHzdM/TZrerurgRcHJ2WTa1VQ1CIq18xncfpBJw4ojkiZZrKW2yIBWBP92j6Ug==",
      "cpu": [
        "arm64"
      ],
      "license": "MIT",
      "optional": true,
      "os": [
        "linux"
      ],
      "engines": {
        "node": ">=18"
      }
    },
    "node_modules/@esbuild/linux-ia32": {
      "version": "0.28.2",
      "resolved": "https://registry.npmjs.org/@esbuild/linux-ia32/-/linux-ia32-0.28.2.tgz",
      "integrity": "sha512-CYbnj78HsIeA+DhgUKgFCfvNsTHFhMMrinUrMZpDXJXKN8T3XViTZ/+wtHeVxEWY8ewSzTFN+nRmSwO2tZaLUQ==",
      "cpu": [
        "ia32"
      ],
      "license": "MIT",
      "optional": true,
      "os": [
        "linux"
      ],
      "engines": {
        "node": ">=18"
      }
    },
    "node_modules/@esbuild/linux-loong64": {
      "version": "0.28.2",
      "resolved": "https://registry.npmjs.org/@esbuild/linux-loong64/-/linux-loong64-0.28.2.tgz",
      "integrity": "sha512-buwkd8nsph4R+ajRvw0qM5Hja/TXQow3ptzWO2EbG/cqcIkHloRrdlBtQlshyYGTNFvfkfJ5tpPLVkY4DtsPfQ==",
      "cpu": [
        "loong64"
      ],
      "license": "MIT",
      "optional": true,
      "os": [
        "linux"
      ],
      "engines": {
        "node": ">=18"
      }
    },
    "node_modules/@esbuild/linux-mips64el": {
      "version": "0.28.2",
      "resolved": "https://registry.npmjs.org/@esbuild/linux-mips64el/-/linux-mips64el-0.28.2.tgz",
      "integrity": "sha512-ZVykbDyk7519VwiNb9Lcj9m8XM6v5V9uKPvrEMkkEedVewf+0itkhahp4HDpgERXhwLRpWFypsGbG/J8s0QjJA==",
      "cpu": [
        "mips64el"
      ],
      "license": "MIT",
      "optional": true,
      "os": [
        "linux"
      ],
      "engines": {
        "node": ">=18"
      }
    },
    "node_modules/@esbuild/linux-ppc64": {
      "version": "0.28.2",
      "resolved": "https://registry.npmjs.org/@esbuild/linux-ppc64/-/linux-ppc64-0.28.2.tgz",
      "integrity": "sha512-CAXl+Dtd9UUuJd8pKKdwh6MLm3MUMiqMPmhZ3tTSXPqfyQ3vDl6R5hZdZ/kYojK4ofXtdfSv1tFq8XzWx3heNQ==",
      "cpu": [
        "ppc64"
      ],
      "license": "MIT",
      "optional": true,
      "os": [
        "linux"
      ],
      "engines": {
        "node": ">=18"
      }
    },
    "node_modules/@esbuild/linux-riscv64": {
      "version": "0.28.2",
      "resolved": "https://registry.npmjs.org/@esbuild/linux-riscv64/-/linux-riscv64-0.28.2.tgz",
      "integrity": "sha512-GeXCej4IQtU1B+QlDV8W/RRvbzI3O/Stss+/bCXv4lZls5WGRtu2a+3JkA3i4qIUlMXpcHebWpF8AkJhATowuA==",
      "cpu": [
        "riscv64"
      ],
      "license": "MIT",
      "optional": true,
      "os": [
        "linux"
      ],
      "engines": {
        "node": ">=18"
      }
    },
    "node_modules/@esbuild/linux-s390x": {
      "version": "0.28.2",
      "resolved": "https://registry.npmjs.org/@esbuild/linux-s390x/-/linux-s390x-0.28.2.tgz",
      "integrity": "sha512-3H1weTYZPxt/WOhByszQZybS9w5lKzUn1FDMsgEChbHWQwHYQQRfBxgCcZvPhjHfKyJjIievvMmEUawJrdY9Dg==",
      "cpu": [
        "s390x"
      ],
      "license": "MIT",
      "optional": true,
      "os": [
        "linux"
      ],
      "engines": {
        "node": ">=18"
      }
    },
    "node_modules/@esbuild/linux-x64": {
      "version": "0.28.2",
      "resolved": "https://registry.npmjs.org/@esbuild/linux-x64/-/linux-x64-0.28.2.tgz",
      "integrity": "sha512-4xTZr1FUmSoQW4XIWmit3tzQrUTZM+N3P0XV8xROKYF50XfI7xeO90+1bZvNwxIufQ9hDQVRJH5YhgPVF8A/HQ==",
      "cpu": [
        "x64"
      ],
      "license": "MIT",
      "optional": true,
      "os": [
        "linux"
      ],
      "engines": {
        "node": ">=18"
      }
    },
    "node_modules/@esbuild/netbsd-arm64": {
      "version": "0.28.2",
      "resolved": "https://registry.npmjs.org/@esbuild/netbsd-arm64/-/netbsd-arm64-0.28.2.tgz",
      "integrity": "sha512-sSATRjPeDBg3pdgHoQfoYBob11Kk1FGa9lui5RIHZCoCkJa9QKlvl3/vKz2usCmYYjs7ymJR/2Nnsqe+Hjt5nw==",
      "cpu": [
        "arm64"
      ],
      "license": "MIT",
      "optional": true,
      "os": [
        "netbsd"
      ],
      "engines": {
        "node": ">=18"
      }
    },
    "node_modules/@esbuild/netbsd-x64": {
      "version": "0.28.2",
      "resolved": "https://registry.npmjs.org/@esbuild/netbsd-x64/-/netbsd-x64-0.28.2.tgz",
      "integrity": "sha512-lqnzCV+mM0gIADaKihiCg6ifgfU2L3h5E33rNQBN1Y4MaVGnzryzmvvf7UHxprpQdE8hpqLolJ9Rl+SkIRDpyw==",
      "cpu": [
        "x64"
      ],
      "license": "MIT",
      "optional": true,
      "os": [
        "netbsd"
      ],
      "engines": {
        "node": ">=18"
      }
    },
    "node_modules/@esbuild/openbsd-arm64": {
      "version": "0.28.2",
      "resolved": "https://registry.npmjs.org/@esbuild/openbsd-arm64/-/openbsd-arm64-0.28.2.tgz",
      "integrity": "sha512-AL2qJILH7lNjrDmCQDvdxMfAUIv8KMNZOvrwAQ8i8//ntL9FflhOyMJ8OZSMBb8/AWXe3/5v5S20y3zCoZWKoQ==",
      "cpu": [
        "arm64"
      ],
      "license": "MIT",
      "optional": true,
      "os": [
        "openbsd"
      ],
      "engines": {
        "node": ">=18"
      }
    },
    "node_modules/@esbuild/openbsd-x64": {
      "version": "0.28.2",
      "resolved": "https://registry.npmjs.org/@esbuild/openbsd-x64/-/openbsd-x64-0.28.2.tgz",
      "integrity": "sha512-QtiuPytchRyC4rwUKhexJdQKvDuZ6hWloi3igqPQNUJCS1/v9EiO3UTOXR6A3FoMo4fnAKbWJdqaIwhOzh8qEw==",
      "cpu": [
        "x64"
      ],
      "license": "MIT",
      "optional": true,
      "os": [
        "openbsd"
      ],
      "engines": {
        "node": ">=18"
      }
    },
    "node_modules/@esbuild/openharmony-arm64": {
      "version": "0.28.2",
      "resolved": "https://registry.npmjs.org/@esbuild/openharmony-arm64/-/openharmony-arm64-0.28.2.tgz",
      "integrity": "sha512-WkhYDmpTjLvGlScA1rwjRUmhl4k8oXR3cIbtqWmELgU/dFeHHlEllxDvdWcNJV9rbzCexB5vz8gtNewWLgCT7Q==",
      "cpu": [
        "arm64"
      ],
      "license": "MIT",
      "optional": true,
      "os": [
        "openharmony"
      ],
      "engines": {
        "node": ">=18"
      }
    },
    "node_modules/@esbuild/sunos-x64": {
      "version": "0.28.2",
      "resolved": "https://registry.npmjs.org/@esbuild/sunos-x64/-/sunos-x64-0.28.2.tgz",
      "integrity": "sha512-GPMSkTOtMnv2U2F8gxe4Io6qmVs+YKyp832Etqqxr0hFngmXQ3rzwytelm3GIn7T4VviRUlf3sOgBOiTdvaf7g==",
      "cpu": [
        "x64"
      ],
      "license": "MIT",
      "optional": true,
      "os": [
        "sunos"
      ],
      "engines": {
        "node": ">=18"
      }
    },
    "node_modules/@esbuild/win32-arm64": {
      "version": "0.28.2",
      "resolved": "https://registry.npmjs.org/@esbuild/win32-arm64/-/win32-arm64-0.28.2.tgz",
      "integrity": "sha512-PIhhEkE9uPBleRBrQEJpUn7MBnibZzbGzYWPmY3x+YoVg/95zbjB4CxPPOQ8l5tYYM4mMaCthF8/1DIfBQQyWQ==",
      "cpu": [
        "arm64"
      ],
      "license": "MIT",
      "optional": true,
      "os": [
        "win32"
      ],
      "engines": {
        "node": ">=18"
      }
    },
    "node_modules/@esbuild/win32-ia32": {
      "version": "0.28.2",
      "resolved": "https://registry.npmjs.org/@esbuild/win32-ia32/-/win32-ia32-0.28.2.tgz",
      "integrity": "sha512-YmJbfTlvU7Sdn9BB+4PRES4oB6pxgS37MAONj+hBr/cpXS1aBPKXxNnDbu+QCWPj0o9dgyxeq79g6c5P8KeuYA==",
      "cpu": [
        "ia32"
      ],
      "license": "MIT",
      "optional": true,
      "os": [
        "win32"
      ],
      "engines": {
        "node": ">=18"
      }
    },
    "node_modules/@esbuild/win32-x64": {
      "version": "0.28.2",
      "resolved": "https://registry.npmjs.org/@esbuild/win32-x64/-/win32-x64-0.28.2.tgz",
      "integrity": "sha512-5ebpxr3nWMzrL/rnUI755Jkuee0bHL/Gq0WTF9lvcpv73wAp5eu8MfBUgWK9bhWvZjj7yX8etf/8tI8Ney695g==",
      "cpu": [
        "x64"
      ],
      "license": "MIT",
      "optional": true,
      "os": [
        "win32"
      ],
      "engines": {
        "node": ">=18"
      }
    },
    "node_modules/acorn": {
      "version": "8.19.2",
      "resolved": "https://registry.npmjs.org/acorn/-/acorn-8.19.2.tgz",
      "integrity": "sha512-UlXz1bm+5jr58+6wbIbp2doUeFW8j+aQzLQjdP5o3jymYJ4GzQcYgqEKrMXG+4GSaQ3UB6pF6TmtxQwLmLq6gA==",
      "dev": true,
      "license": "MIT",
      "bin": {
        "acorn": "bin/acorn"
      },
      "engines": {
        "node": ">=0.4.0"
      }
    },
    "node_modules/esbuild": {
      "version": "0.28.2",
      "resolved": "https://registry.npmjs.org/esbuild/-/esbuild-0.28.2.tgz",
      "integrity": "sha512-HKVLS8dvII+xoKW9kmqxbRKrnWEXfJJr/FZhhJmiqIB0e053QNYFqOBouTMO/k5sID4MvCiUCvv8b9M4h32wIA==",
      "hasInstallScript": true,
      "license": "MIT",
      "bin": {
        "esbuild": "bin/esbuild"
      },
      "engines": {
        "node": ">=18"
      },
      "optionalDependencies": {
        "@esbuild/aix-ppc64": "0.28.2",
        "@esbuild/android-arm": "0.28.2",
        "@esbuild/android-arm64": "0.28.2",
        "@esbuild/android-x64": "0.28.2",
        "@esbuild/darwin-arm64": "0.28.2",
        "@esbuild/darwin-x64": "0.28.2",
        "@esbuild/freebsd-arm64": "0.28.2",
        "@esbuild/freebsd-x64": "0.28.2",
        "@esbuild/linux-arm": "0.28.2",
        "@esbuild/linux-arm64": "0.28.2",
        "@esbuild/linux-ia32": "0.28.2",
        "@esbuild/linux-loong64": "0.28.2",
        "@esbuild/linux-mips64el": "0.28.2",
        "@esbuild/linux-ppc64": "0.28.2",
        "@esbuild/linux-riscv64": "0.28.2",
        "@esbuild/linux-s390x": "0.28.2",
        "@esbuild/linux-x64": "0.28.2",
        "@esbuild/netbsd-arm64": "0.28.2",
        "@esbuild/netbsd-x64": "0.28.2",
        "@esbuild/openbsd-arm64": "0.28.2",
        "@esbuild/openbsd-x64": "0.28.2",
        "@esbuild/openharmony-arm64": "0.28.2",
        "@esbuild/sunos-x64": "0.28.2",
        "@esbuild/win32-arm64": "0.28.2",
        "@esbuild/win32-ia32": "0.28.2",
        "@esbuild/win32-x64": "0.28.2"
      }
    },
    "node_modules/playwright": {
      "version": "1.66.1",
      "resolved": "https://registry.npmjs.org/playwright/-/playwright-1.66.1.tgz",
      "integrity": "sha512-dc9JMi1mUPTn0lNKkxLZQBFbFV3pU2xJjjCKx6mNi20ipII36WjWGsf+Yh/J7HrL5dxl4QtR3G892K/FLabMPw==",
      "license": "Apache-2.0",
      "dependencies": {
        "playwright-core": "1.66.1"
      },
      "bin": {
        "playwright": "cli.js"
      },
      "engines": {
        "node": ">=20"
      }
    },
    "node_modules/playwright-core": {
      "version": "1.66.1",
      "resolved": "https://registry.npmjs.org/playwright-core/-/playwright-core-1.66.1.tgz",
      "integrity": "sha512-lP5efAl+gYWinAxY57w9Nmrx84KG5xTxwNkMp+wygEFVXHLLjSIoVqRqW0DgJlLcTdr4qOKjyiyMb3tLHxJBAg==",
      "license": "Apache-2.0",
      "bin": {
        "playwright-core": "cli.js"
      },
      "engines": {
        "node": ">=20"
      }
    },
    "node_modules/prettier": {
      "version": "3.10.3",
      "resolved": "https://registry.npmjs.org/prettier/-/prettier-3.10.3.tgz",
      "integrity": "sha512-BTnIlluKDaNehpeqxmLdnGWzqQymkp9A7bk0oPcKBeXaTGreVa0Kc/Wmu/T1baKNCbxvDPBVCaRP4ZGCfL16QA==",
      "license": "MIT",
      "bin": {
        "prettier": "bin/prettier.cjs"
      },
      "engines": {
        "node": ">=14"
      },
      "funding": {
        "url": "https://github.com/prettier/prettier?sponsor=1"
      }
    },
    "node_modules/three": {
      "version": "0.147.0",
      "resolved": "https://registry.npmjs.org/three/-/three-0.147.0.tgz",
      "integrity": "sha512-LPTOslYQXFkmvceQjFTNnVVli2LaVF6C99Pv34fJypp8NbQLbTlu3KinZ0zURghS5zEehK+VQyvWuPZ/Sm8fzw==",
      "license": "MIT"
    }
  }
}
~~~~~

### 文件 build.mjs

~~~~~mjs
import { build } from "esbuild";
import fs from "node:fs";
for (let dir of process.argv.includes("--lab") ? ["dist"] : ["web", "xhs"]) {
  fs.cpSync("public", dir, { recursive: true });
  await build({
    entryPoints: ["src/main.js"],
    bundle: true,
    minify: dir !== "dist",
    format: "iife",
    target: ["chrome61", "es2017"],
    define: { TEST: String(dir === "dist"), XHS: String(dir === "xhs") },
    banner: {
      js:
        "/*!\n" + fs.readFileSync("node_modules/three/LICENSE", "utf8") + "*/",
    },
    outfile: dir + "/app.js",
  });
}
~~~~~

### 文件 README.md

~~~~~md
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
~~~~~

### 文件 TEST-REPORT.md

~~~~~md
# 千万别倒！v0.1 测试报告

## 环境和范围

Linux x86_64、Chromium 156.0.8078.79、Playwright、SwiftShader 软件 WebGL。仅浏览器测试。Chromium 的文件 URL 被环境策略拦截，使用 127.0.0.1 的本地静态 HTTP 服务运行，不依赖互联网。截图来自实际渲染帧。测试构建保留实验接口以控制种子、推进物理步和切换展示机位，正式包去除此接口。参考站只观察到公开首页，自动点击被加载层阻挡，未核验其关卡手感。

## 结果

| 检查 | 实测 |
| --- | --- |
| 竖屏 | 375×812、390×844、393×852、402×874、430×932、360×800、412×915 均提交 3D 绘制且开始键在屏幕内 |
| 旋转 | 切换到 844×390 再切回 390×844。首轮发现横屏黑帧，添加 resize 重绘后复查通过 |
| 操作 | Chromium 触摸事件向右、向左得到对应正负控制力。键盘持续右倾进入失败。暂停、继续、切换静音和模拟 visibilitychange 暂停通过 |
| 平衡 | tests/physics.js 的固定种子 1 在 12、30、60、120 Hz 下按 60 Hz 积分。相同控制序列的时间、倾角和最大值一致。独立积分不含咖啡反馈，无输入约 9.88 秒失衡 |
| 全系统回放 | 兼容画质下种子 6 无操作约 6.88 秒失衡。种子 19 按角度与角速度反馈施力，30 秒到站，成功救回 1 次，剩余约 82.1% 咖啡，两星。自动控制只存在于测试代码 |
| 左右跌倒与重置 | 种子 1 至 20 轮流向两侧施力，20 次同页重置，每侧 10 次。逐次检查物品、水渍与布娃娃清空，跌倒方向、掉落和乘客统计与对象一致。另通过实际结算按钮重新进入挑战 |
| 事故 | 20 次中有 0 至 4 名 NPC 倒地，掉落 3 至 7 件。标准画质种子 17 左倒回放中，事故后 0.23 秒已有 1 人倒地，0.8 秒为 2 人，结算为 3 人，咖啡全部洒出 |
| 上下文 | WEBGL_lose_context 模拟丢失与恢复，暂停后继续保留第 110 步约 1.833 秒，恢复绘制 |
| 正式产物 | Web 和小红书静态文件均在普通 Chromium 完成开始、跌倒、事故报告、重开、暂停、回首页。禁用 WebGL 的 Canvas 路径也通过该流程。未观察到页面异常、资源 4xx 或远程请求 |
| 截图和视频 | 9 张实拍运行帧。近景及横屏全景使用测试机位。无声 MP4 来自浏览器回放的 110 张连续采样帧，390×844，10 fps，11 秒。录制于最后一轮渲染优化前 |

## 性能

390×844、DPR 1 的首页采样 25 个 requestAnimationFrame 间隔。初次为 4.17 FPS。增加背面剔除、调整提交顺序和高光计算后为 6.30 FPS，样本时长 3,966.5 ms，中位间隔 150 ms，P95 为 216.7 ms。自适应后缓冲宽度为 312。云端软件渲染明显低于目标。该结果不能外推到 iPhone 或 Android。

首页标准档每帧 19 次提交，71,738 个三角形。兼容档 19 次提交，43,808 个三角形。最后一次从浏览器导航到检测到开始按钮启用的单次耗时，Web 为 3,869 ms，小红书文件为 3,501 ms，禁用 WebGL 为 865 ms。该指标含本地页面导航及浏览器调度，不等同于真机首帧。未测长期堆内存或 GPU 泄漏。

## 视觉复查与已知限制

修正过腰部空隙、过高肩线、手机位置、左倾咖啡出画、过度连锁和横屏重绘。当前是程序化卡通角色和近似光照。服饰、头发以及乘客轮廓仍可细化。关节约束和道具碰撞采用简化几何，密集跌倒时仍可能交叠，手掌、杯沿、脚底和扶手接触需要真机慢放复查。领带和工牌为程序化跟随。液面是倾斜网格与粒子的近似。乘客会伸手避让，目前未单独实现成功接住主角的结局。音效基于程序合成，未做手机扬声器听感验收。无 WebGL 时画面显著简化。

未执行创服模拟器、iOS 真机、Android 真机、真实系统后台切换、平台存档读写或平台审核。未验证原生 WebView 61 的真实渲染、手机耗电与持续帧率。测试通过仅覆盖表内场景。
~~~~~

### 文件 XHS-AUDIT.md

~~~~~md
# 小红书小工具包检查 · STAY-UP v0.1

交付物 STAY-UP-XHS-v0.1.zip。压缩后 45,711 字节，解压后 129,926 字节。SHA-256 为 `0d52695f7e11d0a5fe20c3a216f4d692a60522b01d2c9bcce4e4987403b102ee`。

## 技能与文档

云端 Linux x86_64，Codex CLI 0.172.0-alpha.2，Node 24.22.3，npm 11.19.1。用户指定的两份技能下载均返回 HTTP 200。按 ZIP 文件头、CRC、路径、文件类型和大小检查后解压至 /workspace/.codex/skills。通过 .agents/skills 发现入口，Codex app-server 的 skills/list 返回 minitool-zip-builder 和 redapp-cli。前者版本 1.11.1，后者保留 scripts、references 和 agents。技能没有打进产品包。

redapp-cli/scripts/ensure-cli.mjs 使用命令进程的用户目录 npm prefix 与 cache，默认版本线返回 installed、1.0.7、latest、prod。只安装和校验。未登录、未上传、未调用业务预览、未送审。

比对[官方能力清单](https://miniapp-sandbox.xiaohongshu.com/minitool/doc)与[开发指南](https://miniapp-sandbox.xiaohongshu.com/minitool/guide)。在线文档注明 2026-12-26 更新。使用端内注入的 xhs.miniTool，通过 miniToolEnv.buildVersion 除以 1000 向下取整检测版本。9.46.0 起尝试 getStorage 与 setStorage，9.49.0 起检查 getWindowInfo，兼容有无胶囊按钮的返回。版本未知或读写失败时不回退到浏览器存储。Web 版单独编译。

## 结果

| 项目 | 结果 |
| --- | --- |
| 官方 audit_artifact.py 检查 xhs/ | PASS，4 个文件，0 警告 |
| 官方 audit_artifact.mjs 检查 xhs/ | PASS，4 个文件，0 警告 |
| 官方 audit_artifact.py 检查 ZIP | PASS，4 个文件，0 警告 |
| ZIP 完整性 | CRC 通过，根目录 index.html、style.css、app.js，另有 assets/train.svg |
| 额外静态检查 | Acorn 按 ES2017 经典脚本解析通过。脚本外置。入口相对路径存在，无远程资源和测试接口。禁用 API 关键词扫描通过 |
| 构建与预算 | 无源码映射、WASM、第三方网络、包外模型、媒体、字体、支付、排行榜或 AI 服务。压缩体积低于技能建议的 2 MiB 和上限 10 MiB |
| 端能力 | 不调用相机、麦克风、定位、传感器或用户资料。首个用户动作才启动 Web Audio。没有需申请的敏感权限 |
| 渲染 | WebGL 1，1024×1024 像素的单张图集，最大 DPR 1.5，缓冲区上限约 190 万像素。无 WebGL 时使用简化 Canvas 视图 |

官方脚本主要检查文件和体积。额外静态扫描与浏览器测试不能判断客户端是否允许每个调用，也不能证明真机帧率或审核结果。上传时的权限配置、容器 SDK、顶部按钮避让、常驻缓存、系统音频策略和真实生命周期仍需平台验证。

## 待验证

取得明确授权后，使用同一 ZIP 依次进行创服平台模拟器、Android 真机扫码、iOS 真机扫码验证。覆盖冷启动、首次触控、音效、切后台恢复、异常恢复、连续重开、退出重进、记录保存和性能采样。在此之前仅作为发布前验收候选包。
~~~~~

### 文件 ASSET-LICENSES.md

~~~~~md
# 素材与许可

角色、车厢、灯光、材质着色器、几何体组合、线路图、广告文字和 SVG 图标为本项目程序化设计。所有音效使用 Web Audio 波形、噪声、滤波器与包络生成，没有背景歌曲。文字使用设备字体。游戏不加载远程模型、音频、纹理或字体。参考站仅用于观察公开画面，未引入其代码或资源。

运行依赖为 [Three.js r147](https://github.com/mrdoob/three.js/tree/r147)，npm 版本 0.147.0。生产 app.js 已保留以下 MIT 文本。esbuild、Prettier、Playwright 和 FFmpeg 仅用于构建、格式化、测试及视频编码。小红书技能和 CLI 不随游戏分发。

The MIT License

Copyright © 2010-2022 three.js authors

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in
all copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN
THE SOFTWARE.
~~~~~

### 文件 public/assets/train.svg

~~~~~svg
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><rect x="4" y="1" width="24" height="26" rx="7" fill="#163459"/><path fill="#fff" d="M8 7h16v10H8z"/><path stroke="#ffc940" stroke-width="3" d="M9 22h4m6 0h4"/></svg>
~~~~~

### 文件 public/index.html

~~~~~html
<!doctype html>
<html lang="zh-CN">
  <head>
    <meta charset="utf-8" />
    <meta
      name="viewport"
      content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no, viewport-fit=cover"
    />
    <title>千万别倒！</title>
    <link rel="icon" href="./assets/train.svg" />
    <link rel="stylesheet" href="./style.css" />
  </head>
  <body>
    <canvas id="game"></canvas>
    <main>
      <div id="home">
        <header>
          <h1>千万<span>别倒</span>!</h1>
          <strong
            ><img src="./assets/train.svg" alt="" />第一关 · 地铁惊魂</strong
          >
        </header>
        <footer>
          <button class="cta" id="start" disabled>列车进站中…</button>
          <div>
            <b id="record">最佳成绩　—</b><button id="help">玩法说明</button>
          </div>
        </footer>
      </div>
      <div id="hud" hidden>
        <button class="icon" id="pause" aria-label="暂停">Ⅱ</button>
        <div id="clock">30.0</div>
        <div id="warn"></div>
        <div id="tip"></div>
      </div>
      <button class="icon" id="audio" aria-label="静音">
        <svg
          width="23"
          height="23"
          viewBox="0 0 24 24"
          fill="none"
          stroke="white"
          stroke-width="2.3"
          stroke-linecap="round"
          stroke-linejoin="round"
        >
          <path d="M3 9H7L12 5V19L7 15H3Z" fill="white" />
          <path id="waves" d="M16 9Q19 12 16 15M19 6Q25 12 19 18" />
        </svg>
      </button>
      <div id="overlay" hidden>
        <article>
          <small>01　/　地铁惊魂</small>
          <h2 id="title"></h2>
          <section id="stats"></section>
          <button class="cta" id="primary"></button
          ><button id="back">返回首页</button>
        </article>
      </div>
    </main>
    <script src="./app.js"></script>
  </body>
</html>
~~~~~

### 文件 public/style.css

~~~~~css
* {
  box-sizing: border-box;
  user-select: none;
  -webkit-user-select: none;
  -webkit-tap-highlight-color: transparent;
  touch-action: none;
}
html,
body,
main,
canvas,
#home,
#hud,
#overlay {
  margin: 0;
  position: absolute;
  left: 0;
  top: 0;
  width: 100%;
  height: 100%;
  overflow: hidden;
}
body {
  background: #203953;
  color: white;
  font:
    16px -apple-system,
    "PingFang SC",
    sans-serif;
  text-align: center;
  --top: 14px;
  --bottom: 14px;
}
@supports (padding: env(safe-area-inset-top)) {
  body {
    --top: calc(12px + env(safe-area-inset-top));
    --bottom: calc(14px + env(safe-area-inset-bottom));
  }
}
main {
  pointer-events: none;
}
button {
  pointer-events: auto;
  cursor: pointer;
  color: inherit;
  background: none;
  border: none;
  font: inherit;
  font-weight: 800;
  padding: 10px;
}
[hidden] {
  display: none !important;
}
#home {
  background: linear-gradient(
    #10254580,
    transparent 32%,
    transparent 70%,
    #0b203ed9
  );
}
header,
footer {
  position: absolute;
  left: 0;
  width: 100%;
}
header {
  top: calc(var(--top) + 6vh);
  transform: rotate(-4deg);
}
h1 {
  font-size: 14.3vw;
  font-weight: 1000;
  line-height: 1.13;
  margin: 0 0 1.7vh;
  letter-spacing: -0.06em;
  -webkit-text-stroke: 1.4px white;
  text-shadow:
    0 5px #102541,
    3px 6px #102541,
    -3px 6px #102541,
    0 -3px #102541,
    4px 0 #102541,
    -4px 0 #102541,
    0 9px 14px #142c4d99;
}
h1 span {
  color: #ffda42;
  -webkit-text-stroke-color: #ffda42;
}
strong {
  display: inline-flex;
  align-items: center;
  background: #102b4b;
  color: white;
  font-size: 15px;
  letter-spacing: 1.3px;
  border: 2px solid white;
  border-radius: 9px;
  padding: 5px 16px 5px 10px;
  box-shadow: 0 4px #13294455;
}
img {
  width: 23px;
  margin-right: 7px;
}
footer {
  bottom: var(--bottom);
}
.cta {
  display: block;
  margin: 0 auto 9px;
  background: linear-gradient(#ffe361, #ffbc22);
  border: 3px solid #152b47;
  border-radius: 20px;
  color: #132640;
  width: 68%;
  max-width: 315px;
  box-shadow:
    inset 0 3px #fff8a1,
    0 5px #ab5716,
    0 8px #142945;
  font-size: 23px;
  font-weight: 900;
  letter-spacing: 2px;
  padding: 13px 5px;
}
button:active {
  transform: translateY(3px);
}
footer div {
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 14px;
  text-shadow: 0 2px 4px #000;
}
#help {
  margin-left: 22px;
  text-shadow: inherit;
}
.icon,
#clock,
#tip,
#warn {
  position: absolute;
  top: var(--top);
  background: #102748df;
  border: 1px solid #fff6;
  border-radius: 24px;
  padding: 9px 16px;
  font-weight: bold;
}
.icon {
  width: 44px;
  height: 44px;
  left: 15px;
  padding: 0;
  font-size: 22px;
}
#audio {
  left: auto;
  right: 15px;
  display: flex;
  align-items: center;
  justify-content: center;
}
#clock,
#tip,
#warn {
  left: 50%;
  transform: translateX(-50%);
  white-space: nowrap;
}
#clock {
  font: bold 25px monospace;
  color: #ffe56b;
  padding: 7px 19px;
}
#warn {
  top: calc(var(--top) + 64px);
  background: #ffce39;
  color: #112847;
}
#tip {
  top: auto;
  bottom: calc(var(--bottom) + 4vh);
}
#tip:empty,
#warn:empty {
  display: none;
}
#overlay {
  background: #0e213b73;
  display: flex;
  justify-content: center;
  align-items: center;
  pointer-events: auto;
}
article {
  background: #fff9e9;
  border: 3px solid #192e49;
  color: #192e49;
  width: 86%;
  max-width: 365px;
  border-radius: 27px;
  padding: 26px 22px 10px;
  box-shadow: 0 8px #132743;
  max-height: 94%;
  overflow: auto;
  touch-action: pan-y;
}
small {
  font-weight: 800;
  color: #197482;
  letter-spacing: 2px;
}
h2 {
  font-size: 30px;
  margin: 6px 0;
}
section {
  margin: 13px 0 22px;
  line-height: 1.65;
}
section div {
  display: flex;
  justify-content: space-between;
  border-bottom: 1px dashed #b2bcbd;
  padding: 5px 0;
  font-size: 15px;
}
em {
  display: block;
  color: #c85422;
  font-weight: 900;
  font-style: normal;
  font-size: 21px;
}
article .cta {
  width: 100%;
  font-size: 20px;
}
#back {
  font-size: 15px;
}
@media (min-aspect-ratio: 3/5) {
  h1 {
    font-size: 7vh;
  }
  header {
    top: 5vh;
  }
  footer {
    bottom: 3px;
  }
  .cta {
    padding: 7px;
  }
}
@media (orientation: landscape) {
  header,
  footer {
    width: 32%;
    top: 30%;
    bottom: auto;
  }
  footer {
    left: auto;
    right: 0;
    top: 42%;
  }
  footer div {
    flex-direction: column;
  }
  #help {
    margin: 0;
  }
  .cta {
    font-size: 16px;
  }
  article {
    padding: 8px 18px;
  }
  section div {
    padding: 1px;
  }
  section {
    margin: 3px 0 9px;
  }
  h2 {
    font-size: 22px;
  }
}
@media (max-aspect-ratio: 3/5) {
  header {
    top: 8vh;
  }
  h1 {
    font-size: 13.6vw;
  }
}
~~~~~

### 文件 src/audio.js

~~~~~js
let ac,
  bus,
  noise,
  motor,
  muted = false,
  times = {};
export function wake() {
  try {
    if (!ac) {
      let Audio = window.AudioContext || window.webkitAudioContext;
      if (!Audio) return;
      ac = new Audio();
      bus = ac.createGain();
      let comp = ac.createDynamicsCompressor();
      bus.connect(comp);
      comp.connect(ac.destination);
      bus.gain.value = muted ? 0 : 0.38;
      noise = ac.createBuffer(1, ac.sampleRate * 2, ac.sampleRate);
      let data = noise.getChannelData(0);
      for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
    }
    ac.resume().catch(() => {});
  } catch (e) {}
}
export function rumble(run) {
  if (!ac) return;
  if (motor) {
    motor.stop();
    motor.disconnect();
    motor = null;
  }
  if (run) {
    motor = ac.createBufferSource();
    motor.buffer = noise;
    motor.loop = true;
    let f = ac.createBiquadFilter();
    f.frequency.value = 172;
    motor.connect(f);
    f.connect(bus);
    motor.start();
  }
}
export function mute() {
  muted = !muted;
  if (bus) bus.gain.value = muted ? 0 : 0.38;
  return muted;
}
const samples = {
  click: [682, 0.07],
  rail: [675, 0.35, 1],
  brake: [1820, 0.89, 1],
  door: [910, 0.3],
  open: [520, 0.88, 1],
  ring: [1460, 0.087],
  shirt: [800, 0.15, 1],
  step: [189, 0.15, 1],
  swish: [474, 0.22, 1],
  splash: [1560, 0.18, 1],
  wet: [446, 0.07],
  cup: [262, 0.12],
  phone: [756, 0.081],
  case: [109, 0.21, 1],
  gasp: [309, 0.32],
  crowd: [440, 0.26],
  win: [1180, 0.55],
  lose: [175, 0.6],
};
export function sound(name, volume = 0.6) {
  if (!ac || muted || ac.currentTime - (times[name] || -1) < 0.095) return;
  let t = (times[name] = ac.currentTime),
    [freq, d, n] = samples[name] || [279, 0.12, 1],
    gain = ac.createGain(),
    s = n ? ac.createBufferSource() : ac.createOscillator();
  freq *= 0.88 + 0.22 * volume;
  if (n) {
    s.buffer = noise;
    let f = ac.createBiquadFilter();
    f.type = "bandpass";
    f.frequency.value = freq;
    s.connect(f);
    f.connect(gain);
  } else {
    s.frequency.setValueAtTime(freq, t);
    s.frequency.exponentialRampToValueAtTime(
      freq * (["win", "gasp", "crowd"].includes(name) ? 1.53 : 0.63),
      t + d,
    );
    s.connect(gain);
  }
  gain.gain.setValueAtTime(0.001, t);
  gain.gain.linearRampToValueAtTime(volume * 0.38, t + 0.012);
  gain.gain.exponentialRampToValueAtTime(0.001, t + d);
  gain.connect(bus);
  s.start(t);
  s.stop(t + d);
}
export function silence() {
  rumble(false);
  if (ac) {
    ac.close().catch(() => {});
    ac = null;
    bus = null;
    times = {};
  }
}
~~~~~

### 文件 src/balance.js

~~~~~js
import { clamp } from "./render.js";
export const dt = 1 / 60;
export function reset(seed) {
  return {
    seed,
    t: 0,
    angle: 0,
    v: 0,
    input: 0,
    acc: 0,
    jerk: 0,
    com: 0,
    base: 0.17,
    fatigue: 0,
    friction: 1,
    cupWeight: 0.32,
    recovery: 0,
    risk: 0,
    max: 0,
    saves: 0,
    danger: false,
  };
}
export function step(g, target, force) {
  let h = dt,
    t = (g.t += h);
  g.jerk = (force - g.acc) / h;
  g.acc = force;
  g.input += (target - g.input) * 0.15;
  let a = g.angle,
    r = Math.abs(a),
    v = g.v;
  g.fatigue = t / 120;
  g.com = 0.88 * Math.sin(a) - 0.01 * g.cupWeight;
  g.base = 0.16 + 0.045 * clamp((r - 0.28) * 6, 0, 1);
  g.recovery = -clamp(g.com / g.base) * (0.89 - g.fatigue * 0.44) * g.friction;
  let torque =
    4.2 * Math.sin(a) +
    g.recovery -
    2.21 * v +
    force +
    Math.sin(2.8 * t) * 0.065 -
    0.08 * g.cupWeight +
    g.input * 3.9 * g.friction * (1 - 0.18 * g.fatigue);
  if (t < 3) torque -= a * 3;
  g.v = clamp(v + h * torque, -2, 2);
  g.angle += g.v * h;
  g.max = Math.max(g.max, Math.abs(g.angle));
  if (r > 0.32) g.danger = true;
  if (g.danger && r < 0.13) {
    g.saves++;
    g.danger = false;
  }
  g.risk = Math.max(
    0,
    g.risk +
      h *
        (r > 0.52 && Math.abs(g.com) > g.base && v * a > 0
          ? 1 + Math.abs(v)
          : -2),
  );
  return g.risk > 0.24 || r > 0.77;
}
export function controls(el, active) {
  let id = null,
    x0 = 0,
    last = 0,
    val = 0,
    key = 0;
  function begin(i, x) {
    if (id !== null || !active()) return;
    id = i;
    x0 = last = x;
    val = 0;
  }
  function move(i, x) {
    if (id !== i) return;
    let max = Math.min(98, innerWidth * 0.23);
    if (x < 9 || x > innerWidth - 9) x0 = x - clamp((x - x0) / max) * max;
    if ((x - last) * (x - x0) < 0) x0 += (x - x0) * 0.08;
    last = x;
    x0 = x - clamp((x - x0) / max) * max;
    let d = x - x0;
    val =
      Math.sign(d) * Math.pow(Math.max(0, (Math.abs(d) - 4) / (max - 4)), 1.18);
  }
  function up(i) {
    if (i === id) {
      id = null;
      val = 0;
    }
  }
  if (window.PointerEvent) {
    el.onpointerdown = (e) => {
      begin(e.pointerId, e.clientX);
      if (id === e.pointerId && el.setPointerCapture) el.setPointerCapture(id);
    };
    el.onpointermove = (e) => move(e.pointerId, e.clientX);
    el.onpointerup =
      el.onpointercancel =
      el.onlostpointercapture =
        (e) => up(e.pointerId);
  } else {
    for (let [type, fn] of [
      ["start", begin],
      ["move", move],
      ["end", up],
      ["cancel", up],
    ])
      el.addEventListener(
        "touch" + type,
        (e) => {
          e.preventDefault();
          for (let i = 0; i < e.changedTouches.length; i++) {
            let t = e.changedTouches[i];
            fn(t.identifier, t.clientX);
          }
        },
        { passive: false },
      );
  }
  function dir(e) {
    return /^(ArrowLeft|KeyA)$/.test(e.code)
      ? -1
      : /^(ArrowRight|KeyD)$/.test(e.code)
        ? 1
        : 0;
  }
  window.onkeydown = (e) => {
    if (active() && dir(e)) key = dir(e);
  };
  window.onkeyup = (e) => {
    if (key === dir(e)) key = 0;
  };
  return {
    read: () => key || val,
    clear() {
      up(id);
      key = 0;
    },
  };
}
~~~~~

### 文件 src/compat.js

~~~~~js
import { world } from "./ragdoll.js";
export function flat(canvas, people, props) {
  let c = canvas.getContext("2d");
  return {
    dispose() {},
    draw(travel) {
      let w = canvas.width,
        h = canvas.height,
        k = Math.min(w * 0.65, h * 0.32);
      c.setTransform(1, 0, 0, 1, 0, 0);
      c.fillStyle = "#d1dbde";
      c.fillRect(0, 0, w, h);
      c.fillStyle = "#374d66";
      c.fillRect(0, h * 0.56, w, h);
      for (let s of [-1, 1]) {
        let x = s < 0 ? 0 : w * 0.71;
        c.fillStyle = "#233857";
        c.fillRect(x, h * 0.26, w * 0.29, h * 0.28);
        c.fillStyle = "#7498bb";
        c.fillRect(x + (travel % 1) * w * 0.24, h * 0.26, w * 0.044, h * 0.28);
      }
      function xy(p) {
        let r = k / (1 - p.z * 0.28);
        return [w / 2 + p.x * r, h * 0.49 + (0.95 - p.y) * r];
      }
      function circle(p, r, col) {
        c.beginPath();
        c.fillStyle = col;
        c.arc(...xy(p), (r * k) / (1 - p.z * 0.28), 0, 6.29);
        c.fill();
      }
      for (let i = 8; i >= 0; i--) {
        let a = people[i],
          pts = a.pts.map((p, j) => world(a, j)),
          skin = "#ffbd94";
        c.lineCap = "round";
        for (let js of [
          [7, 6, 5, 11, 12, 13],
          [0, 3],
          [10, 9, 8, 14, 15, 16],
        ]) {
          c.strokeStyle =
            js[0] == 7
              ? "#202a41"
              : i
                ? ["#48aba7", "#ef6747", "#f9b741"][i % 3]
                : "#fff";
          c.lineWidth = ((js[0] == 0 ? 0.3 : 0.117) * k) / (1 - a.z * 0.28);
          c.beginPath();
          js.forEach((j) => c.lineTo(...xy(pts[j])));
          c.stroke();
        }
        let p = pts[4];
        circle(p, 0.16, skin);
        circle(pts[10], 0.064, skin);
        circle(pts[16], 0.064, skin);
        let [x, y] = xy(p),
          r = (0.16 * k) / (1 - a.z * 0.28);
        c.fillStyle = "#1e2536";
        c.beginPath();
        c.arc(x, y - r * 0.2, r, Math.PI, 6.29);
        c.fill();
        for (let s of [-1, 1])
          c.fillRect(x + r * s * 0.4, y, r * 0.17, r * 0.23);
      }
      circle(props.cup.position, 0.079, "#cf591f");
      for (let d of props.drops)
        if (d.m.visible) circle(d.m.position, 0.022, "#7a3617");
    },
  };
}
~~~~~

### 文件 src/crowd.js

~~~~~js
import { person } from "./person.js";
import { clamp } from "./render.js";
import { stand } from "./motion.js";
export function crowd() {
  return [
    [0, 0, 1, 0xffffff, 0x384257, 0x191b2b, 0xffbb8c, 0],
    [-0.64, -0.32, 0.94, 0xf46652, 0x344568, 0x44273a, 0xffc597, 2],
    [0.65, -0.31, 1.024, 0xc3b29b, 0x554962, 0x3a3031, 0xe89b68, 0],
    [-0.83, -0.91, 1.05, 0x148785, 0x292840, 0x2b1e2b, 0xdf9763, 3],
    [0.86, -0.93, 0.92, 0xffae28, 0x203d68, 0x512d25, 0xffbb98, 3],
    [-0.48, -1.72, 0.9, 0xc85386, 0x393357, 0x301a2b, 0xfca076, 1],
    [0.54, -2.22, 1.07, 0x214472, 0x30304a, 0x271e2c, 0xffbb92, 0],
    [-1.28, -2.83, 0.97, 0xd5e2ce, 0x43618a, 0x4a261d, 0xf7ac79, 2],
    [0.62, -4.08, 0.97, 0x61a66c, 0x304554, 0x432227, 0xe49060, 0],
  ].map((args, i) => {
    let a = person(i, ...args);
    a.base.rotation.y = i == 7 ? 1.47 : -Math.sign(a.x) * (0.18 + i * 0.042);
    return a;
  });
}
export function react(a, g, t, quality, frame) {
  let i = a.id,
    s = Math.sign(a.x),
    near = i <= 2,
    threat = near ? clamp((g.angle * s - 0.09) * 2.9, 0, 1) : 0;
  let walk =
    near && i == 2
      ? 0.145 *
        clamp(Math.sin((g.t - 20) * 0.77), 0, 1) *
        (g.t >= 20 && g.t <= 24 ? 1 : 0)
      : 0;
  a.offset += ((threat * 0.101 - walk) * s - a.offset) * 0.084;
  a.base.position.x = a.x + a.offset;
  let alert = Math.max(a.hit || 0, threat);
  a.state =
    a.hit > 0.55
      ? "Colliding"
      : a.hit > 0
        ? "Recovering"
        : alert > 0.86
          ? "Bracing"
          : alert > 0.55
            ? "Avoiding"
            : alert > 0.35
              ? "Concerned"
              : Math.abs(g.angle) > 0.16
                ? "Observing"
                : "Idle";
  a.hit = Math.max(0, (a.hit || 0) - 0.019);
  if (i > 4 && frame % (quality === 0 ? 4 : 2)) return;
  a.angle =
    0.037 * Math.sin(2 * t + i * 2) +
    g.acc * (0.061 + 0.005 * i) +
    alert * s * 0.22;
  stand(a, t, a.angle, 0, alert);
}
~~~~~

### 文件 src/face.js

~~~~~js
// Brow cant, jaw opening, gaze height and head pitch for the ten acting beats
const poses = [
  [0.08, 0.14, 0, 0.05],
  [-0.12, 0.11, 0, 0],
  [0.44, 0.32, 0.001, -0.035],
  [-0.4, 0.91, 0.005, -0.11],
  [-0.16, 0.36, 0, 0.025],
  [0.34, 0.51, -0.005, 0.1],
  [-0.48, 1.36, 0.004, -0.09],
  [-0.61, 1.63, 0.008, -0.14],
  [0.29, 0.22, -0.006, 0.15],
  [-0.1, 0.32, 0, -0.055],
];
export function act(a, g, state) {
  let r = Math.abs(g.angle),
    v = Math.abs(g.v);
  let i = a.rag
    ? a.rag.age > 1.18
      ? 8
      : 7
    : state == "win"
      ? 9
      : r > 0.49
        ? 6
        : r > 0.33
          ? 5
          : v > 0.51
            ? 3
            : r > 0.18
              ? 4
              : Math.abs(g.acc) > 0.34
                ? 2
                : g.t > 2 && g.t < 4
                  ? 1
                  : 0;
  a.expression = i;
  let vals = a.face || (a.face = poses[0].slice());
  for (let j = 0; j < 4; j++) vals[j] += (poses[i][j] - vals[j]) * 0.13;
  a.mouth.scale.y = vals[1];
  a.mouth.rotation.z = i === 8 ? 0.31 : 0;
  a.b[4].rotation.x += vals[3];
  a.eyes.forEach((e, j) => {
    a.brows[j].rotation.z += (j ? 1 : -1) * vals[0] * 0.75;
    a.pupils[j].position.y += vals[2];
  });
}
~~~~~

### 文件 src/level.js

~~~~~js
import { clamp, camera, V } from "./render.js";
export const metroLevel = {
  duration: 30,
  events: [
    [3, 2.7, 0.41, "列车加速"],
    [6, 3.65, -0.95, "前方转弯"],
    [10, 2.55, 1.83, "注意刹车"],
    [14.8, 2.4, -1.41, "连续弯道"],
    [17.45, 2.34, 1.54, "向右晃动"],
    [20.6, 2.4, -1.12, "乘客靠近"],
    [25.2, 3.31, 2.04, "进站急刹"],
  ],
};
export function train(g, sound) {
  let force = 0,
    t = g.t;
  g.warn = "";
  for (let [start, len, power, title] of metroLevel.events) {
    let u = (t - start) / len;
    if (t > start - 0.83 && t < start + 0.74) {
      g.warn = title + (power > 0 ? "  →" : "  ←");
      if (g.last != title) {
        sound(Math.abs(power) > 1.6 ? "brake" : "rail", 0.7);
        g.last = title;
      }
    }
    if (u >= 0 && u < 1) force += power * Math.sin(u * Math.PI);
  }
  return force + (t > 15 && t < 20 ? 0.11 * Math.sin(5 * t + g.seed) : 0);
}
export function view(g, phase, t, ratio, dt) {
  let f = clamp((g.elapsed || 0) * 2.8, 0, 1),
    dir = g.side || 0;
  let y = 1.317 + 0.31 * f,
    z = 3.16 + f * 0.45 + 0.22 * Math.abs(g.angle),
    x = 0.024 * g.acc - dir * 0.51 * f;
  camera.position.set(clamp(x, -0.64, 0.64), y, z);
  camera.fov = Math.max(
    53 + 11 * Math.abs(g.angle) + 7 * f,
    Math.atan(0.218 / ratio) * 114.59,
  );
  camera.aspect = ratio;
  camera.updateProjectionMatrix();
  camera.lookAt(0.75 * g.angle + dir * f * 0.21, 0.95 - 0.33 * f, 0);
}
~~~~~

### 文件 src/main.js

~~~~~js
import { renderer, V, clamp, root, camera } from "./render.js";
import { act } from "./face.js";
import { metro } from "./train.js";
import { crowd, react } from "./crowd.js";
import { stand } from "./motion.js";
import { pose } from "./person.js";
import { dt, controls, reset, step } from "./balance.js";
import { collide, fall, simulate, world } from "./ragdoll.js";
import { props } from "./props.js";
import { train, view } from "./level.js";
import { wake, sound, rumble, mute, silence } from "./audio.js";
import { load, save, safe } from "./platform.js";
import { $, panel, result } from "./ui.js";
import { flat } from "./compat.js";
let canvas = $("game"),
  car = metro(),
  people = crowd(),
  hero = people[0],
  stuff = props(people),
  feet = new Float32Array(30),
  gpu,
  g,
  state = "home",
  previous,
  best = { time: 0, stars: 0 },
  seed,
  clock = 0,
  frame = 0,
  quality = 1,
  travel = 0,
  lag = 0,
  last = 0,
  first = true,
  perf,
  testing = false;
function rng() {
  seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
  return seed / 4294967296;
}
function resize() {
  let d = Math.min(
    devicePixelRatio || 1,
    [0.8, 1.25, 1.5][quality],
    Math.sqrt(1900000 / (innerWidth * innerHeight)),
  );
  canvas.width = Math.round(innerWidth * d);
  canvas.height = Math.round(innerHeight * d);
  safe();
}
function init() {
  try {
    gpu = renderer(canvas);
  } catch (e) {
    console.warn(e.message);
  }
  if (!gpu) {
    let next = canvas.cloneNode();
    canvas.parentNode.replaceChild(next, canvas);
    canvas = next;
    gpu = flat(canvas, people, stuff);
  }
  resize();
}
init();
let input = controls(canvas, () => state === "play");
function record() {
  $("record").textContent =
    "最佳成绩　" + (best.time ? best.time.toFixed(2) + " 秒" : "—");
}
load().then((b) => {
  if (b && b.time > best.time && b.time <= 30 && b.stars >= 0 && b.stars <= 3) {
    best = b;
    record();
  }
});
function begin(play, initial) {
  input.clear();
  lag = 0;
  clock = 0;
  frame = 0;
  travel = 0;
  last = 0;
  seed = initial || Date.now() >>> 0;
  g = Object.assign(reset(seed), {
    left: 1,
    dropped: 0,
    fallen: 0,
    elapsed: 0,
    swing: 0,
    sv: 0,
    tip: first,
  });
  if (play) first = false;
  for (let a of people) {
    Object.assign(a, {
      face: null,
      rag: null,
      hit: 0,
      shock: 0,
      offset: 0,
      angle: 0,
      fear: 0,
      look: 0,
      blink: 1 + rng() * 3,
      threshold: rng() < 0.26 ? 99 : 2.45 + 6 * rng(),
    });
    a.base.position.x = a.x;
    stand(a, 0, 0, 0);
  }
  stuff.reset();
  state = play ? "play" : "home";
  $("home").hidden = play;
  $("hud").hidden = !play;
  $("overlay").hidden = true;
  $("tip").textContent = "";
  $("warn").textContent = "";
  if (play) {
    silence();
    wake();
    sound("click");
    rumble(true);
  } else silence();
}
function finish() {
  state = "result";
  rumble(false);
  input.clear();
  $("hud").hidden = true;
  g.stars =
    g.t < 30 ? 0 : g.left >= 0.9 && !g.fallen ? 3 : g.left >= 0.5 ? 2 : 1;
  if (g.t > best.time || g.stars > best.stars) {
    best = { time: g.t, stars: g.stars };
    save(best).then((ok) => {
      if (!ok && state === "result")
        $("stats").insertAdjacentHTML(
          "beforeend",
          "<small>成绩仅本次有效</small>",
        );
    });
    record();
  }
  sound(g.t == 30 ? "win" : "lose");
  result(g, best, () => begin(true));
}
function pause() {
  if (!["play", "fall", "win"].includes(state)) return;
  previous = state;
  state = "paused";
  input.clear();
  rumble(false);
  panel("中场休息", "列车等你，站稳再出发。", "继续挑战", () => {
    wake();
    state = previous;
    last = 0;
    rumble(state == "play");
    $("overlay").hidden = true;
  });
}
$("start").onclick = () => begin(true);
$("pause").onclick = pause;
$("back").onclick = () => begin(false);
$("audio").onclick = () => {
  wake();
  let m = mute();
  $("waves").setAttribute(
    "d",
    m ? "M16 9L22 15M16 15L22 9" : "M16 9Q19 12 16 15M19 6Q25 12 19 18",
  );
  $("audio").setAttribute("aria-label", m ? "开启声音" : "静音");
};
$("help").onclick = () =>
  panel(
    "怎么站稳？",
    "按住画面，向倾倒的反方向滑动。<br>滑得越远，用力越大。<br>站直前稍微松手，别矫枉过正！<br><br>坚持 30 秒到站，保住咖啡可多得星。",
    "知道了",
    () => {
      $("overlay").hidden = true;
    },
    false,
  );
canvas.addEventListener("click", () => {
  if (state == "fall" && g.elapsed > 0.3) finish();
});
document.addEventListener("visibilitychange", () => {
  if (document.hidden) pause();
  last = 0;
});
window.onblur = pause;
window.onresize = () => {
  resize();
  draw();
};
window.onpagehide = (e) => {
  pause();
  if (!e.persisted) {
    if (gpu) gpu.dispose();
    silence();
  }
};
canvas.addEventListener("webglcontextlost", (e) => {
  e.preventDefault();
  pause();
  gpu = null;
  setTimeout(() => {
    if (!gpu) {
      let copy = document.createElement("canvas");
      copy.style.pointerEvents = "none";
      canvas.parentNode.insertBefore(copy, canvas);
      canvas.style.opacity = 0;
      copy.width = canvas.width;
      copy.height = canvas.height;
      gpu = flat(copy, people, stuff);
    }
  }, 2400);
});
canvas.addEventListener("webglcontextrestored", () => {
  if (!gpu) init();
});
function tick(target) {
  clock += dt;
  frame++;
  if (state == "play") {
    let prev = g.danger;
    if (step(g, target, train(g, sound))) {
      state = "fall";
      g.side = Math.sign(g.angle);
      g.elapsed = 0;
      fall(hero, g.side * (1.35 + Math.abs(g.v) * 0.87), -0.38 - rng() * 0.57);
      sound("gasp");
      rumble(false);
    } else if (g.t >= 29.99999) {
      g.t = 30;
      state = "win";
      g.elapsed = 0;
      sound("door");
      rumble(false);
    }
    if (!prev && g.danger) {
      sound("shirt");
      sound("step");
    }
    if (frame % 91 == 0) sound("rail", 0.19);
    if (Math.abs(g.jerk) > 1.3 && frame % 37 == 0) sound("ring", 0.23);
  } else if (state == "home") {
    g.angle = 0.041 * Math.sin(clock * 1.8);
    g.acc = 0.21 * Math.cos(clock * 1.8);
  } else if (state == "win") {
    g.angle *= 0.94;
    g.v *= 0.9;
    g.acc *= 0.9;
    g.elapsed += dt;
    if (frame % 60 == 23) sound("open");
  } else if (state == "fall") {
    g.elapsed += dt;
    g.acc *= 0.96;
  } else return;
  travel += dt * clamp((30 - g.t) / 4, 0, 1) * 5;
  g.sv += dt * (g.acc * 4 - g.swing * 19 - g.sv * 3.3);
  g.swing += dt * g.sv;
  car(g.swing, state == "win" ? clamp(g.elapsed, 0, 1) : 0);
  if (!hero.rag) stand(hero, clock, g.angle, g.v);
  for (let a of people) if (a.id && !a.rag) react(a, g, clock, quality, frame);
  if (hero.rag) {
    for (let a of people) if (a.rag) simulate(a);
    collide(
      people,
      rng,
      (a) => {
        g.fallen++;
        sound("crowd");
      },
      () => sound("case"),
    );
  }
  for (let a of people) {
    let r = a.id ? a.angle : g.angle,
      f = Math.abs(r);
    let mood = a.rag
      ? a.rag.age > 1.2
        ? 0.23
        : 1
      : a.id
        ? Math.max(a.hit, Math.abs(g.angle) * 0.53)
        : state == "win"
          ? 0
          : clamp(
              f * 1.74 + Math.abs(g.v) * 0.36 + Math.abs(g.acc) * 0.07,
              0,
              1,
            );
    let down =
      !a.id && Math.abs(g.wave || 0) > 0.13
        ? 0.34
        : a.id == 1 && !a.hit
          ? 0.36
          : 0.025;
    pose(
      a,
      dt,
      clock,
      r,
      a.id ? 0 : g.v,
      mood,
      a.id
        ? a.state == "Idle"
          ? 0.32 * Math.sin(clock + a.id)
          : -Math.sign(a.x)
        : down > 0.1
          ? -0.99
          : clamp(r * 2.2 + 0.32 * Math.sin(clock * 1.6)),
      down,
    );
    if (!a.id) act(a, g, state);
    let p = world(a, 0);
    feet.set([p.x, p.z, 0.58], a.id * 3);
  }
  let foot = world(hero, 7);
  feet.set([foot.x, foot.z, 0.41], 27);
  stuff.update(g, rng, sound, quality);
  if (Math.abs(g.wave) > 0.16 && frame % 28 == 0) sound("swish", 0.26);
  if (
    (state == "fall" && g.elapsed > 2.17) ||
    (state == "win" && g.elapsed > 1.27)
  )
    finish();
}
function draw(custom) {
  if (!gpu) return;
  if (!custom) view(g, state, clock, innerWidth / innerHeight, dt);
  perf = gpu.draw(travel, clamp((g.t - 26) / 4, 0, 1), feet, quality);
  $("clock").textContent = (30 - g.t).toFixed(1);
  $("warn").textContent = state == "play" ? g.warn || "" : "";
  $("tip").textContent =
    state == "fall"
      ? "轻触跳过"
      : state == "play" && g.tip && g.t < 3
        ? "←　左右滑动，保持平衡　→"
        : "";
}
let ms = 0,
  count = 0;
function loop(now) {
  requestAnimationFrame(loop);
  if (testing || document.hidden || !gpu) return;
  if (state == "result" || state == "paused") {
    last = 0;
    return;
  }
  let delta = last ? Math.min(0.5, (now - last) / 1000) : dt;
  last = now;
  lag += delta * (state == "fall" && g.elapsed < 0.43 ? 0.41 : 1);
  while (lag >= dt) {
    lag -= dt;
    tick(input.read());
  }
  draw();
  ms += delta * 1000;
  if (++count >= (ms > 1200 ? 12 : 54)) {
    let next = clamp(
      quality + (ms / count > 39 ? -1 : ms / count < 19 ? 1 : 0),
      0,
      2,
    );
    if (next != quality) {
      quality = next;
      resize();
    }
    ms = count = 0;
  }
}
begin(false);
tick(0);
draw();
$("start").disabled = false;
$("start").textContent = "开始挑战";
requestAnimationFrame(loop);
if (TEST)
  window.lab = {
    people,
    stuff,
    begin,
    tick,
    draw,
    camera,
    low() {
      quality = 0;
      resize();
      draw();
    },
    get data() {
      return { g, state, perf, quality };
    },
    stop() {
      testing = true;
    },
    input,
  };
~~~~~

### 文件 src/motion.js

~~~~~js
import { clamp, V } from "./render.js";
const { sin, cos, abs, sqrt } = Math;
export function stand(a, t, r, v, alert = 0) {
  let p = a.pts,
    id = a.id,
    seated = id == 7,
    side = Math.sign(a.x),
    stress = clamp((abs(r) - 0.08) * 2.2, 0, 1),
    lift = stress * stress,
    breath = sin(t * 2.8 + id) * 0.006;
  let x = 0.68 * sin(r) + 0.013 * sin(t * 2 + id),
    y = 0.891 - 0.43 * (1 - cos(r)) - 0.09 * lift + breath,
    z = 0.018 * sin(t * 1.9 + id) + 0.025 * v;
  if (seated) {
    x = 0;
    y = 0.56;
    z = 0;
  }
  p[0].set(x, y, z);
  for (let i = 1; i < 5; i++) {
    let len = [0, 0.155, 0.091, 0.267, 0.188][i],
      u = r * [0, 0.82, 1.08, 1.29, 0.73][i];
    p[i]
      .copy(p[i - 1])
      .add(V(len * sin(u), len * cos(u), i == 4 ? 0.02 : 0.006 * v));
  }
  for (let j of [5, 11]) {
    let s = j == 5 ? -1 : 1,
      step = lift * Math.max(0, sin(t * 18 + s * 1.57));
    p[j].set(x + s * 0.09, y - 0.016, z);
    p[j + 2].set(
      s * (0.156 + 0.058 * lift),
      0.095 + step * 0.055,
      seated ? 0.47 : s * 0.035 + step * 0.064,
    );
    let knee = p[j + 1].lerpVectors(p[j], p[j + 2], 0.5);
    knee.z += sqrt(
      Math.max(0.002, 0.404 ** 2 - p[j].distanceToSquared(p[j + 2]) * 0.25),
    );
    if (seated) knee.set(x + 0.1 * s, 0.49, 0.419);
    let shoulder = p[j + 3].copy(p[3]);
    shoulder.x += s * 0.192 * cos(r);
    shoulder.y -= 0.085 + s * 0.192 * sin(r) + 0.016 * cos(t * 2 + s + id);
    let reach =
      alert * 1.28 +
      stress * (s > 0 ? 1.91 : 0.46) +
      0.17 +
      0.056 * sin(2 * t + s + id);
    let flex = 0.34 + stress * 0.53;
    if ((!id && s < 0) || (id == 1 && s < 0)) flex = 1.98 + stress * 0.22;
    if (id == 8 && s == 1) reach = 2.6;
    if (seated) flex = 1.54;
    let elbow = p[j + 4]
      .copy(shoulder)
      .add(V(s * 0.297 * sin(reach), -0.297 * cos(reach), 0.033));
    let hand = p[j + 5]
      .copy(elbow)
      .add(
        V(
          s * (0.058 * sin(reach) - 0.022 - (!id && s < 0 ? 0.13 * stress : 0)),
          -0.277 * cos(flex) * cos(reach),
          0.277 * sin(flex),
        ),
      );
    if (stress + alert > 0.2 && s > 0)
      hand.lerp(
        elbow.clone().add(V(0.265 * sin(reach), -0.27 * cos(reach), 0.06)),
        clamp(stress + alert, 0, 1),
      );
    if (id == 1 && s < 0) hand.set(x - 0.068, 1.222, 0.303);
    if (id == 8 && s == 1) hand.set(0.29, 1.79, 0.04);
    hand.sub(elbow).setLength(0.277).add(elbow);
  }
}
~~~~~

### 文件 src/person.js

~~~~~js
import { joint, V, loft, oval, box, ring, rod, Y, clamp } from "./render.js";
const ink = 0x201c2a,
  white = 0xf4f6fa,
  tieBlue = 0x1559b2;
// id 0 pelvis, 1 waist, 2 chest, 3 neck, 4 head. Each side has hip,knee,ankle,shoulder,elbow,palm.
export function person(id, x, z, size, shirt, pants, hair, skin, style) {
  let base = joint();
  base.batch = true;
  base.position.set(x, 0, z);
  base.scale.setScalar(size);
  base.bound = V(x, 0.96, z);
  let hero = !id,
    n = hero ? 20 : id < 3 ? 10 : 7,
    b = Array.from({ length: 17 }, () => joint(base));
  let hip = b[0],
    waist = b[1],
    chest = b[2],
    head = b[4],
    eyes = [],
    brows = [],
    pupils = [];
  oval(hip, pants, 0, -0.023, 0, 0.181, 0.123, 0.123, n);
  loft(
    waist,
    shirt,
    [
      [-0.135, 0.156],
      [-0.1, 0.166],
      [-0.075, 0.168],
      [0, 0.164],
      [0.074, 0.159],
      [0.16, 0.168],
      [0.203, 0.156],
    ],
    0.714,
    n,
  );
  rod(hip, ink, 0, 0.022, 0, 0.172, 0.05).scale.z = 0.123;
  box(hip, 0xced6d4, 0, 0.02, 0.126, 0.069, 0.04, 0.009, 1);
  loft(
    chest,
    shirt,
    [
      [-0.05, 0.161],
      [0.01, 0.165],
      [0.128, 0.196],
      [0.204, 0.203],
      [0.24, 0.164],
      [0.263, 0.075],
    ],
    0.665,
    n,
  );
  rod(b[3], skin, 0, 0.02, 0, 0.071, 0.146);
  let tie = joint(chest, 0.005, 0.215, 0.151),
    badge = joint(chest, 0.105, 0.125, 0.118);
  if (hero || id == 6 || id == 2) {
    for (let s of [-1, 1])
      box(
        chest,
        white,
        0.058 * s,
        0.227,
        0.101,
        0.081,
        0.094,
        0.034,
      ).rotation.z = 0.56 * s;
    oval(chest, hero ? tieBlue : 0x972644, 0, 0.21, 0.134, 0.033, 0.035, 0.027);
    loft(
      tie,
      hero ? tieBlue : 0xa33632,
      [
        [-0.408, 0.001],
        [-0.37, 0.045],
        [-0.095, 0.029],
        [0, 0.018],
      ],
      0.24,
    );
    for (let i = 0; i < 4; i++)
      oval(
        chest,
        0xa9bed2,
        0.025,
        0.13 - 0.052 * i,
        0.132 - 0.006 * i,
        0.007,
        0.007,
        0.004,
        6,
      );
  }
  if (hero) {
    box(badge, 0x60778f, 0, -0.056, 0, 0.083, 0.116, 0.012);
    box(badge, white, 0, -0.06, 0.01, 0.071, 0.09, 0.006);
    box(badge, tieBlue, 0, -0.033, 0.015, 0.07, 0.019, 0.005);
    oval(badge, 0xe69270, 0, -0.066, 0.017, 0.014, 0.014, 0.006, 6);
    box(badge, ink, 0, -0.091, 0.016, 0.041, 0.005, 0.005);
  }
  let cheek = 0xe28b71;
  head.scale.x = 1 + 0.07 * Math.sin(id * 5);
  loft(
    head,
    skin,
    [
      [-0.158, 0],
      [-0.15, 0.061],
      [-0.128, 0.098],
      [-0.086, 0.127],
      [-0.018, 0.147],
      [0.065, 0.15],
      [0.117, 0.129],
      [0.153, 0.077],
      [0.16, 0],
    ],
    0.946,
    n + 4,
  );
  oval(head, hair, 0, 0.079, -0.024, 0.164, 0.129, 0.15, n);
  oval(head, hair, 0, 0.02, -0.084, 0.152, 0.141, 0.086, n);
  for (let i = -3; i <= 3; i++) {
    let t = i * 0.038;
    let a = oval(
      head,
      hair,
      t,
      0.14 - 0.025 * Math.abs(i) + 0.012 * Math.sin(i * 3.7 + id),
      0.091 - 0.006 * i * i,
      0.049,
      0.073 + 0.014 * Math.cos(i + id),
      0.055,
      hero ? 12 : 7,
    );
    a.rotation.z = style == 2 ? -0.2 * i : -0.67 + 0.15 * Math.sin(i);
  }
  if (style == 1) oval(head, hair, 0, 0.148, -0.14, 0.092, 0.091, 0.086);
  if (style == 2) oval(head, hair, 0, -0.07, -0.09, 0.18, 0.225, 0.127);
  if (style == 3) oval(head, shirt, 0, 0.135, 0.086, 0.18, 0.041, 0.16);
  for (let s of [-1, 1]) {
    oval(head, skin, s * 0.145, -0.026, 0, 0.04, 0.055, 0.031, n);
    oval(head, cheek, s * 0.155, -0.025, 0.022, 0.019, 0.034, 0.011, 8);
    oval(
      head,
      hair,
      s * 0.137,
      0.057,
      0.033,
      0.023,
      0.084,
      0.047,
      8,
    ).rotation.x = -0.15;
    let e = joint(head, s * 0.062, -0.014, 0.122);
    e.rotation.y = 0.32 * s;
    eyes.push(e);
    oval(
      head,
      0xbe786a,
      s * 0.063,
      -0.044,
      0.118,
      0.039,
      0.01,
      0.009,
      8,
    ).rotation.y = 0.4 * s;
    oval(e, ink, 0, 0.004, 0, 0.041, 0.035, 0.014, n);
    oval(e, 0xfffaf4, 0, 0, 0.002, 0.041, 0.034, 0.016, n);
    let pupil = joint(e, 0, 0, 0.015);
    pupils.push(pupil);
    oval(pupil, 0x321f20, 0, 0, 0, 0.019, 0.026, 0.009, n);
    oval(pupil, 0x100f1a, 0, 0, 0.006, 0.012, 0.019, 0.006, 8);
    oval(pupil, white, -0.006, 0.009, 0.012, 0.005, 0.006, 0.003, 6, 2);
    let br = joint(head, s * 0.063, 0.036, 0.133);
    br.rotation.y = 0.36 * s;
    brows.push(br);
    oval(br, hair, 0, 0, 0, 0.047, 0.011, 0.009, 8);
    if (id == 2 || id == 4 || id == 6)
      ring(head, ink, s * 0.064, -0.015, 0.147, 0.05, 0.005);
    let j = s < 0 ? 5 : 11;
    loft(
      b[j],
      pants,
      [
        [-0.037, 0.051],
        [0.033, 0.073],
        [0.25, 0.084],
        [0.38, 0.094],
        [0.435, 0.07],
      ],
      1,
      n,
    );
    loft(
      b[j + 1],
      pants,
      [
        [-0.019, 0.061],
        [0.05, 0.069],
        [0.199, 0.071],
        [0.36, 0.069],
        [0.435, 0.056],
      ],
      1,
      n,
    );
    oval(b[j + 2], ink, 0, -0.028, 0.052, 0.08, 0.064, 0.155, n);
    oval(b[j + 2], 0x10101a, 0, -0.065, 0.058, 0.083, 0.03, 0.153, 10);
    oval(b[j + 2], 0x403340, 0, 0.001, 0.071, 0.07, 0.036, 0.07, 8);
    oval(b[j + 3], shirt, 0, 0.004, 0, 0.075, 0.066, 0.078, n);
    loft(
      b[j + 4],
      shirt,
      [
        [-0.042, 0.042],
        [0, 0.061],
        [0.17, 0.069],
        [0.277, 0.074],
        [0.32, 0.045],
      ],
      0.99,
      n,
    );
    loft(
      b[j + 5],
      shirt,
      [
        [0.023, 0.051],
        [0.083, 0.05],
        [0.216, 0.062],
        [0.281, 0.06],
        [0.309, 0.046],
      ],
      1,
      n,
    );
    rod(b[j + 5], hero ? 0xdce4f1 : shirt, 0, 0.055, 0, 0.056, 0.055);
    if (hero && s > 0) {
      rod(b[j + 5], ink, 0, 0.01, 0, 0.049, 0.033);
      oval(b[j + 5], 0x78bbd0, 0.04, 0.011, 0.023, 0.023, 0.026, 0.022, 10, 1);
    }
    let palm = joint(base);
    b.push(palm);
    oval(palm, skin, 0, -0.034, 0, 0.043, 0.064, 0.048, n);
    oval(
      palm,
      skin,
      -s * 0.03,
      -0.031,
      0.037,
      0.024,
      0.048,
      0.021,
      8,
    ).rotation.z = -s * 0.45;
    if (hero)
      for (let k = 0; k < 4; k++)
        oval(
          palm,
          skin,
          0,
          -0.084 + 0.006 * Math.abs(k - 1),
          0.033 - k * 0.021,
          0.025,
          0.041,
          0.013,
          8,
        );
  }
  oval(head, skin, 0, -0.04, 0.134, 0.024, 0.044, 0.021, n);
  oval(head, 0xf59a73, 0, -0.056, 0.148, 0.029, 0.02, 0.021, n);
  let mouth = joint(head, 0, -0.101, 0.11);
  oval(mouth, 0x54232a, 0, 0, 0, 0.039, 0.022, 0.012, n);
  oval(mouth, 0xe66b68, 0, -0.011, 0.009, 0.023, 0.009, 0.005, 8);
  let pts = Array.from({ length: 17 }, () => V());
  return {
    id,
    x,
    z,
    size,
    base,
    b,
    eyes,
    brows,
    pupils,
    mouth,
    tie,
    badge,
    pts,
    look: 0,
    fear: 0,
    blink: 1 + id * 0.37,
    state: "Idle",
    offset: 0,
  };
}
const axis = V();
export function pose(a, dt, t, angle, velocity, mood, gaze, down) {
  let { b, pts: p } = a;
  for (let i = 0; i < 17; i++) b[i].position.copy(p[i]);
  function point(i, j) {
    b[i].quaternion.setFromUnitVectors(
      Y,
      axis.subVectors(p[j], p[i]).normalize(),
    );
  }
  point(0, 1);
  point(1, 2);
  point(2, 3);
  point(3, 4);
  for (let j of [5, 11]) {
    point(j + 1, j);
    b[j].quaternion.copy(b[j + 1].quaternion);
    b[j].position.copy(p[j + 1]);
    b[j + 1].position.copy(p[j + 2]);
    b[j + 1].quaternion.setFromUnitVectors(
      Y,
      axis.subVectors(p[j + 1], p[j + 2]).normalize(),
    );
    point(j + 4, j + 3);
    point(j + 5, j + 4);
    let palm = b[j == 5 ? 17 : 18];
    palm.position.copy(p[j + 5]);
    palm.quaternion.copy(b[j + 5].quaternion);
    palm.rotateX(0.23);
    b[j + 2].rotation.set(
      a.rag ? b[j + 1].rotation.x * 0.35 : 0,
      j == 5 ? -0.14 : 0.14,
      a.rag ? b[j + 1].rotation.z * 0.6 : 0,
    );
  }
  a.fear += (mood - a.fear) * Math.min(1, dt * 10);
  a.look += (gaze - a.look) * Math.min(1, dt * 6);
  let f = a.fear;
  b[4].rotation.set(
    down + 0.026 * Math.sin(2 * t),
    a.look * 0.4,
    a.rag ? b[3].rotation.z * 0.77 : -angle * 0.52 + velocity * 0.13,
    "ZXY",
  );
  a.blink -= dt;
  if (a.blink < 0) a.blink = 2.4 + 1.3 * Math.sin(t * 42 + a.id);
  a.eyes.forEach((e, i) => {
    e.scale.y = a.blink < 0.105 ? 0.08 : 0.71 + f * 0.58;
    a.pupils[i].position.x = 0.014 * a.look;
    a.pupils[i].position.y = -down * 0.021;
    a.pupils[i].scale.setScalar(1 - 0.36 * f);
    let br = a.brows[i];
    br.position.y = 0.029 + 0.031 * f + (i ? 0.008 : 0) * Math.cos(t * 2);
    br.rotation.z = (i ? 1 : -1) * (-0.09 - 0.36 * f + 0.35 * Math.sin(f * 5));
  });
  a.mouth.rotation.z = 0.12 * Math.cos(t * 1.7);
  a.mouth.scale.set(1 - 0.31 * f, 0.24 + 1.34 * f * f, 1);
  a.mouth.position.x = 0.013 * Math.sin(t * 1.8);
  a.tie.rotation.set(
    -0.055 - 0.12 * Math.abs(velocity),
    0,
    clamp(angle * 0.8 - velocity * 0.34 + 0.07 * Math.sin(t * 4)),
  );
  a.badge.position.z = 0.138;
  a.badge.rotation.z = angle * 0.66 - 0.43 * velocity;
}
~~~~~

### 文件 src/platform.js

~~~~~js
let key = "stay-v01",
  sdk,
  version = 0;
export async function load() {
  try {
    if (!XHS) return JSON.parse(localStorage.getItem(key));
    let x = window.xhs;
    if (!x || !x.miniTool) return;
    sdk = x.miniTool;
    let opts = x.launchOptions;
    if ((!opts || !opts.miniToolEnv) && sdk.getLaunchOptions)
      opts = await sdk.getLaunchOptions();
    if (!opts || !opts.miniToolEnv) return;
    version = Math.floor(opts.miniToolEnv.buildVersion / 1000);
    safe();
    if (version >= 9460 && sdk.getStorage) {
      let r = await sdk.getStorage({ key });
      if (r.errMsg === "getStorage:ok") return JSON.parse(r.data);
    }
  } catch (e) {}
}
export async function safe() {
  try {
    if (version >= 9490 && sdk.getWindowInfo) {
      let r = await sdk.getWindowInfo(),
        top = r.safeArea ? r.safeArea.top : 0;
      for (let k of Object.keys(r.menuButtons || {})) {
        let b = r.menuButtons[k];
        if (b) top = Math.max(top, b.bottom || 0);
      }
      if (top) document.body.style.setProperty("--top", top + 6 + "px");
    }
  } catch (e) {}
}
export async function save(best) {
  try {
    let data = JSON.stringify(best);
    if (!XHS) {
      localStorage.setItem(key, data);
      return true;
    }
    if (version >= 9460 && sdk.setStorage)
      return (await sdk.setStorage({ key, data })).errMsg === "setStorage:ok";
  } catch (e) {}
  return false;
}
~~~~~

### 文件 src/props.js

~~~~~js
import { V, joint, rod, box, oval, ring, clamp } from "./render.js";
import { world } from "./ragdoll.js";
import { dt } from "./balance.js";
const brown = 0x783414,
  cream = 0xfff2cd,
  dark = 0x292434;
export function props(people) {
  let root = joint();
  root.batch = true;
  let objects = [];
  function item(owner, node, r, mass, name, x = 0, y = 0, z = 0) {
    let mesh = joint(root);
    objects.push({
      owner: people[owner],
      node,
      r,
      mass,
      name,
      offset: V(x, y, z),
      mesh,
      v: V(),
      spin: V(),
      prev: V(),
    });
    return mesh;
  }
  let cup = item(0, 10, 0.091, 0.32, "cup", -0.038, 0.015, 0.067);
  rod(cup, cream, 0, -0.011, 0, 0.071, 0.158, 5, 0.05);
  ring(cup, cream, 0, 0.074, 0, 0.069, 0.008).rotation.x = 1.571;
  rod(cup, 0xe36928, 0, 0, 0, 0.067, 0.083, 0, 0.059);
  oval(cup, cream, 0, 0, 0.064, 0.024, 0.025, 0.004, 10);
  let lid = item(0, 10, 0.068, 0.015, "lid");
  ring(lid, dark, 0, 0, 0, 0.072, 0.008).rotation.x = 1.571;
  let liquid = joint(root);
  rod(liquid, brown, 0, 0, 0, 0.067, 0.008);
  let phone = item(1, 10, 0.078, 0.18, "phone", 0.012, 0.066, 0.028);
  box(phone, 0x253446, 0, 0, 0, 0.093, 0.167, 0.019);
  box(phone, 0x68cddc, 0, 0, 0.011, 0.082, 0.146, 0.006, 2);
  let bag = item(2, 16, 0.154, 2.3, "case", 0, -0.178, 0);
  box(bag, 0x662f23, 0, 0, 0, 0.326, 0.224, 0.115);
  box(bag, 0xc08550, 0, 0.03, 0.058, 0.33, 0.018, 0.012);
  ring(bag, dark, 0, 0.128, 0, 0.054, 0.012);
  let ear = item(3, 4, 0.117, 0.2, "ear");
  ring(ear, dark, 0, 0.025, 0, 0.174, 0.02);
  for (let s of [-1, 1])
    oval(ear, 0xfaae36, s * 0.17, 0, 0, 0.046, 0.068, 0.066);
  let pack = item(4, 2, 0.21, 1.4, "pack", 0, 0, -0.14);
  oval(pack, 0x295a82, 0, 0, 0, 0.218, 0.267, 0.136);
  let shopping = item(5, 10, 0.17, 0.9, "bag", 0, -0.18, 0);
  box(shopping, 0xf6b657, 0, 0, 0, 0.26, 0.3, 0.157);
  ring(shopping, cream, 0, 0.16, 0, 0.067, 0.009);
  rod(item(6, 10, 0.11, 0.38, "bottle"), 0x50b9c6, 0, 0, 0, 0.049, 0.22);
  box(item(7, 10, 0.14, 0.08, "paper"), 0xdbe0db, 0, 0, 0, 0.31, 0.24, 0.01);
  let badge = item(0, 2, 0.065, 0.04, "badge");
  box(badge, cream, 0, 0, 0, 0.09, 0.118, 0.011);
  box(badge, 0x227dc2, 0, 0.033, 0.007, 0.089, 0.025, 0.01);
  let drops = Array.from({ length: 52 }, () => ({ m: ovalBone(), v: V() })),
    stains = Array.from({ length: 26 }, () => {
      let m = joint(root);
      oval(m, 0x60301b, 0, 0, 0, 1, 0.002, 0.68, 9);
      return m;
    });
  function ovalBone() {
    let m = joint(root);
    oval(m, 0xa24614, 0, 0, 0, 0.021, 0.041, 0.021, 6);
    return m;
  }
  let wave, rate, level, idx, splash, cupTilt, tiltV;
  function reset() {
    wave = rate = idx = splash = cupTilt = tiltV = 0;
    level = 1;
    for (let o of objects) {
      o.free = o.sleep = o.ready = false;
      o.mesh.visible = o.name != "badge";
      o.mesh.rotation.set(0, 0, 0);
      o.v.setScalar(0);
      o.spin.setScalar(0);
    }
    for (let d of drops) d.m.visible = false;
    for (let m of stains) m.visible = false;
    people[0].badge.visible = true;
  }
  function update(g, rng, sound, quality) {
    let h = people[0],
      fall = h.rag,
      ground = false;
    for (let o of objects) {
      let { mesh: m, owner: a, v, r, name } = o,
        p = m.position;
      if (
        (!o.free && a.rag && a.rag.age > 0.058 && name != "ear") ||
        (!o.free && a.rag && a.rag.age > 0.26)
      ) {
        o.free = true;
        g.dropped++;
        m.visible = true;
        if (name == "badge") h.badge.visible = false;
        v.clampLength(0, 4);
        v.y += 1 + rng();
        o.spin.set(rng() * 8, 2, (rng() - 0.5) * 13);
      }
      if (o.free) {
        if (o.sleep) continue;
        v.y -= 9.81 * dt;
        v.multiplyScalar(0.996);
        p.addScaledVector(v, dt);
        m.rotation.x += dt * o.spin.x;
        m.rotation.z += dt * o.spin.z;
        for (let i of ["x", "z"])
          if (Math.abs(p[i]) > (i == "x" ? 1.33 : 6)) {
            p[i] = Math.sign(p[i]) * (i == "x" ? 1.33 : 6);
            v[i] *= -0.46;
          }
        for (let b of people) {
          if (b === a) continue;
          let head = world(b, 2),
            d = p.distanceTo(head);
          if (d < r + 0.18) {
            let n = p.clone().sub(head).normalize();
            p.addScaledVector(n, r + 0.18 - d);
            v.reflect(n).multiplyScalar(0.64);
            b.hit = 0.78;
          }
        }
        if (p.y <= r) {
          p.y = r;
          if (v.y < -0.7)
            sound(name, Math.min(1, -v.y * 0.18 * Math.sqrt(o.mass + 0.3)));
          v.y *= -0.35;
          v.x *= 0.79;
          v.z *= 0.79;
          o.spin.multiplyScalar(0.76);
          if (v.length() < 0.13) o.sleep = true;
          if (name == "cup") ground = true;
        }
      } else {
        o.prev.copy(p);
        p.copy(world(a, o.node)).add(o.offset);
        m.rotation.y = a.base.rotation.y;
        if (name == "badge") p.add(V(0.102, 0.063, 0.15));
        if (name == "cup") {
          tiltV +=
            ((-g.angle * 0.92 - 0.36 * g.v - cupTilt) * 56 - tiltV * 8) * dt;
          cupTilt += tiltV * dt;
          m.rotation.z = cupTilt;
        } else if (name == "lid") {
          p.set(0, 0.091, 0).applyQuaternion(cup.quaternion).add(cup.position);
          m.quaternion.copy(cup.quaternion);
        }
        if (o.ready) v.subVectors(p, o.prev).multiplyScalar(60);
        o.ready = true;
      }
    }
    rate +=
      (-wave * 61 -
        rate * 5 +
        g.acc * 11 +
        g.jerk * 0.48 +
        tiltV * 6 +
        (ground ? 40 : 0)) *
      dt;
    wave = clamp(wave + rate * dt, -0.7, 0.7);
    liquid.visible = level > 0;
    liquid.position
      .set(0, 0.077 - (1 - level) * 0.15, 0)
      .applyQuaternion(cup.quaternion)
      .add(cup.position);
    liquid.rotation.z = wave;
    liquid.scale.x = liquid.scale.z = 0.78 + 0.21 * level;
    let slope = wave - cup.rotation.z,
      excess = Math.abs(Math.sin(slope)) * 0.069 - (0.012 + 0.15 * (1 - level));
    if (objects[0].free) excess = Math.max(excess, 0.09);
    splash -= dt;
    if (excess > 0 && level > 0 && splash < 0) {
      splash = 0.023;
      let loss = Math.min(level, excess * 0.88);
      level -= loss;
      sound("splash", 0.33);
      let d = drops.find((d) => !d.m.visible);
      if (d) {
        d.m.visible = true;
        let sign = Math.sign(slope) || 1;
        d.m.position.copy(liquid.position);
        d.m.position.x += sign * 0.066;
        d.v
          .copy(objects[0].v)
          .multiplyScalar(0.63)
          .add(
            V(
              sign * (0.24 + rng() * 1.16),
              0.66 + rng() * 1.7,
              rng() * 1.6 - 0.91,
            ),
          );
        d.m.scale.setScalar(0.55 + rng() * 0.82);
      }
    }
    g.left = level;
    g.cupWeight = 0.082 + 0.238 * level;
    g.wave = wave;
    g.friction = 1;
    for (let d of drops)
      if (d.m.visible) {
        let p = d.m.position;
        d.v.y -= 9.81 * dt;
        p.addScaledVector(d.v, dt);
        d.m.rotation.z = -Math.atan2(d.v.x, d.v.y);
        if (Math.abs(p.x) > 1.45) {
          p.x = clamp(p.x, -1.44, 1.44);
          d.v.x *= -0.3;
        }
        for (let a of people)
          if (a.id && world(a, 2).distanceTo(p) < 0.28) {
            a.hit = 1;
            g.splashed = true;
            d.v.x *= 0.4;
          }
        if (p.y < 0.01) {
          let m = stains[idx++ % stains.length];
          m.visible = true;
          m.position.set(p.x, 0.004, p.z);
          m.scale.setScalar(0.075 + rng() * 0.138);
          d.m.visible = false;
          sound("wet", 0.18);
        }
      }
    for (let m of stains)
      if (
        m.visible &&
        Math.abs(m.position.z) < 0.16 &&
        Math.abs(Math.abs(m.position.x) - 0.16) < m.scale.x
      )
        g.friction = 0.69;
  }
  return { reset, update, cup, objects, drops, stains };
}
~~~~~

### 文件 src/ragdoll.js

~~~~~js
import { V, clamp } from "./render.js";
import { dt } from "./balance.js";
const links = [
  [0, 1],
  [1, 2],
  [2, 3],
  [3, 4],
  [0, 3],
  [0, 2],
  [1, 3],
  [2, 4],
  [8, 14],
  [5, 11],
  [8, 11],
  [14, 5],
];
for (let j of [5, 11])
  links.push(
    [j, 0],
    [j, 1],
    [j, j + 1],
    [j + 1, j + 2],
    [j + 3, 2],
    [j + 3, 3],
    [j + 3, j + 4],
    [j + 4, j + 5],
    [j, j + 3],
  );
export const world = (a, i) => a.base.localToWorld(a.pts[i].clone());
const radii = [
  0.15, 0.145, 0.16, 0.117, 0.181, 0.09, 0.09, 0.09, 0.09, 0.075, 0.067, 0.09,
  0.09, 0.09, 0.09, 0.075, 0.067,
];
export function fall(a, speed, back) {
  let q = a.pts.map((p, i) => {
    let pos = world(a, i);
    return {
      pos,
      prev: pos
        .clone()
        .sub(
          V(speed * (0.04 + pos.y * 0.69), 0, back * pos.y).multiplyScalar(dt),
        ),
      r: radii[i] * a.size,
    };
  });
  let constraints = links.map(([i, j]) => [
    i,
    j,
    q[i].pos.distanceTo(q[j].pos),
  ]);
  a.rag = { q, constraints, age: 0, still: 0, sleep: false };
  a.state = "Falling";
}
const delta = V(),
  velocity = V();
function solve(p, q, length, strength = 1) {
  delta.subVectors(p, q);
  let d = delta.length();
  if (d < 0.00001) return;
  delta.multiplyScalar(0.5 * strength * (1 - length / d));
  p.sub(delta);
  q.add(delta);
}
function wall(p, r) {
  p.x = clamp(p.x, r - 1.43, 1.43 - r);
  p.z = clamp(p.z, -11.6 + r, 3.7 - r);
  for (let s of [-1, 1]) {
    let x = p.x - s * 0.91,
      z = p.z + 1.05,
      d = Math.hypot(x, z);
    if (d < r + 0.03 && d > 0.00001) {
      p.x += x * ((r + 0.03) / d - 1);
      p.z += z * ((r + 0.03) / d - 1);
    }
  }
  if (Math.abs(p.x) > 1 - r && p.z < -0.97 && p.y < 0.48 + r) p.y = 0.48 + r;
  p.y = Math.max(p.y, r);
}
export function simulate(a) {
  let rag = a.rag,
    { q, constraints } = rag;
  if (rag.sleep) return;
  rag.age += dt;
  let energy = 0;
  for (let b of q) {
    let p = b.pos;
    velocity.subVectors(p, b.prev).multiplyScalar(0.991).clampLength(0, 0.113);
    if (p.y <= b.r + 0.002) {
      velocity.x *= 0.75;
      velocity.z *= 0.75;
      velocity.y = Math.max(0, -velocity.y * 0.12);
    }
    energy += velocity.lengthSq();
    b.prev.copy(p);
    p.add(velocity);
    p.y -= 9.81 * dt * dt;
  }
  for (let it = 0; it < 9; it++) {
    for (let [i, j, l] of constraints) solve(q[i].pos, q[j].pos, l);
    for (let j of [5, 11]) {
      for (let i of [j, j + 3]) {
        let l = i == j ? 0.49 : 0.256;
        if (q[i].pos.distanceTo(q[i + 2].pos) < l)
          solve(q[i].pos, q[i + 2].pos, l);
        let mid = q[i + 1].pos;
        let forward = delta
          .subVectors(q[4].pos, q[0].pos)
          .cross(velocity.subVectors(q[8].pos, q[14].pos))
          .normalize();
        let bend =
          velocity
            .lerpVectors(q[i].pos, q[i + 2].pos, 0.5)
            .sub(mid)
            .dot(forward) * (i == j ? 1 : -1);
        if (bend > 0.015)
          mid.addScaledVector(forward, (i == j ? 1 : -1) * bend * 0.46);
      }
    }
    for (let b of q) wall(b.pos, b.r);
  }
  for (let i = 0; i < 17; i++)
    a.pts[i].copy(a.base.worldToLocal(q[i].pos.clone()));
  rag.still = energy < 0.00012 ? rag.still + 1 : 0;
  rag.sleep = rag.still > 18;
}
export function collide(people, rng, onFall, onHit) {
  for (let a of people) {
    if (!a.rag || a.rag.sleep) continue;
    for (let other of people) {
      if (
        a === other ||
        (other.rag && a.id > other.id) ||
        Math.abs(a.z - other.z) > 2
      )
        continue;
      let impact = 0,
        s = Math.sign(other.x - a.x) || 1;
      for (let j of [0, 2, 4, 6, 12]) {
        let p = other.rag ? other.rag.q[j].pos : world(other, j);
        for (let i of [0, 2, 4, 8, 10, 14, 16]) {
          let b = a.rag.q[i],
            d = b.pos.distanceTo(p),
            r = b.r + radii[j] * other.size;
          if (d >= r || d < 0.0001) continue;
          let n = delta.subVectors(b.pos, p).normalize();
          impact = Math.max(
            impact,
            Math.max(0, -velocity.subVectors(b.pos, b.prev).dot(n) / dt) +
              (r - d) * 8,
          );
          b.pos.addScaledVector(n, (r - d) * (other.rag ? 0.45 : 0.8));
          if (other.rag) {
            p.addScaledVector(n, -(r - d) * 0.45);
            other.rag.sleep = false;
          }
        }
      }
      if (impact > 0.12 && !other.rag) {
        if (!other.hit) onHit(other, impact);
        other.hit = 1;
        other.shock = (other.shock || 0) * 0.72 + impact;
        if (other.id != 7 && other.id != 8 && other.shock > other.threshold) {
          fall(other, s * (1 + Math.min(1.7, impact)), -1 - rng() * 1.35);
          onFall(other);
        }
      }
    }
  }
}
~~~~~

### 文件 src/render.js

~~~~~js
import {
  Object3D,
  Matrix4,
  Vector3,
  PerspectiveCamera,
  BoxGeometry,
  SphereGeometry,
  CylinderGeometry,
  TorusGeometry,
  LatheGeometry,
  PlaneGeometry,
  Vector2,
  Color,
  Frustum,
  Sphere,
} from "./three.js";
export const V = (...a) => new Vector3(...a),
  root = new Object3D(),
  camera = new PerspectiveCamera(53, 1, 0.04, 36),
  Y = V(0, 1, 0),
  clamp = (x, l = -1, h = 1) => Math.min(h, Math.max(l, x));
const cache = new Map(),
  part = (p, x, y, z) => {
    let a = new Object3D();
    p.add(a);
    a.position.set(x, y, z);
    return a;
  };
export function joint(p = root, x = 0, y = 0, z = 0) {
  let a = part(p, x, y, z);
  a.bone = true;
  return a;
}
function shape(p, g, c, x, y, z, w, h, d, k = 0) {
  let a = part(p, x, y, z);
  a.scale.set(w, h, d);
  a.geo = g;
  a.color = new Color(c);
  a.kind = k;
  return a;
}
let cube = new BoxGeometry(),
  plane = new PlaneGeometry();
function reuse(key, fn) {
  if (!cache.has(key)) cache.set(key, fn());
  return cache.get(key);
}
export const box = (p, c, x, y, z, w, h, d, k) =>
    shape(p, cube, c, x, y, z, w, h, d, k),
  oval = (p, c, x, y, z, w, h, d, n = 10, k) =>
    shape(
      p,
      reuse(
        "s" + n,
        () => new SphereGeometry(1, n, Math.max(4, (n * 0.65) | 0)),
      ),
      c,
      x,
      y,
      z,
      w,
      h,
      d,
      k,
    ),
  rod = (p, c, x, y, z, r, h, k = 0, r2 = r) =>
    shape(
      p,
      reuse(
        "c" + r2 / r + "-" + k,
        () => new CylinderGeometry(1, r2 / r, 1, 12, 1, k === 5),
      ),
      c,
      x,
      y,
      z,
      r,
      h,
      r,
      k,
    ),
  ring = (p, c, x, y, z, r, t) =>
    shape(
      p,
      reuse("r" + t / r, () => new TorusGeometry(1, t / r, 6, 16)),
      c,
      x,
      y,
      z,
      r,
      r,
      r,
    ),
  loft = (p, c, profile, d = 1, n = 12) =>
    shape(
      p,
      reuse(
        "l" + profile + "_" + n,
        () =>
          new LatheGeometry(
            profile.map(([y, r]) => new Vector2(r, y)),
            n,
          ),
      ),
      c,
      0,
      0,
      0,
      1,
      1,
      d,
    );
let atlas =
  typeof document !== "undefined" ? document.createElement("canvas") : {};
atlas.width = atlas.height = 1024;
let ctx = atlas.getContext && atlas.getContext("2d"),
  row = 0;
export function sign(p, x, y, z, w, h, txt, bg, fg, ry = 0) {
  let i = row++;
  ctx.fillStyle = bg;
  ctx.fillRect(0, i * 128, 1024, 128);
  ctx.fillStyle = fg;
  ctx.font = "bold 84px sans-serif";
  ctx.textAlign = "center";
  ctx.fillText(txt, 512, i * 128 + 95, 980);
  let a = shape(p, plane, 0xffffff, x, y, z, w, h, 1, 10 + i);
  a.rotation.y = ry;
  return a;
}
const vs = `attribute vec3 p,n,c;attribute vec4 meta;uniform mat4 vp,b[26];varying vec3 N,P,C,T;
void main(){mat4 m=b[int(meta.x)];vec4 w=m*vec4(p,1.);P=w.xyz;N=mat3(m)*n;C=c;T=meta.yzw;gl_Position=w.w==0.?vec4(2.,2.,2.,1.):vp*w;}`;
const fs = `precision highp float;varying vec3 N,P,C,T;uniform vec3 eye;uniform float travel,arrive;uniform vec3 feet[10];uniform sampler2D atlas;
void main(){
 vec3 n=normalize(N),v=normalize(eye-P);float k=floor(T.x+.5);
 vec3 l=normalize(vec3(-.45,.85,.55));float f=dot(n,l);
 vec3 rgb=C*(vec3(.65,.66,.715)+vec3(.42,.39,.32)*max(f,0.)+.105*n.y+.07*n.z);
 float a=max(0.,1.-abs(dot(v,n)));float rim=a*a*a;
 float h=max(dot(n,normalize(v+l)),0.);h*=h;h*=h;h*=h;rgb+=vec3(.09,.14,.18)*rim+.048*h*h;
 if(k==1.)rgb=vec3(.31,.38,.45)+.5*pow(abs(n.x*.8+n.z*.6),10.)+.23*sin(n.x*8.+n.y*5.)+.14*rim;
 if(k==2.)rgb=C;
 if(k==3.){float b=mod(P.z+travel,5.);rgb=C+vec3(.33,.49,.61)*(1.-smoothstep(.06,.24,abs(b-2.)))*(.7+.3*arrive)+.1*rim+.13*arrive+.08*step(.94,fract(P.z*.53+P.y*.32));}
 if(k==4.){rgb*=.94+.1*fract(sin(dot(floor(P.xz*270.),vec2(27.1,77.4)))*421.);rgb+=vec3(.13,.13,.12)*exp(-8.*abs(abs(P.x)-.56));for(int i=0;i<10;i++){vec2 d=(P.xz-feet[i].xy)*vec2(1.,1.6);float t=max(0.,1.-dot(d,d)*5.);rgb*=1.-feet[i].z*t*t;}}
 if(k>=10.)rgb=texture2D(atlas,vec2(T.y,(k-10.+1.-T.z)/8.)).rgb;
 gl_FragColor=vec4(mix(rgb,vec3(.55,.67,.79),smoothstep(3.6,15.,length(eye-P))*.7),1.);}`;
export function renderer(canvas) {
  let gl = canvas.getContext("webgl", { alpha: false, antialias: false });
  if (!gl) return null;
  let prog = gl.createProgram();
  for (let [type, src] of [
    [gl.VERTEX_SHADER, vs],
    [gl.FRAGMENT_SHADER, fs],
  ]) {
    let s = gl.createShader(type);
    gl.shaderSource(s, src);
    gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS))
      throw Error(gl.getShaderInfoLog(s));
    gl.attachShader(prog, s);
    gl.deleteShader(s);
  }
  gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS))
    throw Error(gl.getProgramInfoLog(prog));
  gl.useProgram(prog);
  gl.enable(gl.DEPTH_TEST);
  gl.enable(gl.CULL_FACE);
  gl.clearColor(0.61, 0.71, 0.77, 1);
  let tex = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, tex);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, atlas);
  gl.generateMipmap(gl.TEXTURE_2D);
  let u = {},
    groups = [],
    data = new Float32Array(26 * 16),
    vp = new Matrix4(),
    fr = new Frustum();
  for (let key of ["vp", "b", "eye", "feet", "travel", "arrive", "atlas"])
    u[key] = gl.getUniformLocation(prog, key);
  let attrs = ["p", "n", "c", "meta"].map((k) => gl.getAttribLocation(prog, k));
  function upload(a, type) {
    let b = gl.createBuffer();
    gl.bindBuffer(type, b);
    gl.bufferData(type, a, gl.STATIC_DRAW);
    return b;
  }
  root.updateMatrixWorld(true);
  root.traverse((owner) => {
    if (!owner.batch) return;
    let bones = [],
      vertices = [],
      idx = [],
      lite = [];
    function flush() {
      if (idx.length)
        groups.push({
          owner,
          bones,
          v: upload(new Float32Array(vertices), gl.ARRAY_BUFFER),
          i: upload(new Uint16Array(idx), gl.ELEMENT_ARRAY_BUFFER),
          count: idx.length,
          lite: upload(new Uint16Array(lite), gl.ELEMENT_ARRAY_BUFFER),
          low: lite.length,
        });
      bones = [];
      vertices = [];
      idx = [];
      lite = [];
    }
    owner.traverse((a) => {
      if (!a.geo) return;
      let bone = a.parent;
      while (!bone.bone) bone = bone.parent;
      let g = a.geo;
      if (
        (bones.length == 26 && !bones.includes(bone)) ||
        vertices.length / 13 + g.attributes.position.count > 65535
      )
        flush();
      if (!bones.includes(bone)) bones.push(bone);
      let m = bone.matrixWorld.clone().invert().multiply(a.matrixWorld),
        off = vertices.length / 13,
        pt = V();
      for (let i of g.index.array) idx.push(i + off);
      // Coarser sphere grid for skin details and distant commuters.
      let columns = g.parameters.widthSegments,
        rows = g.parameters.heightSegments;
      if (
        g.type === "SphereGeometry" &&
        columns >= 7 &&
        owner.bound &&
        (owner.bound.z < 0 || columns >= 16)
      ) {
        let at = (i, j) => off + j * (columns + 1) + i;
        for (let j = 0; j < rows; j += 2)
          for (let i = 0; i < columns; i += 2) {
            let u = Math.min(i + 2, columns),
              v = Math.min(j + 2, rows);
            lite.push(
              at(u, j),
              at(i, j),
              at(u, v),
              at(i, j),
              at(i, v),
              at(u, v),
            );
          }
      } else if (g.type === "TorusGeometry") {
        let at = (i, j) => off + j * 17 + i;
        for (let j = 0; j < 6; j += 2)
          for (let i = 0; i < 16; i += 2)
            lite.push(
              at(i, j),
              at(i + 2, j),
              at(i, j + 2),
              at(i + 2, j),
              at(i + 2, j + 2),
              at(i, j + 2),
            );
      } else for (let i of g.index.array) lite.push(i + off);
      for (let i = 0; i < g.attributes.position.count; i++) {
        pt.fromBufferAttribute(g.attributes.position, i).applyMatrix4(m);
        vertices.push(pt.x, pt.y, pt.z);
        pt.fromBufferAttribute(g.attributes.normal, i).applyNormalMatrix(
          normal.getNormalMatrix(m),
        );
        vertices.push(
          pt.x,
          pt.y,
          pt.z,
          a.color.r,
          a.color.g,
          a.color.b,
          bones.indexOf(bone),
          a.kind,
          g.attributes.uv.getX(i),
          g.attributes.uv.getY(i),
        );
      }
    });
    flush();
  });
  root.traverse((a) => {
    if (a.geo) a.matrixAutoUpdate = false;
  });
  groups.sort((a, b) => Number(!!b.owner.bound) - Number(!!a.owner.bound));
  let sphere = new Sphere();
  return {
    dispose() {
      groups.forEach((g) => {
        gl.deleteBuffer(g.v);
        gl.deleteBuffer(g.i);
        gl.deleteBuffer(g.lite);
      });
      gl.deleteProgram(prog);
      gl.deleteTexture(tex);
    },
    draw(travel, arrive, feet, quality) {
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      root.updateMatrixWorld();
      camera.updateMatrixWorld();
      vp.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse);
      fr.setFromProjectionMatrix(vp);
      gl.uniformMatrix4fv(u.vp, false, vp.elements);
      gl.uniform3f(
        u.eye,
        camera.position.x,
        camera.position.y,
        camera.position.z,
      );
      gl.uniform1f(u.travel, travel);
      gl.uniform1f(u.arrive, arrive);
      gl.uniform3fv(u.feet, feet);
      let tris = 0,
        calls = 0;
      for (let g of groups) {
        if (
          g.owner.bound &&
          !fr.intersectsSphere(sphere.set(g.owner.bound, 1.3))
        )
          continue;
        g.bones.forEach((b, i) => {
          if (b.visible) b.matrixWorld.toArray(data, i * 16);
          else data.fill(0, i * 16, i * 16 + 16);
        });
        gl.uniformMatrix4fv(u.b, false, data);
        gl.bindBuffer(gl.ARRAY_BUFFER, g.v);
        let count = quality ? g.count : g.low;
        gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, quality ? g.i : g.lite);
        attrs.forEach((a, i) => {
          gl.enableVertexAttribArray(a);
          gl.vertexAttribPointer(
            a,
            i == 3 ? 4 : 3,
            gl.FLOAT,
            false,
            52,
            i * 12,
          );
        });
        gl.drawElements(gl.TRIANGLES, count, gl.UNSIGNED_SHORT, 0);
        calls++;
        tris += count / 3;
      }
      return { calls, tris };
    },
  };
}
import { Matrix3 } from "./three.js";
let normal = new Matrix3();
~~~~~

### 文件 src/three.js

~~~~~js
export { Object3D } from "three/src/core/Object3D.js";
export { PerspectiveCamera } from "three/src/cameras/PerspectiveCamera.js";
export { Matrix3 } from "three/src/math/Matrix3.js";
export { Matrix4 } from "three/src/math/Matrix4.js";
export { Color } from "three/src/math/Color.js";
export { Vector2 } from "three/src/math/Vector2.js";
export { Vector3 } from "three/src/math/Vector3.js";
export { Frustum } from "three/src/math/Frustum.js";
export { Sphere } from "three/src/math/Sphere.js";
export { BoxGeometry } from "three/src/geometries/BoxGeometry.js";
export { SphereGeometry } from "three/src/geometries/SphereGeometry.js";
export { CylinderGeometry } from "three/src/geometries/CylinderGeometry.js";
export { TorusGeometry } from "three/src/geometries/TorusGeometry.js";
export { LatheGeometry } from "three/src/geometries/LatheGeometry.js";
export { PlaneGeometry } from "three/src/geometries/PlaneGeometry.js";
~~~~~

### 文件 src/train.js

~~~~~js
import { joint, box, rod, ring, sign, oval } from "./render.js";
export function metro() {
  let a = joint(),
    handles = [],
    doors = [],
    milk = 0xe4e3db,
    navy = 0x243751,
    steel = 0xb3c2ca,
    light = 0xfff7d7,
    blue = 0x287fc1,
    gold = 0xffae24;
  a.batch = true;
  box(a, 0x475263, 0, -0.06, -4, 3.4, 0.12, 17, 4);
  box(a, milk, 0, 2.53, -4, 3.4, 0.1, 17);
  for (let i = -12; i <= 4; i += 2)
    box(a, 0x35475a, 0, 0.0002, i, 3.4, 0.001, 0.008);
  for (let s of [-1, 1]) {
    const x = s * 1.61;
    box(a, milk, x, 1.22, -4, 0.08, 2.52, 17);
    box(a, navy, s * 1.56, 0.11, -4, 0.08, 0.22, 17);
    box(a, 0xb7c4c7, s * 1.29, 2.33, -4, 0.75, 0.28, 17).rotation.z = -s * 0.24;
    box(a, navy, s * 0.76, 2.46, -4, 0.39, 0.08, 17);
    box(a, light, s * 0.76, 2.416, -4, 0.31, 0.02, 17, 2);
    for (let j = 0; j < 5; j++)
      box(a, 0x6c7982, s * (0.2 + j * 0.041), 2.478, -4, 0.022, 0.01, 17);
    rod(a, steel, s * 0.63, 2.13, -4, 0.026, 16, 1).rotation.x = Math.PI / 2;
    for (let z = -11; z < 3; z += 0.72) {
      let b = joint(a, s * 0.63, 2.13, z);
      handles.push(b);
      rod(b, navy, 0, -0.085, 0, 0.019, 0.17);
      ring(b, gold, 0, -0.225, 0, 0.071, 0.014).rotation.y = s * 0.32;
    }
    for (let z of [-10, -5, 0]) {
      rod(a, steel, s * 0.91, 1.2, z - 1.05, 0.026, 2.4, 1);
      rod(a, steel, s * 0.63, 2.29, z - 0.4, 0.021, 0.34, 1);
      box(a, navy, x * 0.969, 1.23, z, 0.035, 2.34, 1.87);
      for (let d of [-1, 1]) {
        let door = joint(a, s * 1.525, 0, z + d * 0.438);
        doors.push([door, d, door.position.z]);
        box(door, milk, 0, 1.11, 0, 0.045, 2.21, 0.852);
        box(door, navy, -s * 0.03, 1.43, 0, 0.022, 0.95, 0.65);
        box(door, 0x152941, -s * 0.045, 1.43, 0, 0.012, 0.89, 0.59, 3);
        box(door, gold, -s * 0.05, 0.83, 0, 0.01, 0.07, 0.84);
        for (let i = -3; i <= 3; i++)
          box(
            door,
            navy,
            -s * 0.061,
            0.83,
            i * 0.118,
            0.01,
            0.07,
            0.04,
          ).rotation.x = 0.44;
      }
      box(a, navy, s * 1.54, 1.46, z + 2.5, 0.09, 0.96, 2.58);
      box(a, 0x12263c, s * 1.48, 1.46, z + 2.5, 0.02, 0.9, 2.49, 3);
      box(a, steel, s * 1.31, 0.32, z + 2.5, 0.59, 0.17, 2.88, 1);
      for (let i = -2; i <= 2; i++) {
        let t = z + 2.5 + i * 0.56;
        oval(a, blue, s * 1.28, 0.427, t, 0.34, 0.075, 0.304, 8);
        oval(a, 0x317cc1, s * 1.51, 0.69, t, 0.085, 0.37, 0.305, 8).rotation.z =
          -s * 0.15;
      }
      box(a, 0x069a9b, s * 1.45, 2.13, z + 2.5, 0.03, 0.056, 2.61);
      for (let i = -4; i <= 4; i++)
        rod(
          a,
          light,
          s * 1.42,
          2.13,
          z + 2.5 + i * 0.28,
          0.04,
          0.02,
          2,
        ).rotation.z = 1.571;
    }
    sign(
      a,
      s * 1.42,
      2.09,
      -2.5,
      2.4,
      0.24,
      "01   云 港   ● ━━ ● ━━ ●   平 安 路",
      "#097d87",
      "white",
      -s * 1.571,
    );
    sign(
      a,
      s * 1.41,
      1.46,
      -3.18,
      1.01,
      0.35,
      s > 0 ? "早 八 加 油 ！" : "今天，慢一点。",
      s > 0 ? "#ffb128" : "#2165b9",
      "white",
      -s * 1.571,
    );
  }
  box(a, milk, 0, 1.2, -12, 3.3, 2.5, 0.12);
  box(a, navy, 0, 1.05, -11.9, 1.65, 2.16, 0.12);
  box(a, 0x638295, 0, 1.02, -11.82, 1.34, 2, 0.1);
  box(a, milk, 0, 2.32, -2.33, 1.8, 0.38, 0.12);
  sign(
    a,
    0,
    2.3,
    -2.25,
    1.68,
    0.25,
    "➜  下一站   平安路",
    "#112638",
    "#9affe1",
  );
  let lamp = joint(a);
  box(lamp, 0x63ffb5, 0, 2.14, -2.24, 1.65, 0.034, 0.05, 2);
  return (swing, open) => {
    handles.forEach(
      (b, i) => (b.rotation.z = swing * (1 + 0.09 * Math.sin(i))),
    );
    doors.forEach(([b, d, z]) => (b.position.z = z + d * 0.82 * open));
    lamp.visible = open > 0;
  };
}
~~~~~

### 文件 src/ui.js

~~~~~js
export const $ = (id) => document.getElementById(id);
export function panel(title, body, button, fn, back = true) {
  $("overlay").hidden = false;
  $("title").textContent = title;
  $("stats").innerHTML = body;
  $("primary").textContent = button;
  $("primary").onclick = fn;
  $("back").hidden = !back;
}
export function result(g, best, again) {
  let win = g.t >= 30,
    n = g.fallen,
    spill = Math.round(240 * (1 - g.left));
  let title =
    n >= 4
      ? "地铁清场大师"
      : n >= 2
        ? "人形多米诺"
        : g.t > 28
          ? "就差那么一点"
          : g.dropped >= 4
            ? "行走的灾难"
            : g.splashed
              ? "咖啡喷洒器"
              : g.saves >= 3
                ? "平衡系毕业生"
                : g.t > 24
                  ? "地铁不倒翁"
                  : g.t < 4
                    ? "下盘不太稳"
                    : n
                      ? "全车焦点"
                      : "谁动了我的重心";
  let rows = [
    ["坚持时间", g.t.toFixed(2) + " 秒"],
    ...(win
      ? [
          ["咖啡剩余", 240 - spill + " 毫升"],
          ["最大倾角", (g.max * 57.296).toFixed(1) + "°"],
          ["恢复平衡", g.saves + " 次"],
        ]
      : [
          ["撞倒乘客", n + " 人"],
          ["掉落物品", g.dropped + " 件"],
          ["洒出咖啡", spill + " 毫升"],
          [
            "虚拟损失",
            "¥ " + Math.round(spill * 0.1 + g.dropped * 12 + n * 35),
          ],
        ]),
    ["历史最佳", best.time.toFixed(2) + " 秒 " + "★".repeat(best.stars)],
  ];
  panel(
    win ? "安全抵达！" : "本次事故报告",
    "<em>" +
      (win ? "★".repeat(g.stars) + "☆".repeat(3 - g.stars) : title) +
      "</em>" +
      rows.map(([k, v]) => "<div>" + k + "<b>" + v + "</b></div>").join(""),
    "再来一次",
    again,
  );
}
~~~~~

### 文件 tests/artifact.js

~~~~~js
import { parse } from "acorn";
import { readFileSync, existsSync } from "node:fs";
import assert from "node:assert/strict";
for (let path of ["xhs/", "web/"]) {
  let read = (f) => readFileSync(path + f, "utf8");
  let js = read("app.js"),
    html = read("index.html"),
    css = read("style.css");
  parse(js, { ecmaVersion: 2017, sourceType: "script" });
  assert(
    !/(https?:\/\/|\bfetch\(|XMLHttpRequest|WebSocket|EventSource|RTCPeerConnection|navigator\.|new (Shared)?Worker|DeviceMotionEvent|DeviceOrientationEvent|requestFullscreen|\beval\(|new Function\(|WebAssembly|window\.(open|prompt)\(|location\.href|<iframe|<object|<form|<base|type="module"|\bon\w+=")/i.test(
      [html, js, css].join("\n"),
    ),
  );
  if (path === "xhs/")
    assert(!/localStorage|sessionStorage|indexedDB/.test(js));
  for (let m of html.matchAll(/(?:src|href)="([^"]+)"/g))
    assert(m[1].startsWith("./") && existsSync(path + m[1]));
  assert(
    html.includes('<script src="./app.js"></script>') &&
      !js.includes("window.lab="),
  );
  console.log(path, "ES2017 classic, local paths, API scan PASS");
}
~~~~~

### 文件 tests/capture.js

~~~~~js
import { open } from "./open.js";
let [p, b] = await open("dist", 2);
async function snap(name) {
  await p.screenshot({ path: "output/shots/" + name + ".png" });
}
try {
  await p.evaluate(() => lab.stop());
  await snap("01-home");
  await p.evaluate(() => {
    document.querySelector("main").hidden = true;
    lab.camera.position.set(0.07, 1.58, 1.33);
    lab.camera.lookAt(0, 1.43, 0);
    lab.draw(true);
  });
  await snap("02-portrait");
  await p.setViewportSize({ width: 844, height: 390 });
  await p.waitForTimeout(350);
  await p.evaluate(() => {
    lab.camera.aspect = 844 / 390;
    lab.camera.fov = 45;
    lab.camera.updateProjectionMatrix();
    lab.camera.position.set(0, 1.51, 3.64);
    lab.camera.lookAt(0, 1.12, -0.6);
    lab.draw(true);
  });
  await snap("03-metro");
  await p.setViewportSize({ width: 390, height: 844 });
  await p.waitForTimeout(350);
  await p.evaluate(() => {
    document.querySelector("main").hidden = false;
    lab.begin(true, 17);
  });
  for (let [i, n] of [
    [225, "04-play"],
    [268, "05-lean"],
    [293, "06-spill"],
    [327, "07-chain"],
    [450, "08-report"],
  ]) {
    console.log(
      n,
      await p.evaluate((i) => {
        while ((window.j || 0) < i) {
          window.j = (window.j || 0) + 1;
          lab.tick(j < 226 ? 0 : -1);
        }
        lab.draw();
        let { g, state } = lab.data;
        return [state, g.angle, g.fallen, g.elapsed, g.left];
      }, i),
    );
    await snap(n);
  }
  console.log(
    await p.evaluate(() => {
      lab.begin(true, 19);
      for (let i = 0; i < 1900; i++) {
        let { g } = lab.data;
        lab.tick(-g.angle * 2.3 - g.v * 0.46);
      }
      lab.draw();
      return lab.data;
    }),
  );
  await snap("09-win");
} finally {
  await b.close();
}
~~~~~

### 文件 tests/context.js

~~~~~js
import { open } from "./open.js";
import assert from "node:assert/strict";
let [p, b] = await open();
try {
  await p.evaluate(() => {
    lab.stop();
    lab.begin(true, 12);
    for (let i = 0; i < 110; i++) lab.tick(0);
    lab.draw();
    window.ext = document
      .querySelector("canvas")
      .getContext("webgl")
      .getExtension("WEBGL_lose_context");
    ext.loseContext();
  });
  await p.waitForFunction(() => lab.data.state === "paused");
  await p.evaluate(() => {
    document
      .querySelector("canvas")
      .addEventListener("webglcontextrestored", () => (window.restored = true));
    ext.restoreContext();
  });
  await p.waitForFunction(() => window.restored);
  await p.tap("#primary");
  let r = await p.evaluate(() => {
    lab.draw();
    return lab.data;
  });
  console.log(r.state, r.g.t, r.perf);
  assert(r.state === "play" && Math.abs(r.g.t - 110 / 60) < 0.01);
} finally {
  await b.close();
}
~~~~~

### 文件 tests/find.js

~~~~~js
import { open } from "./open.js";
let [p, b] = await open();
console.log(
  await p.evaluate(() => {
    lab.stop();
    let r = [];
    for (let seed = 1; seed < 45; seed++) {
      lab.begin(true, seed);
      for (let j = 1; j <= 327; j++) lab.tick(j < 226 ? 0 : -1);
      let { g } = lab.data;
      if (g.fallen >= 2) r.push([seed, g.fallen]);
    }
    return r;
  }),
);
await b.close();
~~~~~

### 文件 tests/look.js

~~~~~js
import { open } from "./open.js";
let [p, b] = await open();
try {
  await p.evaluate(() => lab.stop());
  await p.screenshot({ path: "checks/home.png" });
  console.log(
    await p.evaluate(() => {
      lab.begin(true, 12);
      for (let i = 0; i < 180; i++) lab.tick(0);
      lab.draw();
      return lab.data;
    }),
  );
  await p.screenshot({ path: "checks/play.png" });
  console.log(
    await p.evaluate(() => {
      let a = [];
      for (let i = 0; i < 20; i++) {
        lab.begin(true, i + 1);
        for (let j = 0; j < 220; j++) lab.tick(i % 2 ? 1 : -1);
        let { g } = lab.data;
        a.push([g.fallen, g.dropped, g.left]);
      }
      lab.draw();
      return a;
    }),
  );
} finally {
  await b.close();
}
~~~~~

### 文件 tests/movie.js

~~~~~js
import { open } from "./open.js";
let [p, b] = await open();
try {
  await p.evaluate(() => lab.stop());
  for (let i = 0; i < 110; i++) {
    await p.evaluate((i) => {
      if (i === 12) lab.begin(true, 17);
      for (
        let j = 0;
        j < (lab.data.state === "fall" && lab.data.g.elapsed < 0.43 ? 3 : 6);
        j++
      )
        lab.tick(i < 50 ? 0 : -1);
      lab.draw();
    }, i);
    await p.screenshot({
      type: "jpeg",
      quality: 88,
      path: "frames/" + String(i).padStart(3, "0") + ".jpg",
    });
  }
} finally {
  await b.close();
}
~~~~~

### 文件 tests/open.js

~~~~~js
import { chromium } from "playwright";
export async function open(dir = "dist", dpr = 1) {
  let b = await chromium.launch({
    executablePath: "/usr/bin/chromium",
    args: ["--enable-unsafe-swiftshader", "--no-sandbox"],
  });
  let p = await b.newPage({
    viewport: { width: 390, height: 844 },
    deviceScaleFactor: dpr,
    hasTouch: true,
  });
  p.on("pageerror", (e) => console.log("ERROR", e));
  p.on("console", (e) => {
    if (["error", "warning"].includes(e.type()))
      console.log(e.text().slice(0, 300));
  });
  p.on("request", (r) => {
    if (!r.url().startsWith("http://127.0.0.1:3123/"))
      console.log("REMOTE", r.url());
  });
  await p.goto("http://127.0.0.1:3123/" + dir + "/index.html");
  return [p, b];
}
~~~~~

### 文件 tests/perf.js

~~~~~js
import { open } from "./open.js";
let [p, b] = await open("web");
try {
  console.log(
    "RAF",
    await p.evaluate(async () => {
      let ts = [];
      for (let i = 0; i < 26; i++)
        ts.push(await new Promise(requestAnimationFrame));
      let a = ts
        .slice(1)
        .map((t, i) => t - ts[i])
        .sort((a, b) => a - b);
      return {
        frames: a.length,
        ms: ts[25] - ts[0],
        fps: 25000 / (ts[25] - ts[0]),
        median: a[12],
        p95: a[23],
        width: document.querySelector("canvas").width,
      };
    }),
  );
} finally {
  await b.close();
}
~~~~~

### 文件 tests/physics.js

~~~~~js
import { step, reset } from "../src/balance.js";
import { train } from "../src/level.js";
for (let mode = 0; mode < 4; mode++)
  for (let fps of [12, 30, 60, 120]) {
    let g = reset(1),
      acc = 0;
    outer: for (let i = 0; i < fps * 30; i++) {
      acc += 60 / fps;
      while (acc >= 1) {
        acc--;
        if (
          step(
            g,
            [0, -1, 1, -g.angle * 1.65 - g.v * 0.49][mode],
            train(g, () => {}),
          )
        )
          break outer;
      }
    }
    console.log(mode, fps, g.t, g.angle, g.max);
  }
~~~~~

### 文件 tests/smoke.js

~~~~~js
import { chromium } from "playwright";
import assert from "node:assert/strict";
let b = await chromium.launch({
  executablePath: "/usr/bin/chromium",
  args: ["--enable-unsafe-swiftshader"],
});
try {
  for (let name of ["web", "xhs", "fallback"]) {
    let p = await b.newPage({
      viewport: { width: 390, height: 844 },
      hasTouch: true,
    });
    let errors = [],
      requests = [];
    p.on("request", (r) => requests.push(r.url()));
    p.on("response", (r) => {
      if (r.status() >= 400) errors.push(r.url());
    });
    p.on("pageerror", (e) => errors.push(e.message));
    if (name === "fallback")
      await p.addInitScript(() => {
        let old = HTMLCanvasElement.prototype.getContext;
        HTMLCanvasElement.prototype.getContext = function (type, ...args) {
          return type === "webgl" ? null : old.call(this, type, ...args);
        };
      });
    let t = Date.now();
    await p.goto(
      "http://127.0.0.1:3123/" + (name === "xhs" ? name : "web") + "/",
    );
    await p.waitForSelector("#start:enabled");
    console.log(name, "ready ms", Date.now() - t);
    await p.tap("#start");
    await p.keyboard.down("ArrowRight");
    await p.waitForSelector("#overlay:not([hidden])", { timeout: 90000 });
    console.log(
      await p.locator("#title").innerText(),
      await p.locator("#stats").innerText(),
    );
    assert.equal(await p.locator("#title").innerText(), "本次事故报告");
    await p.keyboard.up("ArrowRight");
    await p.tap("#primary");
    assert(await p.isVisible("#hud"));
    await p.tap("#pause");
    await p.tap("#back");
    assert(await p.isVisible("#home"));
    console.log({ errors, requests });
    assert(
      errors.length === 0 &&
        requests.every((r) => r.startsWith("http://127.0.0.1:3123/")),
    );
    await p.close();
  }
} finally {
  await b.close();
}
~~~~~

### 文件 tests/verify.js

~~~~~js
import { open } from "./open.js";
import assert from "node:assert/strict";
let [p, b] = await open();
let errors = [];
p.on("pageerror", (e) => errors.push(e.message));
try {
  await p.evaluate(() => lab.stop());
  for (let [width, height] of [
    [375, 812],
    [390, 844],
    [393, 852],
    [402, 874],
    [430, 932],
    [360, 800],
    [412, 915],
    [844, 390],
  ]) {
    await p.setViewportSize({ width, height });
    await p.waitForTimeout(120);
    let r = await p.evaluate(() => {
      lab.draw();
      let box = document.querySelector("#start").getBoundingClientRect(),
        can = document.querySelector("canvas");
      return [
        can.width,
        can.height,
        box.right <= innerWidth && box.bottom <= innerHeight && box.left >= 0,
        lab.data.perf,
      ];
    });
    console.log(width, height, ...r);
    assert(r[2] && r[3].calls > 0);
  }
  await p.setViewportSize({ width: 390, height: 844 });
  console.log(
    "LOW",
    await p.evaluate(() => {
      lab.low();
      return lab.data.perf;
    }),
  );
  await p.tap("#start");
  let session = await p.context().newCDPSession(p);
  async function touch(type, x) {
    await session.send("Input.dispatchTouchEvent", {
      type,
      touchPoints: x ? [{ x, y: 590 }] : [],
    });
    await p.waitForTimeout(180);
  }
  await touch("touchStart", 190);
  await touch("touchMove", 305);
  await p.waitForFunction(() => lab.input.read() > 0.85);
  await touch("touchMove", 80);
  await p.waitForFunction(() => lab.input.read() < -0.85);
  await touch("touchEnd");
  await p.tap("#pause");
  assert.equal(await p.evaluate(() => lab.data.state), "paused");
  await p.tap("#primary");
  await p.tap("#audio");
  assert.equal(await p.getAttribute("#audio", "aria-label"), "开启声音");
  await p.evaluate(() => {
    Object.defineProperty(document, "hidden", {
      value: true,
      configurable: true,
    });
    document.dispatchEvent(new Event("visibilitychange"));
    delete document.hidden;
  });
  assert.equal(await p.evaluate(() => lab.data.state), "paused");
  await p.tap("#primary");
  console.log("touch pause mute hidden OK");
  let results = await p.evaluate(() => {
    let out = [];
    for (let i = 1; i <= 20; i++) {
      lab.begin(true, i);
      if (
        lab.data.g.dropped ||
        lab.stuff.stains.some((m) => m.visible) ||
        lab.people.some((a) => a.rag)
      )
        throw Error("reset");
      for (let j = 0; j < 210; j++) lab.tick(i % 2 ? -1 : 1);
      let { g, state } = lab.data;
      if (
        state !== "result" ||
        g.side !== (i % 2 ? -1 : 1) ||
        g.fallen !== lab.people.filter((a) => a.rag).length - 1 ||
        g.dropped !== lab.stuff.objects.filter((o) => o.free).length ||
        g.left !== 0 ||
        lab.people.some((a) => a.pts.some((p) => !Number.isFinite(p.length())))
      )
        throw Error("fall");
      out.push([g.side, g.fallen, g.dropped]);
    }
    lab.begin(true, 6);
    while (lab.data.state === "play") lab.tick(0);
    let idle = lab.data.g.t;
    lab.begin(true, 19);
    for (let j = 0; j < 1900; j++) {
      let { g } = lab.data;
      lab.tick(-g.angle * 2.3 - g.v * 0.46);
    }
    let { g } = lab.data;
    return {
      out,
      idle,
      time: g.t,
      stars: g.stars,
      saves: g.saves,
      left: g.left,
    };
  });
  assert(results.out.some((v) => v[1] >= 2));
  assert(results.idle < 30 && results.time === 30 && results.saves > 0);
  console.log(JSON.stringify(results));
  assert.equal(errors.length, 0);
  await p.tap("#primary");
  assert.equal(await p.evaluate(() => lab.data.state), "play");
  console.log("restart OK");
} finally {
  await b.close();
}
~~~~~

### 文件 tools/handoff.py

~~~~~py
from pathlib import Path
import re, zipfile
files=[Path(p) for p in ['package.json','package-lock.json','build.mjs','README.md','TEST-REPORT.md','XHS-AUDIT.md','ASSET-LICENSES.md']]
for d in ['public','src','tests','tools','evidence']:
    files+=sorted(f for f in Path(d).rglob('*') if f.is_file())
doc=Path('handoff-intro.md').read_text()
for f in files:
    data=f.read_text()
    assert data.endswith('\n') and '\n~~~~~\n' not in data
    doc+='\n### 文件 '+str(f)+'\n\n~~~~~'+f.suffix[1:]+'\n'+data+'~~~~~\n'
target=Path('AI-HANDOFF.md')
target.write_text(doc)
entries=re.findall(r'^### 文件 ([^\n]+)\n\n~~~~~\w*\n(.*?)^~~~~~$',target.read_text(),re.M|re.S)
assert len(entries)==len(files)
for filename,body in entries:
    assert Path(filename) in files and Path(filename).read_bytes()==body.encode()
print('Markdown round trip',len(entries),'files',target.stat().st_size,'bytes')
Path('output').mkdir(exist_ok=True)
with zipfile.ZipFile('output/STAY-UP-Source-v0.1.zip','w',zipfile.ZIP_DEFLATED,compresslevel=9) as z:
    for f in files+[target,Path('handoff-intro.md')]:z.write(f)
    for d in ['web','xhs','media']:
        for f in Path(d).rglob('*'):
            if f.is_file():z.write(f)
~~~~~

### 文件 tools/package.py

~~~~~py
from pathlib import Path
import zipfile
for folder,tag in [('web','Web'),('xhs','XHS')]:
    path=Path(folder)
    target=Path('output')/('STAY-UP-'+tag+'-v0.1.zip')
    target.parent.mkdir(exist_ok=True)
    with zipfile.ZipFile(target,'w',zipfile.ZIP_DEFLATED,compresslevel=9) as z:
        for f in sorted(path.rglob('*')):
            if f.is_file():z.write(f,f.relative_to(path))
    with zipfile.ZipFile(target) as z:
        assert z.testzip() is None and 'index.html' in z.namelist()
        print(target,target.stat().st_size,z.namelist())
~~~~~

### 文件 evidence/audit

~~~~~
PASS: 4 file(s), 0 warning(s)
PASS: 4 file(s), 0 warning(s)
output/STAY-UP-Web-v0.1.zip 45569 ['app.js', 'assets/train.svg', 'index.html', 'style.css']
output/STAY-UP-XHS-v0.1.zip 45711 ['app.js', 'assets/train.svg', 'index.html', 'style.css']
PASS: 4 file(s), 0 warning(s)
xhs/ ES2017 classic, local paths, API scan PASS
web/ ES2017 classic, local paths, API scan PASS
~~~~~

### 文件 evidence/cli

~~~~~

added 200 packages in 26s
CLI_VERSION_JSON:{"status":"installed","previousVersion":null,"version":"1.0.7","tag":"latest","policy":null,"env":"prod","command":"redapp"}
~~~~~

### 文件 evidence/context

~~~~~
[.WebGL-0x2aec001ed400]GL Driver Message (OpenGL, Performance, GL_CLOSE_PATH_NV, High): GPU stall due to ReadPixels
[.WebGL-0x2aec001ed400]GL Driver Message (OpenGL, Performance, GL_CLOSE_PATH_NV, High): GPU stall due to ReadPixels
[.WebGL-0x2aec001ed400]GL Driver Message (OpenGL, Performance, GL_CLOSE_PATH_NV, High): GPU stall due to ReadPixels
[.WebGL-0x2aec001ed400]GL Driver Message (OpenGL, Performance, GL_CLOSE_PATH_NV, High): GPU stall due to ReadPixels (this message will no longer repeat)
play 1.8333333333333317 { calls: 19, tris: 71738 }
~~~~~

### 文件 evidence/log

~~~~~
[.WebGL-0x39c4001f2600]GL Driver Message (OpenGL, Performance, GL_CLOSE_PATH_NV, High): GPU stall due to ReadPixels
[.WebGL-0x39c4001f2600]GL Driver Message (OpenGL, Performance, GL_CLOSE_PATH_NV, High): GPU stall due to ReadPixels
[.WebGL-0x39c4001f2600]GL Driver Message (OpenGL, Performance, GL_CLOSE_PATH_NV, High): GPU stall due to ReadPixels
[.WebGL-0x39c4001f2600]GL Driver Message (OpenGL, Performance, GL_CLOSE_PATH_NV, High): GPU stall due to ReadPixels (this message will no longer repeat)
04-play [ 'play', 0.02908915655751293, 0, 0, 1 ]
05-lean [ 'play', -0.420161095776147, 0, 0, 0.9747365045470745 ]
06-spill [
  'fall',
  -0.6762123882156309,
  1,
  0.2333333333333333,
  0.4135223035698371
]
07-chain [ 'fall', -0.6762123882156309, 2, 0.8000000000000008, 0 ]
08-report [ 'result', -0.6762123882156309, 3, 2.1833333333333305, 0 ]
{
  g: {
    seed: 19,
    t: 30,
    angle: -0.00006938115784180915,
    v: -0.000008134932262441505,
    input: 0.03009720723405175,
    acc: 0,
    jerk: 0,
    com: -0.009535540556585098,
    base: 0.16,
    fatigue: 0.24999999999999648,
    friction: 0.69,
    cupWeight: 0.2774278216666581,
    recovery: 0.03207517454721319,
    risk: 0,
    max: 0.35375894136386826,
    saves: 1,
    danger: false,
    left: 0.821125301120412,
    dropped: 0,
    fallen: 0,
    elapsed: 1.2833333333333337,
    swing: 0.0008238648207797846,
    sv: 0.0005470549606741728,
    tip: false,
    warn: '',
    wave: -0.0004389742084550126,
    last: '进站急刹',
    splashed: true,
    stars: 2
  },
  state: 'result',
  perf: { calls: 19, tris: 71738 },
  quality: 1
}
~~~~~

### 文件 evidence/perf2

~~~~~
[.WebGL-0xdc001e6000]GL Driver Message (OpenGL, Performance, GL_CLOSE_PATH_NV, High): GPU stall due to ReadPixels
[.WebGL-0xdc001e6000]GL Driver Message (OpenGL, Performance, GL_CLOSE_PATH_NV, High): GPU stall due to ReadPixels
[.WebGL-0xdc001e6000]GL Driver Message (OpenGL, Performance, GL_CLOSE_PATH_NV, High): GPU stall due to ReadPixels
[.WebGL-0xdc001e6000]GL Driver Message (OpenGL, Performance, GL_CLOSE_PATH_NV, High): GPU stall due to ReadPixels (this message will no longer repeat)
RAF {
  frames: 25,
  ms: 3966.4999999999995,
  fps: 6.302785831337452,
  median: 150,
  p95: 216.70000000000027,
  width: 312
}
~~~~~

### 文件 evidence/physics

~~~~~
0 12 9.883333333333404 -0.5960707151739099 0.5960707151739099
0 30 9.883333333333404 -0.5960707151739099 0.5960707151739099
0 60 9.883333333333404 -0.5960707151739099 0.5960707151739099
0 120 9.883333333333404 -0.5960707151739099 0.5960707151739099
1 12 0.8833333333333344 -0.6804761849513239 0.6804761849513239
1 30 0.8833333333333344 -0.6804761849513239 0.6804761849513239
1 60 0.8833333333333344 -0.6804761849513239 0.6804761849513239
1 120 0.8833333333333344 -0.6804761849513239 0.6804761849513239
2 12 0.8666666666666677 0.6722891837605511 0.6722891837605511
2 30 0.8666666666666677 0.6722891837605511 0.6722891837605511
2 60 0.8666666666666677 0.6722891837605511 0.6722891837605511
2 120 0.8666666666666677 0.6722891837605511 0.6722891837605511
3 12 29.999999999999577 -0.004772489541733507 0.39483377848068246
3 30 29.999999999999577 -0.004772489541733507 0.39483377848068246
3 60 29.999999999999577 -0.004772489541733507 0.39483377848068246
3 120 29.999999999999577 -0.004772489541733507 0.39483377848068246
~~~~~

### 文件 evidence/smokeFinal

~~~~~
web ready ms 3869
本次事故报告 人形多米诺
坚持时间
1.28 秒
撞倒乘客
2 人
掉落物品
5 件
洒出咖啡
240 毫升
虚拟损失
¥ 154
历史最佳
1.28 秒
{
  errors: [],
  requests: [
    'http://127.0.0.1:3123/web/',
    'http://127.0.0.1:3123/web/style.css',
    'http://127.0.0.1:3123/web/assets/train.svg',
    'http://127.0.0.1:3123/web/app.js',
    'http://127.0.0.1:3123/web/assets/train.svg',
    'http://127.0.0.1:3123/web/assets/train.svg'
  ]
}
xhs ready ms 3501
本次事故报告 人形多米诺
坚持时间
1.15 秒
撞倒乘客
2 人
掉落物品
5 件
洒出咖啡
240 毫升
虚拟损失
¥ 154
历史最佳
1.15 秒
成绩仅本次有效
{
  errors: [],
  requests: [
    'http://127.0.0.1:3123/xhs/',
    'http://127.0.0.1:3123/xhs/style.css',
    'http://127.0.0.1:3123/xhs/assets/train.svg',
    'http://127.0.0.1:3123/xhs/app.js',
    'http://127.0.0.1:3123/xhs/assets/train.svg',
    'http://127.0.0.1:3123/xhs/assets/train.svg'
  ]
}
fallback ready ms 865
本次事故报告 下盘不太稳
坚持时间
0.92 秒
撞倒乘客
0 人
掉落物品
3 件
洒出咖啡
240 毫升
虚拟损失
¥ 60
历史最佳
0.92 秒
{
  errors: [],
  requests: [
    'http://127.0.0.1:3123/web/',
    'http://127.0.0.1:3123/web/style.css',
    'http://127.0.0.1:3123/web/assets/train.svg',
    'http://127.0.0.1:3123/web/app.js',
    'http://127.0.0.1:3123/web/assets/train.svg',
    'http://127.0.0.1:3123/web/assets/train.svg'
  ]
}
~~~~~

### 文件 evidence/verify

~~~~~
[.WebGL-0x1d6c00409400]GL Driver Message (OpenGL, Performance, GL_CLOSE_PATH_NV, High): GPU stall due to ReadPixels
[.WebGL-0x1d6c00409400]GL Driver Message (OpenGL, Performance, GL_CLOSE_PATH_NV, High): GPU stall due to ReadPixels
[.WebGL-0x1d6c00409400]GL Driver Message (OpenGL, Performance, GL_CLOSE_PATH_NV, High): GPU stall due to ReadPixels
[.WebGL-0x1d6c00409400]GL Driver Message (OpenGL, Performance, GL_CLOSE_PATH_NV, High): GPU stall due to ReadPixels (this message will no longer repeat)
375 812 375 812 true { calls: 19, tris: 71738 }
390 844 390 844 true { calls: 19, tris: 71738 }
393 852 393 852 true { calls: 19, tris: 71738 }
402 874 402 874 true { calls: 19, tris: 71738 }
430 932 430 932 true { calls: 19, tris: 71738 }
360 800 360 800 true { calls: 19, tris: 71738 }
412 915 412 915 true { calls: 19, tris: 71738 }
844 390 844 390 true { calls: 19, tris: 71738 }
LOW { calls: 19, tris: 43808 }
touch pause mute hidden OK
{"out":[[-1,0,3],[1,2,5],[-1,0,3],[1,0,3],[-1,0,3],[1,0,3],[-1,0,3],[1,1,4],[-1,0,3],[1,0,3],[-1,0,3],[1,2,5],[-1,0,3],[1,2,5],[-1,0,3],[1,0,3],[-1,2,5],[1,0,3],[-1,4,7],[1,1,4]],"idle":6.883333333333314,"time":30,"stars":2,"saves":1,"left":0.821125301120412}
restart OK
~~~~~
