import {Button, Input, Text, View} from '@tarojs/components'
import Taro from '@tarojs/taro'
import {useState} from 'react'
import {supabase} from '../../client/supabase'
import {useAuthStore} from '../../store/auth'

type LoginMode = 'login' | 'register'

export default function Login() {
  const [loading, setLoading] = useState(false)
  const [mode, setMode] = useState<LoginMode>('login')
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [agreed, setAgreed] = useState(false)
  const initialize = useAuthStore((state) => state.initialize)

  // 微信登录
  const handleWechatLogin = async () => {
    if (!agreed) {
      Taro.showToast({
        title: '请先同意用户协议和隐私政策',
        icon: 'none'
      })
      return
    }

    if (Taro.getEnv() !== Taro.ENV_TYPE.WEAPP) {
      Taro.showToast({
        title: '微信授权登录请在小程序体验',
        icon: 'none'
      })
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
        Taro.showToast({
          title: errorMsg,
          icon: 'none'
        })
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
          const tabBarPages = ['/pages/home/index']
          if (tabBarPages.includes(redirectPath)) {
            Taro.switchTab({url: redirectPath})
          } else {
            Taro.navigateTo({url: redirectPath})
          }
        } else {
          Taro.switchTab({url: '/pages/home/index'})
        }
      }
    } catch (error) {
      console.error('微信登录失败:', error)
      Taro.showToast({
        title: '登录失败，请重试',
        icon: 'none'
      })
    } finally {
      setLoading(false)
    }
  }

  // 账号密码登录
  const handleLogin = async () => {
    if (!agreed) {
      Taro.showToast({
        title: '请先同意用户协议和隐私政策',
        icon: 'none'
      })
      return
    }

    if (!username || !password) {
      Taro.showToast({
        title: '请输入用户名和密码',
        icon: 'none'
      })
      return
    }

    if (!/^[a-zA-Z0-9_]+$/.test(username)) {
      Taro.showToast({
        title: '用户名只能包含字母、数字和下划线',
        icon: 'none'
      })
      return
    }

    try {
      setLoading(true)
      const email = `${username}@miaoda.com`

      const {data, error} = await supabase.auth.signInWithPassword({
        email,
        password
      })

      if (error) {
        if (error.message.includes('Invalid login credentials')) {
          Taro.showToast({
            title: '用户名或密码错误',
            icon: 'none'
          })
          return
        }
        throw error
      }

      if (data.session) {
        await initialize()

        const redirectPath = Taro.getStorageSync('loginRedirectPath')
        if (redirectPath) {
          Taro.removeStorageSync('loginRedirectPath')
          const tabBarPages = ['/pages/home/index']
          if (tabBarPages.includes(redirectPath)) {
            Taro.switchTab({url: redirectPath})
          } else {
            Taro.navigateTo({url: redirectPath})
          }
        } else {
          Taro.switchTab({url: '/pages/home/index'})
        }
      }
    } catch (error) {
      console.error('登录失败:', error)
      Taro.showToast({
        title: '登录失败，请重试',
        icon: 'none'
      })
    } finally {
      setLoading(false)
    }
  }

  // 注册
  const handleRegister = async () => {
    if (!agreed) {
      Taro.showToast({
        title: '请先同意用户协议和隐私政策',
        icon: 'none'
      })
      return
    }

    if (!username || !password) {
      Taro.showToast({
        title: '请输入用户名和密码',
        icon: 'none'
      })
      return
    }

    if (!/^[a-zA-Z0-9_]+$/.test(username)) {
      Taro.showToast({
        title: '用户名只能包含字母、数字和下划线',
        icon: 'none'
      })
      return
    }

    if (password.length < 6) {
      Taro.showToast({
        title: '密码至少6位',
        icon: 'none'
      })
      return
    }

    try {
      setLoading(true)
      const email = `${username}@miaoda.com`

      const {error} = await supabase.auth.signUp({
        email,
        password
      })

      if (error) {
        throw error
      }

      Taro.showToast({
        title: '注册成功，请登录',
        icon: 'success'
      })

      setMode('login')
    } catch (error) {
      console.error('注册失败:', error)
      Taro.showToast({
        title: '注册失败，请重试',
        icon: 'none'
      })
    } finally {
      setLoading(false)
    }
  }

  return (
    <View className="min-h-screen bg-white flex flex-col">
      {/* Logo区域 */}
      <View className="flex flex-col items-center pt-20 pb-12">
        <View className="w-20 h-20 rounded-full bg-primary/10 flex items-center justify-center mb-4">
          <View className="i-mdi-weather-partly-cloudy text-5xl text-primary" />
        </View>
        <Text className="text-3xl font-bold text-foreground mb-2">天气通</Text>
        <Text className="text-base text-muted-foreground">智能天气预报助手</Text>
      </View>

      {/* 登录/注册表单 */}
      <View className="flex-1 px-8">
        {mode === 'login' ? (
          // 登录模式
          <View>
            <Text className="text-2xl font-bold text-foreground mb-8 text-center">登录</Text>

            {/* 第三方登录按钮 */}
            <View className="mb-8">
              <Button
                className="w-full bg-white border-2 border-border text-foreground py-4 rounded-xl break-keep text-base mb-4"
                size="default"
                onClick={loading ? undefined : handleWechatLogin}>
                <View className="flex items-center justify-center gap-2">
                  <View className="i-mdi-wechat text-2xl" style={{color: '#07C160'}} />
                  <Text>微信登录</Text>
                </View>
              </Button>

              <Button
                className="w-full bg-white border-2 border-border text-foreground py-4 rounded-xl break-keep text-base mb-4"
                size="default"
                onClick={() => Taro.showToast({title: 'QQ登录功能开发中', icon: 'none'})}>
                <View className="flex items-center justify-center gap-2">
                  <View className="i-mdi-qqchat text-2xl" style={{color: '#12B7F5'}} />
                  <Text>QQ登录</Text>
                </View>
              </Button>

              <Button
                className="w-full bg-white border-2 border-border text-foreground py-4 rounded-xl break-keep text-base"
                size="default"
                onClick={() => Taro.showToast({title: '邮箱登录功能开发中', icon: 'none'})}>
                <View className="flex items-center justify-center gap-2">
                  <View className="i-mdi-email text-2xl text-primary" />
                  <Text>邮箱登录</Text>
                </View>
              </Button>
            </View>

            {/* 分割线 */}
            <View className="flex items-center gap-4 mb-8">
              <View className="flex-1 h-px bg-border" />
              <Text className="text-sm text-muted-foreground">或使用账号密码</Text>
              <View className="flex-1 h-px bg-border" />
            </View>

            {/* 账号密码登录表单 */}
            <View className="mb-6">
              <View className="border-2 border-border rounded-xl px-4 py-3 mb-4">
                <Input
                  className="w-full text-foreground"
                  type="text"
                  placeholder="请输入用户名"
                  value={username}
                  onInput={(e) => setUsername(e.detail.value)}
                  style={{border: 'none', padding: 0, background: 'transparent'}}
                />
              </View>

              <View className="border-2 border-border rounded-xl px-4 py-3">
                <Input
                  className="w-full text-foreground"
                  type="text"
                  password
                  placeholder="请输入密码"
                  value={password}
                  onInput={(e) => setPassword(e.detail.value)}
                  style={{border: 'none', padding: 0, background: 'transparent'}}
                />
              </View>
            </View>

            {/* 用户协议 */}
            <View className="flex items-center gap-2 mb-6" onClick={() => setAgreed(!agreed)}>
              <View
                className={`w-5 h-5 rounded border-2 flex items-center justify-center ${agreed ? 'bg-primary border-primary' : 'border-border'}`}>
                {agreed && <View className="i-mdi-check text-white text-sm" />}
              </View>
              <Text className="text-sm text-muted-foreground">我已阅读并同意《用户协议》和《隐私政策》</Text>
            </View>

            {/* 登录按钮 */}
            <Button
              className="w-full bg-primary text-white py-4 rounded-xl break-keep text-base mb-4"
              size="default"
              onClick={loading ? undefined : handleLogin}>
              {loading ? '登录中...' : '登录'}
            </Button>

            {/* 注册提示 */}
            <View className="text-center">
              <Text className="text-sm text-muted-foreground">还没有账号？</Text>
              <Text className="text-sm text-primary ml-2" onClick={() => setMode('register')}>
                立即注册
              </Text>
            </View>
          </View>
        ) : (
          // 注册模式
          <View>
            <Text className="text-2xl font-bold text-foreground mb-8 text-center">注册</Text>

            {/* 注册表单 */}
            <View className="mb-6">
              <View className="border-2 border-border rounded-xl px-4 py-3 mb-4">
                <Input
                  className="w-full text-foreground"
                  type="text"
                  placeholder="请输入用户名"
                  value={username}
                  onInput={(e) => setUsername(e.detail.value)}
                  style={{border: 'none', padding: 0, background: 'transparent'}}
                />
              </View>

              <View className="border-2 border-border rounded-xl px-4 py-3">
                <Input
                  className="w-full text-foreground"
                  type="text"
                  password
                  placeholder="请输入密码（至少6位）"
                  value={password}
                  onInput={(e) => setPassword(e.detail.value)}
                  style={{border: 'none', padding: 0, background: 'transparent'}}
                />
              </View>
            </View>

            {/* 用户协议 */}
            <View className="flex items-center gap-2 mb-6" onClick={() => setAgreed(!agreed)}>
              <View
                className={`w-5 h-5 rounded border-2 flex items-center justify-center ${agreed ? 'bg-primary border-primary' : 'border-border'}`}>
                {agreed && <View className="i-mdi-check text-white text-sm" />}
              </View>
              <Text className="text-sm text-muted-foreground">我已阅读并同意《用户协议》和《隐私政策》</Text>
            </View>

            {/* 注册按钮 */}
            <Button
              className="w-full bg-primary text-white py-4 rounded-xl break-keep text-base mb-4"
              size="default"
              onClick={loading ? undefined : handleRegister}>
              {loading ? '注册中...' : '注册'}
            </Button>

            {/* 返回登录 */}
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
      <View className="px-8 pb-8">
        <Text className="text-center text-xs text-muted-foreground">登录即表示您同意我们的服务条款和隐私政策</Text>
      </View>
    </View>
  )
}
