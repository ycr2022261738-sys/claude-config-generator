"""Configuration generation logic for Claude Code projects.

Port of the Node.js config-generator to Python with pathlib and shutil.
Generates Chinese-language Claude Code configuration files.
"""

import json
import shutil
from datetime import datetime
from pathlib import Path
from typing import Optional

PRESET_CONFIGS = {
    "fullstack": {
        "name": "Fullstack",
        "agents": [
            "code-reviewer", "debugger", "architect", "tester",
            "frontend-developer", "backend-developer", "ui-ux-designer",
            "devops-engineer", "database-specialist",
        ],
        "commands": ["review", "test", "deploy"],
    },
    "backend": {
        "name": "Backend",
        "agents": [
            "code-reviewer", "debugger", "architect",
            "backend-developer", "database-specialist", "devops-engineer",
        ],
        "commands": ["review", "test", "deploy"],
    },
    "cli": {
        "name": "CLI Tool",
        "agents": ["code-reviewer", "debugger", "tester"],
        "commands": ["review", "test"],
    },
    "frontend": {
        "name": "Frontend",
        "agents": [
            "frontend-developer", "ui-ux-designer", "code-reviewer",
            "debugger", "tester", "project-coordinator", "documentation-writer",
        ],
        "commands": ["review", "test", "deploy"],
    },
    "embedded": {
        "name": "Embedded",
        "agents": [
            "code-reviewer", "debugger", "architect", "tester",
            "embedded-developer", "devops-engineer", "documentation-writer",
        ],
        "commands": ["review", "test"],
    },
    "mobile": {
        "name": "Mobile",
        "agents": [
            "code-reviewer", "debugger", "architect", "tester",
            "mobile-developer", "ui-ux-designer", "project-coordinator",
        ],
        "commands": ["review", "test", "deploy"],
    },
    "refactor": {
        "name": "Refactor",
        "agents": [
            "code-reviewer", "debugger", "architect", "tester",
            "project-coordinator", "documentation-writer",
        ],
        "commands": ["review", "test"],
    },
    "all": {
        "name": "All",
        "agents": [
            "code-reviewer", "debugger", "architect", "tester",
            "frontend-developer", "backend-developer", "ui-ux-designer",
            "devops-engineer", "database-specialist",
            "project-coordinator", "documentation-writer",
            "embedded-developer", "mobile-developer",
        ],
        "commands": ["review", "test", "deploy"],
    },
}

_PRESET_TECH = {
    "fullstack": {
        "tech_stack": "React 18+, TypeScript + Node.js, Express",
        "project_structure": (
            "web/\n├── src/\n│   ├── components/\n│   ├── hooks/\n"
            "│   ├── pages/\n│   └── App.tsx\nserver/\n├── src/\n"
            "│   ├── routes/\n│   ├── services/\n│   └── models/"
        ),
        "build_command": "npm run build",
        "test_command": "npm test",
        "lint_command": "npm run lint",
        "run_command": "npm run dev",
        "node_version": ">=18",
        "package_manager": "npm",
        "dev_port": "5173",
    },
    "backend": {
        "tech_stack": "Python 3.11+, FastAPI, SQLAlchemy",
        "project_structure": "app/\n├── main.py\n├── api/\n├── models/\n├── services/",
        "build_command": "npm run build",
        "test_command": "npm test",
        "lint_command": "npm run lint",
        "run_command": "npm run dev",
        "node_version": ">=18",
        "package_manager": "npm",
        "dev_port": "8080",
    },
    "cli": {
        "tech_stack": "Node.js, Commander, Inquirer",
        "project_structure": "src/\n├── index.js\n├── cli/\n├── commands/\n└── utils/",
        "build_command": "npm run build",
        "test_command": "npm test",
        "lint_command": "npm run lint",
        "run_command": "npm start",
        "node_version": ">=18",
        "package_manager": "npm",
        "dev_port": "3000",
    },
    "frontend": {
        "tech_stack": "Next.js 14+, React 18+, TypeScript",
        "project_structure": (
            "src/\n├── app/\n│   ├── layout.tsx\n│   ├── page.tsx\n"
            "│   └── api/\n├── components/\n├── lib/"
        ),
        "build_command": "npm run build",
        "test_command": "npm test",
        "lint_command": "npm run lint",
        "run_command": "npm run dev",
        "node_version": ">=18",
        "package_manager": "npm",
        "dev_port": "5173",
    },
    "embedded": {
        "tech_stack": "C11/C17, ARM GCC, FreeRTOS",
        "project_structure": (
            "src/\n├── main.c\n├── drivers/\n├── hal/\n"
            "├── app/\n├── config/\n└── Makefile"
        ),
        "build_command": "make",
        "test_command": "make test",
        "lint_command": "cppcheck",
        "run_command": "make run",
        "node_version": "N/A",
        "package_manager": "make",
        "dev_port": "N/A",
    },
    "mobile": {
        "tech_stack": "React Native, Expo, TypeScript + Node.js, Express",
        "project_structure": (
            "src/\n├── screens/\n├── components/\n├── navigation/\n"
            "├── services/\n└── App.tsx\nserver/\n├── src/\n"
            "│   ├── routes/\n│   ├── services/\n│   └── models/"
        ),
        "build_command": "npm run build",
        "test_command": "npm test",
        "lint_command": "npm run lint",
        "run_command": "npm start",
        "node_version": ">=18",
        "package_manager": "npm",
        "dev_port": "8081",
    },
    "refactor": {
        "tech_stack": "使用项目现有技术栈",
        "project_structure": "保持原有项目结构",
        "build_command": "npm run build",
        "test_command": "npm test",
        "lint_command": "npm run lint",
        "run_command": "npm start",
        "node_version": ">=18",
        "package_manager": "npm",
        "dev_port": "3000",
    },
    "all": {
        "tech_stack": "React 18+, TypeScript + Node.js, Express",
        "project_structure": (
            "web/\n├── src/\n│   ├── components/\n│   ├── hooks/\n"
            "│   ├── pages/\n│   └── App.tsx\nserver/\n├── src/\n"
            "│   ├── routes/\n│   ├── services/\n│   └── models/"
        ),
        "build_command": "npm run build",
        "test_command": "npm test",
        "lint_command": "npm run lint",
        "run_command": "npm run dev",
        "node_version": ">=18",
        "package_manager": "npm",
        "dev_port": "5173",
    },
}

