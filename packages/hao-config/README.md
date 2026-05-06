# 前端通用项目配置项

本包提供统一的 lint/tsconfig/commitlint/stylelint 配置，供 monorepo 内项目复用。

## 安装

mono-repo 已配置 workspace：

```json
"dependencies": {
  "@hao/config": "workspace:^"
}
```

## 使用

### ESLint

`eslint.config.js`

```js
import configDefaults from '@hao/config/eslint/eslint.config.js';
export default configDefaults;
```

### Stylelint

`package.json`

```json
"stylelint": {
  "extends": ["@hao/config/stylelint"]
}
```

### Commitlint

`package.json`

```json
"commitlint": {
  "extends": ["@hao/config/commitlint"]
}
```

### TSConfig

`tsconfig.lib.json`

```json
{
  "extends": "@hao/config/tsconfig/lib/tsconfig.json",
  "include": ["src/**/*"]
}
```

`tsconfig.stage.json`

```json
{
  "extends": "@hao/config/tsconfig/vue/tsconfig.json"
}
```

## 通用入口

可以统一导入：

```js
import { eslint, stylelint, commitlint } from '@hao/config';
```

English: [Frontend Universal Project Configuration]

This package provides shared configuration files for the hao-core monorepo, including ESLint, TypeScript, Prettier, Stylelint, and Commitlint configurations.

## 📦 Contents

- **ESLint**: JavaScript, TypeScript, Vue, and Cypress linting rules
- **TypeScript**: Shared TypeScript configurations
- **Prettier**: Code formatting rules
- **Stylelint**: SCSS and Vue style linting
- **Commitlint**: Conventional commit validation

## 🚀 Usage

### ESLint Configuration

#### Basic Usage (JavaScript + TypeScript + Vue)

In your `eslint.config.js`:

```javascript
import config from '@hao/config/eslint/eslint.config.js';

export default config;
```

#### Custom Configuration

You can extend the configuration and customize specific rules:

```javascript
import config from '@hao/config/eslint/eslint.config.js';

export default [
  ...config,
  {
    files: ['**/*.ts'],
    rules: {
      '@typescript-eslint/strict-boolean-expressions': 'warn',
    },
  },
];
```

#### Using Helper Configurations

Import specific configurations for your use case:

```javascript
import { typescriptConfig, vueConfig } from '@hao/config/eslint/configs.js';

export default [
  typescriptConfig,
  vueConfig,
  // ... other configs
];
```

### Available Configurations

- `eslint.config.js` - Complete default configuration (recommended)
- `configs.js` - Exportable helpers for TypeScript and Vue

## 📋 ESLint Rules Summary

### JavaScript Rules

- `no-undef`: error
- `no-console`: warn (off in development)
- `prefer-const`: warn
- `no-var`: error

### TypeScript Rules

- `@typescript-eslint/no-unused-vars`: warn (with `_` prefix exception)
- `@typescript-eslint/no-explicit-any`: warn

### Vue Rules

- `vue/multi-word-component-names`: off
- `vue/require-default-prop`: off
- All `vue3-recommended` rules enabled

### Cypress Rules

- `cypress/no-assigning-return-values`: warn
- `cypress/no-unnecessary-waiting`: warn

## 🔧 Other Configurations

Refer to individual configuration directories for:

- `commitlint/` - Commit message validation
- `prettier/` - Code formatting
- `stylelint/` - Style linting
- `tsconfig/` - TypeScript configuration

## 📝 License

See the main hao-core repository for license information.
