# 木漏れ日 ｜ 日式独栋与玻璃花房

![全景](renders/preview.png)

用支持 WebGL 2 的浏览器直接打开 [dist/index.html](dist/index.html)。这是可以单独拷走的离线成品，图形、程序贴图和 Three.js 都在这个文件里。根目录的 index.html 留给 Vite 开发环境。

## 分层爆炸动画

点右上角 **爆炸视图**，或按 `E`。展开用时约 4.8 秒，电线杆和架空线暂时淡出。瓦顶升起、楼层分开，两片前墙向左移，花房向右移并拆成玻璃顶、墙体和陈列台。虚线指示部件原来的连接位置。

![分层爆炸图](renders/exploded.png)

- 在底部暂停、继续、重播，或直接拖动进度条。观看途中可以随时旋转和缩放。
- 选 [一层](renders/base.png)、[二层](renders/upper.png) 或 [花房](renders/nursery.png) 暂停并单独查看。选「总览」回到刚才的展开程度。拖动进度条也会回到总览。
- 点「收合模型」或按 `Esc` 返回组装状态。`E` 可以在移动中反向。`Space` 控制暂停和播放。`H` 隐藏或显示操作层。系统启用减少动态效果时，展开和收合直接到达终点，仍可用滑杆查看中间状态。
- [动画预览](renders/exploded.mp4) 为 1728 × 1080 的无声视频，展示完整展开与收合。网页可独立运行，无须视频文件。

## 观察与操作

| 操作 | 效果 |
| --- | --- |
| 左键或单指拖动 | 环绕模型，向上或向下看 |
| 滚轮、双指捏合 | 缩放 |
| 右键拖动、双指同向拖动 | 平移观察中心 |
| 双击画面、Home | 恢复当前模式的默认视角，保留展开程度 |
| 数字 1 | 返回当前模式的总览 |
| 数字 2 | [花房近景](renders/glasshouse.png)，按参考截图的构图观察花房与沿街苗架 |
| 数字 3 | [玄关与花房入口](renders/entrance.png) |
| 数字 4 | [侧庭和屋背](renders/rear.png) |

手机竖屏下会先完整容纳横向地块。可以转为横屏，或者双指放大查看花叶。出于构图考虑，2 号机位会切去一部分屋顶与路缘。

## 复做与调整

[提示词与构图推断](prompt.md) 记录了可复制的中文描述、英文风格词、反向提示词和取舍。参考画面决定住宅与花房的前后关系、街角配色和层次。屋脊、侧院、后门、晾晒栏及室内格局按可见外观补全。楼层分缝和部件间距用于展示，尺寸为估算值。

- `src/model.js` 组装场景，默认从正面向左偏 16.6°，俯角 22°，镜距 38。Y 向上，+Z 朝沿街花架。
- `src/glasshouse.js` 制作墙裙、分格、侧门、屋脊和带开口的天窗。玻璃用随视角轻微移动的高光和透明叠色表现，路口凸面镜采用程序绘制的静态街景。均未进行光线追踪。
- `src/nursery.js`、`src/plants.js`、`src/shopfront.js` 分别控制工作台与陈列、九类盆栽及树木、木椅和日文招贴。标牌使用系统字体，字形可能随设备变化。
- `src/house.js`、`src/street.js`、`src/courtyard.js` 负责住宅、道路设施、侧后院。
- `src/downstairs.js`、`src/upstairs.js`、`src/stairs.js` 负责一层与二层室内陈设、带孔楼板、楼梯和扶手。
- `src/assembly.js` 按组控制展开路径、对位虚线和取景范围。`src/playback.js` 控制时间轴、播放方向和单层查看。`src/viewer.css` 定义手机和桌面操作栏。
- `src/main.js` 负责相机、控制、光照、构图和按需重绘。`src/style.js` 进行分档漫反射、深度描边、邻域阴影和轻颗粒处理。`src/kit.js` 提供基础网格、画布贴图和静态合批。

## 构建与验证

在项目目录使用 Node.js 24、npm 与 Chrome。查看单文件成品时无须安装开发环境。

```powershell
npm ci --prefer-offline --no-audit --no-fund
npm run dev
```

开发服务器只监听本机。终止后可执行以下命令。

```powershell
npm run build
npm test
node scripts/views.mjs renders 2160 1500 gallery
node scripts/views.mjs work/angles 1280 880
node scripts/layers.mjs renders 2160 1440 gallery
node scripts/layers.mjs work/layers 1280 860
node scripts/movie.mjs
```

`npm test` 会重新构建，在 Chrome 的离线环境中以本地文件方式打开成品，检查加载、异常、外部请求、旋转、缩放、平移、双击、Home、四个数字视角以及 390 × 844 模拟手机的双指缩放。随后检查播放、暂停、定位、反向、重播、逐层查看、收合复原及模拟触摸与减少动态效果。截图保存在 `work/qa`。

`views.mjs` 生成无按钮的组装图，`layers.mjs` 生成带操作栏的分层图。省略末尾的 `gallery` 可生成额外检查图。设置环境变量 `BROWSER_CHANNEL` 可选择其他已安装的兼容浏览器。可选的 `movie.mjs` 通过滑杆逐帧取景并调用本机 FFmpeg 编码，运行前需确保 `ffmpeg` 在 PATH 中。

本次测试使用本机 Chrome，离线交互检查通过，已核对全景、花房细节、侧面、背面及俯视。手机部分使用浏览器模拟。正式 HTML 保留 Three.js 许可声明。

