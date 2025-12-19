import {Button, Text, View} from '@tarojs/components'
import Taro, {getEnv, useDidShow} from '@tarojs/taro'
import {useState} from 'react'
import {supabase} from '../../client/supabase'

export default function Login() {
  const [loading, setLoading] = useState(false)

  // 页面显示时检查登录状态
  useDidShow(() => {
    const checkAuth = async () => {
      try {
        const {
          data: {session}
        } = await supabase.auth.getSession()
        if (session) {
          // 已登录，跳转到主页
          Taro.reLaunch({url: '/pages/home/index'})
        }
      } catch (error) {
        console.error('检查登录状态失败:', error)
      }
    }

    checkAuth()
  })

  // 微信登录
  const handleWechatLogin = async () => {
    if (getEnv() !== 'WEAPP') {
      Taro.showToast({
        title: '微信登录仅支持小程序环境',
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
        Taro.showToast({
          title: '登录成功',
          icon: 'success'
        })
        setTimeout(() => {
          Taro.reLaunch({url: '/pages/home/index'})
        }, 1000)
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

  // QQ登录（开发中）
  const handleQQLogin = () => {
    Taro.showToast({
      title: 'QQ登录功能开发中',
      icon: 'none'
    })
  }

  // 邮箱登录
  const handleEmailLogin = () => {
    Taro.navigateTo({url: '/pages/email-login/index'})
  }

  // 手机号登录
  const handlePhoneLogin = () => {
    Taro.navigateTo({url: '/pages/phone-login/index'})
  }

  // 游客模式
  const handleGuestMode = () => {
    Taro.showToast({
      title: '游客模式功能开发中',
      icon: 'none'
    })
  }

  return (
    <View className="min-h-screen flex flex-col items-center justify-center p-6" style={{backgroundColor: '#E0F2FE'}}>
      {/* Logo区域 */}
      <View className="mb-12">
        <View className="w-32 h-32 rounded-full bg-white/30 backdrop-blur-md shadow-lg flex items-center justify-center mb-4">
          <View className="i-mdi-weather-partly-cloudy text-6xl text-foreground" />
        </View>
      </View>

      {/* 提示文字 */}
      <Text className="text-base text-foreground text-center mb-12">登录并同步你的城市和设置</Text>

      {/* 登录按钮组 */}
      <View className="w-full max-w-sm space-y-4">
        {/* 微信登录 */}
        <Button
          className="w-full bg-white/30 backdrop-blur-md text-foreground py-4 rounded-full break-keep text-base border-0 shadow-button"
          size="default"
          onClick={loading ? undefined : handleWechatLogin}>
          {loading ? '登录中...' : '微信登录'}
        </Button>

        {/* QQ登录 */}
        <Button
          className="w-full bg-white/30 backdrop-blur-md text-foreground py-4 rounded-full break-keep text-base border-0 shadow-button"
          size="default"
          onClick={handleQQLogin}>
          QQ登录
        </Button>

        {/* 邮箱登录 */}
        <Button
          className="w-full bg-white/30 backdrop-blur-md text-foreground py-4 rounded-full break-keep text-base border-0 shadow-button"
          size="default"
          onClick={handleEmailLogin}>
          邮箱登录
        </Button>

        {/* 手机号登录 */}
        <Button
          className="w-full bg-white/30 backdrop-blur-md text-foreground py-4 rounded-full break-keep text-base border-0 shadow-button"
          size="default"
          onClick={handlePhoneLogin}>
          手机号登录
        </Button>
      </View>

      {/* 游客模式 */}
      <View className="mt-12">
        <Button className="bg-transparent text-foreground text-sm border-0" size="default" onClick={handleGuestMode}>
          游客模式
        </Button>
      </View>
    </View>
  )
}
