# GitHub 上传指南

本文档说明如何将天气通小程序代码上传到 GitHub。

## 准备工作

### 1. 检查 .gitignore 文件

已创建 `.gitignore` 文件，包含以下忽略规则：

#### 微信开发者工具生成的文件
- `project.config.json` - 微信开发者工具配置文件
- `project.private.config.json` - 私有配置文件
- `miniprogram_npm/` - 小程序 npm 构建目录
- `node_modules/` - Node.js 依赖包

#### 系统临时文件
- `.DS_Store` - macOS 系统文件
- `Thumbs.db` - Windows 系统文件

#### 构建输出
- `dist/` - 构建输出目录
- `deploy_versions/` - 部署版本目录
- `.temp/` - 临时文件目录
- `.rn_temp/` - React Native 临时文件
- `.swc` - SWC 编译缓存
- `output/` - 输出目录

#### 日志文件
- `logs/` - 日志目录
- `*.log` - 所有日志文件
- `npm-debug.log*` - npm 调试日志
- `pnpm-debug.log*` - pnpm 调试日志
- `yarn-debug.log*` - yarn 调试日志
- `yarn-error.log*` - yarn 错误日志
- `lerna-debug.log*` - lerna 调试日志

#### IDE 和编辑器
- `/.idea` - IntelliJ IDEA 配置
- `.project` - Eclipse 项目文件
- `.classpath` - Eclipse 类路径
- `.c9/` - Cloud9 配置
- `*.launch` - 启动配置
- `.settings/` - 设置目录
- `*.sublime-workspace` - Sublime Text 工作区
- `*.code-workspace` - VS Code 工作区
- `.vscode/` - VS Code 配置

#### 本地环境文件
- `.env*.local` - 本地环境变量
- `*.rest` - REST 客户端文件
- `*.http` - HTTP 客户端文件

#### 其他
- `project.zip` - 项目压缩包
- `taro-weapp-template.tar` - Taro 模板压缩包
- `.sync` - 同步文件
- `history/*.json` - 历史记录 JSON 文件
- `.vite_cache` - Vite 缓存

### 2. 检查敏感信息

在上传到 GitHub 之前，请确保以下敏感信息已被移除或添加到 `.gitignore`：

#### ⚠️ 必须检查的文件

**`.env` 文件**（如果存在）：
- Supabase URL
- Supabase Anon Key
- 其他 API 密钥

**建议**：
1. 创建 `.env.example` 文件作为模板
2. 将实际的 `.env` 文件添加到 `.gitignore`
3. 在 README.md 中说明如何配置环境变量

**`project.config.json` 和 `project.private.config.json`**：
- 已添加到 `.gitignore`
- 这些文件包含微信小程序的 AppID 等敏感信息

## 上传步骤

### 方法一：使用 Git 命令行

#### 1. 初始化 Git 仓库（如果还没有）

```bash
cd /workspace/app-8cd2jaffrojl
git init
```

#### 2. 添加所有文件

```bash
git add .
```

#### 3. 提交更改

```bash
git commit -m "初始提交：天气通微信小程序"
```

#### 4. 在 GitHub 上创建新仓库

1. 访问 https://github.com
2. 点击右上角的 "+" 按钮
3. 选择 "New repository"
4. 填写仓库信息：
   - Repository name: `weather-miniprogram`（或其他名称）
   - Description: `天气通 - 微信小程序天气预报应用`
   - 选择 Public 或 Private
   - **不要**勾选 "Initialize this repository with a README"
5. 点击 "Create repository"

#### 5. 关联远程仓库

```bash
git remote add origin https://github.com/你的用户名/weather-miniprogram.git
```

#### 6. 推送代码

```bash
git branch -M main
git push -u origin main
```

### 方法二：使用 GitHub Desktop

#### 1. 下载并安装 GitHub Desktop

访问 https://desktop.github.com/ 下载并安装。

#### 2. 打开项目

1. 打开 GitHub Desktop
2. 点击 "File" -> "Add local repository"
3. 选择项目目录：`/workspace/app-8cd2jaffrojl`
4. 如果提示未初始化，点击 "create a repository"

#### 3. 提交更改

