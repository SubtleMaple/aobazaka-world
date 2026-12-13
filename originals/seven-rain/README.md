# 雨宿り · Seven-Eleven 青葉坂二丁目

直接用启用了硬件加速的 Chrome 或 Edge 打开 [dist/index.html](dist/index.html)。首次载入会绘制包装图集、合并模型并编译着色器，画布可能有几秒钟是暗色的。离线文件包含 Three.js、建模程序和生成图案及声音的代码，可单独复制到别处。需要支持 WebGL 2 的浏览器，日文显示采用系统字体。

## 走进店里

从街角人行道出发，沿初始方向按住 **W** 即可穿过马路、经过护栏右端、走到自动门中央。到门槛处向右转约 30°，就能沿直通冷柜的通道前进。沿后墙向左可看便当和饭团，向右绕过货架可沿收银台、关东煮和热食柜返回。出门后可沿橱窗走向自行车，也可以从另一端贩卖机旁绕进巷子。

| 操作 | 效果 |
| --- | --- |
| W、A、S、D | 前进、左移、后退、右移 |
| 鼠标按住拖动 | 环顾 |
| 单击画面后移动鼠标 | 连续自由转头，Esc 释放指针 |
| 方向键 | 前进、后退或左右转身，I / K 抬头或低头 |
| 按住空格 / Shift | 慢步观察 / 快步 |
| R 或 Home | 回到起点，雨和灯光继续变化 |
| M | 静音或恢复环境声 |
| 触屏 | 左半边滑动行走，右半边滑动环顾，可同时操作 |

画布没有菜单、按键或准星。点击、触摸或开始步行后启用合成雨声。走进店后声音变轻，失焦时自动静音。浏览器可能显示自身的鼠标锁定提示。

## 文件

- [42 秒漫游录像](renders/walk-in.mp4) 以 1440 × 810、30 fps 从场景逐帧导出，带立体声。录像是预设路线，网页为实时步行。
- [人行道](renders/preview.png) · [街角](renders/corner.png) · [店门](renders/entrance.png) · [货架](renders/aisle.png) · [收银台](renders/checkout.png) · [街口回望](renders/rain-street.png)
- [设计记录](prompt.md) 与 [模型装配入口](src/model.js)

## 重新构建

在此目录使用 Node.js 24 和 npm。重新安装开发依赖时会使用锁文件。直接体验离线成品无需安装依赖。

```powershell
npm.cmd ci --no-audit --no-fund
npm.cmd run dev
npm.cmd run build
npm.cmd test
node scripts/smoke.mjs
```

测试默认使用本机 Chrome，可用 `$env:BROWSER_CHANNEL='msedge'` 切换到 Edge。`npm.cmd test` 构建后以离线 file 页面读取最终文件，在 #qa 测试模式检查网络请求、渲染、鼠标与键盘操控、自动门双向通行和停留、货架绕行、窗户与冷柜碰撞，以及侧街、巷子和模拟触屏。它将截图放在 work/qa 并更新 renders 里的静帧。smoke.mjs 使用不带测试标记的普通离线页面检查鼠标锁定和实时时钟下的操作。已在此机用 Chrome 验证，手机检查采用 390 × 844 的浏览器触控仿真，未测实体手机。

另可用 `node scripts/look.mjs first door cash` 查看指定机位。重新制作 MP4 需安装 FFmpeg，在构建后运行 `node scripts/tour.mjs`。导出器先检查相机轨迹与障碍的距离，再使用相同的 Web Audio 图生成音轨，最后输出 H.264 与 AAC。

## 模型组织和范围

- `main.js`、`walk.js`、`sound.js` 管理第一人称视角、步行、圆形行人碰撞和随位置而变的环境声。单位为米，眼高约 1.59 米，普通步行速度 1.49 米每秒。
- `store.js`、`signs.js`、`porch.js`、`vending.js` 负责门店主体、门扇、招牌和门前陈设。双门感应开启、延时闭合，偶尔无人时也会短暂打开。
- `groceries.js`、`products.js`、`stock.js`、`services.js` 和 `servicesArt.js` 负责四排双面货架、冷柜和服务区。包装、设备屏显和日文广告由程序绘制。POS、ATM、贩卖机及商品为可观察的陈设。
- `town.js`、`townArt.js`、`street.js` 和 `bikes.js` 构建邻里与路口。青葉坂为根据文字设计的虚构街区。门店约 16 × 11.5 米。探索范围限于本街角，周围楼宇、远景及后场门不开放。
- `kit.js`、`render.js`、`ground.js` 和 `weather.js` 处理合批、分段着色、深度轮廓、屏幕空间接触阴影、泛光、随视点变化的平面倒影、雨丝、玻璃水痕与积水波纹。路缘为低矮可跨越细节，相机维持统一步行高度。反射使用降分辨率镜像视图和材质扰动，光照采用实时风格化近似。