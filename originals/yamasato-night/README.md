# 山里の夜 · Yamasato

一段安静的日式山间弯道。两层旧民居、棚下的售货机和林缘的路灯是几个主要光源。场景按「描述建模图片」对话中的文字还原，尺寸、非正面结构、附属屋和小物位置由描述推定。没有人物、车辆或屏幕控制栏。

## 打开和浏览

直接打开 [dist/index.html](dist/index.html)。页面包含 Three.js、模型构建代码、着色器和全部程序化贴图，无需联网或启动服务器。请使用支持 WebGL 2 并开启硬件加速的浏览器。设备初次计算纹理和编译着色器时需要一点时间。

| 操作 | 功能 |
| --- | --- |
| 左键拖动、单指拖动 | 环绕和俯仰 |
| 滚轮、双指捏合 | 缩放 |
| 右键拖动、双指同向拖动 | 平移 |
| 双击、双击触屏、0、Home | 回到初始全景 |
| 1 | 售货机和入口 |
| 2 | 瓦顶、天线与二层窗户 |
| 3 | 弯道和街灯 |
| 4 | 背街和宅后小径 |
| 5 | 高位俯视 |

初始构图见 [全景](renders/preview.png)，另有 [门廊](renders/entrance.png)、[屋顶](renders/roof.png)、[弯道](renders/bend.png)、[背面](renders/back.png) 和 [俯视](renders/overhead.png)。

## 制作方式

参考 [提示词与实现对照](prompt.md)。场景采用米制，Y 向上，底座约 22 米见方。初始相机为方位 42°、俯角 31.5° 的正交投影。程序按各高度、水平分区的实际几何边界计算取景范围。视角静止后停止连续渲染。

几何、材质和贴图都由本地代码生成。冷色环境光、局部投影灯和自发光表面分别控制暗部和光源。实时 WebGL 渲染使用 ACES 色调映射、屏幕空间接触暗部、双尺度亮部扩散和按场景深度截断的局部雾光近似。缺少浮点渲染目标支持时使用简化的直接渲染路径，灯光与雾感会有差别。日文图案使用系统字体生成，字体不同会影响商品小字的细节。

| 文件 | 内容 |
| --- | --- |
| `src/main.js`、`src/model.js` | 机位、交互、场景组装与实际照明 |
| `src/night.js` | 后期处理、空气感与微弱颗粒 |
| `src/house.js`、`src/kawara.js`、`src/annex.js` | 民居、陶瓦屋面、天线、附属仓屋 |
| `src/entrance.js` | 波纹棚、玻璃围挡、推拉门、商品与盆栽 |
| `src/ground.js`、`src/road.js` | 底座、院落、路缘与沥青纹理 |
| `src/poles.js`、`src/forest.js` | 电杆、线束、路灯、坡地与树木 |
| `src/kit.js`、`src/finishes.js` | 几何工具、静态合批和程序材质 |

## 开发与复验

使用 Node.js 24、npm 和本机 Chrome。在项目目录运行下列命令。

```powershell
npm ci
npm run dev
```

- `npm run build` 用 Vite 生成单文件离线页面。
- `npm test` 重新构建，在 Chrome 离线模式下检查载入、画面变化、旋转、平移、缩放、复位、预设机位及触屏操作。验收图写入 `work/qa`。
- `npm run render` 重新构建并导出六个 3:2 机位的 PNG。单独导出时可在构建后执行 `node scripts/render.mjs 2160 preview entrance`，首个参数为图片宽度。
- 若本机使用 Edge，可在运行截图或测试前执行 `$env:BROWSER_CHANNEL='msedge'`。