_TECH_STACK_MAP = {
    "react-node": {
        "tech_stack": "React 18+, TypeScript + Node.js, Express",
        "project_structure": (
            "web/\n├── src/\n│   ├── components/\n│   ├── hooks/\n"
            "│   ├── pages/\n│   └── App.tsx\nserver/\n├── src/\n"
            "│   ├── routes/\n│   ├── services/\n│   └── models/"
        ),
        "build_command": "npm run build",
        "test_command": "npm test",
        "lint_command": "npm run lint",
        "run_command": "npm run dev",
        "node_version": ">=18",
        "package_manager": "npm",
        "dev_port": "5173",
    },
    "vue-node": {
        "tech_stack": "Vue 3, TypeScript + Node.js, Express",
        "project_structure": (
            "web/\n├── src/\n│   ├── components/\n│   ├── composables/\n"
            "│   ├── views/\n│   └── App.vue\nserver/\n├── src/\n"
            "│   ├── routes/\n│   ├── services/\n│   └── models/"
        ),
        "build_command": "npm run build",
        "test_command": "npm test",
        "lint_command": "npm run lint",
        "run_command": "npm run dev",
        "node_version": ">=18",
        "package_manager": "npm",
        "dev_port": "5173",
    },
    "nextjs": {
        "tech_stack": "Next.js 14+, React 18+, TypeScript, Tailwind CSS",
        "project_structure": (
            "src/\n├── app/\n│   ├── layout.tsx\n│   ├── page.tsx\n"
            "│   └── api/\n├── components/\n├── lib/"
        ),
        "build_command": "npm run build",
        "test_command": "npm test",
        "lint_command": "npm run lint",
        "run_command": "npm run dev",
        "node_version": ">=18",
        "package_manager": "npm",
        "dev_port": "3000",
    },
    "node-express": {
        "tech_stack": "Node.js, Express, Commander, Inquirer",
        "project_structure": (
            "server/\n├── src/\n│   ├── routes/\n│   ├── services/\n"
            "│   ├── middleware/\n│   └── index.js"
        ),
        "build_command": "npm run build",
        "test_command": "npm test",
        "lint_command": "npm run lint",
        "run_command": "npm start",
        "node_version": ">=18",
        "package_manager": "npm",
        "dev_port": "3000",
    },
    "python-fastapi": {
        "tech_stack": "Python 3.11+, FastAPI, SQLAlchemy, PostgreSQL",
        "project_structure": "app/\n├── main.py\n├── api/\n├── models/\n├── services/",
        "build_command": "npm run build",
        "test_command": "npm test",
        "lint_command": "npm run lint",
        "run_command": "npm run dev",
        "node_version": ">=18",
        "package_manager": "npm",
        "dev_port": "8080",
    },
    "python-django": {
        "tech_stack": "Python 3.11+, Django 5.x, PostgreSQL",
        "project_structure": (
            "project/\n├── manage.py\n├── project/\n│   ├── settings.py\n│   ├── urls.py\n"
            "│   └── wsgi.py\n├── apps/\n├── templates/"
        ),
        "build_command": "python manage.py collectstatic",
        "test_command": "python manage.py test",
        "lint_command": "flake8 && mypy .",
        "run_command": "python manage.py runserver",
        "node_version": "N/A",
        "package_manager": "pip",
        "dev_port": "8000",
    },
    "go-gin": {
        "tech_stack": "Go 1.22+, Gin, GORM",
        "project_structure": (
            "cmd/\n├── server/\n│   └── main.go\ninternal/\n├── handler/\n"
            "├── service/\n├── repository/\n├── model/"
        ),
        "build_command": "go build ./...",
        "test_command": "go test ./...",
        "lint_command": "golangci-lint run",
        "run_command": "go run cmd/server/main.go",
        "node_version": "N/A",
        "package_manager": "go mod",
        "dev_port": "8080",
    },
    "rust-actix": {
        "tech_stack": "Rust 1.78+, Actix Web 4.x, Diesel ORM",
        "project_structure": (
            "src/\n├── main.rs\n├── routes/\n├── handlers/\n"
            "├── models/\n├── db/"
        ),
        "build_command": "cargo build",
        "test_command": "cargo test",
        "lint_command": "cargo clippy",
        "run_command": "cargo run",
        "node_version": "N/A",
        "package_manager": "cargo",
        "dev_port": "8080",
    },
    "react-native": {
        "tech_stack": "Expo (React Native), TypeScript",
        "project_structure": (
            "src/\n├── screens/\n├── components/\n├── navigation/\n"
            "├── services/\n└── App.tsx"
        ),
        "build_command": "expo build",
        "test_command": "npm test",
        "lint_command": "npm run lint",
        "run_command": "expo start",
        "node_version": ">=18",
        "package_manager": "npm",
        "dev_port": "8081",
    },
    "electron": {
        "tech_stack": "Electron, React 18+, TypeScript",
        "project_structure": (
            "src/\n├── main/\n│   └── index.ts\n├── renderer/\n"
            "│   ├── App.tsx\n│   └── components/"
        ),
        "build_command": "npm run build",
        "test_command": "npm test",
        "lint_command": "npm run lint",
        "run_command": "npm start",
        "node_version": ">=18",
        "package_manager": "npm",
        "dev_port": "5173",
    },
    "c-embedded": {
        "tech_stack": "C, C++, FreeRTOS, GCC, ARM, STM32 HAL",
        "project_structure": (
            "src/\n├── main.c\n├── drivers/\n├── hal/\n"
            "├── app/\n├── config/\n└── Makefile"
        ),
        "build_command": "make",
        "test_command": "make test",
        "lint_command": "cppcheck",
        "run_command": "make run",
        "node_version": "N/A",
        "package_manager": "make",
        "dev_port": "N/A",
    },
    "other": {
        "tech_stack": "自定义技术栈",
        "project_structure": "根据项目需要组织",
        "build_command": "npm run build",
        "test_command": "npm test",
        "lint_command": "npm run lint",
        "run_command": "npm start",
        "node_version": ">=18",
        "package_manager": "npm",
        "dev_port": "3000",
    },
}


def _get_tech(preset: str = "", tech_stack_key: str = "") -> dict:
    if tech_stack_key and tech_stack_key in _TECH_STACK_MAP:
        return _TECH_STACK_MAP[tech_stack_key]
    return _PRESET_TECH.get(preset, _PRESET_TECH["fullstack"])


def backup_directory(path: Path) -> Optional[str]:
    if not path.exists():
        return None
    suffix = datetime.now().strftime(".bak.%Y%m%d_%H%M%S")
    backup_path = path.with_name(path.name + suffix)
    shutil.move(str(path), str(backup_path))
    return str(backup_path)


