---
name: code-review-checklist
description: 'Review code changes with repository-specific checklist: layering, API stability, naming, typing, resource disposal, and build impact.'
argument-hint: 'PR范围 + 重点关注点'
user-invocable: true
---

# Code Review Checklist

## 何时使用

- 代码评审。
- 合并前自检。

## 检查清单

1. 分层边界是否正确（common/base/threejs/stage）。
2. 对外 API 是否有破坏性变化。
3. 类型是否收敛，是否引入不必要 `any`。
4. 命名与目录是否符合约定。
5. Three.js 资源释放是否完整（geometry/material/texture/object）。
6. 构建与测试是否受影响并已验证。

## 严重级别建议

- 严重问题：会导致功能错误、构建失败、API 破坏或资源泄漏。
- 中等风险：行为偏差、可维护性明显下降、缺少关键验证。
- 可选优化：风格一致性、可读性、局部重构建议。

## 评审输出要求

- 必须先给问题列表，再给简要总结。
- 每条问题要包含：位置、风险、建议修复方向。
- 若未发现问题，需明确写“未发现阻塞问题”，并说明残余风险或测试空白。

## 输出格式

- 严重问题（必须修复）
- 中等风险（建议修复）
- 可选优化（非阻塞）
