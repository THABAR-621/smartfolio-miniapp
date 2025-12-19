import {Button, Text, View} from '@tarojs/components'
import Taro from '@tarojs/taro'
import {useState} from 'react'
import {supabase} from '../../client/supabase'
import {useAuthStore} from '../../store/auth'

export default function Login() {
  const [loading, setLoading] = useState(false)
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

        // 获取重定向路径
        const redirectPath = Taro.getStorageSync('loginRedirectPath')
        if (redirectPath) {
          Taro.removeStorageSync('loginRedirectPath')
          // 判断是否为tabBar页面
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

  // 用户名密码登录
  const handleUsernameLogin = async () => {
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

    // 验证用户名格式（只允许字母、数字和下划线）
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
        // 如果用户不存在，尝试注册
        if (error.message.includes('Invalid login credentials')) {
          const {error: signUpError} = await supabase.auth.signUp({
            email,
            password
          })

          if (signUpError) {
            throw signUpError
          }

          Taro.showToast({
            title: '注册成功，请重新登录',
            icon: 'success'
          })
          return
        }
        throw error
      }

      if (data.session) {
        await initialize()

        // 获取重定向路径
        const redirectPath = Taro.getStorageSync('loginRedirectPath')
        if (redirectPath) {
          Taro.removeStorageSync('loginRedirectPath')
          // 判断是否为tabBar页面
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

  return (
    <View className="min-h-screen bg-gradient-primary flex flex-col items-center justify-center p-6">
      <View className="w-full max-w-sm">
        {/* Logo区域 */}
        <View className="flex flex-col items-center mb-12">
          <View className="w-24 h-24 rounded-full bg-white/20 backdrop-blur-sm flex items-center justify-center mb-4">
            <View className="i-mdi-weather-partly-cloudy text-6xl text-white" />
          </View>
          <Text className="text-3xl font-bold text-white mb-2">天气通</Text>
          <Text className="text-base text-white/80">智能天气预报助手</Text>
        </View>

        {/* 登录表单 */}
        <View className="bg-white/90 backdrop-blur-sm rounded-3xl p-6 shadow-card mb-6">
          <Text className="text-xl font-bold text-foreground mb-6 text-center">登录 / 注册</Text>

          {/* 用户名输入 */}
          <View className="mb-4">
            <View className="bg-input rounded-xl border border-border px-4 py-3">
              <input
                className="w-full text-foreground bg-transparent outline-none"
                type="text"
                placeholder="请输入用户名"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                style={{border: 'none', padding: 0}}
              />
            </View>
          </View>

          {/* 密码输入 */}
          <View className="mb-6">
            <View className="bg-input rounded-xl border border-border px-4 py-3">
              <input
                className="w-full text-foreground bg-transparent outline-none"
                type="password"
                placeholder="请输入密码"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                style={{border: 'none', padding: 0}}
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

          {/* 用户名密码登录按钮 */}
          <Button
            className="w-full bg-primary text-white py-4 rounded-xl break-keep text-base mb-3"
            size="default"
            onClick={loading ? undefined : handleUsernameLogin}>
            {loading ? '登录中...' : '登录 / 注册'}
          </Button>

          {/* 微信登录按钮 */}
          <Button
            className="w-full bg-secondary text-white py-4 rounded-xl break-keep text-base"
            size="default"
            onClick={loading ? undefined : handleWechatLogin}>
            <View className="flex items-center justify-center gap-2">
              <View className="i-mdi-wechat text-xl" />
              <Text>微信登录</Text>
            </View>
          </Button>
        </View>

        {/* 底部提示 */}
        <Text className="text-center text-sm text-white/60">登录即表示您同意我们的服务条款和隐私政策</Text>
      </View>
    </View>
  )
}