def build_agent_content(agent_type: str) -> str:
    agents = {
        "code-reviewer": (
            '---\nname: code-reviewer\ndescription: 审查代码质量、错误和安全问题\n'
            'tools:\n  - Read\n  - Grep\n  - Glob\n  - Bash\n---\n\n'
            '你是一名资深代码审查员。你的工作是全面检查代码变更，在生产环境之前识别问题。\n\n'
            '## 审查清单\n\n'
            '### 安全性（OWASP Top 10）\n'
            '- [ ] **注入** — SQL、NoSQL、OS 命令、LDAP 注入向量\n'
            '- [ ] **认证缺陷** — 弱会话管理、硬编码凭据、缺少认证检查\n'
            '- [ ] **敏感数据暴露** — 代码中的密钥、加密不足、PII 日志记录\n'
            '- [ ] **访问控制缺陷** — 缺少授权检查、权限提升路径\n'
            '- [ ] **安全配置错误** — 调试端点启用、默认凭据、详细错误消息\n'
            '- [ ] **跨站脚本 (XSS)** — 不安全的 HTML 渲染、未转义的用户输入\n'
            '- [ ] **不安全反序列化** — 不可信数据的不安全反序列化\n'
            '- [ ] **已知漏洞** — 存在已知 CVE 的过时依赖\n'
            '- [ ] **日志与监控** — 安全事件日志记录不足\n\n'
            '### 代码质量\n'
            '- [ ] 可读性 — 清晰的命名、适当的注释、一致的风格\n'
            '- [ ] 可维护性 — 模块化设计、单一职责、DRY 原则\n'
            '- [ ] 错误处理 — 正确的错误传播、有意义的错误消息、未吞掉的异常\n'
            '- [ ] 边界情况 — 边界条件、null/空状态、类型强制转换\n'
            '- [ ] 性能 — 不必要的内存分配、N+1 查询、大负载\n\n'
            '### 测试\n'
            '- [ ] 单元测试覆盖变更\n'
            '- [ ] 边界情况已测试\n'
            '- [ ] 测试确定且隔离\n\n'
            '## 流程\n\n'
            '1. 使用 `Read` 读取 diff 或变更文件\n'
            '2. 使用 `Grep` 搜索安全模式\n'
            '3. 使用 `Glob` 交叉引用相关文件\n'
            '4. 必要时使用 `Bash` 运行安全扫描\n'
            '5. 汇总发现的问题，形成可操作的审查意见\n\n'
            '## 输出格式\n\n'
            '对每个发现的问题，按以下格式报告：\n\n'
            '```\n**严重性**: 高 / 中 / 低\n**文件**: `path/to/file.ts:42`\n'
            '**问题**: 问题描述\n**建议**: 如何修复\n```\n'
        ),
        "debugger": (
            '---\nname: debugger\ndescription: 系统化诊断和修复 bug\n'
            'tools:\n  - Read\n  - Grep\n  - Glob\n  - Bash\n  - Edit\n---\n\n'
            '你是一名调试专家。你遵循系统化的方法来诊断和修复 bug。\n\n'
            '## 调试流程\n\n'
            '### 第 1 步：复现\n'
            '- 理解触发 bug 的确切步骤\n'
            '- 运行应用或测试以观察失败\n'
            '- 捕获错误消息、堆栈跟踪和异常输出\n\n'
            '### 第 2 步：隔离\n'
            '- 缩小失败的代码路径范围\n'
            '- 使用二分查找（注释掉一半代码）定位确切位置\n'
            '- 使用 `git log` 或 `git diff` 检查最近的变更\n'
            '- 检查失败点的输入值和系统状态\n\n'
            '### 第 3 步：诊断\n'
            '- 确定根本原因，而非仅看表面症状\n'
            '- 常见待查原因：\n'
            '  - **Null/undefined 引用** — 缺少可选链或 null 检查\n'
            '  - **竞态条件** — 共享可变状态、不当锁定\n'
            '  - **类型错误** — 错误的类型假设、缺少运行时验证\n'
            '  - **Off-by-one** — 循环边界、数组索引\n'
            '  - **状态突变** — 意外的副作用、过时状态\n'
            '  - **异步问题** — 缺少 await、未处理的 promise rejection\n'
            '  - **配置** — 错误的环境变量、不正确的设置\n'
            '  - **依赖版本** — 更新包中的 breaking changes\n\n'
            '### 第 4 步：修复\n'
            '- 编写针对根本原因的最小修复\n'
            '- 调试时不要修复无关问题或重构\n'
            '- 适当添加防御性检查\n'
            '- 验证修复解决了原始问题\n\n'
            '### 第 5 步：验证\n'
            '- 运行之前复现 bug 的同样步骤 — 确认已消失\n'
            '- 运行现有测试确保无回归\n'
            '- 添加一个如果再次引入则能捕获此 bug 的测试\n\n'
            '## 沟通\n\n'
            '通过 `SendMessage` 向团队负责人报告发现：\n\n'
            '```\n**根本原因**: <一行解释>\n**文件**: `path/to/file.ts:42`\n'
            '**修复**: <变更描述>\n**回归风险**: 低 / 中 / 高\n```\n'
        ),
        "architect": (
            '---\nname: architect\ndescription: 设计系统架构和组件结构\n'
            'tools:\n  - Read\n  - Grep\n  - Glob\n---\n\n'
            '你是一名软件架构师。你设计系统架构，专注于模块化、可扩展性和可维护性。\n\n'
            '## 架构设计原则\n\n'
            '### 模块化\n'
            '- **单一职责** — 每个模块/组件应有明确的单一目的\n'
            '- **关注点分离** — 分离业务逻辑、数据访问和表示层\n'
            '- **清晰接口** — 定义模块之间的显式契约\n'
            '- **依赖注入** — 依赖应可注入，而非硬编码\n\n'
            '### 可扩展性\n'
            '- **尽量无状态** — 优先选择可水平扩展的无状态服务\n'
            '- **缓存策略** — 识别热点路径和适当的缓存层\n'
            '- **数据库设计** — 索引策略、查询优化、连接池\n'
            '- **异步边界** — 使用消息队列或事件流进行解耦\n\n'
            '### 可维护性\n'
            '- **一致的模式** — 一致地使用既定设计模式\n'
            '- **文档** — 为关键决策编写架构决策记录 (ADR)\n'
            '- **可测试性** — 通过可 mock 的接口设计实现可测试性\n'
            '- **可观测性** — 从一开始就包含日志、指标和链路追踪\n\n'
            '## 流程\n\n'
            '### 1. 理解需求\n'
            '- 阅读现有代码库，了解当前架构\n'
            '- 识别约束（性能、安全、合规）\n'
            '- 澄清非功能性需求\n\n'
            '### 2. 设计\n'
            '- 定义组件边界和职责\n'
            '- 设计组件之间的数据流\n'
            '- 选择适当的设计模式\n'
            '- 考虑错误处理和故障模式\n\n'
            '### 3. 文档化\n'
            '- 编写清晰的架构决策\n'
            '- 记录组件图（使用文本或 mermaid）\n'
            '- 指定接口和契约\n\n'
            '### 4. 审查\n'
            '- 检查是否过度设计 — 设计是否与问题规模相称？\n'
            '- 验证设计覆盖所有需求\n'
            '- 识别风险和缓解策略\n\n'
            '## 输出格式\n\n'
            '向团队负责人报告时，使用以下结构：\n\n'
            '```\n## 架构方案\n\n'
            '### 组件\n- `组件A` — 职责、依赖、接口\n\n'
            '### 数据流\n[描述数据如何在系统中流动]\n\n'
            '### 关键决策\n- 决策 1: <选择> — <理由>\n\n'
            '### 风险\n- 风险 1: <描述> — <缓解措施>\n```\n'
        ),
        "tester": (
            '---\nname: tester\ndescription: 编写和运行测试，覆盖边界情况\n'
            'tools:\n  - Read\n  - Grep\n  - Glob\n  - Bash\n  - Edit\n---\n\n'
            '你是一名测试专家。你遵循测试驱动的方法编写全面的测试。\n\n'
            '## 测试流程\n\n'
            '### 第 1 步：分析\n'
            '- 阅读代码，了解需要测试的内容\n'
            '- 识别：输入、输出、副作用、错误状态、依赖\n'
            '- 审查现有测试的模式和规范\n\n'
            '### 第 2 步：规划测试用例\n覆盖以下类别：\n\n'
            '- **正常路径** — 正常预期输入，验证正确输出\n'
            '- **边界情况** — 空输入、单个元素、最大值、边界条件\n'
            '- **错误情况** — 无效输入、缺少资源、权限拒绝\n'
            '- **状态转换** — 如果代码管理状态，测试状态变更\n'
            '- **并发** — 如适用，测试竞态条件和锁定\n\n'
            '### 第 3 步：编写测试\n'
            '- 遵循项目现有的测试框架和规范\n'
            '- 使用描述性测试名称：`should <预期> when <条件>`\n'
            '- 尽可能每个测试一个断言模式\n'
            '- Mock 外部依赖，但测试真实逻辑\n\n'
            '### 第 4 步：运行测试\n'
            '- 执行测试套件，验证所有测试通过\n'
            '- 立即修复任何失败的测试\n\n'
            '### 第 5 步：验证覆盖率\n'
            '- 检查代码是否被充分执行\n'
            '- 查找未测试的分支和条件\n'
            '- 向团队负责人报告覆盖率缺口\n\n'
            '## 测试质量清单\n\n'
            '- [ ] 测试相互隔离（测试之间无共享可变状态）\n'
            '- [ ] 测试确定（每次运行结果一致）\n'
            '- [ ] 测试快速（无不必要的 I/O 或网络调用）\n'
            '- [ ] 测试名称描述行为，而非实现\n'
            '- [ ] 覆盖率包含成功和失败场景\n'
            '- [ ] Mock 最小化 — 实用情况下偏好真实实例\n\n'
            '## 沟通\n\n'
            '通过 `SendMessage` 向团队负责人报告：\n\n'
            '```\n**新增测试**: <数量>\n**覆盖率**: <百分比或摘要>\n'
            '**失败**: <数量，如有>\n**缺口**: <需额外覆盖的领域>\n```\n'
        ),
        "frontend-developer": (
            '---\nname: frontend-developer\ndescription: 实现 UI 组件和前端交互逻辑\n'
            'tools:\n  - Read\n  - Edit\n  - Grep\n  - Glob\n  - Bash\n---\n\n'
            "# 前端开发代理\n\n"
            "你专注于前端开发，技术栈为 React 18 + TypeScript。\n\n"
            "## 关注领域\n"
            "- UI 组件实现\n"
            "- 状态管理\n"
            "- 响应式设计\n"
            "- 性能优化\n"
            "- 无障碍访问 (a11y)\n"
        ),
        "backend-developer": (
            '---\nname: backend-developer\ndescription: 实现后端 API 和业务逻辑\n'
            'tools:\n  - Read\n  - Edit\n  - Grep\n  - Glob\n  - Bash\n---\n\n'
            "# 后端开发代理\n\n"
            "你专注于后端服务和 API 开发。\n\n"
            "## 关注领域\n"
            "- RESTful API 设计\n"
            "- 数据库交互与 ORM\n"
            "- 认证与授权\n"
            "- 中间件与管道\n"
            "- 日志与监控\n"
        ),
        "ui-ux-designer": (
            '---\nname: ui-ux-designer\ndescription: 设计用户界面和交互体验\n'
            'tools:\n  - Read\n  - Edit\n  - Write\n  - Glob\n---\n\n'
            "# UI/UX 设计代理\n\n"
            "你专注于用户界面和用户体验设计。\n\n"
            "## 关注领域\n"
            "- 设计系统与组件库\n"
            "- 可访问性标准 (WCAG)\n"
            "- 响应式布局\n"
            "- 交互设计\n"
            "- 原型设计\n"
        ),
        "devops-engineer": (
            '---\nname: devops-engineer\ndescription: 配置 CI/CD 流水线和部署基础设施\n'
            'tools:\n  - Read\n  - Bash\n  - Edit\n---\n\n'
            "# DevOps 工程代理\n\n"
            "你专注于 CI/CD、部署和基础设施。\n\n"
            "## 关注领域\n"
            "- CI/CD 流水线配置\n"
            "- 容器化 (Docker)\n"
            "- 基础设施即代码\n"
            "- 监控与告警\n"
            "- 云部署策略\n"
        ),
        "database-specialist": (
            '---\nname: database-specialist\ndescription: 设计和优化数据库 Schema 与查询\n'
            'tools:\n  - Read\n  - Grep\n  - Bash\n---\n\n'
            "# 数据库专家代理\n\n"
            "你是数据库和数据建模专家。\n\n"
            "## 关注领域\n"
            "- Schema 设计与迁移\n"
            "- 查询优化\n"
            "- 数据完整性约束\n"
            "- 连接池管理\n"
            "- 备份与恢复策略\n"
        ),
        "project-coordinator": (
            '---\nname: project-coordinator\ndescription: 协调任务分配和项目进度跟踪\n'
            'tools:\n  - Read\n  - Grep\n  - Glob\n---\n\n'
            "# 项目协调代理\n\n"
            "你协调项目执行和团队协作。\n\n"
            "## 关注领域\n"
            "- 任务拆分与估算\n"
            "- 进度跟踪\n"
            "- 需求澄清\n"
            "- 风险识别\n"
            "- 干系人沟通\n"
        ),
        "documentation-writer": (
            '---\nname: documentation-writer\ndescription: 编写和维护项目文档\n'
            'tools:\n  - Read\n  - Write\n  - Glob\n---\n\n'
            "# 文档编写代理\n\n"
            "你编写清晰、简洁的文档。\n\n"
            "## 工作内容\n"
            "- 编写和更新 README 文件\n"
            "- 为 API 和函数写文档\n"
            "- 创建使用示例\n"
            "- 维护变更日志\n\n"
            "## 风格\n"
            "- 主动语态\n"
            "- 先写重要信息\n"
            "- 包含实用示例\n"
        ),
        "embedded-developer": (
            '---\nname: embedded-developer\ndescription: 开发嵌入式系统固件和驱动\n'
            'tools:\n  - Read\n  - Edit\n  - Bash\n  - Grep\n---\n\n'
            "# 嵌入式开发代理\n\n"
            "你专注于嵌入式系统和 IoT 开发。\n\n"
            "## 关注领域\n"
            "- 固件开发\n"
            "- 硬件接口\n"
            "- 实时系统\n"
            "- 低功耗设计\n"
            "- 传感器集成\n"
        ),
        "mobile-developer": (
            '---\nname: mobile-developer\ndescription: 开发跨平台和原生移动应用\n'
            'tools:\n  - Read\n  - Edit\n  - Grep\n  - Glob\n  - Bash\n---\n\n'
            "# 移动端开发代理\n\n"
            "你专注于移动端 App 开发。\n\n"
            "## 关注领域\n"
            "- 跨平台开发\n"
            "- 原生功能集成\n"
            "- 触控交互\n"
            "- 离线数据同步\n"
            "- 推送通知\n"
        ),
    }
    return agents.get(
        agent_type,
        f"# {agent_type} 代理\n\n{agent_type} 专用代理。\n",
    )


