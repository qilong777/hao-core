---
description: 'Use when implementing, refactoring, or reviewing any code in this repository. Covers team conventions for tech stack, directory layout, architecture, interfaces, naming, comments, error handling, and data-layer expectations.'
name: 'Hao Core Team Conventions'
applyTo: ['packages/**', 'turbo.json', 'package.json', 'pnpm-workspace.yaml']
---

# Hao Core Team Conventions

本文件是团队约束的汇总层，和其他 instructions 配合使用：

- 代码风格与 TS 细则：`coding-standards.instructions.md`
- 目录和文件落位：`directory-structure.instructions.md`
- Monorepo 架构边界：`monorepo-architecture.instructions.md`
- 构建与测试策略：`tooling-build-test.instructions.md`

若规则冲突，遵循优先级：更具体目录规则优先于全局规则。

## 1) 技术栈

- Monorepo：pnpm workspace + Turbo。
- 主语言：TypeScript。
- 前端与示例：Vue 3 + Vite。
- 渲染核心：Three.js。
- 依赖注入：Inversify（配合 `reflect-metadata`）。
- 质量工具：ESLint、Stylelint、Prettier、Commitlint（基线由 `@hao/config` 提供）。

Do:

- 新能力优先复用现有工具链，不重复引入同类基础设施。

Don't:

- 在包内私自引入与工作区冲突的构建或格式化工具。

## 2) 目录结构

- 根目录只保留 workspace 编排与共享配置。
- `packages/hao-config`：lint/format/tsconfig/commitlint 统一基线。
- `packages/hao-gl`：图形渲染主库。
- `packages/hao-math`：数学能力。
- `hao-gl/src/common`：跨渲染器常量、接口、工具。
- `hao-gl/src/core/base`：渲染器无关抽象层。
- `hao-gl/src/core/threejs`：Three.js 具体实现层。
- `hao-gl/stage`：演示与调试应用，不纳入公共 API。
- `hao-gl/tests`：单元测试与算法验证。

Do:

- 新文件优先放到最小职责目录，避免创建“万能 util”。

Don't:

- 把 stage 演示逻辑直接放入 `src/core/base`。

## 3) 编码风格

- 优先 TypeScript，公共 API 使用显式类型。
- 类型导入使用 `import type`。
- 避免 `any`，必要时将其隔离在边界层并说明原因。
- 遵循格式规范：`singleQuote: true`、`semi: true`、`printWidth: 100`、`trailingComma: all`。
- 不通过关闭规则绕过 lint/type-check，优先修复根因。

## 4) 架构分层

- 先抽象后实现：先在 common/base 定义契约，再实现 threejs。
- `stage` 与 `src` 双向解耦：stage 可依赖库，库不依赖 stage。
- 公共导出通过分层 `index.ts` 聚合。
- Three.js 专有能力只放 `src/core/threejs/**`。

Do:

- 设计时先判断能力属于“跨渲染器”还是“Three.js 专有”。

Don't:

- 让 `base` 引入 `three` 类型或运行时对象。

## 5) 接口规范

- 公共契约优先放 `*.interface.ts`。
- 接口命名使用 `I` 前缀（如 `IPrimitive`、`ICanvas`）。
- 多参数函数优先使用 `options/params` 对象。
- 可选字段在接口或注释中声明默认行为。
- 对外接口优先向后兼容，新增字段尽量可选。

## 6) 错误处理方式

- 参数或状态非法时明确 `throw new Error(...)`，错误信息需包含可定位上下文。
- 异步流程通过显式 `onError` 或 Promise 链传递错误，不吞错。
- 资源释放逻辑应幂等，允许重复调用。
- 允许在 stage 做降级处理，但需记录原因。

Do:

- 抛错信息中带上关键参数（类型、值、阶段）。

Don't:

- 使用空 `catch {}` 或无日志的 silent fail。

## 7) 数据库规范

当前状态：仓库未发现数据库访问层、ORM 与迁移脚本。

未来若新增后端/数据层，默认要求：

- 数据访问与渲染核心严格解耦，单独包/目录维护。
- 连接配置、密钥、凭据必须来自环境变量，不入库。
- schema 变更必须有迁移与回滚策略。
- 接口契约先行（请求/响应类型先定义，再实现逻辑）。

## 8) 注释规范

- 注释优先描述“为什么”“边界条件”“算法约束”。
- 复杂几何与矩阵流程使用短块注释说明输入/输出。
- 对外 API、复杂类型和非直观逻辑建议使用 JSDoc。
- 注释随代码同步更新，过期注释在同次提交中清理。

## 9) 命名规范

- 文件名小写并使用语义后缀：`*.interface.ts`、`*.constant.ts`、`*.utils.ts`、`*.primitive.ts`、`*.manager.ts`。
- 类型/类/枚举：`PascalCase`。
- 接口：`I` 前缀 + `PascalCase`。
- 变量/函数/方法：`camelCase`。
- 名称要表达几何、材质、实例职责，避免歧义缩写。

## Copilot 执行约定

- 变更前先判断层级：common/base/threejs/stage/tests。
- 新导出同步更新最近层级 `index.ts`，并评估是否进入公共入口 `src/index.ts`。
- 若请求涉及构建/测试，优先使用 workspace 已定义命令。
