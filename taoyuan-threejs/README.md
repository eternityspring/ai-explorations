# 烁皓山居

[山间药圃](https://eternityspring.github.io/ai-explorations/taoyuan-threejs/?view=herbs) · [山居全景](https://eternityspring.github.io/ai-explorations/taoyuan-threejs/) · [观看《十二味》短片](https://eternityspring.github.io/ai-explorations/taoyuan-threejs/demo.mp4)

用 Three.js 绘制的原创国风山居。风格参考[《桃源深处有人家》官网](https://www.novastargame.net/gamecenter/Luoluo.Official/)的青绿山水和俯视构图。场景、村民和纹理由代码生成。建筑、山石、作物、水车、动物均有三维几何，树冠采用分层绘制的叶簇，远山用淡墨背景表现。

## 打开

双击 [烁皓山居.html](./烁皓山居.html) 即可离线浏览。使用支持 WebGL 2 的现代浏览器，建议开启硬件加速。单文件可以单独拷走，把 归云.mp3 放在同一目录才有背景音乐。开发版入口是 [index.html](./index.html)，与同目录脚本和 vendor 文件夹一起使用。

## 游览

- 鼠标左键拖动旋转，右键拖动平移，滚轮缩放。触屏可单指旋转、双指缩放和平移。
- 双击小院、桃树、药圃、茶寮或溪桥，可以切换到对应近景。双击空地回到全景。
- 底栏箭头或键盘左右键可切换六个视角。点小屋或按 Home 复位。
- 右上角的日月按钮切换清晨和黄昏。山形按钮或 H 键隐藏和恢复界面，Esc 恢复界面并复位。
- 背景音乐默认播放，浏览器要等第一次点击或按键后才放出声音。右上角的音符按钮或 M 键开关。
- [清晨全景](./preview.png) · [黄昏全景](./preview-dusk.png) · [山间药圃](./preview-herbs.png) · [桃花溪](./preview-creek.png)

## 山间药圃

双击田格进入药圃近景，也可以用 `?view=herbs` 直接打开。药名跟随田格移动，按 H 可连同界面一起隐藏。初始视角下，从远到近共三排，每格一种。

| 位置 | 第一格 | 第二格 | 第三格 | 第四格 |
| --- | --- | --- | --- | --- |
| 后排 | 金银花 | 丹参 | 当归 | 枸杞 |
| 中排 | 菊花 | 紫苏 | 桔梗 | 芍药 |
| 前排 | 艾草 | 人参 | 薄荷 | 蒲公英 |

《十二味》短片依次展示十二种药草，约 37 秒，配乐选自《归云》。支持章节的播放器可以按药名跳转。

## 修改

编辑源文件，刷新 index.html 查看效果。定稿后在项目目录执行 `node build.mjs` 重新生成单文件，无需安装 npm 依赖。

| 文件 | 内容 |
| --- | --- |
| paint.js | 几何绘制工具、宣纸纹理、墨线和黄昏上色 |
| land.js | 山体、山石层纹、地表、溪流和瀑布 |
| garden.js | 树木、花草、岸边植被和风动画 |
| herbs.js | 田畦、十二种药草的三维模型、随风摆动和药名定位 |
| village.js | 建筑、器物、村民和动物动画 |
| main.js | 场景组装、观景点、镜头和交互 |

## 第三方资源

- 背景音乐《归云》出自《桃源深处有人家》手游配乐，版权归原作者所有，仅作学习演示。
- Three.js r160 和 OrbitControls，见 [MIT 许可](./vendor/Three-LICENSE.txt)。
- Ma Shan Zheng 字体子集，见 [SIL Open Font License](./vendor/MaShanZheng-OFL.txt)。
