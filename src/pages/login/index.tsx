import {Button, Input, Text, View} from '@tarojs/components'
import Taro from '@tarojs/taro'
import {useState} from 'react'
import {supabase} from '../../client/supabase'
import {useAuthStore} from '../../store/auth'

type PageMode = 'login' | 'register-password' | 'register-phone' | 'register-sms'

export default function Login() {
  const [loading, setLoading] = useState(false)
  const [mode, setMode] = useState<PageMode>('login')
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [phone, setPhone] = useState('')
  const [smsCode, setSmsCode] = useState('')
  const [agreed, setAgreed] = useState(false)
  const initialize = useAuthStore((state) => state.initialize)

  // 微信登录
  const handleWechatLogin = async () => {
    if (!agreed) {
      Taro.showToast({title: '请先同意用户协议和隐私政策', icon: 'none'})
      return
    }

    if (Taro.getEnv() !== Taro.ENV_TYPE.WEAPP) {
      Taro.showToast({title: '微信授权登录请在小程序体验', icon: 'none'})
      return
    }

    try {
      setLoading(true)
      const loginResult = await Taro.login()

      const {data, error} = await supabase.functions.invoke('wechat-miniprogram-login', {
        body: {code: loginResult?.code}
      })

      if (error) {
        const errorMsg = (await error?.context?.text?.()) || error.message
        Taro.showToast({title: errorMsg, icon: 'none'})
        return
      }

      const {data: session} = await supabase.auth.verifyOtp({
        token_hash: data.token,
        type: 'email'
      })

      if (session) {
        await initialize()
        const redirectPath = Taro.getStorageSync('loginRedirectPath')
        if (redirectPath) {
          Taro.removeStorageSync('loginRedirectPath')
          Taro.switchTab({url: '/pages/home/index'})
        } else {
          Taro.switchTab({url: '/pages/home/index'})
        }
      }
    } catch (error) {
      console.error('微信登录失败:', error)
      Taro.showToast({title: '登录失败，请重试', icon: 'none'})
    } finally {
      setLoading(false)
    }
  }

  // 账号密码登录
  const _handlePasswordLogin = async () => {
    if (!agreed) {
      Taro.showToast({title: '请先同意用户协议和隐私政策', icon: 'none'})
      return
    }

    if (!username || !password) {
      Taro.showToast({title: '请输入用户名和密码', icon: 'none'})
      return
    }

    if (!/^[a-zA-Z0-9_]+$/.test(username)) {
      Taro.showToast({title: '用户名只能包含字母、数字和下划线', icon: 'none'})
      return
    }

    try {
      setLoading(true)
      const email = `${username}@miaoda.com`

      const {data, error} = await supabase.auth.signInWithPassword({email, password})

      if (error) {
        if (error.message.includes('Invalid login credentials')) {
          Taro.showToast({title: '用户名或密码错误', icon: 'none'})
          return
        }
        throw error
      }

      if (data.session) {
        await initialize()
        Taro.switchTab({url: '/pages/home/index'})
      }
    } catch (error) {
      console.error('登录失败:', error)
      Taro.showToast({title: '登录失败，请重试', icon: 'none'})
    } finally {
      setLoading(false)
    }
  }

  // 账号密码注册
  const handlePasswordRegister = async () => {
    if (!agreed) {
      Taro.showToast({title: '请先同意用户协议和隐私政策', icon: 'none'})
      return
    }

    if (!username || !password) {
      Taro.showToast({title: '请输入用户名和密码', icon: 'none'})
      return
    }

    if (!/^[a-zA-Z0-9_]+$/.test(username)) {
      Taro.showToast({title: '用户名只能包含字母、数字和下划线', icon: 'none'})
      return
    }

    if (password.length < 6) {
      Taro.showToast({title: '密码至少6位', icon: 'none'})
      return
    }

    try {
      setLoading(true)
      const email = `${username}@miaoda.com`

      const {error} = await supabase.auth.signUp({email, password})

      if (error) throw error

      Taro.showToast({title: '注册成功，请登录', icon: 'success'})
      setMode('login')
      setPassword('')
    } catch (error) {
      console.error('注册失败:', error)
      Taro.showToast({title: '注册失败，请重试', icon: 'none'})
    } finally {
      setLoading(false)
    }
  }

  return (
    <View className="min-h-screen bg-white flex flex-col">
      {/* Logo区域 */}
      <View className="flex flex-col items-center pt-24 pb-16">
        <View className="w-24 h-24 rounded-full bg-primary/5 flex items-center justify-center mb-6">
          <View className="i-mdi-weather-partly-cloudy text-6xl text-primary" />
        </View>
        <Text className="text-4xl font-bold text-foreground mb-2">天气通</Text>
        <Text className="text-base text-muted-foreground">智能天气预报助手</Text>
      </View>

      {/* 主内容区域 */}
      <View className="flex-1 px-10">
        {mode === 'login' ? (
          // 登录模式
          <View>
            {/* 第三方登录按钮 */}
            <View className="mb-12">
              <Button
                className="w-full bg-white border border-border text-foreground py-5 rounded-2xl break-keep text-base mb-4"
                size="default"
                onClick={loading ? undefined : handleWechatLogin}>
                <View className="flex items-center justify-center gap-3">
                  <View className="i-mdi-wechat text-3xl" style={{color: '#07C160'}} />
                  <Text className="text-base">微信登录</Text>
                </View>
              </Button>

              <Button
                className="w-full bg-white border border-border text-foreground py-5 rounded-2xl break-keep text-base mb-4"
                size="default"
                onClick={() => Taro.showToast({title: 'QQ登录功能开发中', icon: 'none'})}>
                <View className="flex items-center justify-center gap-3">
                  <View className="i-mdi-qqchat text-3xl" style={{color: '#12B7F5'}} />
                  <Text className="text-base">QQ登录</Text>
                </View>
              </Button>

              <Button
                className="w-full bg-white border border-border text-foreground py-5 rounded-2xl break-keep text-base"
                size="default"
                onClick={() => Taro.showToast({title: '邮箱登录功能开发中', icon: 'none'})}>
                <View className="flex items-center justify-center gap-3">
                  <View className="i-mdi-email text-3xl text-primary" />
                  <Text className="text-base">邮箱登录</Text>
                </View>
              </Button>
            </View>

            {/* 用户协议 */}
            <View className="flex items-center justify-center gap-2 mb-8" onClick={() => setAgreed(!agreed)}>
              <View
                className={`w-5 h-5 rounded border-2 flex items-center justify-center ${agreed ? 'bg-primary border-primary' : 'border-border'}`}>
                {agreed && <View className="i-mdi-check text-white text-sm" />}
              </View>
              <Text className="text-sm text-muted-foreground">我已阅读并同意《用户协议》和《隐私政策》</Text>
            </View>

            {/* 注册提示 */}
            <View className="text-center">
              <Text className="text-sm text-muted-foreground">还没有账号？</Text>
              <Text className="text-sm text-primary ml-2" onClick={() => setMode('register-password')}>
                立即注册
              </Text>
            </View>
          </View>
        ) : mode === 'register-password' ? (
          // 账号密码注册
          <View>
            <Text className="text-2xl font-bold text-foreground mb-8 text-center">账号密码注册</Text>

            <View className="mb-6">
              <View className="border border-border rounded-2xl px-5 py-4 mb-4">
                <Input
                  className="w-full text-foreground text-base"
                  type="text"
                  placeholder="请输入用户名"
                  value={username}
                  onInput={(e) => setUsername(e.detail.value)}
                  style={{border: 'none', padding: 0, background: 'transparent'}}
                />
              </View>

              <View className="border border-border rounded-2xl px-5 py-4">
                <Input
                  className="w-full text-foreground text-base"
                  type="text"
                  password
                  placeholder="请输入密码（至少6位）"
                  value={password}
                  onInput={(e) => setPassword(e.detail.value)}
                  style={{border: 'none', padding: 0, background: 'transparent'}}
                />
              </View>
            </View>

            <View className="flex items-center justify-center gap-2 mb-8" onClick={() => setAgreed(!agreed)}>
              <View
                className={`w-5 h-5 rounded border-2 flex items-center justify-center ${agreed ? 'bg-primary border-primary' : 'border-border'}`}>
                {agreed && <View className="i-mdi-check text-white text-sm" />}
              </View>
              <Text className="text-sm text-muted-foreground">我已阅读并同意《用户协议》和《隐私政策》</Text>
            </View>

            <Button
              className="w-full bg-primary text-white py-5 rounded-2xl break-keep text-base mb-6"
              size="default"
              onClick={loading ? undefined : handlePasswordRegister}>
              {loading ? '注册中...' : '注册'}
            </Button>

            {/* 其他注册方式 */}
            <View className="flex justify-center gap-6 mb-6">
              <Text className="text-sm text-primary" onClick={() => setMode('register-phone')}>
                手机号密码注册
              </Text>
              <Text className="text-sm text-primary" onClick={() => setMode('register-sms')}>
                手机号验证码注册
              </Text>
            </View>

            <View className="text-center">
              <Text className="text-sm text-muted-foreground">已有账号？</Text>
              <Text className="text-sm text-primary ml-2" onClick={() => setMode('login')}>
                立即登录
              </Text>
            </View>
          </View>
        ) : mode === 'register-phone' ? (
          // 手机号密码注册
          <View>
            <Text className="text-2xl font-bold text-foreground mb-8 text-center">手机号密码注册</Text>

            <View className="mb-6">
              <View className="border border-border rounded-2xl px-5 py-4 mb-4">
                <Input
                  className="w-full text-foreground text-base"
                  type="number"
                  placeholder="请输入手机号"
                  value={phone}
                  onInput={(e) => setPhone(e.detail.value)}
                  style={{border: 'none', padding: 0, background: 'transparent'}}
                />
              </View>

              <View className="border border-border rounded-2xl px-5 py-4">
                <Input
                  className="w-full text-foreground text-base"
                  type="text"
                  password
                  placeholder="请输入密码（至少6位）"
                  value={password}
                  onInput={(e) => setPassword(e.detail.value)}
                  style={{border: 'none', padding: 0, background: 'transparent'}}
                />
              </View>
            </View>

            <View className="flex items-center justify-center gap-2 mb-8" onClick={() => setAgreed(!agreed)}>
              <View
                className={`w-5 h-5 rounded border-2 flex items-center justify-center ${agreed ? 'bg-primary border-primary' : 'border-border'}`}>
                {agreed && <View className="i-mdi-check text-white text-sm" />}
              </View>
              <Text className="text-sm text-muted-foreground">我已阅读并同意《用户协议》和《隐私政策》</Text>
            </View>

            <Button
              className="w-full bg-primary text-white py-5 rounded-2xl break-keep text-base mb-6"
              size="default"
              onClick={() => Taro.showToast({title: '手机号注册功能开发中', icon: 'none'})}>
              注册
            </Button>

            <View className="flex justify-center gap-6 mb-6">
              <Text className="text-sm text-primary" onClick={() => setMode('register-password')}>
                账号密码注册
              </Text>
              <Text className="text-sm text-primary" onClick={() => setMode('register-sms')}>
                手机号验证码注册
              </Text>
            </View>

            <View className="text-center">
              <Text className="text-sm text-muted-foreground">已有账号？</Text>
              <Text className="text-sm text-primary ml-2" onClick={() => setMode('login')}>
                立即登录
              </Text>
            </View>
          </View>
        ) : (
          // 手机号验证码注册
          <View>
            <Text className="text-2xl font-bold text-foreground mb-8 text-center">手机号验证码注册</Text>

            <View className="mb-6">
              <View className="border border-border rounded-2xl px-5 py-4 mb-4">
                <Input
                  className="w-full text-foreground text-base"
                  type="number"
                  placeholder="请输入手机号"
                  value={phone}
                  onInput={(e) => setPhone(e.detail.value)}
                  style={{border: 'none', padding: 0, background: 'transparent'}}
                />
              </View>

              <View className="flex gap-3 mb-4">
                <View className="flex-1 border border-border rounded-2xl px-5 py-4">
                  <Input
                    className="w-full text-foreground text-base"
                    type="number"
                    placeholder="请输入验证码"
                    value={smsCode}
                    onInput={(e) => setSmsCode(e.detail.value)}
                    style={{border: 'none', padding: 0, background: 'transparent'}}
                  />
                </View>
                <Button
                  className="bg-primary text-white px-6 py-4 rounded-2xl break-keep text-sm"
                  size="default"
                  onClick={() => Taro.showToast({title: '发送验证码功能开发中', icon: 'none'})}>
                  发送验证码
                </Button>
              </View>
            </View>

            <View className="flex items-center justify-center gap-2 mb-8" onClick={() => setAgreed(!agreed)}>
              <View
                className={`w-5 h-5 rounded border-2 flex items-center justify-center ${agreed ? 'bg-primary border-primary' : 'border-border'}`}>
                {agreed && <View className="i-mdi-check text-white text-sm" />}
              </View>
              <Text className="text-sm text-muted-foreground">我已阅读并同意《用户协议》和《隐私政策》</Text>
            </View>

            <Button
              className="w-full bg-primary text-white py-5 rounded-2xl break-keep text-base mb-6"
              size="default"
              onClick={() => Taro.showToast({title: '验证码注册功能开发中', icon: 'none'})}>
              注册并登录
            </Button>

            <View className="flex justify-center gap-6 mb-6">
              <Text className="text-sm text-primary" onClick={() => setMode('register-password')}>
                账号密码注册
              </Text>
              <Text className="text-sm text-primary" onClick={() => setMode('register-phone')}>
                手机号密码注册
              </Text>
            </View>

            <View className="text-center">
              <Text className="text-sm text-muted-foreground">已有账号？</Text>
              <Text className="text-sm text-primary ml-2" onClick={() => setMode('login')}>
                立即登录
              </Text>
            </View>
          </View>
        )}
      </View>

      {/* 底部提示 */}
      <View className="px-10 pb-10">
        <Text className="text-center text-xs text-muted-foreground leading-relaxed">
          登录即表示您同意我们的服务条款和隐私政策
        </Text>
      </View>
    </View>
  )
}
