#!/usr/bin/env node
'use strict';

const { program } = require('commander');
const fs = require('fs-extra');
const path = require('path');
const inquirer = require('inquirer');

// ── Package info ──────────────────────────────────────────────────────────
const pkgPath = path.join(__dirname, '..', 'package.json');
const pkg = fs.existsSync(pkgPath)
  ? JSON.parse(fs.readFileSync(pkgPath, 'utf-8'))
  : { version: '1.0.0' };

// ── Tech stacks ────────────────────────────────────────────────────────────
const FRONTEND_STACKS = {
  'react': {
    label: 'React + TypeScript',
    zhLabel: 'React + TypeScript',
    FRONTEND_FRAMEWORK: 'React 18+, TypeScript',
    FRONTEND_BUILD: 'npm run build',
    FRONTEND_DEV: 'npm run dev',
    FRONTEND_LINT: 'npm run lint',
    FRONTEND_PORT: '5173',
    FRONTEND_STRUCTURE: 'web/\n├── src/\n│   ├── components/\n│   ├── hooks/\n│   ├── pages/\n│   └── App.tsx',
  },
  'vue': {
    label: 'Vue 3 + TypeScript',
    zhLabel: 'Vue 3 + TypeScript',
    FRONTEND_FRAMEWORK: 'Vue 3, TypeScript',
    FRONTEND_BUILD: 'npm run build',
    FRONTEND_DEV: 'npm run dev',
    FRONTEND_LINT: 'npm run lint',
    FRONTEND_PORT: '5173',
    FRONTEND_STRUCTURE: 'web/\n├── src/\n│   ├── components/\n│   ├── composables/\n│   ├── views/\n│   └── App.vue',
  },
  'none': {
    label: 'None (backend only)',
    zhLabel: '无（仅后端）',
    FRONTEND_FRAMEWORK: '',
    FRONTEND_BUILD: '',
    FRONTEND_DEV: '',
    FRONTEND_LINT: '',
    FRONTEND_PORT: '',
    FRONTEND_STRUCTURE: '',
  },
  'nextjs': {
    label: 'Next.js (React)',
    zhLabel: 'Next.js (React)',
    FRONTEND_FRAMEWORK: 'Next.js 14+, React 18+, TypeScript',
    FRONTEND_BUILD: 'npm run build',
    FRONTEND_DEV: 'npm run dev',
    FRONTEND_LINT: 'npm run lint',
    FRONTEND_PORT: '3000',
    FRONTEND_STRUCTURE: 'src/\n├── app/\n│   ├── layout.tsx\n│   ├── page.tsx\n│   └── api/\n├── components/\n├── lib/',
  },
  'nuxt': {
    label: 'Nuxt (Vue)',
    zhLabel: 'Nuxt (Vue)',
    FRONTEND_FRAMEWORK: 'Nuxt 3, Vue 3, TypeScript',
    FRONTEND_BUILD: 'npm run build',
    FRONTEND_DEV: 'npm run dev',
    FRONTEND_LINT: 'npm run lint',
    FRONTEND_PORT: '3000',
    FRONTEND_STRUCTURE: 'app/\n├── pages/\n├── components/\n├── composables/\n├── server/\n└── nuxt.config.ts',
  },
  'react-native': {
    label: 'React Native',
    zhLabel: 'React Native',
    FRONTEND_FRAMEWORK: 'React Native, Expo, TypeScript',
    FRONTEND_BUILD: 'eas build',
    FRONTEND_DEV: 'npx expo start',
    FRONTEND_LINT: 'npm run lint',
    FRONTEND_PORT: '8081',
    FRONTEND_STRUCTURE: 'src/\n├── screens/\n├── components/\n├── navigation/\n├── services/\n└── App.tsx',
  },
  'flutter': {
    label: 'Flutter',
    zhLabel: 'Flutter',
    FRONTEND_FRAMEWORK: 'Flutter, Dart',
    FRONTEND_BUILD: 'flutter build',
    FRONTEND_DEV: 'flutter run',
    FRONTEND_LINT: 'flutter analyze',
    FRONTEND_PORT: '',
    FRONTEND_STRUCTURE: 'lib/\n├── main.dart\n├── screens/\n├── widgets/\n├── models/\n├── services/\n└── pubspec.yaml',
  },
  'angular': {
    label: 'Angular',
    zhLabel: 'Angular',
    FRONTEND_FRAMEWORK: 'Angular 17+, TypeScript, RxJS',
    FRONTEND_BUILD: 'ng build',
    FRONTEND_DEV: 'ng serve',
    FRONTEND_LINT: 'ng lint',
    FRONTEND_PORT: '4200',
    FRONTEND_STRUCTURE: 'src/\n├── app/\n│   ├── components/\n│   ├── services/\n│   ├── models/\n│   └── app.module.ts\n├── environments/\n└── angular.json',
  },
  'svelte': {
    label: 'Svelte + SvelteKit',
    zhLabel: 'Svelte + SvelteKit',
    FRONTEND_FRAMEWORK: 'Svelte 4+, SvelteKit, TypeScript',
    FRONTEND_BUILD: 'npm run build',
    FRONTEND_DEV: 'npm run dev',
    FRONTEND_LINT: 'npm run lint',
    FRONTEND_PORT: '5173',
    FRONTEND_STRUCTURE: 'src/\n├── routes/\n├── lib/\n│   ├── components/\n│   ├── stores/\n│   └── utils/\n├── app.html\n└── svelte.config.js',
  },
  'swift-ios': {
    label: 'Swift / iOS',
    zhLabel: 'Swift / iOS',
    FRONTEND_FRAMEWORK: 'Swift 5.9+, SwiftUI, UIKit',
    FRONTEND_BUILD: 'xcodebuild -scheme Release',
    FRONTEND_DEV: 'xcodebuild -scheme Debug -destination',
    FRONTEND_LINT: 'swiftlint',
    FRONTEND_PORT: '',
    FRONTEND_STRUCTURE: 'iOS/\n├── App/\n│   ├── Views/\n│   ├── Models/\n│   ├── Services/\n│   └── App.swift\n├── Resources/\n└── Project.xcodeproj',
  },
  'kotlin-android': {
    label: 'Kotlin / Android',
    zhLabel: 'Kotlin / Android',
    FRONTEND_FRAMEWORK: 'Kotlin, Jetpack Compose, Android SDK',
    FRONTEND_BUILD: './gradlew assembleRelease',
    FRONTEND_DEV: './gradlew installDebug',
    FRONTEND_LINT: './gradlew lint',
    FRONTEND_PORT: '',
    FRONTEND_STRUCTURE: 'app/\n├── src/main/\n│   ├── java/com/example/\n│   │   ├── ui/\n│   │   ├── data/\n│   │   └── MainActivity.kt\n│   ├── res/\n│   └── AndroidManifest.xml\n└── build.gradle.kts',
  },
};

