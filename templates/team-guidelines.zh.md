# Agent Team 协作指南

复杂任务可使用多 Agent 协作。

## 默认角色

- **architect** — 系统架构设计、组件结构、数据流
- **debugger** — 系统化诊断和修复 bug
- **tester** — 测试策略、回归验证、边界覆盖
- **reviewer** — 代码质量审查与风险评估

## Team 组建原则

1. 优先复用 `.claude/agents/` 中已有 Agent。
2. 不主动创建不存在的角色。
3. Team 保持"最小但有效" — 避免职责重复。
4. 简单任务优先单 Agent 模式。
5. 缺失能力可提出建议，但不要虚构角色。

## 推荐协作模式

### 功能开发

developer → reviewer → tester

### Bug 修复

debugger → developer → tester

### 重构

architect → developer → reviewer → tester

### 复杂分析

architect → debugger → reviewer

具体组织方式应根据当前项目已有 Agent 动态决定，而不是固定团队结构。

## 输出建议

展示 Team 时提供：

- Team 拓扑结构
- Agent 职责分工
- 协作工作流
- 升级/交接路径
- 建议补充的能力（如有）

## 沟通协议

- 团队负责人发起沟通并分配工作。
- 成员通过 `SendMessage` 报告结果。
- 使用共享任务列表（TodoWrite）防止重复工作。
- 如被阻塞，立即通知团队负责人。
