# 木鱼木语

一款以稳定敲击、瞬时鼓励词条和碎屑成长为核心的轻量手机网页游戏。

## 本地运行

本机 Homebrew Node 当前不可用，请使用 NVM 中的 Node：

```bash
PATH=/Users/maoyu/.nvm/versions/node/v24.14.0/bin:$PATH npm install
PATH=/Users/maoyu/.nvm/versions/node/v24.14.0/bin:$PATH npm run dev
```

## 验证

```bash
PATH=/Users/maoyu/.nvm/versions/node/v24.14.0/bin:$PATH npm run typecheck
PATH=/Users/maoyu/.nvm/versions/node/v24.14.0/bin:$PATH npm test
PATH=/Users/maoyu/.nvm/versions/node/v24.14.0/bin:$PATH npm run test:e2e
PATH=/Users/maoyu/.nvm/versions/node/v24.14.0/bin:$PATH npm run build
```

## 开发模式

- 正式 GitHub Pages 构建不显示数值调试入口。
- 本地运行会显示右下角调试按钮；可调整碎屑、当前耐久和木槌等级。
- 在本地 URL 后添加 `?debug=0` 可隐藏调试入口。

## 部署

推送到 `main` 后，GitHub Actions 会运行类型检查、单元测试和构建，并通过 GitHub Pages 发布 `dist/`。

首版设计见：

- `docs/superpowers/specs/2026-12-09-muyu-muyu-design.md`
- `docs/superpowers/plans/2026-12-09-muyu-muyu-v1.md`

## 素材说明

首版使用的五张视觉参考图由项目所有者提供并确认拥有公开使用权。素材位于 `src/assets/reference/`，仅用于《木鱼木语》首版视觉呈现。主界面的 `cutout-*.png` 为透明背景主体抠图；`crop-salient.swift` 与 `saliency.swift` 记录了 macOS Vision 主体裁切步骤。