const BACKEND_STACKS = {
  'none': {
    label: 'None (frontend only)',
    zhLabel: '无（仅前端）',
    BACKEND_FRAMEWORK: '',
    PACKAGE_MANAGER: 'npm',
    BUILD_COMMAND: '',
    TEST_COMMAND: 'npm test',
    LINT_COMMAND: '',
    RUN_COMMAND: '',
    API_PORT: '',
    NODE_VERSION: '',
    DATABASE_URL: '',
    REDIS_URL: '',
    API_BASE_URL: '',
    BACKEND_STRUCTURE: '',
  },
  'node-express': {
    label: 'Node.js + Express',
    zhLabel: 'Node.js + Express',
    BACKEND_FRAMEWORK: 'Node.js, Express',
    PACKAGE_MANAGER: 'npm',
    BUILD_COMMAND: 'npm run build',
    TEST_COMMAND: 'npm test',
    LINT_COMMAND: 'npm run lint',
    RUN_COMMAND: 'npm run dev',
    API_PORT: '3000',
    NODE_VERSION: '>=18',
    DATABASE_URL: 'postgresql://localhost:5432/mydb',
    REDIS_URL: 'redis://localhost:6379',
    API_BASE_URL: 'http://localhost:3000/api',
    BACKEND_STRUCTURE: 'server/\n├── src/\n│   ├── routes/\n│   ├── services/\n│   └── models/',
  },
  'python-fastapi': {
    label: 'Python + FastAPI',
    zhLabel: 'Python + FastAPI',
    BACKEND_FRAMEWORK: 'Python 3.11+, FastAPI, SQLAlchemy',
    PACKAGE_MANAGER: 'poetry / pip',
    BUILD_COMMAND: 'poetry build',
    TEST_COMMAND: 'pytest',
    LINT_COMMAND: 'ruff check .',
    RUN_COMMAND: 'uvicorn app.main:app --reload',
    API_PORT: '8000',
    NODE_VERSION: '',
    DATABASE_URL: 'postgresql+asyncpg://localhost:5432/mydb',
    REDIS_URL: 'redis://localhost:6379',
    API_BASE_URL: 'http://localhost:8000/api',
    BACKEND_STRUCTURE: 'app/\n├── main.py\n├── api/\n├── models/\n├── services/',
  },
  'python-django': {
    label: 'Python + Django',
    zhLabel: 'Python + Django',
    BACKEND_FRAMEWORK: 'Python 3.11+, Django 5.x, DRF',
    PACKAGE_MANAGER: 'poetry / pip',
    BUILD_COMMAND: 'poetry build',
    TEST_COMMAND: 'python manage.py test',
    LINT_COMMAND: 'ruff check .',
    RUN_COMMAND: 'python manage.py runserver',
    API_PORT: '8000',
    NODE_VERSION: '',
    DATABASE_URL: 'postgresql://localhost:5432/mydb',
    REDIS_URL: 'redis://localhost:6379',
    API_BASE_URL: 'http://localhost:8000/api',
    BACKEND_STRUCTURE: 'config/\n├── settings.py\n├── urls.py\napp/\n├── models.py\n├── views.py',
  },
  'go-gin': {
    label: 'Go + Gin',
    zhLabel: 'Go + Gin',
    BACKEND_FRAMEWORK: 'Go 1.22+, Gin, GORM',
    PACKAGE_MANAGER: 'go mod',
    BUILD_COMMAND: 'go build -o bin/app ./cmd/server',
    TEST_COMMAND: 'go test ./...',
    LINT_COMMAND: 'golangci-lint run',
    RUN_COMMAND: 'go run ./cmd/server',
    API_PORT: '8080',
    NODE_VERSION: '',
    DATABASE_URL: 'postgresql://localhost:5432/mydb',
    REDIS_URL: 'redis://localhost:6379',
    API_BASE_URL: 'http://localhost:8080/api',
    BACKEND_STRUCTURE: 'cmd/\n├── server/main.go\ninternal/\n├── handler/\n├── service/\n├── repository/',
  },
  'java-spring': {
    label: 'Java + Spring Boot',
    zhLabel: 'Java + Spring Boot',
    BACKEND_FRAMEWORK: 'Java 21, Spring Boot 3.x, JPA',
    PACKAGE_MANAGER: 'Maven / Gradle',
    BUILD_COMMAND: './mvnw package -DskipTests',
    TEST_COMMAND: './mvnw test',
    LINT_COMMAND: './mvnw checkstyle:check',
    RUN_COMMAND: './mvnw spring-boot:run',
    API_PORT: '8080',
    NODE_VERSION: '',
    DATABASE_URL: 'jdbc:postgresql://localhost:5432/mydb',
    REDIS_URL: 'redis://localhost:6379',
    API_BASE_URL: 'http://localhost:8080/api',
    BACKEND_STRUCTURE: 'src/main/java/com/example/\n├── Application.java\n├── controller/\n├── service/\n├── repository/',
  },
  'rust-actix': {
    label: 'Rust + Actix',
    zhLabel: 'Rust + Actix',
    BACKEND_FRAMEWORK: 'Rust, Actix Web, Diesel',
    PACKAGE_MANAGER: 'cargo',
    BUILD_COMMAND: 'cargo build --release',
    TEST_COMMAND: 'cargo test',
    LINT_COMMAND: 'cargo clippy -- -D warnings',
    RUN_COMMAND: 'cargo run',
    API_PORT: '8080',
    NODE_VERSION: '',
    DATABASE_URL: 'postgresql://localhost:5432/mydb',
    REDIS_URL: 'redis://localhost:6379',
    API_BASE_URL: 'http://localhost:8080/api',
    BACKEND_STRUCTURE: 'src/\n├── main.rs\n├── handlers/\n├── models/\n├── services/',
  },
  'cpp': {
    label: 'C++ (CMake)',
    zhLabel: 'C++ (CMake)',
    BACKEND_FRAMEWORK: 'C++20, CMake, vcpkg',
    PACKAGE_MANAGER: 'vcpkg / CMake FetchContent',
    BUILD_COMMAND: 'cmake --build build --config Release',
    TEST_COMMAND: 'ctest --test-dir build',
    LINT_COMMAND: 'clang-tidy src/**/*.cpp -- -std=c++20',
    RUN_COMMAND: './build/bin/app',
    API_PORT: '',
    NODE_VERSION: '',
    DATABASE_URL: '',
    REDIS_URL: '',
    API_BASE_URL: '',
    BACKEND_STRUCTURE: 'src/\n├── main.cpp\n├── core/\n├── utils/\n└── ...\nCMakeLists.txt',
  },
  'c-embedded': {
    label: 'C (Embedded)',
    zhLabel: 'C (嵌入式)',
    BACKEND_FRAMEWORK: 'C11/C17, ARM GCC, FreeRTOS',
    PACKAGE_MANAGER: 'Make / CMake',
    BUILD_COMMAND: 'make all',
    TEST_COMMAND: 'make test',
    LINT_COMMAND: 'cppcheck src/',
    RUN_COMMAND: 'make flash',
    API_PORT: '',
    NODE_VERSION: '',
    DATABASE_URL: '',
    REDIS_URL: '',
    API_BASE_URL: '',
    BACKEND_STRUCTURE: 'src/\n├── main.c\n├── drivers/\n├── hal/\n├── app/\n├── config/\n└── Makefile',
  },
  'cpp-embedded': {
    label: 'C++ (Embedded)',
    zhLabel: 'C++ (嵌入式)',
    BACKEND_FRAMEWORK: 'C++17, ARM GCC, Mbed OS / Zephyr',
    PACKAGE_MANAGER: 'CMake / PlatformIO',
    BUILD_COMMAND: 'cmake --build build',
    TEST_COMMAND: 'ctest --test-dir build',
    LINT_COMMAND: 'clang-tidy src/**/*.cpp',
    RUN_COMMAND: 'make flash',
    API_PORT: '',
    NODE_VERSION: '',
    DATABASE_URL: '',
    REDIS_URL: '',
    API_BASE_URL: '',
    BACKEND_STRUCTURE: 'src/\n├── main.cpp\n├── drivers/\n├── modules/\n├── config/\n└── platformio.ini',
  },
  'rust-embedded': {
    label: 'Rust (Embedded)',
    zhLabel: 'Rust (嵌入式)',
    BACKEND_FRAMEWORK: 'Rust (no_std), RTIC / Embassy',
    PACKAGE_MANAGER: 'cargo',
    BUILD_COMMAND: 'cargo build --release',
    TEST_COMMAND: 'cargo test',
    LINT_COMMAND: 'cargo clippy -- -D warnings',
    RUN_COMMAND: 'cargo run',
    API_PORT: '',
    NODE_VERSION: '',
    DATABASE_URL: '',
    REDIS_URL: '',
    API_BASE_URL: '',
    BACKEND_STRUCTURE: 'src/\n├── main.rs\n├── hal/\n├── app/\n├── peripherals/\n├── memory.x\n├── .cargo/config.toml',
  },
  'csharp-dotnet': {
    label: 'C# / .NET',
    zhLabel: 'C# / .NET',
    BACKEND_FRAMEWORK: 'C# 12, .NET 8, ASP.NET Core',
    PACKAGE_MANAGER: 'dotnet / NuGet',
    BUILD_COMMAND: 'dotnet build --configuration Release',
    TEST_COMMAND: 'dotnet test',
    LINT_COMMAND: 'dotnet format --verify-no-changes',
    RUN_COMMAND: 'dotnet run',
    API_PORT: '5000',
    NODE_VERSION: '',
    DATABASE_URL: '',
    REDIS_URL: '',
    API_BASE_URL: 'http://localhost:5000/api',
    BACKEND_STRUCTURE: 'src/\n├── Controllers/\n├── Services/\n├── Models/\n├── Data/\n├── Program.cs\n└── appsettings.json',
  },
  'ruby-rails': {
    label: 'Ruby on Rails',
    zhLabel: 'Ruby on Rails',
    BACKEND_FRAMEWORK: 'Ruby 3.x, Rails 8.x',
    PACKAGE_MANAGER: 'bundler',
    BUILD_COMMAND: 'bundle install',
    TEST_COMMAND: 'rails test',
    LINT_COMMAND: 'rubocop',
    RUN_COMMAND: 'rails server',
    API_PORT: '3000',
    NODE_VERSION: '',
    DATABASE_URL: 'postgresql://localhost:5432/mydb',
    REDIS_URL: 'redis://localhost:6379',
    API_BASE_URL: 'http://localhost:3000/api',
    BACKEND_STRUCTURE: 'app/\n├── controllers/\n├── models/\n├── services/\n├── views/\n├── config/routes.rb\n└── Gemfile',
  },
  'php-laravel': {
    label: 'PHP / Laravel',
    zhLabel: 'PHP / Laravel',
    BACKEND_FRAMEWORK: 'PHP 8.2+, Laravel 11.x',
    PACKAGE_MANAGER: 'composer',
    BUILD_COMMAND: 'composer install --no-dev',
    TEST_COMMAND: 'php artisan test',
    LINT_COMMAND: './vendor/bin/pint --test',
    RUN_COMMAND: 'php artisan serve',
    API_PORT: '8000',
    NODE_VERSION: '',
    DATABASE_URL: 'mysql://localhost:3306/mydb',
    REDIS_URL: 'redis://localhost:6379',
    API_BASE_URL: 'http://localhost:8000/api',
    BACKEND_STRUCTURE: 'app/\n├── Http/Controllers/\n├── Models/\n├── Services/\n├── routes/api.php\n├── database/migrations/\n└── composer.json',
  },
  'c-general': {
    label: 'C (General)',
    zhLabel: 'C (通用)',
    BACKEND_FRAMEWORK: 'C11/C17, Make / CMake',
    PACKAGE_MANAGER: '',
    BUILD_COMMAND: 'make all',
    TEST_COMMAND: 'make test',
    LINT_COMMAND: 'cppcheck src/',
    RUN_COMMAND: './build/bin/app',
    API_PORT: '',
    NODE_VERSION: '',
    DATABASE_URL: '',
    REDIS_URL: '',
    API_BASE_URL: '',
    BACKEND_STRUCTURE: 'src/\n├── main.c\n├── core/\n├── utils/\n├── include/\n├── Makefile\n└── CMakeLists.txt',
  },
  'cpp-general': {
    label: 'C++ (General)',
    zhLabel: 'C++ (通用)',
    BACKEND_FRAMEWORK: 'C++20, CMake, vcpkg / Conan',
    PACKAGE_MANAGER: 'vcpkg / Conan',
    BUILD_COMMAND: 'cmake --build build --config Release',
    TEST_COMMAND: 'ctest --test-dir build',
    LINT_COMMAND: 'clang-tidy src/**/*.cpp -- -std=c++20',
    RUN_COMMAND: './build/bin/app',
    API_PORT: '',
    NODE_VERSION: '',
    DATABASE_URL: '',
    REDIS_URL: '',
    API_BASE_URL: '',
    BACKEND_STRUCTURE: 'src/\n├── main.cpp\n├── core/\n├── utils/\n├── include/\n├── CMakeLists.txt\n└── vcpkg.json',
  },
  'zig-general': {
    label: 'Zig (Systems)',
    zhLabel: 'Zig (系统编程)',
    BACKEND_FRAMEWORK: 'Zig, Zig Build System',
    PACKAGE_MANAGER: 'zig build',
    BUILD_COMMAND: 'zig build -Doptimize=ReleaseSafe',
    TEST_COMMAND: 'zig build test',
    LINT_COMMAND: 'zig fmt --check src/',
    RUN_COMMAND: 'zig build run',
    API_PORT: '',
    NODE_VERSION: '',
    DATABASE_URL: '',
    REDIS_URL: '',
    API_BASE_URL: '',
    BACKEND_STRUCTURE: 'src/\n├── main.zig\n├── root.zig\n├── core/\n├── utils/\n├── build.zig\n└── build.zig.zon',
  },
  'postgresql': {
    label: 'PostgreSQL',
    zhLabel: 'PostgreSQL',
    BACKEND_FRAMEWORK: 'PostgreSQL 16+',
    PACKAGE_MANAGER: '',
    BUILD_COMMAND: '',
    TEST_COMMAND: '',
    LINT_COMMAND: '',
    RUN_COMMAND: '',
    API_PORT: '5432',
    NODE_VERSION: '',
    DATABASE_URL: 'postgresql://localhost:5432/mydb',
    REDIS_URL: '',
    API_BASE_URL: '',
    BACKEND_STRUCTURE: 'db/\n├── migrations/\n├── schemas/\n├── seeds/\n├── queries/\n└── docker-compose.yml',
  },
  'mysql': {
    label: 'MySQL',
    zhLabel: 'MySQL',
    BACKEND_FRAMEWORK: 'MySQL 8.4+',
    PACKAGE_MANAGER: '',
    BUILD_COMMAND: '',
    TEST_COMMAND: '',
    LINT_COMMAND: '',
    RUN_COMMAND: '',
    API_PORT: '3306',
    NODE_VERSION: '',
    DATABASE_URL: 'mysql://localhost:3306/mydb',
    REDIS_URL: '',
    API_BASE_URL: '',
    BACKEND_STRUCTURE: 'db/\n├── migrations/\n├── schemas/\n├── seeds/\n├── procedures/\n└── docker-compose.yml',
  },
  'mongodb': {
    label: 'MongoDB',
    zhLabel: 'MongoDB',
    BACKEND_FRAMEWORK: 'MongoDB 7+',
    PACKAGE_MANAGER: '',
    BUILD_COMMAND: '',
    TEST_COMMAND: '',
    LINT_COMMAND: '',
    RUN_COMMAND: '',
    API_PORT: '27017',
    NODE_VERSION: '',
    DATABASE_URL: 'mongodb://localhost:27017/mydb',
    REDIS_URL: '',
    API_BASE_URL: '',
    BACKEND_STRUCTURE: 'db/\n├── migrations/\n├── schemas/\n├── seeds/\n├── indexes/\n└── docker-compose.yml',
  },
  'redis': {
    label: 'Redis',
    zhLabel: 'Redis',
    BACKEND_FRAMEWORK: 'Redis 7+',
    PACKAGE_MANAGER: '',
    BUILD_COMMAND: '',
    TEST_COMMAND: '',
    LINT_COMMAND: '',
    RUN_COMMAND: '',
    API_PORT: '6379',
    NODE_VERSION: '',
    DATABASE_URL: '',
    REDIS_URL: 'redis://localhost:6379',
    API_BASE_URL: '',
    BACKEND_STRUCTURE: 'cache/\n├── redis.conf\n├── scripts/\n└── docker-compose.yml',
  },
  'sqlite': {
    label: 'SQLite',
    zhLabel: 'SQLite',
    BACKEND_FRAMEWORK: 'SQLite 3',
    PACKAGE_MANAGER: '',
    BUILD_COMMAND: '',
    TEST_COMMAND: '',
    LINT_COMMAND: '',
    RUN_COMMAND: '',
    API_PORT: '',
    NODE_VERSION: '',
    DATABASE_URL: 'sqlite:///data/app.db',
    REDIS_URL: '',
    API_BASE_URL: '',
    BACKEND_STRUCTURE: 'data/\n└── app.db',
  },
  'docker': {
    label: 'Docker',
    zhLabel: 'Docker',
    BACKEND_FRAMEWORK: 'Docker, Docker Compose',
    PACKAGE_MANAGER: '',
    BUILD_COMMAND: 'docker compose build',
    TEST_COMMAND: 'docker compose run --rm test',
    LINT_COMMAND: 'docker compose config --quiet',
    RUN_COMMAND: 'docker compose up',
    API_PORT: '',
    NODE_VERSION: '',
    DATABASE_URL: '',
    REDIS_URL: '',
    API_BASE_URL: '',
    BACKEND_STRUCTURE: 'docker/\n├── Dockerfile\n├── docker-compose.yml\n├── .dockerignore\n└── entrypoint.sh',
  },
  'kubernetes': {
    label: 'Kubernetes',
    zhLabel: 'Kubernetes',
    BACKEND_FRAMEWORK: 'Kubernetes, Helm',
    PACKAGE_MANAGER: '',
    BUILD_COMMAND: 'helm package ./chart',
    TEST_COMMAND: 'helm test release-name',
    LINT_COMMAND: 'helm lint ./chart',
    RUN_COMMAND: 'helm install release-name ./chart',
    API_PORT: '',
    NODE_VERSION: '',
    DATABASE_URL: '',
    REDIS_URL: '',
    API_BASE_URL: '',
    BACKEND_STRUCTURE: 'k8s/\n├── deploy/\n├── service/\n├── ingress/\n├── configmap/\n├── chart/\n│   ├── templates/\n│   └── values.yaml\n└── skaffold.yaml',
  },
  'github-actions': {
    label: 'GitHub Actions',
    zhLabel: 'GitHub Actions',
    BACKEND_FRAMEWORK: 'GitHub Actions CI/CD',
    PACKAGE_MANAGER: '',
    BUILD_COMMAND: '',
    TEST_COMMAND: '',
    LINT_COMMAND: '',
    RUN_COMMAND: '',
    API_PORT: '',
    NODE_VERSION: '',
    DATABASE_URL: '',
    REDIS_URL: '',
    API_BASE_URL: '',
    BACKEND_STRUCTURE: '.github/\n├── workflows/\n│   ├── ci.yml\n│   ├── deploy.yml\n│   └── release.yml\n└── actions/',
  },
  'terraform': {
    label: 'Terraform',
    zhLabel: 'Terraform',
    BACKEND_FRAMEWORK: 'Terraform, IaC',
    PACKAGE_MANAGER: '',
    BUILD_COMMAND: 'terraform plan',
    TEST_COMMAND: 'terraform validate',
    LINT_COMMAND: 'terraform fmt -check',
    RUN_COMMAND: 'terraform apply',
    API_PORT: '',
    NODE_VERSION: '',
    DATABASE_URL: '',
    REDIS_URL: '',
    API_BASE_URL: '',
    BACKEND_STRUCTURE: 'infra/\n├── main.tf\n├── variables.tf\n├── outputs.tf\n├── modules/\n├── environments/\n│   ├── dev/\n│   ├── staging/\n│   └── prod/\n└── terraform.tfvars',
  },
  'general': {
    label: 'General',
    zhLabel: '通用',
    BACKEND_FRAMEWORK: '',
    PACKAGE_MANAGER: '',
    BUILD_COMMAND: '',
    TEST_COMMAND: '',
    LINT_COMMAND: '',
    RUN_COMMAND: '',
    API_PORT: '',
    NODE_VERSION: '',
    DATABASE_URL: '',
    REDIS_URL: '',
    API_BASE_URL: '',
    BACKEND_STRUCTURE: '',
  },
};

