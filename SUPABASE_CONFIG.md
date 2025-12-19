# Supabase配置说明

## 手机号登录配置

要启用手机号验证码登录功能，需要在Supabase后台进行以下配置：

### 1. 启用手机号认证

1. 登录Supabase Dashboard
2. 选择你的项目
3. 进入 `Authentication` > `Providers`
4. 找到 `Phone` 选项
5. 启用 `Enable Phone provider`

### 2. 配置短信服务商

Supabase支持多种短信服务商，推荐使用以下服务：

#### Twilio（推荐）
1. 注册Twilio账号：https://www.twilio.com/
2. 获取以下信息：
   - Account SID
   - Auth Token
   - Phone Number
3. 在Supabase Dashboard中配置：
   - 进入 `Authentication` > `Providers` > `Phone`
   - 选择 `Twilio` 作为SMS Provider
   - 填入Account SID、Auth Token和Phone Number
   - 保存配置

#### MessageBird
1. 注册MessageBird账号：https://www.messagebird.com/
2. 获取API Key
3. 在Supabase Dashboard中配置：
   - 进入 `Authentication` > `Providers` > `Phone`
   - 选择 `MessageBird` 作为SMS Provider
   - 填入API Key
   - 保存配置

#### Vonage（原Nexmo）
1. 注册Vonage账号：https://www.vonage.com/
2. 获取API Key和API Secret
3. 在Supabase Dashboard中配置：
   - 进入 `Authentication` > `Providers` > `Phone`
   - 选择 `Vonage` 作为SMS Provider
   - 填入API Key和API Secret
   - 保存配置

### 3. 配置短信模板

在Supabase Dashboard中可以自定义短信模板：

1. 进入 `Authentication` > `Templates`
2. 选择 `SMS` 标签
3. 编辑短信模板，默认模板：
   ```
   Your verification code is: {{ .Token }}
   ```
4. 可以自定义为：
   ```
   【天气通】您的验证码是：{{ .Token }}，有效期5分钟。
   ```

### 4. 测试配置

配置完成后，可以在小程序中测试：

1. 打开小程序
2. 点击"手机号登录"
3. 选择"验证码登录"模式
4. 输入手机号
5. 点击"发送验证码"
6. 检查手机是否收到验证码
7. 输入验证码并登录

### 5. 注意事项

- 短信服务商通常需要付费，请注意费用
- 测试阶段可以使用服务商提供的测试号码
- 生产环境需要完成服务商的实名认证
- 中国大陆地区发送短信需要备案和审核
- 验证码有效期默认为5-10分钟
- 同一手机号60秒内只能发送一次验证码

### 6. 故障排查

如果收不到验证码，请检查：

1. Supabase配置是否正确
2. 短信服务商账号是否有余额
3. 手机号格式是否正确（+86开头）
4. 是否在60秒内重复发送
5. 短信服务商是否支持目标地区
6. 查看Supabase Logs中的错误信息

## 微信登录配置

要启用微信小程序登录功能，需要配置以下环境变量：

### 1. 获取微信小程序配置

1. 登录微信公众平台：https://mp.weixin.qq.com/
2. 进入你的小程序
3. 在"开发" > "开发管理" > "开发设置"中找到：
   - AppID（小程序ID）
   - AppSecret（小程序密钥）

### 2. 配置Supabase Secrets

1. 登录Supabase Dashboard
2. 选择你的项目
3. 进入 `Settings` > `Edge Functions` > `Secrets`
4. 添加以下环境变量：
   - `WECHAT_MINIPROGRAM_LOGIN_APP_ID`: 你的小程序AppID
   - `WECHAT_MINIPROGRAM_LOGIN_APP_SECRET`: 你的小程序AppSecret

### 3. 部署Edge Function

确保已部署`wechat-miniprogram-login` Edge Function：

```bash
pnpm run deploy:functions
```

## 数据库配置

项目已包含必要的数据库迁移文件，首次部署时会自动创建：

- `profiles` 表：用户信息表
- `favorite_cities` 表：收藏城市表

如需手动执行迁移：

```bash
# 查看迁移文件
ls supabase/migrations/

# 迁移会在项目初始化时自动执行
```

## 环境变量配置

在 `.env` 文件中配置以下变量：

```env
# 应用名称
TARO_APP_NAME=天气通

# Supabase配置（自动生成，无需修改）
TARO_APP_SUPABASE_URL=your_supabase_url
TARO_APP_SUPABASE_ANON_KEY=your_supabase_anon_key
TARO_APP_APP_ID=your_app_id

# 天气API配置（已配置，无需修改）
TARO_APP_WEATHER_API_KEY=your_weather_api_key
```

## 常见问题

### Q: 手机号登录一直失败？
A: 请检查Supabase的Phone Provider是否已启用，短信服务商是否配置正确。

### Q: 验证码收不到？
A: 请检查短信服务商账号余额，查看Supabase Logs中的错误信息。

### Q: 微信登录失败？
A: 请检查WECHAT_MINIPROGRAM_LOGIN_APP_ID和WECHAT_MINIPROGRAM_LOGIN_APP_SECRET是否配置正确。

### Q: 如何查看Supabase日志？
A: 在Supabase Dashboard中，进入 `Logs` > `Edge Functions` 或 `Auth` 查看相关日志。

## 技术支持

如有问题，请联系开发团队或查看Supabase官方文档：
- Supabase文档：https://supabase.com/docs
- Supabase Auth文档：https://supabase.com/docs/guides/auth
- Supabase Phone Auth：https://supabase.com/docs/guides/auth/phone-login
