# API调试指南

## 问题现象
- 主页数据获取失败
- 15天天气数据获取失败
- 页面一直显示"加载中..."

## 调试步骤

### 第一步：使用API测试工具

我已经为你创建了一个专门的API测试页面，可以快速验证API是否正常工作。

**访问方式：**
1. 进入主页
2. 点击左上角的"测试"按钮
3. 进入API测试页面

**测试功能：**
- 测试当日天气API
- 测试7日天气API
- 测试8-15日天气API
- 一键测试所有API

**查看结果：**
- 页面会显示测试结果
- 控制台会输出详细的请求和响应信息
- 如果测试成功，说明API正常
- 如果测试失败，查看错误信息

### 第二步：查看控制台日志

打开微信开发者工具的控制台，查看详细的日志信息：

**当日天气API日志：**
```
=== 开始请求当日天气 ===
请求参数: {areaCn: "北京市"}
APP_ID: app-8cd2jaffrojl
响应状态码: 200
响应数据: {...}
=== 当日天气请求成功 ===
```

**7日天气API日志：**
```
=== 开始请求7日天气 ===
请求参数: {areaCn: "北京市"}
APP_ID: app-8cd2jaffrojl
响应状态码: 200
响应数据: {...}
=== 7日天气请求成功 ===
```

**8-15日天气API日志：**
```
=== 开始请求8-15日天气 ===
请求参数: {areaCn: "北京市"}
APP_ID: app-8cd2jaffrojl
响应状态码: 200
响应数据: {...}
=== 8-15日天气请求成功 ===
```

### 第三步：检查错误信息

如果API调用失败，控制台会显示详细的错误信息：

**常见错误类型：**

1. **网络错误**
   ```
   获取当日天气失败: request:fail
   ```
   **原因**：网络连接失败
   **解决方案**：
   - 检查网络连接
   - 确认可以访问外部API
   - 尝试切换网络（WiFi/4G）

2. **API返回错误999**
   ```
   API返回错误999: 接口调用失败
   ```
   **原因**：API密钥无效或配额用尽
   **解决方案**：
   - 检查APP_ID配置
   - 确认API密钥有效
   - 检查API调用配额

3. **API返回其他错误**
   ```
   API返回错误: 1001 参数错误
   ```
   **原因**：请求参数不正确
   **解决方案**：
   - 检查城市名称格式
   - 确认参数完整性
   - 查看API文档

4. **请求超时**
   ```
   获取当日天气失败: timeout
   ```
   **原因**：请求超时
   **解决方案**：
   - 检查网络速度
   - 重试请求
   - 增加超时时间

### 第四步：验证配置

**检查环境变量：**
```bash
# 查看.env文件
cat .env | grep TARO_APP_APP_ID
```

**应该看到：**
```
TARO_APP_APP_ID=app-8cd2jaffrojl
```

**检查API URL：**
- 当日天气：`https://api-integrations.appmiaoda.com/app-8cd2jaffrojl/api-bJ0Aaln8LR51/lundear/weather1d`
- 7日天气：`https://api-integrations.appmiaoda.com/app-8cd2jaffrojl/api-Pq4DYJKyaROd/lundear/weather7d`
- 8-15日天气：`https://api-integrations.appmiaoda.com/app-8cd2jaffrojl/api-Pq4DYJKyaROd/lundear/weather15d`

### 第五步：手动测试API

如果需要更详细的测试，可以使用curl命令：

**测试当日天气API：**
```bash
curl -X POST \
  https://api-integrations.appmiaoda.com/app-8cd2jaffrojl/api-bJ0Aaln8LR51/lundear/weather1d \
  -H 'Content-Type: application/json' \
  -H 'X-App-Id: app-8cd2jaffrojl' \
  -d '{
    "areaCn": "北京市",
    "needalarm": "1",
    "needIndex": "1",
    "needObserve": "0",
    "need3hour": "0",
    "need1hour": "0"
  }'
```

**测试7日天气API：**
```bash
curl -X POST \
  https://api-integrations.appmiaoda.com/app-8cd2jaffrojl/api-Pq4DYJKyaROd/lundear/weather7d \
  -H 'Content-Type: application/json' \
  -H 'X-App-Id: app-8cd2jaffrojl' \
  -d '{
    "areaCn": "北京市"
  }'
```

**测试8-15日天气API：**
```bash
curl -X POST \
  https://api-integrations.appmiaoda.com/app-8cd2jaffrojl/api-Pq4DYJKyaROd/lundear/weather15d \
  -H 'Content-Type: application/json' \
  -H 'X-App-Id: app-8cd2jaffrojl' \
  -d '{
    "areaCn": "北京市"
  }'
```

## 常见问题排查

### 问题1：所有API都失败

**可能原因：**
1. 网络连接问题
2. APP_ID配置错误
3. API服务不可用

**排查步骤：**
1. 检查网络连接：`ping api-integrations.appmiaoda.com`
2. 检查APP_ID：确认`.env`文件中的配置
3. 使用curl测试API是否可访问
4. 查看控制台的详细错误信息

### 问题2：部分API失败

**可能原因：**
1. 特定API的配额用尽
2. 特定API的参数错误
3. 特定API的服务异常

**排查步骤：**
1. 对比成功和失败的API请求参数
2. 查看失败API的具体错误信息
3. 使用API测试工具单独测试失败的API
4. 检查API文档确认参数格式

### 问题3：间歇性失败

**可能原因：**
1. 网络不稳定
2. API服务负载高
3. 请求超时

**排查步骤：**
1. 多次测试确认失败模式
2. 检查网络稳定性
3. 增加重试机制
4. 添加超时处理