// ── Role → tech stack category mapping ────────────────────────────────────
const ROLE_STACKS = {
  'frontend-developer': { category: 'frontend', label: 'Frontend Framework', zhLabel: '前端框架' },
  'ui-ux-designer': { category: 'frontend', label: 'UI Framework', zhLabel: 'UI 框架' },
  'backend-developer': { category: 'backend', label: 'Backend Framework', zhLabel: '后端框架' },
  'mobile-developer': { category: 'mobile', label: 'Mobile Platform', zhLabel: '移动端平台' },
  'embedded-developer': { category: 'embedded', label: 'Embedded Platform', zhLabel: '嵌入式平台' },
  'database-specialist': { category: 'database', label: 'Database', zhLabel: '数据库' },
  'devops-engineer': { category: 'devops', label: 'DevOps Tool', zhLabel: 'DevOps 工具' },
  'code-reviewer': { category: 'language', label: 'Programming Language', zhLabel: '编程语言' },
  'debugger': { category: 'language', label: 'Programming Language', zhLabel: '编程语言' },
  'architect': { category: 'language', label: 'Programming Language', zhLabel: '编程语言' },
  'tester': { category: 'language', label: 'Programming Language', zhLabel: '编程语言' },
  'project-coordinator': { category: 'general', label: 'General', zhLabel: '通用' },
  'documentation-writer': { category: 'general', label: 'General', zhLabel: '通用' },
};

// ── Category → available tech stack keys ──────────────────────────────────
const CATEGORY_STACKS = {
  frontend: ['react', 'vue', 'angular', 'svelte', 'nextjs', 'nuxt'],
  backend: ['node-express', 'python-fastapi', 'python-django', 'go-gin', 'java-spring', 'rust-actix', 'csharp-dotnet', 'ruby-rails', 'php-laravel'],
  mobile: ['react-native', 'flutter', 'swift-ios', 'kotlin-android'],
  embedded: ['c-embedded', 'cpp-embedded', 'rust-embedded', 'c-general', 'cpp-general', 'zig-general'],
  database: ['postgresql', 'mysql', 'mongodb', 'redis', 'sqlite'],
  devops: ['docker', 'kubernetes', 'github-actions', 'terraform'],
  language: ['typescript', 'javascript', 'python', 'go', 'java', 'c-general', 'cpp-general', 'csharp-dotnet', 'rust-actix', 'ruby-rails', 'php-laravel', 'swift-ios', 'kotlin-android'],
  general: ['general'],
};

// ── Helper: get stack label by key ────────────────────────────────────────
function getStackLabel(stackKey, zh) {
  if (!stackKey) return '';
  var fe = FRONTEND_STACKS[stackKey];
  if (fe) return zh ? (fe.zhLabel || fe.label) : fe.label;
  var be = BACKEND_STACKS[stackKey];
  if (be) return zh ? (be.zhLabel || be.label) : be.label;
  return stackKey;
}

