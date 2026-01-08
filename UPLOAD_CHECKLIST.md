# GitHub 上传前检查清单

## 准备工作检查

### 1. 文件配置 ✅

- [x] `.gitignore` 文件已创建并配置
- [x] `.env.example` 文件已创建
- [x] `.env` 文件已从 Git 跟踪中移除
- [x] `README.md` 已更新，包含快速开始指南
- [x] 上传指南文档已创建

### 2. 敏感信息检查 ⚠️

请确认以下敏感信息已被保护：

- [ ] `.env` 文件不会被上传（已添加到 `.gitignore`）
- [ ] `project.config.json` 不会被上传（已添加到 `.gitignore`）
- [ ] `project.private.config.json` 不会被上传（已添加到 `.gitignore`）
- [ ] Supabase URL 和密钥不在代码中硬编码
- [ ] 微信小程序 AppID 不在代码中硬编码
- [ ] 没有其他 API 密钥在代码中硬编码

### 3. 文件检查 ✅

以下文件应该被忽略（不上传）：

- [x] `node_modules/` - 依赖包目录
- [x] `dist/` - 构建输出目录
- [x] `.DS_Store` - macOS 系统文件
- [x] `Thumbs.db` - Windows 系统文件
- [x] `*.log` - 日志文件
- [x] `.env` - 环境变量文件
- [x] `project.config.json` - 微信配置文件
- [x] `project.private.config.json` - 私有配置文件

以下文件应该被上传：

- [x] `src/` - 源代码目录
- [x] `config/` - 配置文件目录
- [x] `scripts/` - 脚本文件目录
- [x] `supabase/` - Supabase 配置和迁移
- [x] `package.json` - 项目依赖配置
- [x] `pnpm-lock.yaml` - 依赖锁定文件
- [x] `tsconfig.json` - TypeScript 配置
- [x] `tailwind.config.js` - Tailwind CSS 配置
- [x] `README.md` - 项目说明文档
- [x] `.env.example` - 环境变量模板
- [x] `.gitignore` - Git 忽略规则
- [x] 其他文档文件（`*.md`）

## 上传前验证

### 1. 检查 Git 状态

```bash
cd /workspace/app-8cd2jaffrojl
git status
```

确认：
- [ ] `.env` 文件不在待提交列表中
- [ ] `node_modules/` 不在待提交列表中
- [ ] `dist/` 不在待提交列表中
- [ ] 只有源代码和配置文件在待提交列表中

### 2. 检查忽略规则

```bash
# 检查 .env 是否被忽略
git check-ignore -v .env

# 检查 node_modules 是否被忽略
git check-ignore -v node_modules

# 检查 dist 是否被忽略
git check-ignore -v dist
```

### 3. 搜索敏感信息

在项目中搜索以下关键词，确保没有硬编码的敏感信息：

```bash
# 搜索 Supabase URL
grep -r "supabase.co" src/ --exclude-dir=node_modules

# 搜索可能的密钥
grep -r "secret" src/ --exclude-dir=node_modules
grep -r "password" src/ --exclude-dir=node_modules
grep -r "api_key" src/ --exclude-dir=node_modules
grep -r "token" src/ --exclude-dir=node_modules
```

## 上传步骤

### 方法一：Git 命令行

```bash
# 1. 初始化 Git 仓库（如果还没有）
git init

# 2. 添加所有文件
git add .

# 3. 提交更改
git commit -m "初始提交：天气通微信小程序"

# 4. 在 GitHub 上创建新仓库
# 访问 https://github.com/new

# 5. 关联远程仓库
git remote add origin https://github.com/你的用户名/weather-miniprogram.git

# 6. 推送代码
git branch -M main
git push -u origin main
```

### 方法二：GitHub Desktop

1. 打开 GitHub Desktop
2. 添加本地仓库
3. 提交更改
4. 发布到 GitHub

### 方法三：VS Code

1. 打开 Source Control 面板
2. 初始化仓库
3. 提交更改
4. 发布到 GitHub

## 上传后验证

### 1. 检查 GitHub 仓库

访问 GitHub 仓库，确认：

- [ ] 源代码文件已上传
- [ ] `.env.example` 文件已上传
- [ ] `.gitignore` 文件已上传
- [ ] `README.md` 显示正常
- [ ] `.env` 文件没有被上传
- [ ] `node_modules/` 没有被上传
- [ ] `dist/` 没有被上传
- [ ] `project.config.json` 没有被上传

### 2. 搜索敏感信息

在 GitHub 仓库中搜索：

- [ ] 搜索 "password" - 应该没有结果
- [ ] 搜索 "secret" - 应该没有结果
- [ ] 搜索 "api_key" - 应该没有结果
- [ ] 搜索 "token" - 应该没有结果
- [ ] 搜索 Supabase URL - 应该没有结果

### 3. 测试克隆

```bash
# 克隆仓库到新目录
git clone https://github.com/你的用户名/weather-miniprogram.git test-clone
cd test-clone

# 检查文件
ls -la

# 确认 .env 文件不存在
ls -la .env

# 确认 .env.example 文件存在
ls -la .env.example
```

## 如果发现问题

### 问题1：敏感文件被上传

如果不小心上传了敏感文件：

```bash
# 从 Git 历史中删除文件
git filter-branch --force --index-filter \
  "git rm --cached --ignore-unmatch .env" \
  --prune-empty --tag-name-filter cat -- --all

# 强制推送
git push origin --force --all

# 重要：更改泄露的密钥！
```

### 问题2：文件没有被忽略

如果文件已经被 Git 跟踪，添加到 `.gitignore` 不会生效：

```bash
# 从 Git 中删除但保留本地文件
git rm --cached 文件路径

# 提交更改
git commit -m "停止跟踪文件"

# 推送到 GitHub
git push
```

### 问题3：仓库太大

如果仓库超过 GitHub 限制：

1. 检查是否有大文件被上传
2. 使用 Git LFS 管理大文件
3. 清理 Git 历史中的大文件

## 安全建议

### 1. 立即更改泄露的密钥

如果发现敏感信息被上传：

1. 立即更改 Supabase 密钥
2. 更改微信小程序 AppID（如果可能）
3. 更改其他 API 密钥
4. 从 Git 历史中删除敏感文件

### 2. 启用两步验证

在 GitHub 账户设置中启用两步验证（2FA）。

### 3. 定期审查

定期检查仓库的访问权限和协作者。

### 4. 使用私有仓库

如果项目包含敏感信息，考虑使用私有仓库。

## 完成清单

上传完成后，确认以下所有项目：

- [ ] 代码已成功上传到 GitHub
- [ ] `.env` 文件没有被上传
- [ ] 敏感信息没有泄露
- [ ] `README.md` 显示正常
- [ ] `.env.example` 文件已上传
- [ ] 项目可以被克隆和运行
- [ ] 仓库描述和标签已设置
- [ ] LICENSE 文件已添加（如果需要）
- [ ] 已创建 Release（如果需要）

## 相关文档

- [GitHub 上传指南](./GITHUB_UPLOAD_GUIDE.md) - 详细的上传指南
- [快速上传指南](./QUICK_UPLOAD.md) - 快速上传步骤

现在你可以安全地将代码上传到 GitHub 了！🎉
