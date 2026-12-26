# AI 探索笔记

[English](README.md) · **中文**

一些 AI 模型的实测，和可以直接上手玩的 demo。每个 demo 都是静态网页，在浏览器里点开就能玩。

**在线浏览：<https://eternityspring.github.io/ai-explorations/>**（中文：[`?lang=zh`](https://eternityspring.github.io/ai-explorations/?lang=zh) · 英文：[`?lang=en`](https://eternityspring.github.io/ai-explorations/?lang=en)；不带参数时跟随浏览器语言）

## Demo 列表

<!-- evals:start -->
| Demo | 模型 |
|---|---|
| [两张立绘，用 Three.js 建成 3D](https://eternityspring.github.io/ai-explorations/threejs-character-build/) | Three.js r188, Google GNM Body v4, ACE Music V1 Flash |
| [世子书房：一间能走进去的元代书房](https://eternityspring.github.io/ai-explorations/yuan-study-threejs/) | OpenAI Codex, Three.js r180, WebGL 2 |
| [烁皓山居，山间药圃十二味](https://eternityspring.github.io/ai-explorations/taoyuan-threejs/) | OpenAI Codex, Three.js r160, WebGL |
| [MiniMax H3 LoRA 导航：62 条按用途分类，14 条附实测结论](https://eternityspring.github.io/ai-explorations/h3-lora-nav/) | MiniMax-H3 (FL2VA / Ref2VA), Pika H3 Flex, pi-H3, LightX2V Turbo, ORB360 LoRA, H3 Dials |
| [MiniMax H3-Image 实测：一张图转出四面和俯视，侧面比 Qwen Image 2.1 准](https://eternityspring.github.io/ai-explorations/h3-image-multiview/) | MiniMax-H3-Image (Comfy-Org int8), Qwen Image 2.1 (int8), Claude Opus 5.5 (judge), ComfyUI 0.45 |
| [P-H3-Image 实测：做俯视图不如 Qwen Image 2.1](https://eternityspring.github.io/ai-explorations/p-h3-image-multiview/) | P-H3-Image (int8, ComfyUI), P-H3-Image LoRA on MiniMax-H3 FL2VA (pruned int8), Qwen Image 2.1 (int8), Qwen3.8-27B (judge), ComfyUI 0.44 |
| [Pika H3 Flex 实测：6 步快 3 倍，黏土风格会跑偏](https://eternityspring.github.io/ai-explorations/pika-h3-flex/) | Pika H3 Flex FL2VA LoRA (Comfy-Org bf16), MiniMax-H3 FL2VA (pruned int8), ComfyUI 0.39, mlx-whisper large-v3-turbo |
| [Drama 3 对 IndexTTS 2.5：开口快十倍，情绪更到位](https://eternityspring.github.io/ai-explorations/drama3-vs-indextts/) | Drama 3 int4 (fishaudio/drama-3-int4), IndexTTS 2.5, SGLang-Omni 0.1.8, Whisper turbo, emotion2vec_plus_large |
| [天台起舞：她一直在跳，拖着转整个天台](https://eternityspring.github.io/ai-explorations/rooftop-dance-360/) | Qwen Image 2.1, MiniMax-H3 FL2V (8-step turbo), MiniMax-H3 Ref2VA, ORB360 LoRA (step 1500), SAM 3.1 |
| [朋友圈：一页可以转的漫画](https://eternityspring.github.io/ai-explorations/the-feed-comic/) | Qwen Image 2.1, MiniMax-H3 Ref2VA, ORB360 LoRA (step 1500), three.js |
| [寻猫：一页可以转的漫画](https://eternityspring.github.io/ai-explorations/lost-cat-comic/) | Qwen Image 2.1, MiniMax-H3 Ref2VA, ORB360 LoRA (step 1500), three.js |
<!-- evals:end -->

## 工作流

拖进 ComfyUI 就能跑的工作流。每个文件夹里有工作流 JSON、写明所需模型的 README 和示例输出。

| 工作流 | 模型 |
|---|---|
| [MiniMax H3 写实感工作流：SenseNova U1.6 直出 4096×2304 带皮肤瑕疵的首帧，H3 生成 10 秒视频](workflow/candid-portrait-video/README.zh-CN.md) | SenseNova U1.6（int8）及其提示词增强模型, MiniMax-H3 FL2VA (pruned int8), Pika H3 Flex LoRA |

## 结构

```
index.html              首页（自动生成，别手改）
assets/nav.js           每个 demo 右上角的小导航（回首页 + GitHub 图标），发布时自动注入
<英文短名>/              每个评测一个文件夹，如 lost-cat-comic
  index.html            demo 页面
  meta.json             首页卡片信息：标题、日期、标签、模型、简介、要点
  cover.jpg  demo.mp4   封面和演示视频（可选）
workflow/<英文短名>/     ComfyUI 工作流：工作流 JSON、README、示例图和视频
tools/publish.mjs       发布一个评测
tools/build_index.mjs   重建首页和两份 README 里的列表
```

## 发布新的评测

1. 在评测自己的目录里准备一份清单（JSON），写明要发布哪些文件、首页卡片信息，格式见 `tools/publish.mjs` 开头的注释。
2. 运行：

   ```bash
   node tools/publish.mjs /path/to/清单.json          # 复制文件、写 meta.json、重建首页
   node tools/publish.mjs /path/to/清单.json --push   # 同上，再提交并推送
   ```

3. 推送后一两分钟，GitHub Pages 自动更新。

注意

- 只放页面真正用到的文件，不要带 `.env`、原始大视频、中间文件。
- GitHub 单个文件上限 100MB，Pages 整站建议不超过 1GB；Pages 不支持 Git LFS，大文件要直接提交。
- 页面要能用相对路径在任意子目录下打开（不要写死 `/` 开头的路径）。
- 发布时会给 demo 的每个 HTML 注入 `assets/nav.js`，右上角出现「AI 探索笔记」回首页链接和一个 GitHub 图标（链到本仓库）；位置用 `meta.nav` 指定（`top-right` 默认、`top-left`、`bottom-right`、`bottom-left`），`false` 不加。
- 提交信息（commit message）统一用英文。
