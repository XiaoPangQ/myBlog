# 低多边形赛车（本站改造版）

原项目：[pmndrs/racing-game](https://github.com/pmndrs/racing-game)，MIT，素材为 CC0。

这里只放 `vite build` 的产物，源码改动如下（供后续重新构建时对照）：

1. **去掉后端依赖**：`src/data.ts` 原本用 supabase 做账号与在线排行榜，改成空实现；
   `src/ui/Auth.tsx` 删除，`Finished.tsx` 只保留成绩与「再来一圈」。
2. **资源路径相对化**：`vite.config.js` 加 `base: './'`，源码里 `/models`、`/sounds`、
   `/textures` 等绝对路径统一改成 `./`，否则部署在 `/racing/` 子目录会 404。
3. **Draco 解码器自托管**：drei 默认从 `gstatic.com` 拉解码器，国内拉不动，
   构建时把该 base URL 替换为 `./draco/`，文件放在 `draco/1.4.3/`。
4. **去掉 Inter 字体包**：39 个 woff 约 5MB，改用系统字体栈。
5. **中文化**：按键说明、开始/加载文案、结算页、空排行榜提示；
   另加「← 返回大厅」入口（原版没有）。