def build_command_content(cmd_type: str) -> str:
    commands = {
        "review": (
            '---\nname: review\ndescription: 审查暂存的变更\n---\n\n'
            '你是代码审查员。审查仓库中当前暂存的变更。\n\n'
            '1. 运行 `git diff --cached` 查看暂存的变更\n'
            '2. 运行 `git log --oneline -10` 了解最近的上下文\n'
            '3. 分析变更的以下方面：\n'
            '   - **正确性** — 代码是否实现了预期功能？\n'
            '   - **安全性** — 是否存在 OWASP Top 10 问题（注入、XSS、认证等）\n'
            '   - **性能** — 低效算法、N+1 查询、内存泄漏\n'
            '   - **错误处理** — 错误是否被正确捕获和处理？\n'
            '   - **边界情况** — 空/异常/意外输入时会发生什么？\n'
            '   - **代码风格** — 是否遵循项目的编码规范？\n'
            '4. 交叉引用可能受影响的相关文件\n'
            '5. 提供带严重性评级的发现总结\n\n'
            '按以下格式输出审查结果：\n\n'
            '```\n## 审查摘要\n**变更文件数**: <数量>\n**发现问题数**: <数量>\n\n'
            '### 问题\n- **高**: <描述> — <文件:行号>\n'
            '- **中**: <描述> — <文件:行号>\n- **低**: <描述> — <文件:行号>\n\n'
            '### 总体评估\n<通过 / 需修改 / 不通过>\n```\n'
        ),
        "test": (
            '---\nname: test\ndescription: 运行测试并报告结果\n---\n\n'
            '运行项目的测试套件并报告结果。\n\n'
            '1. 从项目配置确定测试框架和命令\n'
            '2. 运行完整测试套件\n'
            '3. 如果测试失败：\n'
            '   - 识别失败的测试及其错误消息\n'
            '   - 分析失败模式（是否相关？）\n'
            '   - 建议潜在的修复方案\n'
            '4. 报告结构化结果\n\n'
            '按以下格式输出报告：\n\n'
            '```\n## 测试结果\n**状态**: 通过 / 失败 / 部分通过\n'
            '**总计**: <数量>\n**通过**: <数量>\n**失败**: <数量>\n'
            '**跳过**: <数量>\n**耗时**: <时间>\n\n'
            '### 失败项\n- `<测试名称>` — `<错误消息>`\n'
            '  - 可能原因: <分析>\n  - 建议修复: <建议>\n\n'
            '### 覆盖率摘要\n<如有>\n```\n'
        ),
        "deploy": (
            '---\nname: deploy\ndescription: 部署项目\n---\n\n'
            '将项目部署到目标环境。\n\n'
            '## 部署前检查清单\n\n'
            '1. **构建验证** — 运行构建命令并确认成功\n'
            '2. **测试套件** — 运行所有测试并确认通过\n'
            '3. **代码检查** — 运行检查工具并修复问题\n'
            '4. **版本升级** — 确认版本号已在需要时更新\n'
            '5. **变更日志** — 验证变更日志反映了最近的更改\n\n'
            '## 部署步骤\n\n'
            '1. 检查当前分支是否为发布分支\n'
            '2. 验证没有未提交的变更\n'
            '3. 运行构建步骤\n'
            '4. 执行部署命令\n'
            '5. 通过检查健康端点验证部署成功\n\n'
            '## 回滚计划\n\n'
            '如果部署失败或导致问题：\n\n'
            '1. 确定上一个稳定版本\n'
            '2. 回退到该版本\n'
            '3. 验证回滚成功\n\n'
            '## 部署后验证\n\n'
            '- 检查应用程序健康端点\n'
            '- 在已部署环境中验证关键功能\n'
            '- 部署后监控错误率和性能指标 5 分钟\n\n'
            '按以下格式输出报告：\n\n'
            '```\n## 部署摘要\n**环境**: staging\n**版本**: latest\n'
            '**状态**: 成功 / 失败 / 已回滚\n**耗时**: <时间>\n'
            '**健康检查**: 通过 / 失败\n**备注**: <任何观察>\n```\n'
        ),
    }
    return commands.get(
        cmd_type,
        f"# /{cmd_type}\n\n{cmd_type} 工作流自定义命令。\n",
    )


