# 14 St – Union Square

可交互的纽约地铁剖切沙盘。打开 `dist/index.html` 即可浏览，无需联网、安装依赖或运行服务器。推荐用支持 WebGL 2、启用硬件加速的 Chrome 或 Edge。

场景根据描述将站台、Q 线列车、折返楼梯与检票区放在同一层剖面中。这是为展示而设计的建筑模型，空间布局和站内标识有艺术调整，不能用于实际导航或工程测量。车厢以纽约 R160 风格为原型，车门为关闭状态。换乘楼梯有完整三维踏步和栏杆，右后方街道出口的远端用透视贴图延伸。

## 操作

点击 **开始行驶**，10 节车厢从左后方向右前方加速驶出。每节车长约 18.28 米，全程约 28 秒。沙盘两端实时裁切车厢，露出车顶夹层、座椅、扶杆、地板和车底设备。整列驶离后可以点击 **再次行驶** 重播。

行驶时点击 **暂停行驶** 可以停住查看剖面，再点 **继续行驶** 即可继续。**重置** 将列车送回起点，保持相机当前角度。想直接查看车内，可以在发车约 5.5 秒时暂停，按数字键 **5**。

| 输入 | 功能 |
| --- | --- |
| 左键拖动、单指滑动 | 环绕和俯仰 |
| 滚轮、双指捏合 | 缩放 |
| 右键拖动、双指拖动 | 平移 |
| 双击、0、Home | 恢复初始构图 |
| 空格 | 自动环绕或暂停 |
| 方向键 | 小角度调整 |
| 1 / 2 / 3 / 4 | 车头 / 换乘楼梯 / 检票区 / 轨道特写 |
| 5 | 沙盘右端的列车剖面特写 |

## 两种输出

- Three.js 网页由 JavaScript 生成模型和材质贴图。使用物理材质、摄影棚环境反射、方差阴影映射和局部灯光。支持浮点渲染目标时，相机停止后加上 GTAO 环境光遮蔽。分辨率根据窗口大小和设备像素比变化。
- 原有 8K PNG 和预览保留单节列车停靠时的构图。静帧使用 Blender Cycles 路径追踪、区域灯、间接光和降噪，反射与阴影会和浏览器的实时效果有所区别。行驶动画和剖面效果请打开交互网页查看。

## 开发

使用 Node.js 22.12+，在项目目录运行以下命令。

```sh
npm ci
npm run dev
```

- `npm run build` 将应用和 Three.js 打包为 `dist/index.html`。
- `npm test` 重新打包后用本机 Chrome 离线测试相机、发车、暂停、继续、重置、重播和触摸操作，截图在 `work/`。
- `npm run export` 使用本机 Chrome 载入 Three.js 模块，输出 `work/station.bin` 供离线渲染。

本项目使用 Blender 5.2 LTS 渲染静帧。在安装 Blender 的 Windows 电脑上运行以下 PowerShell 命令，可按本机安装位置调整可执行文件路径。

```powershell
npm run export
$env:TEMP = (Resolve-Path .\work).ProviderPath
$env:TMP = $env:TEMP
& 'C:\Program Files\Blender Foundation\Blender 5.2\blender.exe' --background --factory-startup --disable-autoexec --python-exit-code 1 --python scripts/render.py -- 7680 4320 48 14-St-Union-Square-8K
```

输出会写入 `renders/`。最后四个参数依次为宽度、高度、最大采样数、文件名。可先用 `1920 1080 20 Union-Square-preview` 试渲染。

## 源码

| 模块 | 用途 |
| --- | --- |
| `src/model.js` | 场景组装、模型定位、主视角 |
| `src/main.js` | 摄影棚环境、灯光、控制、屏幕效果 |
| `src/kit.js` | 几何体、程序纹理、物理材质、静态网格合并 |
| `src/train.js` | 车体、车门、车窗、内饰、转向架 |
| `src/service.js` | 列车编组、运动曲线、控制按钮与边界裁切 |
| `src/cutaway.js` | 实时计算座椅、地板、墙体等实体与剖切面的交线，填充切口 |
| `src/track.js` | 底座、站台、盲道、轨道、线缆 |
| `src/station.js`、`src/graphics.js` | 墙体、钢结构、灯具、平面设计 |
| `src/stairs.js`、`src/fare.js` | 楼梯、闸机、售票机、出口 |
| `scripts/` | 离线测试、几何导出与光追渲染 |

