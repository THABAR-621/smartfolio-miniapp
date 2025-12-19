import {Button, Input, Text, View} from '@tarojs/components'
import Taro from '@tarojs/taro'
import {useState} from 'react'
import {supabase} from '../../client/supabase'

export default function Register() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [loading, setLoading] = useState(false)

  const handleRegister = async () => {
    if (!email || !password || !confirmPassword) {
      Taro.showToast({
        title: '请填写完整信息',
        icon: 'none'
      })
      return
    }

    if (password !== confirmPassword) {
      Taro.showToast({
        title: '两次密码不一致',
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
      const {data, error} = await supabase.auth.signUp({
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
          title: '注册成功',
          icon: 'success'
        })
        setTimeout(() => {
          Taro.reLaunch({url: '/pages/home/index'})
        }, 1000)
      } else {
        Taro.showToast({
          title: '注册成功，请登录',
          icon: 'success'
        })
        setTimeout(() => {
          Taro.navigateBack()
        }, 1000)
      }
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
    <View className="min-h-screen flex flex-col p-6 bg-white">
      {/* 返回按钮 */}
      <View className="flex justify-start mb-8">
        <View
          className="w-10 h-10 rounded-full border border-border flex items-center justify-center"
          onClick={() => Taro.navigateBack()}>
          <View className="i-mdi-arrow-left text-2xl text-foreground" />
        </View>
      </View>

      {/* 标题 */}
      <View className="mb-12">
        <Text className="text-3xl font-bold text-foreground mb-2">注册账号</Text>
        <Text className="text-base text-muted-foreground">创建你的天气通账号</Text>
      </View>

      {/* 输入框 */}
      <View className="space-y-4 mb-8">
        {/* 邮箱输入 */}
        <View className="border border-border rounded-2xl px-4 py-3">
          <Input
            className="w-full text-foreground text-base"
            style={{padding: 0, border: 'none', background: 'transparent'}}
            type="text"
            placeholder="请输入邮箱"
            placeholderClass="text-muted-foreground"
            value={email}
            onInput={(e) => setEmail(e.detail.value)}
          />
        </View>

        {/* 密码输入 */}
        <View className="border border-border rounded-2xl px-4 py-3">
          <Input
            className="w-full text-foreground text-base"
            style={{padding: 0, border: 'none', background: 'transparent'}}
            password
            placeholder="请输入密码（至少6位）"
            placeholderClass="text-muted-foreground"
            value={password}
            onInput={(e) => setPassword(e.detail.value)}
          />
        </View>

        {/* 确认密码输入 */}
        <View className="border border-border rounded-2xl px-4 py-3">
          <Input
            className="w-full text-foreground text-base"
            style={{padding: 0, border: 'none', background: 'transparent'}}
            password
            placeholder="请再次输入密码"
            placeholderClass="text-muted-foreground"
            value={confirmPassword}
            onInput={(e) => setConfirmPassword(e.detail.value)}
          />
        </View>
      </View>

      {/* 注册按钮 */}
      <Button
        className="w-full bg-primary text-white py-4 rounded-full break-keep text-base border-0"
        size="default"
        onClick={loading ? undefined : handleRegister}>
        {loading ? '注册中...' : '注册'}
      </Button>

      {/* 登录提示 */}
      <View className="mt-8 text-center">
        <Text className="text-sm text-muted-foreground">已有账号？</Text>
        <Text className="text-sm text-primary font-bold ml-2" onClick={() => Taro.navigateBack()}>
          立即登录
        </Text>
      </View>
    </View>
  )
}