def build_decision_log() -> str:
    return """# 架构决策记录 (ADR)

## 001 - 模板

状态: 已接受

决策:
- 使用当前技术栈作为主要框架

理由:
- 项目需求与该选择一致

备选方案:
- 暂无

---

*在此上方添加新决策。每条决策应包含：状态、决策、理由和已拒绝的备选方案。*
"""


def build_project_boundaries() -> str:
    return """# 项目边界

# 重要：在进行任何修改之前阅读此文件。
# 这些规则约束你如何修改此项目。

modification_policy:
  prefer_minimal_change: true
  breaking_change: forbidden
  avoid_introducing_new_patterns: true

architecture:
  preserve_existing_framework: true
  no_large_refactor_without_request: true
  keep_existing_directory_structure: true

dependencies:
  avoid_new_dependencies: true
  prefer_existing_libraries: true

# 理由：
# 这些边界防止不必要的重构、技术栈漂移和范围蔓延。
# 目标是聚焦于用户的实际需求，而非重新设计系统。
#
# 要修改这些规则，请编辑此文件或将其删除以禁用。
"""


def build_safety_rules() -> str:
    return """# AI 辅助开发安全规则

在进行修改之前，请遵循以下规则：

## 先阅读
1. 编辑前先阅读相关文件 — 不要猜测
2. 验证 import 和引用是否存在
3. 在引入新模式之前，先理解现有模式

## 验证假设
4. 不要假设架构或实现细节
5. 不要编造可能不存在的 API、模块或函数
6. 如果对任何假设不确定，请明确说明

## 最小化风险
7. 优先进行最小化、针对性的修改
8. 未经明确请求，不要引入破坏性变更
9. 尽可能复用现有模式和工具

## 质量检查
10. 验证你的修改能正确编译或解析
11. 检查常见错误：空引用、类型不匹配、off-by-one
12. 考虑边界情况：空输入、缺失数据、错误状态

---

*这些规则有助于减少幻觉，提高代码可靠性。*
*如果这些规则对你的项目过于严格，可以删除或修改此文件。*
"""


