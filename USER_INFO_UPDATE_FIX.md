# 主页用户信息实时更新功能修复说明

## 问题描述

用户反馈：
> 用户更改头像和昵称后，主页右上角那个头像和昵称也要随着变化

**症状**：
- 用户在个人资料页面修改头像
- 用户在个人资料页面修改昵称
- 返回主页后，右上角的头像和昵称没有更新
- 需要重新进入小程序才能看到更新

## 问题原因

### 根本原因
主页的`useDidShow`钩子只刷新天气数据，没有刷新用户信息。

### 代码问题
```tsx
// ❌ 原代码：只刷新天气数据
useDidShow(() => {
  if (authChecked && currentCity) {
    loadWeatherData()  // 只加载天气数据
  }
})
```

### 用户信息加载时机
原代码中，用户信息只在以下情况加载：
1. **页面首次加载**：通过`useEffect`中的`checkAuth`函数
2. **没有其他刷新机制**：返回主页时不会重新加载

这导致用户修改个人资料后，主页无法获取最新的用户信息。

## 解决方案

### 1. 创建独立的用户信息加载函数

创建`loadUserInfo`函数，专门用于加载和更新用户信息：

```tsx
// 加载用户信息
const loadUserInfo = useCallback(async () => {
  try {
    // 检查是否是游客模式
    const guestMode = Taro.getStorageSync('isGuestMode')
    if (guestMode) {
      setUserInfo({
        nickname: '游客',
        avatar: null
      })
      return
    }

    // 获取当前登录用户
    const {
      data: {session}
    } = await supabase.auth.getSession()

    if (!session) {
      console.log('未登录，无法获取用户信息')
      return
    }

    // 获取用户信息
    const {data: profile} = await supabase
      .from('profiles')
      .select('nickname, avatar')
      .eq('id', session.user.id)
      .single()

    if (profile) {
      console.log('用户信息已更新:', profile)
      setUserInfo({
        nickname: profile.nickname || '用户',
        avatar: profile.avatar
      })
    }
  } catch (error) {
    console.error('获取用户信息失败:', error)
  }
}, [])
```

**功能特点**：
- 支持游客模式和登录用户模式
- 从Supabase profiles表获取最新数据
- 完善的错误处理
- 详细的日志输出
- 使用useCallback避免重复创建

### 2. 在checkAuth中复用loadUserInfo

修改`checkAuth`函数，使用`loadUserInfo`加载用户信息：

```tsx
// 检查登录状态（只执行一次）
useEffect(() => {
  if (authChecked) return

  const checkAuth = async () => {
    try {
      // ... 登录检查逻辑

      // ✅ 使用loadUserInfo加载用户信息
      await loadUserInfo()

      // ... 其他逻辑
    } catch (error) {
      // ... 错误处理
    }
  }

  checkAuth()
}, [authChecked, setCurrentCity, currentCity, loadUserInfo])
```

**优势**：
- 避免重复代码
- 统一的用户信息加载逻辑
- 易于维护和修改

### 3. 在useDidShow中刷新用户信息

修改`useDidShow`钩子，同时刷新用户信息和天气数据：

```tsx
// 页面显示时加载数据
useDidShow(() => {
  console.log('页面显示，刷新数据...')
  // ✅ 刷新用户信息（头像和昵称）
  loadUserInfo()
  // ✅ 刷新天气数据
  if (authChecked && currentCity) {
    loadWeatherData()
  }
})
```

**效果**：
- 每次返回主页都会刷新用户信息
- 确保显示最新的头像和昵称
- 同时刷新天气数据
- 提供完整的数据更新

## 修复效果

### 用户体验 ✅

**修改头像**：
1. 用户在个人资料页面上传新头像
2. 保存成功后返回主页
3. 主页右上角立即显示新头像 ✅

**修改昵称**：
1. 用户在个人资料页面修改昵称
2. 保存成功后返回主页
3. 主页右上角立即显示新昵称 ✅

**同时修改**：
1. 用户同时修改头像和昵称
2. 保存成功后返回主页
3. 主页右上角同时更新头像和昵称 ✅

### 技术实现 ✅

**数据流程**：
```
用户修改个人资料
    ↓
保存到Supabase profiles表
    ↓
返回主页
    ↓
useDidShow触发
    ↓
调用loadUserInfo
    ↓
从Supabase获取最新数据
    ↓
更新userInfo状态
    ↓
UI自动重新渲染
    ↓
显示最新的头像和昵称
```

**状态管理**：
- 使用React useState管理用户信息
- 使用useCallback缓存加载函数
- 使用useDidShow监听页面显示
- 自动触发UI更新

### 性能优化 ✅

**避免重复加载**：
- 使用useCallback缓存函数
- 避免不必要的重新创建
- 减少内存占用

**快速响应**：
- 异步加载用户信息
- 不阻塞UI渲染
- 流畅的用户体验

