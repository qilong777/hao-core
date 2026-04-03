---
name: feature-delivery
description: 'Implement features end-to-end in this monorepo. Use for requirement breakdown, layered placement, coding, validation, and delivery notes.'
argument-hint: 'Feature目标 + 影响包 + 验收标准'
user-invocable: true
---

# Feature Delivery Workflow

## 何时使用

- 新增功能、重构模块、跨包联动改造。
- 需要在 `common/base/threejs/stage` 之间做落点决策。

## 输入建议

- 功能目标与业务背景。
- 影响包和目录。
- 是否允许改动公共 API。
- 验收标准（功能、构建、测试）。

## 流程

1. 识别改动层级与边界。
2. 明确对外 API 变化与兼容策略。
3. 先改类型与接口，再改实现。
4. 同步更新必要导出（分层 `index.ts`）。
5. 运行最小验证命令。
6. 输出变更摘要、风险、后续建议。

## 推荐验证命令

- 全仓：`pnpm build`
- 单包：`pnpm --filter <pkg-name> build`
- 类型：`pnpm --filter @hao/gl type-check`
- 测试：`pnpm --filter <pkg-name> test`（若脚本存在）

## 质量门槛

- 构建通过。
- 类型检查通过。
- 不引入明显循环依赖与层级穿透。

## 输出模板

1. 目标与范围。
2. 文件改动清单。
3. API 兼容性说明。
4. 验证命令与结果。
5. 风险与下一步。
