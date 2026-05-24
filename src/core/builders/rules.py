"""Rule content builder for .claude/rules/ files."""


def build_rule(name: str) -> str:
    rules = {
        "code-style": """# Code Style Rules

## Language-Specific

- Follow the project's established code style.
- Use consistent indentation (spaces or tabs as configured).
- Keep lines under 120 characters where practical.

## Naming

- Use descriptive, pronounceable names.
- Avoid single-letter variables except in loop counters.
- Prefix boolean variables with `is`, `has`, or `should`.

## Functions

- Each function should do one thing well.
- Keep functions under 40 lines where possible.
- Extract complex conditions into named variables or functions.

## Comments

- Comment WHY, not WHAT.
- Remove commented-out code before committing.
- Keep comments up to date with code changes.
""",
        "testing": """# Testing Rules

## General

- Write tests alongside implementation code.
- Tests should be deterministic and isolated.
- Mock external dependencies; don't mock domain logic.

## Coverage

- Aim for meaningful coverage, not 100% metrics.
- Critical paths and edge cases must have tests.
- Bug fixes should include a regression test.

## Test Structure

- Follow Arrange / Act / Assert pattern.
- One assertion per test is ideal, but not a hard rule.
- Test names should describe the scenario and expected outcome.

## Running Tests

- Run the full suite before committing.
- Run affected tests during development.
- Don't skip tests without documenting the reason.
""",
        "api-conventions": """# API Conventions

## REST

- Use plural nouns for resource endpoints (`/users`, `/orders`).
- Use HTTP status codes consistently (200, 201, 400, 404, 500).
- Return camelCase JSON properties.

## Naming

- Endpoints: kebab-case (`/api/user-settings`).
- Query params: camelCase (`?pageSize=20`).
- Error codes: UPPER_SNAKE_CASE (`INVALID_INPUT`).

## Versioning

- Prefix with `/api/v1/` for breaking changes.
- Deprecate old versions with `Sunset` header.
- Maintain backward compatibility for at least one release cycle.

## Errors

- Always return structured error responses.
- Never leak stack traces in production responses.
- Log errors server-side with correlation IDs.
""",
        "safety": """# 安全编码规则

## 修改前检查

1. 编辑前先读取相关文件，不猜测代码结构
2. 验证所有 import 和引用确实存在
3. 理解现有模式后再引入改动

## 假设验证

4. 不假设架构细节或实现方式
5. 不编造不存在的 API、模块或函数
6. 对任何不确定的假设，明确标注并询问

## 常见错误检查

7. 空引用（None/null/undefined）
8. 类型不匹配
9. off-by-one 边界错误
10. 空输入、缺失数据、错误状态的处理

## 变更后验证

11. 确认代码能正确编译或解析
12. 检查是否引入新的警告或错误
13. 考虑边界情况是否覆盖
""",
    }
    return rules.get(name, "")
