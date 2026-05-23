请基于当前项目的 `.claude/` 配置创建一个 Agent Team。

要求：
1. 自动读取现有配置（agents、commands、settings、CLAUDE.md、决策记录、项目边界等）
2. 不要假设不存在的角色
3. 根据已有配置组建最合适的 Team
4. 为每个 Agent 明确：
   - Role
   - Responsibility
   - Trigger Conditions
   - Collaboration Rules
5. 输出 Team 拓扑与工作流
6. 优先复用已有 agent，而不是创建新 agent
7. 缺失能力时说明建议新增什么 agent，而不是直接虚构

目标：
让团队能协同完成当前项目的开发、测试、review 与调试工作。