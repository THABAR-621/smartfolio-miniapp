import {Button, Text, View} from '@tarojs/components'
import Taro, {getEnv} from '@tarojs/taro'
import {useState} from 'react'
import {supabase} from '../../client/supabase'

export default function Login() {
  const [loading, setLoading] = useState(false)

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
    // 设置游客模式标记
    Taro.setStorageSync('isGuestMode', true)
    Taro.showToast({
      title: '进入游客模式',
      icon: 'success'
    })
    setTimeout(() => {
      Taro.reLaunch({url: '/pages/home/index'})
    }, 1000)
  }

  return (
    <View className="min-h-screen flex flex-col items-center justify-center p-8 bg-white">
      {/* Logo区域 */}
      <View className="mb-8">
        <View className="w-40 h-40 rounded-full border-2 border-border flex items-center justify-center">
          <View className="i-mdi-weather-partly-cloudy text-8xl text-primary" />
        </View>
      </View>

      {/* 提示文字 */}
      <Text className="text-base text-muted-foreground mb-12 text-center">登录并同步你的城市和设置</Text>

      {/* 登录按钮组 */}
      <View className="w-full space-y-4">
        {/* 微信登录 */}
        <Button
          className="w-full bg-white text-foreground py-4 rounded-full border border-border break-keep text-base"
          size="default"
          onClick={loading ? undefined : handleWechatLogin}>
          {loading ? '登录中...' : '微信登陆'}
        </Button>

        {/* 手机号登录 */}
        <Button
          className="w-full bg-white text-foreground py-4 rounded-full border border-border break-keep text-base"
          size="default"
          onClick={handlePhoneLogin}>
          手机号登录
        </Button>

        {/* 邮箱登录 */}
        <Button
          className="w-full bg-white text-foreground py-4 rounded-full border border-border break-keep text-base"
          size="default"
          onClick={handleEmailLogin}>
          邮箱登录
        </Button>

        {/* 游客模式 */}
        <Button
          className="w-full bg-white text-foreground py-4 rounded-full border border-border break-keep text-base"
          size="default"
          onClick={handleGuestMode}>
          游客模式
        </Button>
      </View>
    </View>
  )
}