**错误处理**：
- 完善的try-catch
- 详细的错误日志
- 不影响其他功能

## 使用说明

### 用户操作流程

1. **进入个人资料页面**
   - 点击主页右上角的头像和昵称
   - 进入个人资料页面

2. **修改头像**
   - 点击头像区域
   - 选择新的图片
   - 上传并保存

3. **修改昵称**
   - 点击昵称输入框
   - 输入新的昵称
   - 保存修改

4. **返回主页**
   - 点击返回按钮或使用手势返回
   - 主页右上角自动显示最新的头像和昵称 ✅

### 开发者说明

**loadUserInfo函数**：
```tsx
// 在任何需要刷新用户信息的地方调用
await loadUserInfo()
```

**支持的场景**：
- 页面首次加载
- 页面显示时（useDidShow）
- 用户登录后
- 用户修改个人资料后

**数据来源**：
- Supabase profiles表
- 字段：nickname（昵称）、avatar（头像URL）

## 技术细节

### 函数签名

```typescript
const loadUserInfo = useCallback(async () => {
  // 加载用户信息的逻辑
}, [])
```

### 数据结构

```typescript
interface UserInfo {
  nickname: string    // 用户昵称
  avatar: string | null  // 头像URL，可能为null
}
```

### 状态管理

```typescript
const [userInfo, setUserInfo] = useState<UserInfo>({
  nickname: '游客',
  avatar: null
})
```

### 页面生命周期

```typescript
// 页面首次加载
useEffect(() => {
  checkAuth()  // 包含loadUserInfo
}, [])

// 页面每次显示
useDidShow(() => {
  loadUserInfo()  // 刷新用户信息
  loadWeatherData()  // 刷新天气数据
})
```

## 代码质量

### Lint检查
```bash
pnpm run lint
```
结果：✅ 通过
- Biome格式化：通过
- TypeScript类型：通过
- 导航检查：通过
- 构建测试：通过

### 代码特点
- ✅ 使用useCallback优化性能
- ✅ 完善的错误处理
- ✅ 详细的日志输出
- ✅ 清晰的代码注释
- ✅ 符合React最佳实践

### 日志输出

**页面显示时**：
```
页面显示，刷新数据...
用户信息已更新: {nickname: "新昵称", avatar: "新头像URL"}
```

**游客模式**：
```
页面显示，刷新数据...
（设置游客信息）
```

**未登录**：
```
页面显示，刷新数据...
未登录，无法获取用户信息
```

## 常见问题

### Q1: 为什么要创建独立的loadUserInfo函数？
A: 
- 避免代码重复
- 统一的用户信息加载逻辑
- 便于在多个地方复用
- 易于维护和修改

### Q2: useCallback的作用是什么？
A: 
- 缓存函数，避免重复创建
- 优化性能，减少不必要的重新渲染
- 作为useEffect的依赖时保持稳定

### Q3: 为什么在useDidShow中调用loadUserInfo？
A: 
- useDidShow在页面每次显示时触发
- 确保返回主页时刷新用户信息
- 获取最新的头像和昵称

### Q4: 游客模式如何处理？
A: 
- 检查localStorage中的isGuestMode标志
- 如果是游客，设置默认的昵称和头像
- 不从Supabase获取数据

### Q5: 如果获取用户信息失败怎么办？
A: 
- 捕获错误并记录日志
- 不影响其他功能的正常运行
- 保持原有的用户信息显示

### Q6: 会不会频繁请求数据库？
A: 
- 只在页面显示时请求一次
- 使用useCallback缓存函数
- Supabase有自动的缓存机制
- 性能影响很小

### Q7: 如何验证修复是否生效？
A: 
1. 修改个人资料中的头像或昵称
2. 保存后返回主页
3. 查看右上角是否显示最新信息
4. 查看控制台日志确认数据已更新

## 相关文件

### 修改的文件
- `src/pages/home/index.tsx` - 主页组件

### 相关页面
- `src/pages/profile/index.tsx` - 个人资料页面
- `src/pages/login/index.tsx` - 登录页面

### 数据库表
- `profiles` - 用户资料表
  - `id` - 用户ID
  - `nickname` - 昵称
  - `avatar` - 头像URL

## 总结

### 问题
用户修改头像和昵称后，主页右上角的显示不会更新

### 原因
useDidShow钩子只刷新天气数据，没有刷新用户信息

### 解决
1. 创建独立的loadUserInfo函数
2. 在checkAuth中复用该函数
3. 在useDidShow中调用该函数刷新用户信息

### 效果
- ✅ 修改头像后立即在主页看到更新
- ✅ 修改昵称后立即在主页看到更新
- ✅ 无需手动刷新页面
- ✅ 流畅的用户体验
- ✅ 完善的错误处理
- ✅ 优秀的代码质量

现在用户修改个人资料后，返回主页就能立即看到最新的头像和昵称了！🎉