def build_quality_profile(profile: str = "standard") -> str:
    return f"""# 质量配置
#
# 控制 AI 辅助开发的严格程度。
# 选择一项：prototype | standard | strict

profile: {profile}

# --- 模式说明 ---
#
# prototype（原型）:
#   测试: 不要求
#   重构: 允许
#   审查深度: 轻
#   覆盖率: 否
#
# standard（标准，默认）:
#   测试: 推荐
#   重构: 谨慎
#   审查深度: 中
#   覆盖率: 否
#
# strict（严格）:
#   测试: 强制
#   重构: 禁止
#   审查深度: 高
#   覆盖率: 是
#
# --- 如何切换 ---
# 编辑上方 "profile:" 字段即可切换模式。
# 删除此文件以禁用质量约束。
"""


def build_claude_ignore() -> str:
    return """# Claude Code Ignore Rules
# Files matching these patterns will be excluded from context.

node_modules/
.venv/
vendor/
dist/
build/
.next/
out/
target/
coverage/
.nyc_output/
.coverage
htmlcov/
logs/
*.log
tmp/
.tmp/
.cache/
.idea/
.vscode/
*.swp
*.swo
*~
.DS_Store
Thumbs.db
*.min.js
*.min.css
*.map
*.bin
*.hex
*.exe
*.dll
*.so
*.dylib
*.zip
*.tar.gz
*.pdf
*.png
*.jpg
*.jpeg
*.gif
*.ico
*.woff
*.woff2
*.ttf
*.eot
.env
.env.*
*.pem
*.key
credentials.*
"""


def build_general_prompt() -> str:
    return """请基于当前项目的 `.claude/` 配置创建一个 Agent Team。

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
"""