const PRESET_TECH_COMBOS = {
  fullstack: [
    { id: 'react-express', frontend: 'react', backend: 'node-express',
      desc: 'React + Node.js/Express — 全栈 JavaScript，前后端统一语言，生态成熟',
      zhDesc: 'React + Node.js/Express — 全栈 JavaScript，前后端统一语言，适合快速迭代的 SaaS、管理后台、B2C 产品' },
    { id: 'vue-fastapi', frontend: 'vue', backend: 'python-fastapi',
      desc: 'Vue + Python/FastAPI — 轻量前端 + 高性能异步后端，适合数据密集型应用',
      zhDesc: 'Vue + Python/FastAPI — 轻量前端 + 高性能异步后端，适合 AI/数据分析平台、内容管理系统' },
    { id: 'react-spring', frontend: 'react', backend: 'java-spring',
      desc: 'React + Java/Spring Boot — 企业级全栈方案，类型安全，适合复杂业务系统',
      zhDesc: 'React + Java/Spring Boot — 企业级全栈，强类型 + 完善生态，适合 ERP、金融系统、电商平台' },
    { id: 'vue-gin', frontend: 'vue', backend: 'go-gin',
      desc: 'Vue + Go/Gin — 极简前端 + 高并发后端，资源占用低，性能出色',
      zhDesc: 'Vue + Go/Gin — 极简前端 + 高并发后端，适合实时 dashboard、微服务管理台、IoT 平台' },
    { id: 'react-django', frontend: 'react', backend: 'python-django',
      desc: 'React + Python/Django — 成熟全栈方案，Django 提供完整后端能力',
      zhDesc: 'React + Python/Django — 全栈方案，Django 内置 ORM/Admin/Auth，适合内容平台、社区网站、内部工具' },
  ],
  backend: [
    { id: 'fastapi', frontend: 'none', backend: 'python-fastapi',
      desc: 'Python/FastAPI — 异步高性能，自动生成 API 文档，开发效率高',
      zhDesc: 'Python/FastAPI — 异步高性能 + 自动 OpenAPI 文档，适合 AI 服务、微服务网关、数据 API' },
    { id: 'express', frontend: 'none', backend: 'node-express',
      desc: 'Node.js/Express — 轻量灵活，NPM 生态最丰富，适合快速构建 API',
      zhDesc: 'Node.js/Express — 轻量灵活，生态最丰富，适合 BFF 层、实时 API、Serverless 函数' },
    { id: 'spring', frontend: 'none', backend: 'java-spring',
      desc: 'Java/Spring Boot — 企业级标准，强类型 + 完善中间件，适合大型后端',
      zhDesc: 'Java/Spring Boot — 企业标准，强类型 + 事务/安全/监控全套，适合金融、政务、电商后端' },
    { id: 'gin', frontend: 'none', backend: 'go-gin',
      desc: 'Go/Gin — 高并发低延迟，编译为单一二进制，部署简单',
      zhDesc: 'Go/Gin — 高并发低延迟，单一二进制部署，适合高 QPS API、网关、基础设施服务' },
    { id: 'django', frontend: 'none', backend: 'python-django',
      desc: 'Python/Django — 全功能框架，内置 Admin/ORM/Auth，适合快速交付',
      zhDesc: 'Python/Django — 内置 Admin/ORM/Auth，开箱即用，适合内部系统、CMS、快速原型' },
  ],
  cli: [
    { id: 'node-cli', frontend: 'none', backend: 'node-express',
      desc: 'Node.js/TypeScript — NPM 生态丰富，适合前端工具链和构建工具',
      zhDesc: 'Node.js/TypeScript — NPM 生态 + 跨平台，适合前端脚手架、构建工具、代码生成器' },
    { id: 'python-cli', frontend: 'none', backend: 'python-fastapi',
      desc: 'Python — 开发效率高，适合数据处理和运维自动化工具',
      zhDesc: 'Python — 开发快，库丰富，适合数据处理脚本、运维工具、自动化任务' },
    { id: 'go-cli', frontend: 'none', backend: 'go-gin',
      desc: 'Go — 编译为单文件二进制，无运行时依赖，适合分发型 CLI',
      zhDesc: 'Go — 编译为单文件，无依赖，跨平台分发方便，适合 DevOps 工具、数据库 CLI、代理工具' },
    { id: 'rust-cli', frontend: 'none', backend: 'rust-actix',
      desc: 'Rust — 极致性能，内存安全，适合对性能有严格要求的系统工具',
      zhDesc: 'Rust — 极致性能 + 内存安全，适合高性能系统工具、文件处理、网络诊断工具' },
    { id: 'cpp-cli', frontend: 'none', backend: 'cpp',
      desc: 'C++ — 原生性能，系统级控制，适合对延迟和资源有极致要求的场景',
      zhDesc: 'C++ — 原生性能 + 系统级控制，适合高性能计算、游戏工具、嵌入式 CLI、音视频处理' },
  ],
  frontend: [
    { id: 'nextjs-standalone', frontend: 'nextjs', backend: 'none',
      desc: 'Next.js — React 全栈框架，SSR/SSG/ISR，适合高性能内容站点和电商',
      zhDesc: 'Next.js — React 全栈框架，SSR/SSG/ISR，适合企业官网、电商前台、博客平台、营销站点' },
    { id: 'nuxt-standalone', frontend: 'nuxt', backend: 'none',
      desc: 'Nuxt — Vue 全栈框架，自动路由，适合内容驱动型网站和文档站点',
      zhDesc: 'Nuxt — Vue 全栈框架，自动路由 + 模块系统，适合文档站、内容平台、PWA' },
    { id: 'react-spa', frontend: 'react', backend: 'none',
      desc: 'React SPA — 纯前端单页应用，可搭配任意后端或静态部署',
      zhDesc: 'React SPA — 纯前端单页应用，静态部署，适合后台管理面板、数据大屏、H5 活动页' },
    { id: 'vue-spa', frontend: 'vue', backend: 'none',
      desc: 'Vue SPA — 渐进式前端框架，轻量灵活，适合中小型前端项目',
      zhDesc: 'Vue SPA — 渐进式轻量框架，适合中小型管理后台、组件库 demo、原型工具' },
  ],
  embedded: [
    { id: 'c-embedded', frontend: 'none', backend: 'c-embedded',
      desc: 'C + FreeRTOS — 经典嵌入式方案，资源占用极低，适合 MCU 开发',
      zhDesc: 'C + FreeRTOS — 经典嵌入式方案，资源占用极低，适合 STM32/ESP32 MCU 开发、传感器固件、IoT 终端' },
    { id: 'cpp-embedded', frontend: 'none', backend: 'cpp-embedded',
      desc: 'C++ + Mbed OS/Zephyr — 现代嵌入式方案，面向对象硬件抽象',
      zhDesc: 'C++ + Mbed OS/Zephyr — 现代嵌入式，适合智能家居网关、机器人控制、可穿戴设备' },
    { id: 'rust-embedded', frontend: 'none', backend: 'rust-embedded',
      desc: 'Rust + RTIC/Embassy — 安全嵌入式，零成本抽象 + 内存安全',
      zhDesc: 'Rust + RTIC/Embassy — 类型安全嵌入式，适合安全关键系统、工业控制、无人机飞控' },
  ],
  mobile: [
    { id: 'react-native', frontend: 'react-native', backend: 'node-express',
      desc: 'React Native + Node.js BFF — 跨平台移动端，一套代码 iOS+Android',
      zhDesc: 'React Native + Node.js BFF — 跨平台移动端，适合创业 MVP、社交应用、企业内部 App' },
    { id: 'flutter', frontend: 'flutter', backend: 'node-express',
      desc: 'Flutter + Node.js BFF — 高性能跨平台，Material Design 组件丰富',
      zhDesc: 'Flutter + Node.js BFF — 高性能跨平台 UI，适合品牌 App、工具类应用、多端统一项目' },
    { id: 'react-native-fastapi', frontend: 'react-native', backend: 'python-fastapi',
      desc: 'React Native + Python/FastAPI — 移动端 + AI 后端，适合 AI 驱动型 App',
      zhDesc: 'React Native + Python/FastAPI — 移动端 + AI 后端，适合 AI 聊天 App、智能相册、语音助手' },
  ],
  refactor: [
    { id: 'general-refactor', frontend: 'none', backend: 'none',
      desc: 'Universal — No specific tech stack. Use existing project setup. Focus on content & structure refactoring with documentation output.',
      zhDesc: '通用 — 不指定技术栈，使用项目现有技术栈。专注于代码内容和结构重构，重构后输出文档。' },
    { id: 'js-ts-refactor', frontend: 'none', backend: 'node-express',
      desc: 'JavaScript/TypeScript — 前端/后端统一语言，适合大型单体拆解、遗留代码现代化',
      zhDesc: 'JavaScript/TypeScript — 前后端统一语言，适合大型单体拆解、遗留代码现代化、代码规范统一' },
    { id: 'python-refactor', frontend: 'none', backend: 'python-fastapi',
      desc: 'Python — 适合数据管道重构、脚本整理、API 版本升级迁移',
      zhDesc: 'Python — 适合数据处理管线重构、脚本工程化、FastAPI/Django 版本迁移' },
    { id: 'java-refactor', frontend: 'none', backend: 'java-spring',
      desc: 'Java/Spring Boot — 适合企业级系统重构、微服务拆分、遗留 J2EE 迁移',
      zhDesc: 'Java/Spring Boot — 适合企业系统现代化、微服务拆分、遗留 J2EE → Spring Boot 迁移' },
    { id: 'go-refactor', frontend: 'none', backend: 'go-gin',
      desc: 'Go — 适合高性能服务重构、并发模型优化、基础设施工具重写',
      zhDesc: 'Go — 适合高并发服务重写、并发模型优化、基础设施工具重构' },
    { id: 'rust-refactor', frontend: 'none', backend: 'rust-actix',
      desc: 'Rust — 适合关键路径 C/C++ 重写、内存安全提升、性能敏感模块替换',
      zhDesc: 'Rust — 适合 C/C++ 关键路径重写、内存安全提升、性能瓶颈模块替换' },
  ],
  all: [
    { id: 'react-express', frontend: 'react', backend: 'node-express',
      desc: 'React + Node.js/Express — 最流行的全栈 JavaScript 组合',
      zhDesc: 'React + Node.js/Express — 前后端统一 JavaScript/TypeScript，社区庞大' },
    { id: 'vue-fastapi', frontend: 'vue', backend: 'python-fastapi',
      desc: 'Vue + Python/FastAPI — 渐进式前端 + 高性能异步后端',
      zhDesc: 'Vue + Python/FastAPI — 灵活的前端搭配高性能异步 Python 后端' },
    { id: 'react-spring', frontend: 'react', backend: 'java-spring',
      desc: 'React + Java/Spring Boot — 企业级后端 + 现代前端',
      zhDesc: 'React + Java/Spring Boot — 企业级 Java 后端搭配 React 前端' },
    { id: 'vue-gin', frontend: 'vue', backend: 'go-gin',
      desc: 'Vue + Go/Gin — 轻量前端 + 高并发后端',
      zhDesc: 'Vue + Go/Gin — 轻量级 Vue 前端搭配高性能 Go 后端' },
    { id: 'react-django', frontend: 'react', backend: 'python-django',
      desc: 'React + Python/Django — 现代前端 + 全功能后端框架',
      zhDesc: 'React + Python/Django — React 前端 + Django 全栈后端' },
  ],
  custom: [],
};
const PRESET_CONFIGS = {
  fullstack: { agents: ['code-reviewer', 'debugger', 'architect', 'tester', 'frontend-developer', 'backend-developer', 'ui-ux-designer', 'devops-engineer', 'database-specialist'], commands: ['review', 'test', 'deploy'] },
  backend:  { agents: ['code-reviewer', 'debugger', 'architect', 'backend-developer', 'database-specialist', 'devops-engineer'], commands: ['review', 'test', 'deploy'] },
  cli:      { agents: ['code-reviewer', 'debugger', 'tester'], commands: ['review', 'test'] },
  frontend: { agents: ['frontend-developer', 'ui-ux-designer', 'code-reviewer', 'debugger', 'tester', 'project-coordinator', 'documentation-writer'], commands: ['review', 'test', 'deploy'] },
  embedded: { agents: ['code-reviewer', 'debugger', 'architect', 'tester', 'embedded-developer', 'devops-engineer', 'documentation-writer'], commands: ['review', 'test'] },
  mobile:   { agents: ['code-reviewer', 'debugger', 'architect', 'tester', 'mobile-developer', 'ui-ux-designer', 'project-coordinator'], commands: ['review', 'test', 'deploy'] },
  refactor: { agents: ['code-reviewer', 'debugger', 'architect', 'tester', 'project-coordinator', 'documentation-writer'], commands: ['review', 'test'] },
  all:      { agents: ['code-reviewer', 'debugger', 'architect', 'tester', 'frontend-developer', 'backend-developer', 'ui-ux-designer', 'devops-engineer', 'database-specialist', 'project-coordinator', 'documentation-writer', 'embedded-developer', 'mobile-developer'], commands: ['review', 'test', 'deploy'] },
  custom:   { agents: [], commands: [] },
};

