---
name: build-troubleshooting
description: 'Diagnose and fix build/type/test failures in hao-core. Use for Turbo, Vite, d.ts generation, TypeScript, and package task issues.'
argument-hint: '报错日志 + 触发命令 + 目标包'
user-invocable: true
---

# Build Troubleshooting

## 何时使用

- `pnpm build`、`turbo run build`、`vite build`、`vue-tsc`、`vitest` 失败。

## 流程

1. 固定复现命令并最小化范围（优先按包过滤）。
2. 区分编排问题与包内实现问题。
3. 优先做最小修复，避免无关重构。
4. 修复后至少复跑失败命令一次。

## 常用定位命令

- 全仓构建：`pnpm build`
- 单包构建：`pnpm --filter <pkg-name> build`
- 指定包类型检查：`pnpm --filter @hao/gl type-check`
- 指定包测试：`pnpm --filter <pkg-name> test`
- 直接调用 Turbo：`turbo run build --filter=<pkg-name>`

## 快速分诊

- 依赖/锁文件问题：先检查 `pnpm i` 是否成功。
- 类型问题：优先看 `tsconfig` 继承链与 d.ts 生成配置。
- 构建问题：检查 `vite.config*.ts` 与输出路径。
- 编排问题：检查 `turbo.json` 的 `tasks` 依赖关系与 `outputs`。

## 仓库经验

- `hao-gl` 声明文件聚合在部分工具链组合下可能失败，优先保证稳定可构建。
- Turbo 任务配置使用 `tasks` 字段并声明 outputs，提升缓存命中。

## 输出格式

- 根因
- 修改点
- 验证结果
- 剩余风险
