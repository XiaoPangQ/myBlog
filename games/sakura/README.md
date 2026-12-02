# 桜幻想 · Sakura Fantasy（本站部署版）

原项目：[billpwchan/sakura-fantasy](https://github.com/billpwchan/sakura-fantasy)。
**代码 MIT**；素材各自有协议，全部允许再分发，明细见 `CREDITS.md` / `credits.html`。

## 本站改动

1. **默认只用 lo 层**：`src/main.js` 里原来桌面端默认走 `hi`（88MB 高精度模型流式加载），
   改为始终 `lo`。静态托管拉不动 88MB，且两档在正常视距下差别很小。
2. **删掉 `public/assets/models/hi/`**（88MB）后重新构建，产物 138MB → 38MB。
3. **纹理降到 1024**：`public/assets/tex/*.webp` 由 2048 长边降到 1024、质量 82，
   24MB → 12MB。远山、水面、树冠的观感基本无损。
4. **加返回大厅 + 素材授权入口**：写在 `index.html` 的 `#site-links` 与一段内联 `<style>`，
   z-index 30 盖在游戏 UI 之上。⚠️ 重新构建时这两处要重新插入（不在原项目源码里）。
5. `credits.html` 由 `.workbuddy/build_sakura_credits.py` 从 `CREDITS.md` 生成；
   雕像与几段寺院音效是 CC BY 4.0，必须署名，别删这个入口。

## 说明

- 需要 WebGL 2。桌面端默认画质低于原站（原站默认 hi），用 `?tier=hi` 也没用——hi 资源已删。
- URL 参数仍可用：`?s=0..3` 季节、`?h=0..24` 时刻、`?w=clear|mist|rain|storm|snow` 天气、
  `?z=-1640` 直接跳到某个河段。

6. **改掉误导的错误提示**：原作者在 `boot().catch` 里一律显示
   「WebGL2 is required」，实际任何一次资源 fetch 失败都会触发它。
   构建产物里已替换成「资源加载中断了，刷新一下再试」。
   ⚠️ 同样属于构建后补丁，重建 dist 要重打。
7. **`#site-links` 里加「↻ 重新加载」**：38MB 在慢网/移动网络下偶发中途断流，
   有按钮比让用户自己按 F5 现实。同属构建后补丁。
8. **素材基地址可外置**：`index.html` 里的 `window.__ASSET_BASE__`（默认 `./`）配合
   产物里 6 处路径常量（`assets/{tex,models,models/figures,audio,basis}/`）改成
   `` `${__AB__}assets/...` ``。改这一个变量就能把全部素材切到 CDN/对象存储，
   页面本体仍留在 GitHub Pages。补丁脚本：`.workbuddy/patch_asset_base.mjs`。

## 加载体积（实测）

一次完整进场景要 **150 个请求 / 32.6MB**，四季节的纹理和全部模型都在首屏拉完，
所以慢网下「点开就进」很难。真要压缩首屏，只能动源码做成按季节懒加载——
产物里改不动，得重新拉 137MB 源码 + 重装依赖重构建。