### 问题4：数据格式错误

**可能原因：**
1. API返回数据格式变化
2. 类型定义不匹配
3. 数据解析错误

**排查步骤：**
1. 查看控制台输出的完整响应数据
2. 对比类型定义和实际数据
3. 检查数据解析逻辑
4. 更新类型定义

## 解决方案

### 方案1：使用API测试工具

1. 进入主页
2. 点击左上角"测试"按钮
3. 点击"测试所有API"
4. 查看测试结果
5. 根据错误信息进行相应处理

### 方案2：查看详细日志

1. 打开微信开发者工具
2. 打开控制台
3. 清除之前的日志
4. 重新加载页面
5. 查看完整的请求和响应日志
6. 根据日志信息定位问题

### 方案3：检查网络连接

1. 确认设备已连接网络
2. 尝试访问其他网站
3. 切换网络（WiFi/4G）
4. 关闭VPN/代理
5. 重新测试API

### 方案4：验证配置

1. 检查`.env`文件中的APP_ID
2. 确认API URL正确
3. 验证请求头配置
4. 检查请求参数格式

### 方案5：联系技术支持

如果以上方法都无法解决问题：

1. 记录完整的错误信息
2. 截图控制台日志
3. 记录API测试结果
4. 描述问题复现步骤
5. 联系开发团队

## 预防措施

### 1. 添加错误处理

确保所有API调用都有完善的错误处理：

```typescript
try {
  const result = await getWeather1D({areaCn: '北京市'})
  // 处理成功结果
} catch (error) {
  console.error('API调用失败:', error)
  // 显示友好的错误提示
  Taro.showToast({
    title: '获取天气数据失败',
    icon: 'none'
  })
}
```

### 2. 添加重试机制

对于网络不稳定的情况，添加自动重试：

```typescript
async function fetchWithRetry(fn, retries = 3) {
  for (let i = 0; i < retries; i++) {
    try {
      return await fn()
    } catch (error) {
      if (i === retries - 1) throw error
      await new Promise(resolve => setTimeout(resolve, 1000 * (i + 1)))
    }
  }
}
```

### 3. 添加超时处理

设置合理的超时时间：

```typescript
const timeout = (ms) => new Promise((_, reject) => 
  setTimeout(() => reject(new Error('请求超时')), ms)
)

const result = await Promise.race([
  getWeather1D({areaCn: '北京市'}),
  timeout(10000)
])
```

### 4. 添加缓存机制

缓存成功的数据，减少API调用：

```typescript
const cache = new Map()

async function getCachedWeather(city) {
  const cacheKey = `weather_${city}`
  const cached = cache.get(cacheKey)
  
  if (cached && Date.now() - cached.time < 300000) {
    return cached.data
  }
  
  const data = await getWeather1D({areaCn: city})
  cache.set(cacheKey, {data, time: Date.now()})
  return data
}
```

## 性能优化

### 1. 并行请求

使用Promise.all并行请求多个API：

```typescript
const [weather1d, weather7d, weather15d] = await Promise.all([
  getWeather1D({areaCn: city}),
  getWeather7D({areaCn: city}),
  getWeather15D({areaCn: city})
])
```

### 2. 按需加载

只在需要时加载数据：

```typescript
// 主页只加载当日天气
const weather1d = await getWeather1D({areaCn: city})

// 详情页才加载7天和15天数据
const [weather7d, weather15d] = await Promise.all([
  getWeather7D({areaCn: city}),
  getWeather15D({areaCn: city})
])
```

### 3. 数据预加载

在用户可能访问的页面提前加载数据：

```typescript
// 在主页预加载详情页数据
useEffect(() => {
  if (weather1d) {
    // 延迟预加载，不影响主页显示
    setTimeout(() => {
      getWeather7D({areaCn: currentCity})
      getWeather15D({areaCn: currentCity})
    }, 2000)
  }
}, [weather1d, currentCity])
```

## 监控和日志

### 1. 添加性能监控

记录API调用时间：

```typescript
const startTime = Date.now()
const result = await getWeather1D({areaCn: city})
const endTime = Date.now()
console.log(`API调用耗时: ${endTime - startTime}ms`)
```

### 2. 添加错误统计

统计API失败率：

```typescript
let totalCalls = 0
let failedCalls = 0

async function callWithStats(fn) {
  totalCalls++
  try {
    return await fn()
  } catch (error) {
    failedCalls++
    console.log(`失败率: ${(failedCalls / totalCalls * 100).toFixed(2)}%`)
    throw error
  }
}
```

### 3. 添加详细日志

记录完整的请求和响应：

```typescript
console.log('=== API请求 ===')
console.log('URL:', url)
console.log('Method:', method)
console.log('Headers:', headers)
console.log('Data:', data)
console.log('=== API响应 ===')
console.log('Status:', response.statusCode)
console.log('Data:', response.data)
```

## 总结

1. **使用API测试工具**：快速验证API是否正常
2. **查看控制台日志**：了解详细的请求和响应信息
3. **检查错误信息**：根据错误类型进行相应处理
4. **验证配置**：确认APP_ID和API URL正确
5. **手动测试**：使用curl命令测试API
6. **添加错误处理**：确保所有API调用都有错误处理
7. **添加重试机制**：处理网络不稳定的情况
8. **添加缓存**：减少不必要的API调用
9. **性能优化**：并行请求、按需加载、数据预加载
10. **监控日志**：记录性能和错误统计

如果问题持续，请使用API测试工具获取详细的错误信息，然后联系技术支持。
