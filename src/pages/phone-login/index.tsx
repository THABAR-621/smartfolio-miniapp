import {Button, Input, Text, View} from '@tarojs/components'
import Taro from '@tarojs/taro'
import {useState} from 'react'
import {supabase} from '../../client/supabase'

export default function PhoneLogin() {
  const [phone, setPhone] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)

  const handleLogin = async () => {
    if (!phone || !password) {
      Taro.showToast({
        title: '请输入手机号和密码',
        icon: 'none'
      })
      return
    }

    try {
      setLoading(true)
      // 使用手机号作为邮箱格式登录
      const email = `${phone}@phone.login`
      const {data, error} = await supabase.auth.signInWithPassword({
        email,
        password
      })

      if (error) {
        Taro.showToast({
          title: error.message,
          icon: 'none'
        })
        return
      }

      if (data.session) {
        Taro.showToast({
          title: '登录成功',
          icon: 'success'
        })
        setTimeout(() => {
          Taro.switchTab({url: '/pages/home/index'})
        }, 1000)
      }
    } catch (error) {
      console.error('手机号登录失败:', error)
      Taro.showToast({
        title: '登录失败，请重试',
        icon: 'none'
      })
    } finally {
      setLoading(false)
    }
  }

  return (
    <View className="min-h-screen flex flex-col p-6" style={{backgroundColor: '#E0F2FE'}}>
      {/* 返回按钮 */}
      <View className="flex justify-start mb-8">
        <View
          className="w-10 h-10 rounded-full bg-white/30 backdrop-blur-md shadow-button flex items-center justify-center"
          onClick={() => Taro.navigateBack()}>
          <View className="i-mdi-arrow-left text-2xl text-foreground" />
        </View>
      </View>

      {/* 标题 */}
      <View className="mb-12">
        <Text className="text-3xl font-bold text-foreground mb-2">手机号登录</Text>
        <Text className="text-base text-foreground opacity-60">使用手机号和密码登录</Text>
      </View>

      {/* 输入框 */}
      <View className="space-y-4 mb-8">
        {/* 手机号输入 */}
        <View className="bg-white/30 backdrop-blur-md rounded-2xl px-4 py-3 shadow-button">
          <Input
            className="w-full text-foreground text-base"
            style={{padding: 0, border: 'none', background: 'transparent'}}
            type="number"
            placeholder="请输入手机号"
            placeholderClass="text-foreground opacity-40"
            value={phone}
            onInput={(e) => setPhone(e.detail.value)}
          />
        </View>

        {/* 密码输入 */}
        <View className="bg-white/30 backdrop-blur-md rounded-2xl px-4 py-3 shadow-button">
          <Input
            className="w-full text-foreground text-base"
            style={{padding: 0, border: 'none', background: 'transparent'}}
            password
            placeholder="请输入密码"
            placeholderClass="text-foreground opacity-40"
            value={password}
            onInput={(e) => setPassword(e.detail.value)}
          />
        </View>
      </View>

      {/* 登录按钮 */}
      <Button
        className="w-full bg-white/30 backdrop-blur-md text-foreground py-4 rounded-full break-keep text-base border-0 shadow-button"
        size="default"
        onClick={loading ? undefined : handleLogin}>
        {loading ? '登录中...' : '登录'}
      </Button>

      {/* 注册提示 */}
      <View className="mt-8 text-center">
        <Text className="text-sm text-foreground opacity-60">还没有账号？</Text>
        <Text
          className="text-sm text-foreground font-bold ml-2"
          onClick={() => Taro.navigateTo({url: '/pages/register/index'})}>
          立即注册
        </Text>
      </View>
    </View>
  )
}