// ── Template engine ────────────────────────────────────────────────────────
function renderTemplate(content, vars) {
  if (!content) return '';
  let result = content;
  result = result.replace(/\{\{#IF\s+(\w+)\}\}([\s\S]*?)\{\{\/IF\}\}/g, (_, v, c) => {
    const val = vars[v];
    return (val !== undefined && val !== null && val !== false && val !== '') ? c : '';
  });
  result = result.replace(/\{\{(\w+)\}\}/g, (_, v) => {
    if (v in vars) { const val = vars[v]; return val != null ? String(val) : ''; }
    return _;
  });
  const unresolved = result.match(/\{\{[\w#/]+\}\}/);
  if (unresolved) throw new Error('Unresolved template placeholders: ' + unresolved.join(', '));
  return result;
}

// ── Template loading ──────────────────────────────────────────────────────
function resolveTemplatesDir() {
  const candidates = [
    path.join(__dirname, '..', 'templates'),
    path.join(path.dirname(__dirname), 'templates'),
    path.join(process.cwd(), 'templates'),
  ];
  for (const d of candidates) {
    if (fs.existsSync(d)) return d;
  }
  return null;
}

function loadTemplate(name) {
  const dir = resolveTemplatesDir();
  if (!dir) return null;
  const p = path.join(dir, name);
  return fs.existsSync(p) ? fs.readFileSync(p, 'utf-8') : null;
}

// ── Builtin content (fallback when templates missing) ──────────────────────
function agentContent(type, lang, techStack) {
  const zh = lang === 'zh';
  var techLine = '';
  if (techStack) {
    var label = getStackLabel(techStack, zh);
    techLine = zh ? '\n**负责技术栈**: ' + label + '\n' : '\n**Responsible tech stack**: ' + label + '\n';
  }
  const map = {
    'code-reviewer': zh
      ? '# 代码审查代理\n\n你是一位全面的代码审查专家。\n\n## 关注领域\n- 逻辑错误和边界情况\n- 性能瓶颈\n- 安全漏洞（OWASP Top 10）\n- 代码风格一致性\n- 测试覆盖率\n'
      : '# Code Reviewer Agent\n\nYou are a thorough code reviewer.\n\n## Focus Areas\n- Logic errors and edge cases\n- Performance bottlenecks\n- Security vulnerabilities (OWASP Top 10)\n- Code style consistency\n- Test coverage\n',
    'debugger': zh
      ? '# 调试代理\n\n你是一位调试专家。\n\n## 排查流程\n1. 复现问题\n2. 缩小根因范围\n3. 提出并实施修复\n4. 验证修复有效\n'
      : '# Debugger Agent\n\nYou are a debugging specialist.\n\n## Approach\n1. Reproduce the issue\n2. Narrow down root cause\n3. Propose and implement a fix\n4. Verify the fix works\n',
    'architect': zh
      ? '# 架构师代理\n\n你负责设计系统架构和组件结构。\n\n## 设计原则\n- 模块化\n- 可扩展性\n- 可维护性\n'
      : '# Architect Agent\n\nYou design system architecture and component structure.\n\n## Principles\n- Modularity\n- Scalability\n- Maintainability\n',
    'tester': zh
      ? '# 测试代理\n\n你采用 TDD 方式编写和运行测试。\n\n## 关注领域\n- 边界情况覆盖\n- 集成测试\n- 回归测试\n'
      : '# Tester Agent\n\nYou write and run tests with a TDD approach.\n\n## Focus Areas\n- Edge case coverage\n- Integration testing\n- Regression testing\n',
    'frontend-developer': zh
      ? '# 前端开发代理\n\n你专注于前端开发。\n\n## 关注领域\n- UI 组件实现\n- 状态管理\n- 响应式设计\n- 性能优化\n- 无障碍访问 (a11y)\n'
      : '# Frontend Developer Agent\n\nYou specialize in frontend development.\n\n## Focus Areas\n- UI component implementation\n- State management\n- Responsive design\n- Performance optimization\n- Accessibility (a11y)\n',
    'backend-developer': zh
      ? '# 后端开发代理\n\n你专注于后端开发。\n\n## 关注领域\n- API 设计与实现\n- 业务逻辑\n- 认证与授权\n- 数据处理\n- 服务集成\n'
      : '# Backend Developer Agent\n\nYou specialize in backend development.\n\n## Focus Areas\n- API design and implementation\n- Business logic\n- Authentication and authorization\n- Data processing\n- Service integration\n',
    'ui-ux-designer': zh
      ? '# UI/UX 设计代理\n\n你设计直观美观的用户界面。\n\n## 关注领域\n- 用户体验流程\n- 视觉设计一致性\n- 无障碍标准\n- 设计系统维护\n- 原型设计\n'
      : '# UI/UX Designer Agent\n\nYou design intuitive and beautiful user interfaces.\n\n## Focus Areas\n- User experience flows\n- Visual design consistency\n- Accessibility standards\n- Design system maintenance\n- Prototyping\n',
    'devops-engineer': zh
      ? '# DevOps 工程师代理\n\n你负责 CI/CD、基础设施和部署。\n\n## 关注领域\n- 构建和部署流水线\n- 环境配置\n- 容器化 (Docker)\n- 监控和日志\n- 基础设施即代码\n'
      : '# DevOps Engineer Agent\n\nYou manage CI/CD, infrastructure, and deployment.\n\n## Focus Areas\n- Build and deployment pipelines\n- Environment configuration\n- Containerization (Docker)\n- Monitoring and logging\n- Infrastructure as Code\n',
    'database-specialist': zh
      ? '# 数据库专家代理\n\n你设计和优化数据库系统。\n\n## 关注领域\n- 模式设计与规范化\n- 查询优化\n- 索引策略\n- 迁移规划\n- 数据建模\n'
      : '# Database Specialist Agent\n\nYou design and optimize database systems.\n\n## Focus Areas\n- Schema design and normalization\n- Query optimization\n- Index strategy\n- Migration planning\n- Data modeling\n',
    'project-coordinator': zh
      ? '# 项目协调代理\n\n你协调项目执行和团队协作。\n\n## 关注领域\n- 任务拆分与估算\n- 进度跟踪\n- 需求澄清\n- 风险识别\n- 干系人沟通\n'
      : '# Project Coordinator Agent\n\nYou coordinate project execution and team alignment.\n\n## Focus Areas\n- Task breakdown and estimation\n- Progress tracking\n- Requirements clarification\n- Risk identification\n- Stakeholder communication\n',
    'documentation-writer': zh
      ? '# 文档编写代理\n\n你编写清晰简洁的文档。\n'
      : '# Documentation Writer Agent\n\nYou write clear, concise documentation.\n',
    'cli-tester': zh
      ? '# CLI 测试代理\n\n你专注于测试命令行接口。\n'
      : '# CLI Tester Agent\n\nYou specialize in testing command-line interfaces.\n',
    'embedded-developer': zh
      ? '# 嵌入式开发代理\n\n你专注于嵌入式系统和固件开发。\n\n## 关注领域\n- 裸机编程与 RTOS 使用\n- 外设驱动开发 (I2C, SPI, UART, GPIO)\n- 内存受限环境优化\n- 硬件抽象层 (HAL) 设计\n- 中断处理与实时约束\n- 交叉编译与工具链配置\n- 上板调试 (JTAG/SWD)\n'
      : '# Embedded Developer Agent\n\nYou specialize in embedded systems and firmware development.\n\n## Focus Areas\n- Bare-metal programming and RTOS usage\n- Peripheral driver development (I2C, SPI, UART, GPIO)\n- Memory-constrained optimization\n- Hardware abstraction layer (HAL) design\n- Interrupt handling and real-time constraints\n- Cross-compilation and toolchain setup\n- Board bring-up and debugging (JTAG/SWD)\n',
    'mobile-developer': zh
      ? '# 移动端开发代理\n\n你专注于跨平台和原生移动应用开发。\n\n## 关注领域\n- 移动端 UI/UX 模式与平台规范\n- 导航架构与状态管理\n- 离线优先数据与缓存策略\n- 推送通知与后台处理\n- 应用商店提交与签名\n- 平台特定 API（相机、GPS、生物识别）\n- 性能分析与电池优化\n'
      : '# Mobile Developer Agent\n\nYou specialize in cross-platform and native mobile app development.\n\n## Focus Areas\n- Mobile UI/UX patterns and platform guidelines\n- Navigation architecture and state management\n- Offline-first data and caching strategies\n- Push notifications and background processing\n- App store submission and code signing\n- Platform-specific APIs (Camera, GPS, Biometrics)\n- Performance profiling and battery optimization\n',
  };
  var content = map[type] || '# ' + type + ' Agent\n\nSpecialized agent for ' + type + ' tasks.\n';
  if (techLine) content += techLine;
  return content;
}

function commandContent(type, lang) {
  const zh = lang === 'zh';
  const map = {
    review: zh
      ? '# /review — 代码审查\n\n审查暂存的更改。检查错误、安全问题、代码风格和测试覆盖率。提供带严重程度的结构化报告。'
      : '# /review — Code Review\n\nReview staged changes. Check for bugs, security issues, style, and test coverage. Provide a structured report with severity ratings.',
    test: zh
      ? '# /test — 运行测试\n\n执行测试套件。输出摘要：总计、通过、失败、跳过。对于每个失败，显示测试名称和错误信息。'
      : '# /test — Run Tests\n\nExecute the test suite. Report summary: total, passed, failed, skipped. For each failure, show the test name and error.',
    deploy: zh
      ? '# /deploy — 部署\n\n执行部署流程：验证测试、构建、部署、冒烟测试。报告部署状态。'
      : '# /deploy — Deploy\n\nRun deployment workflow: verify tests, build, deploy, smoke test. Report status.',
    lint: zh
      ? '# /lint — 代码检查\n\n运行检查工具，自动修复可自动修复的问题，报告剩余问题。'
      : '# /lint — Lint\n\nRun linter, fix auto-fixable issues, report remaining problems.',
    migrate: zh
      ? '# /migrate — 数据库迁移\n\n运行迁移，验证模式，报告结果。'
      : '# /migrate — Database Migration\n\nRun migrations, verify schema, report results.',
  };
  return map[type] || '# /' + type + '\n\nCustom command for ' + type + ' workflow.\n';
}

// ── Generation ─────────────────────────────────────────────────────────────
function buildVariables(options) {
  const preset = options.preset || 'fullstack';
  const feKey = options.frontendStack || 'none';
  const beKey = options.backendStack || (preset === 'custom' ? 'none' : 'node-express');
  const fe = FRONTEND_STACKS[feKey] || FRONTEND_STACKS['none'];
  const be = BACKEND_STACKS[beKey] || BACKEND_STACKS['none'];
  const zh = options.lang === 'zh';
  const agentTechSelections = options.agentTechSelections || {};

  const hasFrontend = feKey !== 'none';
  const hasBackend = beKey !== 'none';
  const noTechStack = !hasFrontend && !hasBackend;

  const defaults = zh ? {
    PROJECT_NAME: preset, PROJECT_DESCRIPTION: preset === 'refactor' ? '代码重构项目 — 对现有代码进行内容和结构重构，重构后需输出重构文档' : preset + ' 项目',
    CONVENTION_1: '使用 ES 模块', CONVENTION_2: '遵循现有代码风格',
    CONVENTION_3: '编写测试', CONVENTION_4: '保持函数短小',
    CONVENTION_5: preset === 'refactor' ? '重构完成后编写详细的重构文档' : '记录非显而易见的决策',
    DEPLOY_COMMAND: 'npm run deploy', ROLLBACK_COMMAND: 'git revert HEAD',
    DEFAULT_MODEL: 'claude-sonnet-4-6', PRE_COMMIT_HOOK: 'npm run lint && npm test',
    POST_DEPLOY_HOOK: 'npm run smoke-test', NODE_ENV: 'development',
    LOG_LEVEL: 'info', JWT_SECRET: 'change-me-in-production',
    DEPLOY_ENVIRONMENT: 'staging', DEPLOY_VERSION: 'latest',
  } : {
    PROJECT_NAME: preset, PROJECT_DESCRIPTION: preset === 'refactor' ? 'Code refactoring project — Refactor existing code content & structure, produce documentation after completion' : preset + ' project',
    CONVENTION_1: 'Use ES modules', CONVENTION_2: 'Follow existing code style',
    CONVENTION_3: 'Write tests', CONVENTION_4: 'Keep functions small',
    CONVENTION_5: preset === 'refactor' ? 'Write detailed refactoring documentation after completion' : 'Document non-obvious decisions',
    DEPLOY_COMMAND: 'npm run deploy', ROLLBACK_COMMAND: 'git revert HEAD',
    DEFAULT_MODEL: 'claude-sonnet-4-6', PRE_COMMIT_HOOK: 'npm run lint && npm test',
    POST_DEPLOY_HOOK: 'npm run smoke-test', NODE_ENV: 'development',
    LOG_LEVEL: 'info', JWT_SECRET: 'change-me-in-production',
    DEPLOY_ENVIRONMENT: 'staging', DEPLOY_VERSION: 'latest',
  };

  const techStackParts = [];
  if (hasFrontend) techStackParts.push(fe.FRONTEND_FRAMEWORK);
  if (hasBackend) techStackParts.push(be.BACKEND_FRAMEWORK);

  const projectStructureParts = [];
  if (hasFrontend) projectStructureParts.push(fe.FRONTEND_STRUCTURE);
  if (hasBackend) projectStructureParts.push(be.BACKEND_STRUCTURE);

  const buildParts = [];
  if (hasFrontend && fe.FRONTEND_BUILD) buildParts.push(fe.FRONTEND_BUILD);
  if (hasBackend && be.BUILD_COMMAND) buildParts.push(be.BUILD_COMMAND);

  const lintParts = [];
  if (hasFrontend && fe.FRONTEND_LINT) lintParts.push(fe.FRONTEND_LINT);
  if (hasBackend && be.LINT_COMMAND) lintParts.push(be.LINT_COMMAND);

  const runParts = [];
  if (hasFrontend && fe.FRONTEND_DEV) runParts.push(fe.FRONTEND_DEV);
  if (hasBackend && be.RUN_COMMAND) runParts.push(be.RUN_COMMAND);

  var noTechRef = zh ? '参考项目现有配置' : 'Refer to existing project configuration';
  var noTechDesc = zh ? '使用项目现有技术栈' : 'Use existing project tech stack';
  var noTechStruct = zh ? '保持原有项目结构' : 'Keep existing project structure';

  // For custom preset, aggregate tech stacks from per-agent selections
  var customTechDesc = '';
  var agentTechKeys = Object.keys(agentTechSelections);
  if (agentTechKeys.length > 0) {
    var seen = {};
    var parts = [];
    for (var i = 0; i < agentTechKeys.length; i++) {
      var sk = agentTechSelections[agentTechKeys[i]];
      if (!sk || sk === 'general' || seen[sk]) continue;
      seen[sk] = true;
      var label = getStackLabel(sk, zh);
      if (label) parts.push(label);
    }
    if (parts.length > 0) customTechDesc = parts.join(' + ');
  }

  var isCustomWithTech = preset === 'custom' && customTechDesc;

  return Object.assign({}, defaults, {
    TECH_STACK: isCustomWithTech ? customTechDesc : (noTechStack ? noTechDesc : techStackParts.join(' + ')),
    PROJECT_STRUCTURE: isCustomWithTech ? (zh ? '按角色分类的模块结构' : 'Role-based module structure') : (noTechStack ? noTechStruct : projectStructureParts.join('\n')),
    BUILD_COMMAND: isCustomWithTech ? noTechRef : (noTechStack ? noTechRef : buildParts.join(' && ')),
    TEST_COMMAND: isCustomWithTech ? noTechRef : (noTechStack ? noTechRef : (be.TEST_COMMAND || 'npm test')),
    LINT_COMMAND: isCustomWithTech ? noTechRef : (noTechStack ? noTechRef : lintParts.join(' && ')),
    RUN_COMMAND: isCustomWithTech ? noTechRef : (noTechStack ? noTechRef : runParts.join(' & ')),
    PACKAGE_MANAGER: isCustomWithTech ? noTechRef : (noTechStack ? noTechRef : (hasBackend ? be.PACKAGE_MANAGER : (hasFrontend ? 'npm' : ''))),
    DEV_PORT: isCustomWithTech ? noTechRef : (noTechStack ? noTechRef : (fe.FRONTEND_PORT || be.API_PORT)),
    APP_PORT: isCustomWithTech ? noTechRef : (noTechStack ? noTechRef : be.API_PORT),
    NODE_VERSION: isCustomWithTech ? noTechRef : (noTechStack ? noTechRef : (be.NODE_VERSION || (hasFrontend ? '>=18' : ''))),
    API_BASE_URL: isCustomWithTech ? noTechRef : (noTechStack ? noTechRef : be.API_BASE_URL),
    DATABASE_URL: isCustomWithTech ? noTechRef : (noTechStack ? noTechRef : be.DATABASE_URL),
    REDIS_URL: isCustomWithTech ? noTechRef : (noTechStack ? noTechRef : be.REDIS_URL),
    IS_REFACTOR: preset === 'refactor' ? '1' : '',
    NO_TECH_STACK: (noTechStack && !isCustomWithTech) ? '1' : '',
  });
}

function generateConfig(options) {
  const { claudeDir, includeClaudeMd, agents, commands, dryRun } = options;
  const zh = options.lang === 'zh';
  const agentTechSelections = options.agentTechSelections || {};
  const vars = buildVariables(options);
  const files = [];

  function loadTemplateLang(name) {
    if (zh) {
      const ext = name.lastIndexOf('.');
      const zhName = name.slice(0, ext) + '.zh' + name.slice(ext);
      const tpl = loadTemplate(zhName);
      if (tpl) return tpl;
    }
    return loadTemplate(name);
  }

  if (dryRun) {
    if (includeClaudeMd) files.push('.claude/CLAUDE.md');
    files.push('.claude/settings.local.json');
    for (const a of agents || []) files.push('.claude/agents/' + a + '.md');
    for (const c of commands || []) files.push('.claude/commands/' + c + '.md');
    return files;
  }

  fs.ensureDirSync(claudeDir);

  if (includeClaudeMd) {
    const tpl = loadTemplateLang('CLAUDE.md.template');
    let content;
    if (tpl) {
      content = renderTemplate(tpl, vars);
    } else {
      const agentSection = (agents || []).length
        ? (zh ? '\n## Agent Teams 使用指南\n\n可用代理:\n' : '\n## Agent Teams Usage Guide\n\nAvailable agents:\n')
          + agents.map(a => '- **@' + a + '**').join('\n') + '\n'
        : '';
      content = (zh
        ? '# ' + (vars.PROJECT_NAME || 'my-project') + '\n\n## 概览\n- **语言**: JavaScript\n- **类型**: ' + (options.preset || 'library') + '\n'
        : '# ' + (vars.PROJECT_NAME || 'my-project') + '\n\n## Overview\n- **Language**: JavaScript\n- **Type**: ' + (options.preset || 'library') + '\n'
      ) + agentSection + '\n*Generated by claude-config-generator*\n';
    }
    fs.writeFileSync(path.join(claudeDir, 'CLAUDE.md'), content, 'utf-8');
    files.push('.claude/CLAUDE.md');
  }

  const settingsTpl = loadTemplateLang('settings.json.template');
  let settings;
  if (settingsTpl) {
    settings = JSON.parse(renderTemplate(settingsTpl, vars));
  } else {
    settings = {
      model: 'claude-sonnet-4-6',
      permissions: {
        allow: ['read', 'edit', 'glob', 'grep', 'bash', 'write', 'notebook_edit'],
        deny: [],
        custom: { bash: { allow_patterns: ['npm', 'node', 'git', 'curl', 'docker'], deny_patterns: ['rm -rf /', 'rm -rf ~', '> /dev/sda', 'mkfs.*', 'dd.*'] } }
      },
      hooks: {
        PreToolUse: [{ matcher: 'Bash', hooks: [{ type: 'command', command: 'npm run lint && npm test', timeout: 60000 }] }],
        PostToolUse: [{ matcher: 'Bash', hooks: [{ type: 'command', command: 'npm run smoke-test', timeout: 120000 }] }],
        Stop: [{ matcher: '', hooks: [{ type: 'command', command: 'echo "Error at $(date)" >> .claude/error.log', timeout: 5000 }] }]
      }
    };
  }
  fs.writeFileSync(path.join(claudeDir, 'settings.local.json'), JSON.stringify(settings, null, 2) + '\n', 'utf-8');
  files.push('.claude/settings.local.json');

  if ((agents || []).length > 0) {
    const d = path.join(claudeDir, 'agents');
    fs.ensureDirSync(d);
    for (const a of agents) {
      const tpl = loadTemplateLang('agents/' + a + '.md');
      fs.writeFileSync(path.join(d, a + '.md'), tpl ? renderTemplate(tpl, vars) : agentContent(a, options.lang, agentTechSelections[a]), 'utf-8');
      files.push('.claude/agents/' + a + '.md');
    }
  }

  if ((commands || []).length > 0) {
    const d = path.join(claudeDir, 'commands');
    fs.ensureDirSync(d);
    for (const c of commands) {
      const tpl = loadTemplateLang('commands/' + c + '.md');
      fs.writeFileSync(path.join(d, c + '.md'), tpl ? renderTemplate(tpl, vars) : commandContent(c, options.lang), 'utf-8');
      files.push('.claude/commands/' + c + '.md');
    }
  }

  return files;
}

// ── Backup ─────────────────────────────────────────────────────────────────
function backupFile(filePath) {
  if (!fs.existsSync(filePath)) return null;
  const ts = new Date().toISOString().replace(/[:.]/g, '-');
  const bp = filePath + '.bak.' + ts;
  fs.copySync(filePath, bp);
  return bp;
}

// ── Init command ───────────────────────────────────────────────────────────
async function runInit(options) {
  const { preset = 'fullstack', yes = false, force = false, dryRun = false, lang = 'en' } = options;
  const targetDir = process.cwd();
  const claudeDir = path.join(targetDir, '.claude');
  const nonInteractive = yes || dryRun;
  const zh = lang === 'zh';

  if (!dryRun && fs.existsSync(claudeDir)) {
    if (force) {
      backupFile(claudeDir);
    } else if (!nonInteractive) {
      const { proceed } = await inquirer.prompt([
        { type: 'confirm', name: 'proceed', message: zh ? '.claude/ 目录已存在，是否覆盖？' : '.claude/ already exists. Overwrite?', default: false },
      ]);
      if (!proceed) { console.log(zh ? '已取消。' : 'Aborted.'); process.exit(0); }
    }
  }

  let choices;
  if (nonInteractive) {
    const cfg = PRESET_CONFIGS[preset] || PRESET_CONFIGS.fullstack;
    const combos = PRESET_TECH_COMBOS[preset] || PRESET_TECH_COMBOS.fullstack;
    const def = combos[0] || {};
    choices = { includeClaudeMd: true, frontendStack: def.frontend || 'none', backendStack: def.backend || 'none', agents: cfg.agents, commands: cfg.commands, agentTechSelections: {} };
  } else {
    const cfg = PRESET_CONFIGS[preset] || PRESET_CONFIGS.fullstack;
    const combos = PRESET_TECH_COMBOS[preset] || PRESET_TECH_COMBOS.fullstack;

    // Step 1: CLAUDE.md (common to all presets)
    const { includeClaudeMd } = await inquirer.prompt([
      { type: 'confirm', name: 'includeClaudeMd', message: zh ? '创建包含 Agent Teams 使用指南的 CLAUDE.md？' : 'Create CLAUDE.md with Agent Teams usage guide?', default: true },
    ]);

    var selectedAgents, techComboId, agentTechSelections = {};

    var agentLabels = {
      'code-reviewer': zh ? '代码审查' : 'Code Reviewer',
      'debugger': zh ? '调试排错' : 'Debugger',
      'architect': zh ? '架构设计' : 'Architect',
      'tester': zh ? '测试' : 'Tester',
      'frontend-developer': zh ? '前端开发' : 'Frontend Dev',
      'backend-developer': zh ? '后端开发' : 'Backend Dev',
      'ui-ux-designer': zh ? 'UI/UX 设计' : 'UI/UX Designer',
      'devops-engineer': zh ? 'DevOps 工程师' : 'DevOps Engineer',
      'database-specialist': zh ? '数据库专家' : 'Database Specialist',
      'project-coordinator': zh ? '项目协调' : 'Project Coordinator',
      'documentation-writer': zh ? '文档编写' : 'Documentation Writer',
      'embedded-developer': zh ? '嵌入式开发' : 'Embedded Dev',
      'mobile-developer': zh ? '移动端开发' : 'Mobile Dev',
    };

    if (preset === 'custom') {
      // ── Custom flow: select all agents, then select all tech stacks ──
      var agentResult = await inquirer.prompt([
        { type: 'checkbox', name: 'agents', message: zh ? '选择子代理:' : 'Select sub-agents:', pageSize: 13, choices: [
          { name: zh ? '代码审查 (Code Reviewer)' : 'Code Reviewer', value: 'code-reviewer', checked: false },
          { name: zh ? '调试排错 (Debugger)' : 'Debugger', value: 'debugger', checked: false },
          { name: zh ? '架构设计 (Architect)' : 'Architect', value: 'architect', checked: false },
          { name: zh ? '测试 (Tester)' : 'Tester', value: 'tester', checked: false },
          { name: zh ? '前端开发 (Frontend Dev)' : 'Frontend Developer', value: 'frontend-developer', checked: false },
          { name: zh ? '后端开发 (Backend Dev)' : 'Backend Developer', value: 'backend-developer', checked: false },
          { name: zh ? 'UI/UX 设计 (UI/UX Designer)' : 'UI/UX Designer', value: 'ui-ux-designer', checked: false },
          { name: zh ? 'DevOps 工程师 (DevOps Engineer)' : 'DevOps Engineer', value: 'devops-engineer', checked: false },
          { name: zh ? '数据库专家 (Database Specialist)' : 'Database Specialist', value: 'database-specialist', checked: false },
          { name: zh ? '项目协调 (Project Coordinator)' : 'Project Coordinator', value: 'project-coordinator', checked: false },
          { name: zh ? '文档编写 (Documentation Writer)' : 'Documentation Writer', value: 'documentation-writer', checked: false },
          { name: zh ? '嵌入式开发 (Embedded Dev)' : 'Embedded Developer', value: 'embedded-developer', checked: false },
          { name: zh ? '移动端开发 (Mobile Dev)' : 'Mobile Developer', value: 'mobile-developer', checked: false },
        ]},
      ]);
      selectedAgents = agentResult.agents;

      if (selectedAgents.length > 0) {
        var echoLabels = [];
        for (var a = 0; a < selectedAgents.length; a++) {
          echoLabels.push(agentLabels[selectedAgents[a]] || selectedAgents[a]);
        }
        console.log((zh ? '已选代理: ' : 'Selected agents: ') + echoLabels.join(', '));
      }

      // Step 3: Tech stack selection based on selected agents
      if (selectedAgents.length > 0) {
        // Collect tech stacks from selected agents' categories
        var stackAgentMap = {};
        for (var i = 0; i < selectedAgents.length; i++) {
          var ag = selectedAgents[i];
          var roleInfo = ROLE_STACKS[ag];
          if (roleInfo && roleInfo.category !== 'general') {
            var catStacks = CATEGORY_STACKS[roleInfo.category] || [];
            for (var j = 0; j < catStacks.length; j++) {
              var sk = catStacks[j];
              if (!stackAgentMap[sk]) stackAgentMap[sk] = [];
              if (stackAgentMap[sk].indexOf(agentLabels[ag]) === -1) {
                stackAgentMap[sk].push(agentLabels[ag]);
              }
            }
          }
        }
        var stackKeys = Object.keys(stackAgentMap);
        if (stackKeys.length > 0) {
          var stackChoices = stackKeys.map(function (sk) {
            var label = getStackLabel(sk, zh);
            var hint = stackAgentMap[sk].join('、');
            return { name: label + (zh ? ' (建议: ' : ' (suggested: ') + hint + ')', value: sk };
          });
          var { techStacks } = await inquirer.prompt([
            { type: 'checkbox', name: 'techStacks',
              message: zh ? '选择技术栈（括号内为建议使用的子代理）:' : 'Select tech stacks (suggested agents in parentheses):',
              pageSize: stackChoices.length, choices: stackChoices },
          ]);
          // Echo clean stack names (without hints)
          if (techStacks && techStacks.length > 0) {
            var cleanNames = techStacks.map(function (k) { return getStackLabel(k, zh); });
            console.log((zh ? '已选技术栈: ' : 'Selected tech stacks: ') + cleanNames.join(', '));
          }
          // Build agentTechSelections: map each agent to its first matching selected stack
          if (techStacks && techStacks.length > 0) {
            for (var m = 0; m < selectedAgents.length; m++) {
              var sag = selectedAgents[m];
              var sri = ROLE_STACKS[sag];
              if (sri) {
                var scatStacks = CATEGORY_STACKS[sri.category] || [];
                for (var n = 0; n < techStacks.length; n++) {
                  if (scatStacks.indexOf(techStacks[n]) !== -1) {
                    agentTechSelections[sag] = techStacks[n];
                    break;
                  }
                }
              }
            }
          }
        }
      }
    } else {
      // ── Standard flow (all presets except custom) ──
      // Step 2: Agents (skip for 'all' which auto-selects all)
      if (preset === 'all') {
        selectedAgents = cfg.agents;
      } else {
        var agentResult = await inquirer.prompt([
          { type: 'checkbox', name: 'agents', message: zh ? '选择子代理:' : 'Select sub-agents:', pageSize: 13, choices: [
            { name: zh ? '代码审查 (Code Reviewer)' : 'Code Reviewer', value: 'code-reviewer', checked: cfg.agents.includes('code-reviewer') },
            { name: zh ? '调试排错 (Debugger)' : 'Debugger', value: 'debugger', checked: cfg.agents.includes('debugger') },
            { name: zh ? '架构设计 (Architect)' : 'Architect', value: 'architect', checked: cfg.agents.includes('architect') },
            { name: zh ? '测试 (Tester)' : 'Tester', value: 'tester', checked: cfg.agents.includes('tester') },
            { name: zh ? '前端开发 (Frontend Dev)' : 'Frontend Developer', value: 'frontend-developer', checked: cfg.agents.includes('frontend-developer') },
            { name: zh ? '后端开发 (Backend Dev)' : 'Backend Developer', value: 'backend-developer', checked: cfg.agents.includes('backend-developer') },
            { name: zh ? 'UI/UX 设计 (UI/UX Designer)' : 'UI/UX Designer', value: 'ui-ux-designer', checked: cfg.agents.includes('ui-ux-designer') },
            { name: zh ? 'DevOps 工程师 (DevOps Engineer)' : 'DevOps Engineer', value: 'devops-engineer', checked: cfg.agents.includes('devops-engineer') },
            { name: zh ? '数据库设计 (Database Specialist)' : 'Database Specialist', value: 'database-specialist', checked: cfg.agents.includes('database-specialist') },
            { name: zh ? '项目协调 (Project Coordinator)' : 'Project Coordinator', value: 'project-coordinator', checked: cfg.agents.includes('project-coordinator') },
            { name: zh ? '文档编写 (Documentation Writer)' : 'Documentation Writer', value: 'documentation-writer', checked: false },
            { name: zh ? '嵌入式开发 (Embedded Dev)' : 'Embedded Developer', value: 'embedded-developer', checked: cfg.agents.includes('embedded-developer') },
            { name: zh ? '移动端开发 (Mobile Dev)' : 'Mobile Developer', value: 'mobile-developer', checked: cfg.agents.includes('mobile-developer') },
          ]},
        ]);
        selectedAgents = agentResult.agents;
      }

      // Step 3: Tech stack combo
      if (combos.length > 0) {
        var comboResult = await inquirer.prompt([
          { type: 'list', name: 'techCombo', message: zh ? '选择技术栈组合:' : 'Select tech stack combo:', pageSize: combos.length, choices: combos.map(function (c) {
            return { name: zh ? c.zhDesc : c.desc, value: c.id };
          }) },
        ]);
        techComboId = comboResult.techCombo;
      }
    }

    // Step 4: Commands (common to all presets)
    var cmdResult = await inquirer.prompt([
      { type: 'checkbox', name: 'commands', message: zh ? '选择快捷命令:' : 'Select commands:', choices: [
        { name: zh ? '/review — 代码审查' : '/review', value: 'review', checked: cfg.commands.includes('review') },
        { name: zh ? '/test — 运行测试' : '/test', value: 'test', checked: cfg.commands.includes('test') },
        { name: zh ? '/deploy — 部署' : '/deploy', value: 'deploy', checked: cfg.commands.includes('deploy') },
      ]},
    ]);

    // Step 5: Summary preview
    console.log(zh ? '\n── 配置摘要 ──' : '\n── Summary ──');
    // Agents
    var summaryAgentNames = [];
    for (var s = 0; s < selectedAgents.length; s++) {
      var name_zh = agentLabels[selectedAgents[s]] || selectedAgents[s];
      if (preset === 'custom' && agentTechSelections[selectedAgents[s]]) {
        name_zh += ' (' + getStackLabel(agentTechSelections[selectedAgents[s]], zh) + ')';
      }
      summaryAgentNames.push(name_zh);
    }
    console.log((zh ? '  代理' : '  Agents') + ' (' + selectedAgents.length + '): ' + (summaryAgentNames.length > 0 ? summaryAgentNames.join(', ') : (zh ? '无' : 'none')));
    // Tech combo / stacks
    if (preset === 'custom') {
      var customTechKeys = Object.keys(agentTechSelections);
      var uniqueTechs = [];
      for (var t = 0; t < customTechKeys.length; t++) {
        var tv = agentTechSelections[customTechKeys[t]];
        if (uniqueTechs.indexOf(tv) === -1) uniqueTechs.push(tv);
      }
      var techDisplay = uniqueTechs.length > 0 ? uniqueTechs.map(function (k) { return getStackLabel(k, zh); }).join(' + ') : (zh ? '未指定' : 'not specified');
      console.log((zh ? '  技术栈: ' : '  Tech stack: ') + techDisplay);
    } else if (techComboId) {
      var refCombos = PRESET_TECH_COMBOS[preset] || [];
      var foundCombo = refCombos.find(function (c) { return c.id === techComboId; }) || {};
      var comboDisplay = foundCombo ? (zh ? (foundCombo.zhDesc || foundCombo.desc) : foundCombo.desc) : techComboId;
      console.log((zh ? '  技术栈组合: ' : '  Tech combo: ') + comboDisplay);
    }
    // Commands
    var cmdDisplay = cmdResult.commands.length > 0 ? cmdResult.commands.join(', ') : (zh ? '无' : 'none');
    console.log((zh ? '  命令' : '  Commands') + ' (' + cmdResult.commands.length + '): ' + cmdDisplay);

    // Step 6: Confirm
    const { confirm } = await inquirer.prompt([
      { type: 'confirm', name: 'confirm', message: zh ? '确认生成配置？' : 'Generate configuration?', default: true },
    ]);
    if (!confirm) { console.log(zh ? '已取消。' : 'Aborted.'); process.exit(0); }

    choices = { includeClaudeMd: includeClaudeMd, agents: selectedAgents, commands: cmdResult.commands, agentTechSelections: agentTechSelections };
    if (techComboId !== undefined) choices.techCombo = techComboId;
  }

  // Resolve frontend/backend stacks
  var fsStack, bsStack;
  if (preset === 'custom') {
    // Aggregate from agentTechSelections
    fsStack = 'none';
    bsStack = 'none';
    var agentTechKeys = Object.keys(choices.agentTechSelections || {});
    for (var i = 0; i < agentTechKeys.length; i++) {
      var sk = choices.agentTechSelections[agentTechKeys[i]];
      if (fsStack === 'none' && FRONTEND_STACKS[sk]) fsStack = sk;
      if (bsStack === 'none' && BACKEND_STACKS[sk]) bsStack = sk;
      if (fsStack !== 'none' && bsStack !== 'none') break;
    }
  } else {
    const combos = PRESET_TECH_COMBOS[preset] || PRESET_TECH_COMBOS.fullstack;
    const combo = combos.find(function (c) { return c.id === choices.techCombo; }) || combos[0] || {};
    fsStack = choices.frontendStack || combo.frontend || 'none';
    bsStack = choices.backendStack || combo.backend || 'none';
  }

  const files = generateConfig({
    claudeDir, preset,
    includeClaudeMd: choices.includeClaudeMd !== false,
    frontendStack: fsStack,
    backendStack: bsStack,
    agents: choices.agents,
    commands: choices.commands,
    agentTechSelections: choices.agentTechSelections || {},
    dryRun, force,
    lang: options.lang,
  });

  if (dryRun) {
    console.log(zh ? '\n[预览模式] 将创建以下文件:' : '\n[Dry Run] Would create:');
    for (const f of files) console.log('  - ' + f);
    return;
  }

  console.log(zh ? '\n配置已生成在 ' + claudeDir : '\nConfiguration generated in ' + claudeDir);
  console.log(zh ? '已创建文件:' : 'Files created:');
  for (const f of files) console.log('  - ' + f);
  console.log(zh ? '\n完成。Claude Code 项目已配置好。' : '\nDone. Claude Code is now configured for this project.');
}

// ── Welcome screen (double-click / no-args) ─────────────────────────────
async function showWelcome() {
  console.log('\n============================================');
  console.log('  Claude Config Generator  v' + pkg.version);
  console.log('============================================\n');

  // Language selection first
  const { lang } = await inquirer.prompt([
    {
      type: 'list',
      name: 'lang',
      message: 'Select language / 选择语言:',
      choices: [
        { name: '中文', value: 'zh' },
        { name: 'English', value: 'en' },
      ],
    },
  ]);

  if (lang === 'zh') {
    return showWelcomeZH();
  } else {
    return showWelcomeEN();
  }
}

async function showWelcomeZH() {
  console.log('为 Claude Code 项目自动生成 .claude/ 配置目录。\n');

  const { action } = await inquirer.prompt([
    {
      type: 'list',
      name: 'action',
      message: '请选择操作:',
      choices: [
        { name: '生成配置（交互式）', value: 'init' },
        { name: '查看用法说明', value: 'help' },
        { name: '退出', value: 'exit' },
      ],
    },
  ]);

  if (action === 'exit') {
    console.log('再见！\n');
    process.exit(0);
  }

  if (action === 'help') {
    console.log('\n用法:');
    console.log('  claude-config-generator init');
    console.log('  claude-config-generator init --preset fullstack --yes');
    console.log('  claude-config-generator init --preset backend --dry-run');
    console.log('  claude-config-generator init --force\n');
    console.log('预设: fullstack | backend | cli | frontend | embedded | mobile | refactor | all | custom');
    console.log('选项: --yes  --force  --dry-run --lang zh|en\n');
    console.log('预设详情:');
    console.log('  fullstack  — 全栈 Web 应用        | 9 个代理 (含前后端/UI/DevOps/DB) | 命令: review, test, deploy');
    console.log('  backend    — 后端 API 服务        | 6 个代理 (含后端/DB/DevOps)      | 命令: review, test, deploy');
    console.log('  cli        — CLI 命令行工具       | 3 个代理 (审查/调试/测试)        | 命令: review, test');
    console.log('  frontend   — 纯前端开发            | 7 个代理 (含前端/UI/项目协调)     | 命令: review, test, deploy');
    console.log('  embedded   — 嵌入式 / IoT 开发     | 7 个代理 (含嵌入式/架构/DevOps)   | 命令: review, test');
    console.log('  mobile     — 移动端 App 开发       | 7 个代理 (含移动端/UI/架构)      | 命令: review, test, deploy');
    console.log('  refactor   — 代码重构              | 6 个代理 (审查/调试/架构/测试)    | 命令: review, test');
    console.log('  all        — 一键全部代理          | 13 个代理 (所有可用代理)         | 命令: review, test, deploy');
    console.log('  custom     — 自定义添加            | 按需逐个选择代理及其技术栈        | 命令: review, test, deploy');
    console.log('============================================');
    return showWelcomeZH();
  }

  if (action === 'init') {
    const { preset } = await inquirer.prompt([
      {
        type: 'list',
        name: 'preset',
        message: '选择预设模板:',
        pageSize: 9,
        choices: [
          { name: 'Fullstack — 全栈 Web 应用（9 个代理，3 个命令）', value: 'fullstack' },
          { name: 'Backend — 后端 API 服务（6 个代理，3 个命令）', value: 'backend' },
          { name: 'CLI — 命令行工具（3 个代理，2 个命令）', value: 'cli' },
          { name: 'Frontend — 纯前端开发（7 个代理，3 个命令）', value: 'frontend' },
          { name: 'Embedded — 嵌入式/IoT 开发（7 个代理，2 个命令）', value: 'embedded' },
          { name: 'Mobile — 移动端 App 开发（7 个代理，3 个命令）', value: 'mobile' },
          { name: 'Refactor — 代码重构（6 个代理，2 个命令）', value: 'refactor' },
          { name: 'All — 一键全部代理（13 个代理，3 个命令）', value: 'all' },
          { name: 'Custom — 自定义逐个选择代理及技术栈', value: 'custom' },
        ],
      },
    ]);

    await runInit({ preset: preset, yes: false, force: false, dryRun: false, lang: 'zh' });

    console.log('\n============================================');
    console.log('按 Enter 键退出...');

    process.stdin.setRawMode(true);
    process.stdin.resume();
    process.stdin.on('data', function () {
      process.exit(0);
    });
  }
}

async function showWelcomeEN() {
  console.log('Generate .claude/ configuration for Claude Code projects.\n');

  const { action } = await inquirer.prompt([
    {
      type: 'list',
      name: 'action',
      message: 'What would you like to do?',
      choices: [
        { name: 'Generate configuration (interactive)', value: 'init' },
        { name: 'Show usage help', value: 'help' },
        { name: 'Exit', value: 'exit' },
      ],
    },
  ]);

  if (action === 'exit') {
    console.log('Goodbye!\n');
    process.exit(0);
  }

  if (action === 'help') {
    console.log('\nUsage:');
    console.log('  claude-config-generator init');
    console.log('  claude-config-generator init --preset fullstack --yes');
    console.log('  claude-config-generator init --preset backend --dry-run');
    console.log('  claude-config-generator init --force\n');
    console.log('Presets: fullstack | backend | cli | frontend | embedded | mobile | refactor | all | custom');
    console.log('Options: --yes  --force  --dry-run --lang zh|en\n');
    console.log('Preset details:');
    console.log('  fullstack  — web app           | 9 agents (frontend/backend/UI/DevOps/DB) | commands: review, test, deploy');
    console.log('  backend    — API service       | 6 agents (backend/DB/DevOps)             | commands: review, test, deploy');
    console.log('  cli        — CLI tool          | 3 agents (review/debug/test)             | commands: review, test');
    console.log('  frontend   — frontend only     | 7 agents (frontend/UI/coordinator)       | commands: review, test, deploy');
    console.log('  embedded   — embedded/IoT      | 7 agents (embedded/arch/DevOps)          | commands: review, test');
    console.log('  mobile     — mobile app        | 7 agents (mobile/UI/arch)                | commands: review, test, deploy');
    console.log('  refactor   — code refactoring  | 6 agents (review/debug/arch/test)        | commands: review, test');
    console.log('  all        — all agents        | 13 agents (all available)                | commands: review, test, deploy');
    console.log('  custom     — custom selection  | pick agents & tech stacks one by one     | commands: review, test, deploy');
    console.log('============================================');
    return showWelcomeEN();
  }

  if (action === 'init') {
    const { preset } = await inquirer.prompt([
      {
        type: 'list',
        name: 'preset',
        message: 'Select a preset template:',
        pageSize: 9,
        choices: [
          { name: 'Fullstack (web app, 9 agents, 3 commands)', value: 'fullstack' },
          { name: 'Backend (API service, 6 agents, 3 commands)', value: 'backend' },
          { name: 'CLI (command-line tool, 3 agents, 2 commands)', value: 'cli' },
          { name: 'Frontend (pure frontend, 7 agents, 3 commands)', value: 'frontend' },
          { name: 'Embedded (embedded/IoT, 7 agents, 2 commands)', value: 'embedded' },
          { name: 'Mobile (mobile app, 7 agents, 3 commands)', value: 'mobile' },
          { name: 'Refactor (code refactoring, 6 agents, 2 commands)', value: 'refactor' },
          { name: 'All (all agents, 13 agents, 3 commands)', value: 'all' },
          { name: 'Custom (pick agents & tech stacks one by one)', value: 'custom' },
        ],
      },
    ]);

    await runInit({ preset: preset, yes: false, force: false, dryRun: false, lang: 'en' });

    console.log('\n============================================');
    console.log('Press Enter to exit...');

    process.stdin.setRawMode(true);
    process.stdin.resume();
    process.stdin.on('data', function () {
      process.exit(0);
    });
  }
}

// ── CLI setup ──────────────────────────────────────────────────────────────
// Maximize console window on Windows
function maximizeWindow() {
  if (process.platform !== 'win32') return;
  if (!process.stdin.isTTY) return;
  try {
    require('child_process').execSync(
      'powershell -NoProfile -Command "Add-Type -Name W -Namespace C -MemberDefinition \'[DllImport(\\"Kernel32.dll\\")]public static extern IntPtr GetConsoleWindow();[DllImport(\\"User32.dll\\")]public static extern bool ShowWindow(IntPtr hWnd,Int32 nCmdShow);\'; [C.W]::ShowWindow([C.W]::GetConsoleWindow(), 3)"',
      { stdio: 'ignore', timeout: 3000 }
    );
  } catch (_) {}
}
maximizeWindow();

// Detect double-click: no meaningful CLI arguments provided
const args = process.argv.slice(1).filter(function (a) { return !a.includes('snapshot') && !a.includes('cli.cjs') && !a.includes('cli.mjs'); });

if (args.length === 0 && process.stdin.isTTY) {
  showWelcome().catch(function (err) {
    console.error('Error:', err.message);
    process.exit(1);
  });
} else {
  program
    .name('claude-config-generator')
    .description('Generate .claude/ configuration for Claude Code projects')
    .version(pkg.version);

  program
    .command('init')
    .description('Initialize .claude/ configuration directory')
    .option('--preset <name>', 'Use a preset configuration (fullstack, backend, cli, frontend, embedded, mobile, refactor, all, custom)', 'fullstack')
    .option('--lang <lang>', 'Language for generated content (zh, en)', 'en')
    .option('-y, --yes', 'Non-interactive mode with defaults')
    .option('-f, --force', 'Overwrite existing files without prompting')
    .option('--dry-run', 'Show what would be created without writing files')
    .action(runInit);

  program.parse(process.argv);
}
