# Snow-video

生成苹果 Keynote 级 1080p 60fps macOS 风格 PC/Web 产品演示视频的可复用 Agent Skill（代码级复用零抖动 Remotion 组件库 + 受控设计系统 + 自动化像素 QA 门禁）。

## 快速安装

克隆至跨 Agent 通用技能目录即可通过 `/snow-video` 手动触发：

```bash
git clone https://github.com/Hunter-Hee/Snow-video.git ~/.agents/skills/snow-video
```

> 本 Skill 默认设置 `disable-model-invocation: true`（零常驻上下文消耗），需要制作演示视频时手动输入 `/snow-video` 唤起。

## 核心特性

- **三阶段防抢跑工作流**（详见 [`SKILL.md`](./SKILL.md)）：
  1. **Stage 1 — 取证与视觉提案（强制停顿）**：支持线上 URL / 本地源码 / 设计稿截图三入口 1:1 取证，先渲染 3–4 组「过场字 + 真实产品实机窗框」搭配对比图供人工拍板。
  2. **Stage 2 — 组装与自动化 QA 门禁**：直接拷贝 `resources/` 零抖动组件，强制跑通 TypeScript 校验与 Chromium 像素/DOM 质检（`0.0000%` 静止帧抖动、字体真实加载、统一单一光源、零阴影裁切、100% 光标命中）。
  3. **Stage 3 — 60fps 渲染与验片交付**：输出 1080p 60fps H.264 `crf=16` MP4（含预制拟真交互音效），抽帧听音验收后交付。
- **9 大可复用视觉与动效支柱**：字体（`SF Pro` + 非英文回退表）、同心圆角、8pt 网格与 3 档景别构图、23 套零抖动预制动画、浅/深双材质毛玻璃、AppKit 透明度层级、4 套统一光源阴影、4 套独立压印质感、9 舞台背景色 × 7 过场文字色受控配色池。

## 视觉图鉴与 60fps 含音效演示片

- 完整 9 大支柱静态图鉴：[`examples/CATALOG.md`](./examples/CATALOG.md)
- 22 秒 1080p 60fps 预制动画 + 交互音效演示片：[`examples/snow-video-presets-showcase-60fps.mp4`](./examples/snow-video-presets-showcase-60fps.mp4)

## 目录结构

```text
.
├── SKILL.md                  # 主工作流指令（手动 /snow-video 触发）
├── references/               # 按需披露参考规范（设计系统 / 三入口取证 / QA 门禁）
├── resources/                # 可直接拷贝复用的零抖动 Remotion 组件与令牌
├── scripts/                  # 共享字体缓存、音效合成、提案预览、自动化 QA、渲染脚本
└── examples/                 # 9 大支柱可视化对比图鉴 + 60fps 含音效演示片
```