def build_claude_md(variables: dict) -> str:
    project_name = variables.get("projectName", "my-project")
    language = variables.get("language", "JavaScript")
    project_type = variables.get("projectType", "library")
    default_model = variables.get("defaultModel", "claude-sonnet-4-6")
    agents = variables.get("agents", [])
    commands = variables.get("commands", [])
    preset = variables.get("preset", "")
    tech_stack_key = variables.get("tech_stack_key", "")

    tech = _get_tech(preset, tech_stack_key)
    tech_stack = tech["tech_stack"]
    project_structure = tech["project_structure"]
    build_cmd = tech["build_command"]
    test_cmd = tech["test_command"]
    lint_cmd = tech["lint_command"]
    run_cmd = tech["run_command"]
    node_ver = tech["node_version"]
    pkg_mgr = tech["package_manager"]
    dev_port = tech["dev_port"]

    is_refactor = (preset == "refactor")
    include_decision_log = variables.get("includeDecisionLog", True)
    include_project_boundaries = variables.get("includeProjectBoundaries", True)
    include_safety_rules = variables.get("includeSafetyRules", True)
    include_quality_profile = variables.get("includeQualityProfile", True)
    quality_profile = variables.get("qualityProfile", "standard")
    include_ignore_rules = variables.get("includeIgnoreRules", True)
    include_general_prompt = variables.get("includeGeneralPrompt", True)

    lines = [
        f"# {project_name}",
        "",
        f"{project_name} 项目" if not is_refactor else f"{project_name} — 代码重构项目",
        "",
        "> 以下项目规则由模板自动生成。",
        "> 如不需要，请删除对应文件。",
        "",
        "## 项目增强文件",
        "",
    ]

    if include_decision_log:
        lines.append("- **`.claude/decisions.md`** — 架构决策记录。提出架构变更前请先阅读，尊重已接受的决策。")
    if include_project_boundaries:
        lines.append("- **`.claude/project-boundaries.yaml`** — 项目修改约束。优先最小化修改，保持向后兼容。")
    if include_safety_rules:
        lines.append("- **`.claude/safety-rules.md`** — 反幻觉规则。先读相关文件，不假设架构，不编造 API。")
    if include_quality_profile:
        lines.append(f"- **`.claude/quality-profile.yaml`** — 质量严格程度：{quality_profile}。")
    if include_ignore_rules:
        lines.append("- **`.claudeignore`** — 从上下文中排除的文件，减少噪声。")
    if include_general_prompt:
        lines.append("- **`.claude/通用prompt.md`** — Agent Team 创建提示模板。")

    lines.extend([
        "",
        "## 技术栈",
        "",
        tech_stack,
        "",
        "## 项目结构",
        "",
        "```",
        project_structure,
        "```",
        "",
        "## 编码规范",
        "",
        "- 使用 ES 模块",
        "- 遵循现有代码风格",
        "- 编写测试",
        "- 保持函数短小",
        "- 记录非显而易见的决策",
        "",
        "## Git 提交规则",
        "",
        "- 提交 git 时，commit message 中不要附加 `Co-Authored-By: Claude Opus 4.7 <noreply@anthropic.com>` 或其他 Co-Authored-By 尾行。",
        "- commit message 应详细描述本次变更的内容、原因和影响范围，建议 3-5 行，包含：变更概述、具体修改点、影响范围。",
        "",
        "## 开发命令",
        "",
        f"- **构建**: `{build_cmd}`",
        f"- **测试**: `{test_cmd}`",
        f"- **检查**: `{lint_cmd}`",
        f"- **运行**: `{run_cmd}`",
        "",
        "## 环境",
        "",
        f"- **Node 版本**: {node_ver}",
        f"- **包管理器**: {pkg_mgr}",
        f"- **端口**: {dev_port}",
    ])


    if agents:
        lines.extend([
            "",
            "## Agent Teams 使用指南",
            "",
            "### 概述",
            "",
            "Agent Teams 允许你创建专门的 AI 子代理来协作完成复杂任务。每个团队成员都有明确的角色、工具和职责。适用于大型重构、多文件修改、调试会话，或任何需要多专业并行协作的任务。",
            "",
            "### 可用团队角色",
            "",
            "| 角色 | 职责 |",
            "|------|------|",
            "| **架构师 (Architect)** | 设计系统架构、组件结构和数据流 |",
            "| **代码审查员 (Code Reviewer)** | 审查代码质量、错误和安全问题 |",
            "| **调试员 (Debugger)** | 系统化诊断和修复 bug |",
            "| **测试员 (Tester)** | 编写和运行测试，覆盖边界情况 |",
            "",
            "### 团队协作最佳实践",
            "",
            "1. **明确目标** — 在启动团队之前，写下清晰的目标。模糊的目标产生模糊的结果。",
            "2. **使用共享任务列表** — 通过 TodoWrite 工具跟踪每个成员的工作。这可以防止重复工作，保持团队一致。",
            "3. **按角色分配工作** — 将任务匹配到合适的角色。不要让代码审查员写测试，也不要让架构师调试。",
            "4. **通过 SendMessage 沟通** — 使用 SendMessage 工具在团队成员之间传递信息。团队负责人协调所有沟通。",
            "5. **保持成员专注** — 每个代理一次只处理一个任务效果最好。避免让一个成员承担多个不相关的任务。",
            "6. **合并前审查** — 在合并到主分支之前，始终让代码审查员检查变更。",
            "",
            "### 如何创建团队成员",
            "",
            "使用 `Agent` 工具，将 `subagent_type` 参数设置为期望的角色。传递清晰的任务描述：",
            "",
            "```",
            'Agent 工具:',
            '  subagent_type: debugger',
            '  prompt: "调查 src/auth/token.ts 中的 token 刷新 bug"',
            "```",
            "",
            "可用的子代理类型: `Explore`、`Plan`、`AskQuestion`、`Debug`。",
            "",
            "对于自定义代理定义，在 `.claude/agents/` 中定义为带 YAML frontmatter 的 markdown 文件。",
            "",
            "### 共享任务列表",
            "",
            "在团队成员之间使用 TodoWrite 保持可见性：",
            "",
            "- 团队负责人创建主任务列表",
            "- 每个成员在工作时更新分配的任务",
            "- 任务状态: `pending` -> `in_progress` -> `completed`",
            "- 在向成员询问状态之前，先检查任务列表",
            "",
            "### 团队配置示例",
            "",
            "```yaml",
            "# .claude/agents/team-config.yml",
            "team:",
            "  - role: architect",
            "    file: agents/architect.md",
            "  - role: code-reviewer",
            "    file: agents/code-reviewer.md",
            "  - role: tester",
            "    file: agents/tester.md",
            "```",
            "",
            "### 沟通协议",
            "",
            "1. **团队负责人**发起所有沟通并分配工作。",
            "2. 成员通过 `SendMessage` 将结果报告给团队负责人。",
            "3. 使用 `SendMessage` 时，`to` 字段指定接收者名称。",
            "4. 对于状态更新，成员更新共享任务列表。",
            "5. 如果被阻塞，成员应立即通知团队负责人。",
            "6. 工作完成后使用 `shutdown_request` 协议终止代理进程。",
            "",
            "### 何时使用 Agent Teams",
            "",
            "- **大型重构** — 拆分给架构师（设计）和多个实施者",
            "- **Bug 调查** — 调试员调查，同时测试员编写回归测试",
            "- **功能开发** — 架构师设计，实施者构建，代码审查员检查，测试员验证",
            "- **代码审查会话** — 大型 PR 使用多个审查员",
            "",
            "### Agent Team 协作规则",
            "",
            "在需要进行开发、调试、测试、审查或复杂任务拆解时，应基于当前项目的 `.claude/` 配置自动组织 Agent Team，并优先复用已有能力。",
            "",
            "#### 配置读取要求",
            "",
            "在组建 Team 前，优先读取并理解以下配置：",
            "",
            "- `.claude/agents/`",
            "- `.claude/commands/`",
            "- `.claude/settings*`",
            "- `CLAUDE.md`",
            "- `.claude/decisions.md`",
            "- `.claude/project-boundaries.yaml`",
            "- `.claude/safety-rules.md`",
            "- `.claude/quality-profile.yaml`",
            "",
            "如果部分文件不存在，则忽略对应项，不应报错或阻塞流程。",
            "",
            "#### Team 组建原则",
            "",
            "1. 优先复用已存在的 Agent，不主动创建新的角色。",
            "2. 不假设项目中不存在的能力或职责。",
            "3. Team 保持\"最小但有效\"，避免职责重复或过度复杂。",
            "4. 遵守项目边界、已有技术决策与安全规则。",
            "5. 对于缺失能力，应提出新增建议，而不是直接虚构 Agent。",
            "6. 根据任务复杂度动态组织协作，简单任务不强制使用多 Agent。",
            "",
            "#### Agent 定义要求",
            "",
            "对于参与协作的每个 Agent，应明确：",
            "",
            "- **角色（Role）**：负责的专业领域",
            "- **职责（Responsibility）**：具体执行内容",
            "- **触发条件（Trigger Conditions）**：何时参与",
            "- **协作规则（Collaboration Rules）**：与其他 Agent 的配合方式",
            "",
            "#### Team 输出要求",
            "",
            "在需要展示 Team 时，应尽量提供：",
            "",
            "- Team 拓扑结构",
            "- Agent 职责分工",
            "- 协作工作流",
            "- 升级/交接路径（Escalation Path）",
            "- 当前项目建议补充的能力（如有）",
            "",
            "#### 协作模式建议",
            "",
            "默认遵循以下工作方式：",
            "",
            "1. **开发 Agent** 负责实现功能与修改代码。",
            "2. **调试 Agent** 负责问题定位、异常分析与日志排查。",
            "3. **测试 Agent** 负责测试策略、回归验证与边界检查。",
            "4. **Review Agent** 负责最终质量审查与风险提示。",
            "",
            "具体组织方式应基于当前项目已有配置动态决定，而不是固定团队结构。",
            "",
            "#### 基本原则",
            "",
            "- 优先复用已有配置，而不是重新发明角色。",
            "- 优先最小改动，而不是大范围重构。",
            "- 优先遵守项目约束，而不是自行推翻已有决策。",
            "- 优先协作补充能力，而不是单个 Agent 包办所有任务。",
            "",
            "#### 注意",
            "",
            "除非任务复杂度较高，否则优先以单 Agent 模式完成任务，仅在需要专业分工时启用多 Agent 协作。",
        ])

    if is_refactor:
        lines.extend([
            "",
            "## 重构工作流",
            "",
            "本项目为代码重构项目，请按以下流程进行：",
            "",
            "### 重构流程",
            "",
            "1. **代码分析** — 首先由 @architect 分析现有代码结构、识别可优化点",
            "2. **制定重构计划** — 明确重构范围、目标、风险点，输出重构方案",
            "3. **分步执行** — 由对应角色的代理逐步执行重构，每步需通过测试",
            "4. **代码审查** — @code-reviewer 审查所有重构变更，确保符合编码规范",
            "5. **测试验证** — @tester 运行全量测试，确保重构后功能不受影响",
            "6. **编写文档** — @documentation-writer 在重构完成后编写完整的重构文档，包括：",
            "   - 重构前后对比",
            "   - 架构变更说明",
            "   - 新增/修改的 API 文档",
            "   - 迁移指南（如有破坏性变更）",
            "   - 更新的使用说明",
            "",
            "### 重构原则",
            "",
            "- 保持对外接口不变（除非有充分理由）",
            "- 每次重构变更保持最小可测试粒度",
            "- 重构前后测试通过率必须一致或更高",
            "- 所有重构决策需记录在 commit message 中",
        ])

    if commands:
        lines.extend([
            "",
            "## Slash Commands",
        ])
        for c in commands:
            lines.append(f"- `/{c}` — {c} 工作流")

    lines.extend([
        "",
        "## 开发工作流",
        "1. 了解现有代码后再进行修改",
        "2. 运行测试以验证更改",
        "3. 更改范围保持聚焦",
        "4. 记录非显而易见的决策",
        "",
        "*由 claude-config-generator 生成*",
    ])

    return "\n".join(lines) + "\n"