1. 在左侧查看更改的文件
2. 在底部输入提交信息：`初始提交：天气通微信小程序`
3. 点击 "Commit to main"

#### 4. 发布到 GitHub

1. 点击顶部的 "Publish repository"
2. 填写仓库信息
3. 选择 Public 或 Private
4. 点击 "Publish repository"

### 方法三：使用 VS Code

#### 1. 打开项目

在 VS Code 中打开项目目录。

#### 2. 初始化 Git

1. 点击左侧的 "Source Control" 图标
2. 点击 "Initialize Repository"

#### 3. 提交更改

1. 在 "Source Control" 面板中查看更改
2. 点击 "+" 添加所有文件
3. 输入提交信息：`初始提交：天气通微信小程序`
4. 点击 "✓" 提交

#### 4. 发布到 GitHub

1. 点击 "Publish to GitHub"
2. 选择仓库名称和可见性
3. 点击 "Publish"

## 验证上传

### 1. 检查文件

访问 GitHub 仓库，确认以下内容：

#### ✅ 应该包含的文件
- `src/` - 源代码目录
- `config/` - 配置文件目录
- `scripts/` - 脚本文件目录
- `supabase/` - Supabase 配置和迁移
- `package.json` - 项目依赖配置
- `pnpm-lock.yaml` - 依赖锁定文件
- `tsconfig.json` - TypeScript 配置
- `tailwind.config.js` - Tailwind CSS 配置
- `babel.config.js` - Babel 配置
- `README.md` - 项目说明文档
- 其他文档文件（`*.md`）

#### ❌ 不应该包含的文件
- `node_modules/` - 依赖包目录
- `dist/` - 构建输出目录
- `.DS_Store` - 系统文件
- `Thumbs.db` - 系统文件
- `project.config.json` - 微信配置文件
- `project.private.config.json` - 私有配置文件
- `.env` - 环境变量文件（如果包含敏感信息）
- `*.log` - 日志文件

### 2. 检查敏感信息

使用 GitHub 的搜索功能检查是否有敏感信息：

1. 在仓库页面按 `/` 打开搜索
2. 搜索以下关键词：
   - `password`
   - `secret`
   - `api_key`
   - `token`
   - `appid`（微信小程序 AppID）

如果发现敏感信息，请立即：
1. 删除包含敏感信息的文件
2. 更改泄露的密钥
3. 提交新的更改

## 创建 .env.example 文件

为了帮助其他开发者配置项目，建议创建一个 `.env.example` 文件：

```bash
# Supabase 配置
VITE_SUPABASE_URL=your_supabase_url_here
VITE_SUPABASE_ANON_KEY=your_supabase_anon_key_here

# 其他 API 配置
# VITE_API_KEY=your_api_key_here
```

然后在 README.md 中添加配置说明：

```markdown
## 环境配置

1. 复制 `.env.example` 文件为 `.env`
2. 填写实际的配置信息：
   - `VITE_SUPABASE_URL`: Supabase 项目 URL
   - `VITE_SUPABASE_ANON_KEY`: Supabase 匿名密钥
```

## 更新 README.md

建议在 README.md 中添加以下内容：

### 1. 项目徽章

```markdown
![GitHub stars](https://img.shields.io/github/stars/你的用户名/weather-miniprogram)
![GitHub forks](https://img.shields.io/github/forks/你的用户名/weather-miniprogram)
![GitHub issues](https://img.shields.io/github/issues/你的用户名/weather-miniprogram)
![GitHub license](https://img.shields.io/github/license/你的用户名/weather-miniprogram)
```

### 2. 快速开始

```markdown
## 快速开始

### 1. 克隆项目

\`\`\`bash
git clone https://github.com/你的用户名/weather-miniprogram.git
cd weather-miniprogram
\`\`\`

### 2. 安装依赖

\`\`\`bash
pnpm install
\`\`\`

### 3. 配置环境变量

复制 `.env.example` 为 `.env` 并填写配置信息。

### 4. 运行项目

\`\`\`bash
# 微信小程序
pnpm run dev:weapp

# H5
pnpm run dev:h5
\`\`\`

### 5. 构建项目

\`\`\`bash
# 微信小程序
pnpm run build:weapp

# H5
pnpm run build:h5
\`\`\`
```

