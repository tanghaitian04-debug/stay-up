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
