"""Tech-stack data: preset-to-details mappings and the _get_tech() resolver."""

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
        "build_command": "poetry build",
        "test_command": "pytest",
        "lint_command": "ruff check .",
        "run_command": "uvicorn app.main:app --reload",
        "node_version": "N/A",
        "package_manager": "pip",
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
        "build_command": "poetry build",
        "test_command": "pytest",
        "lint_command": "ruff check .",
        "run_command": "uvicorn app.main:app --reload",
        "node_version": "N/A",
        "package_manager": "pip",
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
    """Resolve tech-stack info from key first, falling back to preset."""
    if tech_stack_key and tech_stack_key in _TECH_STACK_MAP:
        return _TECH_STACK_MAP[tech_stack_key]
    return _PRESET_TECH.get(preset, _PRESET_TECH["fullstack"])
