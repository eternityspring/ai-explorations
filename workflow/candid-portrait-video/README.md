# MiniMax H3 realistic-look workflow: SenseNova U1.6 makes an HD first frame, H3 turns it into a 10-second video (ComfyUI)

**English** · [中文](README.zh-CN.md)

Examples: [example.jpg](example.jpg) (first frame, downscaled to 1920 wide), [example.mp4](example.mp4) (the 10-second video as generated, with its own sound)

Write a description of the person, press Run once, and you get:

1. A photo description, expanded by the official SenseNova U1.6 prompt enhancer
2. An HD first frame, 16:9 4096×2304, generated directly with no upscaler (SenseNova U1.6, 50 steps)
3. A 10-second 1280×720 video with ambient sound that opens out of focus and pulls into focus within 1 second (MiniMax H3 + Pika H3 Flex, 6 steps)

![Example](example.jpg)

## What's different from the official template

AI portraits usually look too polished: smoothed skin, makeup, posed. This workflow changes:

- **Portrait rules**: the portrait rules from ComfyUI's official SenseNova U1.6 text-to-image template, with 7 sentences about makeup and skin changed. The original tells the model "if there is makeup, write its color, such as dusty-rose lipstick", its example wears lipstick, and half-length shots only get "natural skin texture". The edited version makes a bare face the default and asks for two small imperfections (pores, a tiny pimple, fine lines) even in half-length shots, described by shape and position only, never by color. All 7 edits: [`rules-diff.md`](rules-diff.md).
- **Candid requirement** appended to the description: bare face; pores, freckles, two or three tiny pimples and faint marks, faint fine lines, facial peach fuzz visible in the side light; strong hard light from a side lattice window, one side of the face lit and the other in shadow, lattice shadows on the shoulder and sleeve; a close shot with the face large in frame; relaxed and unposed, landscape framing. The enhancer treats it as an explicit user constraint.
- **50 steps, no 8-step speed LoRA**: with the same expanded prompt and seed, 8 steps gives smoother skin and more saturated color; 50 steps (cfg 4) brings out clear pores, freckles and small pimples. Image time goes from about 15 s to about 150 s.
- **4096×2304 straight out**: the image node's maximum. 16:9 matches the video, so nothing is cropped. At 9 MP we saw no repeated or stitched structures.
- **Out-of-focus opening**: H3's official spec says the first frame must match the reference picture exactly, so instead of asking for a blurred first frame, `MiniMaxH3AddGuide` anchors the HD frame at frame 24 (1.00 s) and the prompt says the focus pulls in from blur between 0 and 1 s, matching <Picture 1> exactly at 1 s. In our run it was sharp by about 0.5 s.
- **Video prompt**: besides the action, it asks for the strong side light to hold and for the skin to keep the pores, freckles and small pimples of the first frame without smoothing. In a 720p video the face has to be large enough for skin flaws to survive.

Editing the rules alone, or adding the requirement alone, is not enough. Same sentence, a few seeds, prompt expansion only (small sample):

| Setup | Wrote lipstick | Wrote natural lips / no makeup | Mentioned pores |
|---|---|---|---|
| Official rules + candid rules appended to the system prompt (5 runs) | 1 | 0 | 1 |
| Official rules + candid requirement appended to the user input (4 runs) | 2 | 2 | 3 |
| Edited rules + candid requirement appended to the user input (4 runs, 1 came back empty) | 0 | 3 | 3 |

With the first setup the model mostly says nothing about lips or makeup, and the image model adds makeup on its own.

## Usage

1. Drag `candid-portrait-video.json` into ComfyUI.
2. Edit 「一句话（改这里）」 (your description) at the top left: the person, clothing and setting. Put the shot size at the very start (e.g. "close-up") — it works better there than in the requirement.
3. If the picture changes, also edit 「视频动作（按画面改）」 (motion) and 「环境声」 (sound) at the bottom left, describing only what is really in the picture. The lattice window and its shadows in 「活人感要求」 (candid requirement) are written for the example scene; change them for other scenes.
4. Press Run.

Once in a while the expanded prompt comes back empty: the model wrote the whole description into its thinking and output nothing after it. Change the seed of the 「扩写」 node and run again.

## Models

Tested on ComfyUI 0.49.0 (frontend 1.61); only built-in nodes are used.

| Put in | File | Download |
|---|---|---|
| `models/checkpoints` | `sensenova_u1.6_8b_mot_int8_convrot.safetensors` | [Comfy-Org/SenseNova-U1](https://huggingface.co/Comfy-Org/SenseNova-U1/tree/main/checkpoints) |
| `models/text_encoders` | `qwen3.5_9b_sensenova_u1.6_pe_t2i_int8_convrot.safetensors` | [Comfy-Org/SenseNova-U1](https://huggingface.co/Comfy-Org/SenseNova-U1/tree/main/text_encoders) |
| `models/diffusion_models` | `minimax_h3_fl2va_pruned_int8_convrot.safetensors` | [Comfy-Org/MiniMax-H3](https://huggingface.co/Comfy-Org/MiniMax-H3/tree/main/diffusion_models) |
| `models/loras` | `pika_h3_flex_fl2va_v1_bf16.safetensors` | [Comfy-Org/MiniMax-H3](https://huggingface.co/Comfy-Org/MiniMax-H3/tree/main/loras) |
| `models/text_encoders` | `qwen3vl_32b_minimax_h3_nvfp4_awq.safetensors` | [Comfy-Org/MiniMax-H3](https://huggingface.co/Comfy-Org/MiniMax-H3/tree/main/text_encoders) |
| `models/vae` | `minimax_h3_video_vae_int8_convrot.safetensors`, `minimax_h3_audio_vae_fp32.safetensors` | [Comfy-Org/MiniMax-H3](https://huggingface.co/Comfy-Org/MiniMax-H3/tree/main/vae) |

## Speed

On one RTX 4080 16 GB with 32 GB RAM, a full run takes 433 seconds (about 7 minutes, including loading each model): about 30 s for prompt expansion, 150 s for the image and 250 s for the video. ComfyUI was started with `--reserve-vram 3 --disable-smart-memory --cache-none --disable-pinned-memory`. 16 GB of VRAM is enough; 32 GB of RAM or more is recommended.

## License

- The workflow and `rules-diff.md`: MIT, see [`LICENSE`](LICENSE). The portrait rules are adapted from [Comfy-Org/workflow_templates](https://github.com/Comfy-Org/workflow_templates) (MIT); its license notice is included in `LICENSE`.
- Each model has its own license: SenseNova U1.6 is Apache-2.0; MiniMax H3 and Pika H3 Flex are under the [MiniMax H3 Community License](https://huggingface.co/MiniMaxAI/MiniMax-H3/blob/main/LICENSE) — read it before commercial use.