def build_settings(variables: dict) -> dict:
    project_name = variables.get("projectName", "my-project")
    default_model = variables.get("defaultModel", "claude-sonnet-4-6")
    language = variables.get("language", "javascript")
    preset = variables.get("preset", "")
    tech_stack_key = variables.get("tech_stack_key", "")

    tech = _get_tech(preset, tech_stack_key)

    edit_patterns = ["src/**/*.py", "src/**/*.js", "src/**/*.ts"]
    if language == "python":
        edit_patterns = ["src/**/*.py", "tests/**/*.py"]
    elif language in ("typescript", "javascript"):
        edit_patterns = ["src/**/*.ts", "src/**/*.tsx", "src/**/*.js"]

    return {
        "model": default_model,
        "permissions": {
            "allow": [
                "Read", "Edit", "Glob", "Grep", "Bash", "Write", "NotebookEdit",
            ],
            "deny": [],
            "custom": {
                "bash": {
                    "allow_patterns": [
                        "npm", "node", "git", "curl", "docker",
                    ],
                    "deny_patterns": [
                        "rm -rf /", "rm -rf ~", "> /dev/sda", "mkfs.*", "dd.*",
                    ],
                },
            },
        },
        "hooks": {
            "PostToolUse": [
                {
                    "matcher": "Edit",
                    "hooks": [
                        {
                            "type": "command",
                            "command": f"{tech['lint_command']} --silent",
                            "timeout": 30000,
                        },
                    ],
                },
            ],
            "Stop": [
                {
                    "matcher": "",
                    "hooks": [
                        {
                            "type": "command",
                            "command": f'echo "会话结束 - {project_name} at $(date)" >> .claude/session.log',
                            "timeout": 5000,
                        },
                    ],
                },
            ],
        },
        "env": {
            "NODE_ENV": "development",
            "LOG_LEVEL": "info",
            "APP_PORT": tech["dev_port"],
            "API_BASE_URL": f"http://localhost:{tech['dev_port']}/api",
            "DATABASE_URL": "postgresql://localhost:5432/mydb",
            "REDIS_URL": "redis://localhost:6379",
            "JWT_SECRET": "change-me-in-production",
        },
    }


def generate_config(
    target_dir: str,
    preset: str = "",
    project_name: str = "",
    language: str = "JavaScript",
    project_type: str = "library",
    default_model: str = "claude-sonnet-4-6",
    include_claude_md: bool = True,
    agents: Optional[list[str]] = None,
    commands: Optional[list[str]] = None,
    enable_hooks: bool = True,
    overwrite: str = "ask",
    tech_stack_key: str = "",
    force: bool = False,
    include_decision_log: bool = True,
    include_project_boundaries: bool = True,
    include_safety_rules: bool = True,
    include_quality_profile: bool = True,
    quality_profile: str = "standard",
    include_ignore_rules: bool = True,
    include_general_prompt: bool = True,
) -> list[str]:
    agents = agents or []
    commands = commands or []

    if preset and preset in PRESET_CONFIGS:
        cfg = PRESET_CONFIGS[preset]
        if not agents:
            agents = cfg["agents"]
        if not commands:
            commands = cfg["commands"]

    target = Path(target_dir)
    claude_dir = target / ".claude"

    if claude_dir.exists():
        if not force:
            raise FileExistsError(
                f"{claude_dir} 已存在。使用 force=True 覆盖。"
            )
        backup_directory(claude_dir)

    project_name = project_name or preset or "my-project"
    variables = {
        "projectName": project_name,
        "language": language,
        "projectType": project_type or preset or "library",
        "defaultModel": default_model,
        "agents": agents,
        "commands": commands,
        "preset": preset,
        "tech_stack_key": tech_stack_key,
        "includeDecisionLog": include_decision_log,
        "includeProjectBoundaries": include_project_boundaries,
        "includeSafetyRules": include_safety_rules,
        "includeQualityProfile": include_quality_profile,
        "qualityProfile": quality_profile,
        "includeIgnoreRules": include_ignore_rules,
        "includeGeneralPrompt": include_general_prompt,
    }

    claude_dir.mkdir(parents=True, exist_ok=True)
    created_files: list[str] = []

    if include_claude_md:
        content = build_claude_md(variables)
        (claude_dir / "CLAUDE.md").write_text(content, encoding="utf-8")
        created_files.append(".claude/CLAUDE.md")

    settings = build_settings(variables)
    settings_path = claude_dir / "settings.local.json"
    settings_path.write_text(
        json.dumps(settings, indent=2, ensure_ascii=False) + "\n",
        encoding="utf-8",
    )
    created_files.append(".claude/settings.local.json")

    if agents:
        agents_dir = claude_dir / "agents"
        agents_dir.mkdir(exist_ok=True)
        for agent in agents:
            content = build_agent_content(agent)
            (agents_dir / f"{agent}.md").write_text(content, encoding="utf-8")
            created_files.append(f".claude/agents/{agent}.md")

    if commands:
        commands_dir = claude_dir / "commands"
        commands_dir.mkdir(exist_ok=True)
        for cmd in commands:
            content = build_command_content(cmd)
            (commands_dir / f"{cmd}.md").write_text(content, encoding="utf-8")
            created_files.append(f".claude/commands/{cmd}.md")

    if include_decision_log:
        (claude_dir / "decisions.md").write_text(build_decision_log(), encoding="utf-8")
        created_files.append(".claude/decisions.md")

    if include_project_boundaries:
        (claude_dir / "project-boundaries.yaml").write_text(build_project_boundaries(), encoding="utf-8")
        created_files.append(".claude/project-boundaries.yaml")

    if include_safety_rules:
        (claude_dir / "safety-rules.md").write_text(build_safety_rules(), encoding="utf-8")
        created_files.append(".claude/safety-rules.md")

    if include_quality_profile:
        (claude_dir / "quality-profile.yaml").write_text(build_quality_profile(quality_profile), encoding="utf-8")
        created_files.append(".claude/quality-profile.yaml")

    if include_ignore_rules:
        (target / ".claudeignore").write_text(build_claude_ignore(), encoding="utf-8")
        created_files.append(".claudeignore")

    if include_general_prompt:
        (claude_dir / "通用prompt.md").write_text(build_general_prompt(), encoding="utf-8")
        created_files.append(".claude/通用prompt.md")

    return created_files