### 3. 贡献指南

```markdown
## 贡献

欢迎贡献代码！请遵循以下步骤：

1. Fork 本仓库
2. 创建特性分支 (`git checkout -b feature/AmazingFeature`)
3. 提交更改 (`git commit -m 'Add some AmazingFeature'`)
4. 推送到分支 (`git push origin feature/AmazingFeature`)
5. 开启 Pull Request
```

### 4. 许可证

```markdown
## 许可证

本项目采用 MIT 许可证。详见 [LICENSE](LICENSE) 文件。
```

## 后续维护

### 1. 定期更新

```bash
# 添加更改
git add .

# 提交更改
git commit -m "描述你的更改"

# 推送到 GitHub
git push
```

### 2. 创建分支

```bash
# 创建并切换到新分支
git checkout -b feature/new-feature

# 推送分支到 GitHub
git push -u origin feature/new-feature
```

### 3. 创建标签

```bash
# 创建标签
git tag -a v1.0.0 -m "版本 1.0.0"

# 推送标签到 GitHub
git push origin v1.0.0
```

### 4. 创建 Release

1. 访问 GitHub 仓库
2. 点击 "Releases"
3. 点击 "Create a new release"
4. 选择标签或创建新标签
5. 填写发布说明
6. 点击 "Publish release"

## 常见问题

### Q1: 如何删除已上传的敏感文件？

如果不小心上传了敏感文件，需要从 Git 历史中完全删除：

```bash
# 从 Git 历史中删除文件
git filter-branch --force --index-filter \
  "git rm --cached --ignore-unmatch 文件路径" \
  --prune-empty --tag-name-filter cat -- --all

# 强制推送
git push origin --force --all
```

**注意**：这会改变 Git 历史，可能影响其他协作者。

### Q2: 如何忽略已跟踪的文件？

如果文件已经被 Git 跟踪，添加到 `.gitignore` 不会生效。需要先从 Git 中删除：

```bash
# 从 Git 中删除但保留本地文件
git rm --cached 文件路径

# 提交更改
git commit -m "停止跟踪文件"

# 推送到 GitHub
git push
```

### Q3: 如何处理大文件？

GitHub 有文件大小限制（单个文件不超过 100MB）。对于大文件：

1. 添加到 `.gitignore` 忽略
2. 使用 Git LFS（Large File Storage）
3. 使用外部存储服务（如 CDN）

### Q4: 如何设置仓库为私有？

1. 访问 GitHub 仓库
2. 点击 "Settings"
3. 滚动到 "Danger Zone"
4. 点击 "Change visibility"
5. 选择 "Make private"
6. 确认操作

## 安全建议

### 1. 使用 SSH 密钥

使用 SSH 密钥代替 HTTPS 密码：

```bash
# 生成 SSH 密钥
ssh-keygen -t ed25519 -C "your_email@example.com"

# 添加到 GitHub
# 复制公钥内容
cat ~/.ssh/id_ed25519.pub

# 在 GitHub Settings -> SSH and GPG keys 中添加
```

### 2. 启用两步验证

在 GitHub 账户设置中启用两步验证（2FA）。

### 3. 定期审查权限

定期检查仓库的访问权限和协作者。

### 4. 使用 .gitignore 模板

GitHub 提供了各种 .gitignore 模板，可以在创建仓库时选择。

## 总结

### 上传前检查清单

- [ ] 已创建并配置 `.gitignore` 文件
- [ ] 已检查并移除所有敏感信息
- [ ] 已创建 `.env.example` 文件
- [ ] 已更新 README.md 文档
- [ ] 已测试项目可以正常运行
- [ ] 已确认所有必要文件都包含在内
- [ ] 已确认不必要的文件都被忽略

### 上传后检查清单

- [ ] 在 GitHub 上查看文件列表
- [ ] 确认没有敏感信息泄露
- [ ] 确认 README.md 显示正常
- [ ] 测试克隆仓库并运行项目
- [ ] 设置仓库描述和标签
- [ ] 添加 LICENSE 文件
- [ ] 创建 Release（如果需要）

现在您可以安全地将代码上传到 GitHub 了！🎉
