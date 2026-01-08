# 快速上传到 GitHub

## 准备工作已完成 ✅

以下文件已经准备好：

1. ✅ `.gitignore` - 已配置，忽略敏感文件和不必要的文件
2. ✅ `.env.example` - 环境变量模板文件
3. ✅ `README.md` - 已更新，包含快速开始指南

## 上传步骤

### 方法一：使用 Git 命令行（推荐）

```bash
# 1. 初始化 Git 仓库（如果还没有）
cd /workspace/app-8cd2jaffrojl
git init

# 2. 添加所有文件
git add .

# 3. 提交更改
git commit -m "初始提交：天气通微信小程序"

# 4. 在 GitHub 上创建新仓库
# 访问 https://github.com/new
# 填写仓库名称：weather-miniprogram
# 选择 Public 或 Private
# 不要勾选 "Initialize this repository with a README"
# 点击 "Create repository"

# 5. 关联远程仓库（替换为你的 GitHub 用户名）
git remote add origin https://github.com/你的用户名/weather-miniprogram.git

# 6. 推送代码
git branch -M main
git push -u origin main
```

### 方法二：使用 GitHub Desktop

1. 下载并安装 GitHub Desktop：https://desktop.github.com/
2. 打开 GitHub Desktop
3. 点击 "File" -> "Add local repository"
4. 选择项目目录：`/workspace/app-8cd2jaffrojl`
5. 如果提示未初始化，点击 "create a repository"
6. 在底部输入提交信息：`初始提交：天气通微信小程序`
7. 点击 "Commit to main"
8. 点击顶部的 "Publish repository"
9. 填写仓库信息，选择 Public 或 Private
10. 点击 "Publish repository"

### 方法三：使用 VS Code

1. 在 VS Code 中打开项目目录
2. 点击左侧的 "Source Control" 图标
3. 点击 "Initialize Repository"
4. 点击 "+" 添加所有文件
5. 输入提交信息：`初始提交：天气通微信小程序`
6. 点击 "✓" 提交
7. 点击 "Publish to GitHub"
8. 选择仓库名称和可见性
9. 点击 "Publish"

## 重要提示 ⚠️

### 已忽略的敏感文件

以下文件已添加到 `.gitignore`，不会上传到 GitHub：

- ✅ `.env` - 包含 Supabase URL 和密钥
- ✅ `project.config.json` - 包含微信小程序 AppID
- ✅ `project.private.config.json` - 私有配置
- ✅ `node_modules/` - 依赖包
- ✅ `dist/` - 构建输出

### 上传后检查

上传完成后，请在 GitHub 上检查：

1. ✅ 确认 `.env` 文件没有被上传
2. ✅ 确认 `project.config.json` 没有被上传
3. ✅ 确认 `node_modules/` 没有被上传
4. ✅ 确认 `.env.example` 文件已上传
5. ✅ 确认 `README.md` 显示正常

## 详细文档

如需更详细的说明，请查看：

- [GitHub 上传指南](./GITHUB_UPLOAD_GUIDE.md) - 完整的上传指南和常见问题

## 常见问题

### Q: 如何删除已上传的敏感文件？

如果不小心上传了敏感文件：

```bash
# 从 Git 历史中删除文件
git filter-branch --force --index-filter \
  "git rm --cached --ignore-unmatch 文件路径" \
  --prune-empty --tag-name-filter cat -- --all

# 强制推送
git push origin --force --all
```

### Q: 如何更新 GitHub 上的代码？

```bash
# 添加更改
git add .

# 提交更改
git commit -m "描述你的更改"

# 推送到 GitHub
git push
```

### Q: 如何设置仓库为私有？

1. 访问 GitHub 仓库
2. 点击 "Settings"
3. 滚动到 "Danger Zone"
4. 点击 "Change visibility"
5. 选择 "Make private"
6. 确认操作

## 下一步

上传完成后，你可以：

1. 添加 LICENSE 文件
2. 创建 Release
3. 设置 GitHub Pages（如果需要）
4. 邀请协作者
5. 设置 GitHub Actions（自动化构建和部署）

现在你可以安全地将代码上传到 GitHub 了！🎉
