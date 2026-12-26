# AI Explorations

**English** · [中文](README.zh-CN.md)

Hands-on tests of AI models, with interactive demos you can play with right in the browser. Every demo is a static web page.

**Browse: <https://eternityspring.github.io/ai-explorations/>** (English: [`?lang=en`](https://eternityspring.github.io/ai-explorations/?lang=en) · Chinese: [`?lang=zh`](https://eternityspring.github.io/ai-explorations/?lang=zh); without the parameter the gallery follows your browser language)

## Demos

<!-- evals:start -->
| Demo | Models |
|---|---|
| [Two drawings, one 3D character — built in Three.js](https://eternityspring.github.io/ai-explorations/threejs-character-build/) | Three.js r188, Google GNM Body v4, ACE Music V1 Flash |
| [The Prince's Study — walk into a Yuan dynasty scholar's room](https://eternityspring.github.io/ai-explorations/yuan-study-threejs/) | OpenAI Codex, Three.js r180, WebGL 2 |
| [Shuohao Village — Twelve herbs in a mountain garden](https://eternityspring.github.io/ai-explorations/taoyuan-threejs/) | OpenAI Codex, Three.js r160, WebGL |
| [MiniMax H3 LoRA guide — 62 add-ons sorted by use, 14 with my own test results](https://eternityspring.github.io/ai-explorations/h3-lora-nav/) | MiniMax-H3 (FL2VA / Ref2VA), Pika H3 Flex, pi-H3, LightX2V Turbo, ORB360 LoRA, H3 Dials |
| [MiniMax H3-Image — turns one photo into front, back, side and top views, and gets the sides right where Qwen Image 2.1 doesn't](https://eternityspring.github.io/ai-explorations/h3-image-multiview/) | MiniMax-H3-Image (Comfy-Org int8), Qwen Image 2.1 (int8), Claude Opus 5.5 (judge), ComfyUI 0.45 |
| [P-H3-Image — loses to Qwen Image 2.1 on top-down views, and neither can turn to the side](https://eternityspring.github.io/ai-explorations/p-h3-image-multiview/) | P-H3-Image (int8, ComfyUI), P-H3-Image LoRA on MiniMax-H3 FL2VA (pruned int8), Qwen Image 2.1 (int8), Qwen3.8-27B (judge), ComfyUI 0.44 |
| [Pika H3 Flex — 3× faster in 6 steps, but clay turns into polished 3D](https://eternityspring.github.io/ai-explorations/pika-h3-flex/) | Pika H3 Flex FL2VA LoRA (Comfy-Org bf16), MiniMax-H3 FL2VA (pruned int8), ComfyUI 0.39, mlx-whisper large-v3-turbo |
| [Drama 3 vs IndexTTS 2.5 — speaks 10× sooner, with better emotion](https://eternityspring.github.io/ai-explorations/drama3-vs-indextts/) | Drama 3 int4 (fishaudio/drama-3-int4), IndexTTS 2.5, SGLang-Omni 0.1.8, Whisper turbo, emotion2vec_plus_large |
| [Rooftop Dance — spin the scene while she keeps dancing](https://eternityspring.github.io/ai-explorations/rooftop-dance-360/) | Qwen Image 2.1, MiniMax-H3 FL2V (8-step turbo), MiniMax-H3 Ref2VA, ORB360 LoRA (step 1500), SAM 3.1 |
| [The Feed — a comic page you can spin](https://eternityspring.github.io/ai-explorations/the-feed-comic/) | Qwen Image 2.1, MiniMax-H3 Ref2VA, ORB360 LoRA (step 1500), three.js |
| [Lost Cat — a comic page you can spin](https://eternityspring.github.io/ai-explorations/lost-cat-comic/) | Qwen Image 2.1, MiniMax-H3 Ref2VA, ORB360 LoRA (step 1500), three.js |
<!-- evals:end -->

## Workflows

ComfyUI workflows to drag in and run. Each folder has the workflow JSON, a README listing the models it needs, and an example output.

| Workflow | Models |
|---|---|
| [MiniMax H3 realistic-look workflow — SenseNova U1.6 makes a 4096×2304 first frame with real skin texture, H3 turns it into a 10-second video](workflow/candid-portrait-video/) | SenseNova U1.6 (int8) + its prompt enhancer, MiniMax-H3 FL2VA (pruned int8), Pika H3 Flex LoRA |

## Layout

```
index.html              Gallery page (generated, don't edit by hand)
assets/nav.js           Corner nav injected into every demo: back to the gallery + a GitHub icon
<short-name>/           One folder per demo, e.g. lost-cat-comic
  index.html            The demo page
  meta.json             Card info: title, date, tags, models, summary, notes
  cover.jpg  demo.mp4   Cover image and demo video (optional)
workflow/<short-name>/  ComfyUI workflows: workflow JSON, README, example image and video
tools/publish.mjs       Publish a demo
tools/build_index.mjs   Rebuild the gallery and the demo lists in both READMEs
```

## Publishing a demo

1. In the demo's own folder, prepare a manifest (JSON) listing the files to publish and the gallery card info. The format is documented at the top of `tools/publish.mjs`.
2. Run:

   ```bash
   node tools/publish.mjs /path/to/manifest.json          # copy files, write meta.json, rebuild the gallery
   node tools/publish.mjs /path/to/manifest.json --push   # same, then commit and push
   ```

3. GitHub Pages updates a minute or two after the push.

Notes

- Only include files the page actually uses: no `.env`, raw videos or intermediate files.
- GitHub rejects files over 100 MB, and a Pages site should stay under 1 GB. Pages doesn't serve Git LFS files, so commit large files directly.
- Pages must work from any subfolder with relative paths (no absolute `/...` paths).
- Every HTML page in a demo gets `assets/nav.js` injected: a link back to the gallery and a GitHub icon (linking to this repository) in the top-right corner. Set `meta.nav` to `top-left`, `bottom-right` or `bottom-left` to move it, or `false` to leave it out.
- Commit messages are written in English.
