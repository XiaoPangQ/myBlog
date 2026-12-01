# 墨刃 · INK BLADE（本站部署版）

原项目：[stackloomdev/ink-blade](https://github.com/stackloomdev/ink-blade)，MIT。
这里放的是 `node build.mjs` 生成的 `dist/`（16MB），只保留运行需要的
`src/`、`vendor/`、`assets/rig/`、`assets/reference/turnarounds/`；
仓库里 40MB 的 `assets/models/`（旧三维底稿）和其余参考图不参与构建。

## 本站改动

1. **加了「← 返回大厅」**：插在 `index.html` 顶栏 `<nav>` 的第一项，
   样式也在 `index.html` 里的 `<style>` 块中。
   ⚠️ 以后重新构建时这两个改动（HTML 里的链接 + style 块）要重新打一遍，
   它们不在原项目源码里。
2. 其余内容（文案、UI、音效合成）原作者已是全中文，无需中文化。

## 操作

A / D 行走，J 连斩，K 格挡与精准弹反，Space 跳跃，Shift 冲刺，L 处决，Q 墨影连斩，Esc 暂停。
触屏设备会显示虚拟按键。
