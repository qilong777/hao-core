# Hao Core Copilot Instructions

本文件是仓库级 Copilot 持久化入口，用于路由 instructions、agents、skills。

## 使用目标

- 在不破坏现有分层的前提下完成开发与评审。
- 保持输出可执行：可构建、可验证、可回滚。
- 让 Copilot 在不同任务下自动选择正确的规范与能力。

## 规则优先级

1. 目录和分层边界规则优先。
2. 语言与风格规则次之。
3. 任务型 skills 与 agents 用于执行路径，不覆盖基础规则。
4. 若冲突，优先更具体的 applyTo 规则。

## 指令路由

- 通用开发/重构/评审：`.github/instructions/team-conventions.instructions.md`
- TypeScript 与 Vue 编码细则：`.github/instructions/coding-standards.instructions.md`
- 目录落位与命名：`.github/instructions/directory-structure.instructions.md`
- Monorepo 包边界与归属：`.github/instructions/monorepo-architecture.instructions.md`
- 构建测试与工具链：`.github/instructions/tooling-build-test.instructions.md`

## Agent 路由

- 前端渲染任务：`.github/agents/frontend-expert.agent.md`
- 后端/数据层设计任务：`.github/agents/backend-expert.agent.md`

## Skill 路由

- 功能交付：`.github/skills/feature-delivery/SKILL.md`
- 代码评审：`.github/skills/code-review-checklist/SKILL.md`
- 构建排障：`.github/skills/build-troubleshooting/SKILL.md`

## 仓库事实

- 主包结构：`packages/hao-config`、`packages/hao-gl`、`packages/hao-math`、`packages/hao-template`、`packages/hao-worker-pool`。
- `packages/hao-gl` 是核心渲染库，`stage` 仅用于演示与验证。
- 目前仓库未发现数据库访问层与 ORM 依赖。

## Copilot 执行准则

- 变更前先确定落层：common/base/threejs/stage/tests。
- 先改类型与接口，再改实现。
- 修改公共能力时同步检查导出链（最近层级 `index.ts` 与 `src/index.ts`）。
- 变更后至少执行最小验证命令。

## 推荐验证命令

- 安装依赖：`pnpm i`
- 全仓构建：`pnpm build`
- 单包构建：`pnpm --filter <pkg-name> build`
- 类型检查：`pnpm --filter @hao/gl type-check`

## 交付输出要求

1. 变更范围与影响面。
2. 文件级修改说明。
3. 验证命令和结果。
4. 风险与回滚建议。
