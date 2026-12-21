# MiniMax H3 写实感工作流：SenseNova U1.6 出高清首帧，H3 生成 10 秒视频（ComfyUI）

[English](README.md) · **中文**

示例：[example.jpg](example.jpg)（首帧缩到 1920 宽）、[example.mp4](example.mp4)（10 秒视频原样输出，含原声）

写一段人物描述，点一次运行，依次出来：

1. 一段照片描述（SenseNova U1.6 官方提示词增强模型扩写）
2. 高清首帧，16:9 4096×2304，一次直出，不超分（SenseNova U1.6，50 步）
3. 10 秒视频，1280×720，带环境声；开头 1 秒从虚焦拉到清晰（MiniMax H3 + Pika H3 Flex 6 步）

![示例](example.jpg)

## 和官方模板哪里不一样

AI 人像常见的问题是太精致：磨皮、带妆、像摆拍。这个工作流改了这几处：

- **人像扩写规则**：用的是 ComfyUI 官方 SenseNova U1.6 文生图模板里的人像规则原文，只改了 7 处和化妆、皮肤有关的句子。原文教模型“有妆就写口红颜色，比如涂着豆沙色口红”，范例里也带口红，半身照的皮肤只写一句“肤质自然”。改成默认素颜，半身照也写两处小瑕疵（毛孔、小痘痘、细纹），只写形状和位置，不写颜色。7 处改动见 [`rules-diff.md`](rules-diff.md)。
- **活人感要求**：在人物描述后面拼一段要求：素颜；毛孔、雀斑、两三颗小痘痘和痘印、浅细纹、侧光里的脸部绒毛；强烈的侧窗硬光，脸一侧亮一侧暗，窗格影子落在肩膀和衣袖上；近景，脸够大；姿态放松不摆拍、横构图。扩写模型会把它当成用户的明确要求。
- **出图用 50 步，不挂 8 步加速 LoRA**：同样的扩写和种子，8 步的皮肤偏平滑、颜色偏饱和；50 步（cfg 4）才出得来清楚的毛孔、雀斑和小痘。代价是出图从约 15 秒变成约 150 秒。
- **直出 4096×2304**：出图节点的上限。16:9 和视频同比例，不用再裁。实测 9 MP 没有重复、拼接这类崩坏。
- **开头虚焦**：H3 官方要求首帧和参考图完全一致，所以没有在首帧上写“虚焦”，而是用 `MiniMaxH3AddGuide` 把高清首帧锚在第 24 帧（第 1 秒），提示词写“0 到 1 秒之间焦点从模糊慢慢拉实，到 1 秒时和 <Picture 1> 完全相同”。实测约 0.5 秒拉实。
- **视频提示词**：除了动作，还写了光线保持强侧光、皮肤保持首帧的毛孔雀斑和小痘、不磨皮。720p 视频里脸要够大，皮肤瑕疵才留得住。

只改扩写规则或只加要求都不够。用同一句话、几个种子只跑扩写（小样本）：

| 做法 | 写了口红 / 唇膏 | 写明嘴唇本色、没化妆 | 写到毛孔 |
|---|---|---|---|
| 官方规则原文 + 系统提示词末尾加活人感规则（5 次） | 1 | 0 | 1 |
| 官方规则原文 + 用户输入后面加活人感要求（4 次） | 2 | 2 | 3 |
| 改过的规则 + 用户输入后面加活人感要求（4 次，1 次扩写为空） | 0 | 3 | 3 |

第一种做法大多干脆不写嘴唇和妆，出图时模型自己会补上妆。

## 用法

1. 把 `candid-portrait-video.json` 拖进 ComfyUI。
2. 改左上角「一句话（改这里）」：写人物、衣着和场景。景别写在这里最开头（比如“近景特写”）比写在要求里管用。
3. 换了画面内容，就改左下角「视频动作（按画面改）」和「环境声」：动作要写画面里真有的东西。「活人感要求」里的木格窗和窗格影子是按示例场景写的，换场景也要跟着改。
4. 点 Run。

扩写结果偶尔是空的：模型把整段描述写进了思考过程，正文没输出。换一个扩写种子（「扩写」节点里的 seed）再跑。

## 需要的模型

在 ComfyUI 0.49.0（前端 1.61）上测过，用到的都是自带节点。

| 放到 | 文件 | 下载 |
|---|---|---|
| `models/checkpoints` | `sensenova_u1.6_8b_mot_int8_convrot.safetensors` | [Comfy-Org/SenseNova-U1](https://huggingface.co/Comfy-Org/SenseNova-U1/tree/main/checkpoints) |
| `models/text_encoders` | `qwen3.5_9b_sensenova_u1.6_pe_t2i_int8_convrot.safetensors` | [Comfy-Org/SenseNova-U1](https://huggingface.co/Comfy-Org/SenseNova-U1/tree/main/text_encoders) |
| `models/diffusion_models` | `minimax_h3_fl2va_pruned_int8_convrot.safetensors` | [Comfy-Org/MiniMax-H3](https://huggingface.co/Comfy-Org/MiniMax-H3/tree/main/diffusion_models) |
| `models/loras` | `pika_h3_flex_fl2va_v1_bf16.safetensors` | [Comfy-Org/MiniMax-H3](https://huggingface.co/Comfy-Org/MiniMax-H3/tree/main/loras) |
| `models/text_encoders` | `qwen3vl_32b_minimax_h3_nvfp4_awq.safetensors` | [Comfy-Org/MiniMax-H3](https://huggingface.co/Comfy-Org/MiniMax-H3/tree/main/text_encoders) |
| `models/vae` | `minimax_h3_video_vae_int8_convrot.safetensors`、`minimax_h3_audio_vae_fp32.safetensors` | [Comfy-Org/MiniMax-H3](https://huggingface.co/Comfy-Org/MiniMax-H3/tree/main/vae) |

## 速度

在一张 RTX 4080 16 GB、32 GB 内存的机器上，整张跑一次 433 秒（约 7 分钟，含每一步加载模型）：扩写约 30 秒，出图约 150 秒，视频约 250 秒。ComfyUI 用这几个启动参数：`--reserve-vram 3 --disable-smart-memory --cache-none --disable-pinned-memory`。显存 16 GB 够用，内存建议 32 GB 以上。

## 许可

- 工作流和 `rules-diff.md`：MIT，见 [`LICENSE`](LICENSE)。人像扩写规则改自 [Comfy-Org/workflow_templates](https://github.com/Comfy-Org/workflow_templates)（MIT），原许可声明一并附在 `LICENSE` 里。
- 模型各有各的许可：SenseNova U1.6 是 Apache-2.0；MiniMax H3 和 Pika H3 Flex 是 [MiniMax H3 Community License](https://huggingface.co/MiniMaxAI/MiniMax-H3/blob/main/LICENSE)，商用前请看清条款。
