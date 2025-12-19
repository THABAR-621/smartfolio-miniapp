import {Button, Input, Text, View} from '@tarojs/components'
import Taro from '@tarojs/taro'
import {useState} from 'react'
import {supabase} from '../../client/supabase'

export default function PhoneRegister() {
  const [phone, setPhone] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [loading, setLoading] = useState(false)

  // 验证手机号格式
  const validatePhone = (phoneNumber: string) => {
    const phoneRegex = /^1[3-9]\d{9}$/
    return phoneRegex.test(phoneNumber)
  }

  // 注册
  const handleRegister = async () => {
    if (!validatePhone(phone)) {
      Taro.showToast({
        title: '请输入正确的手机号',
        icon: 'none'
      })
      return
    }

    if (!password || password.length < 6) {
      Taro.showToast({
        title: '密码至少6位',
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

    try {
      setLoading(true)
      // 使用手机号作为邮箱格式注册
      const email = `${phone}@phone.login`
      const {error} = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: {
            phone: phone
          }
        }
      })

      if (error) {
        Taro.showToast({
          title: error.message || '注册失败',
          icon: 'none'
        })
      } else {
        Taro.showToast({
          title: '注册成功',
          icon: 'success'
        })
        setTimeout(() => {
          Taro.reLaunch({url: '/pages/home/index'})
        }, 1000)
      }
    } catch (error) {
      console.error('注册失败:', error)
      Taro.showToast({
        title: '注册失败',
        icon: 'none'
      })
    } finally {
      setLoading(false)
    }
  }

  return (
    <View className="min-h-screen flex flex-col items-center justify-center p-8 bg-white">
      {/* 返回按钮 */}
      <View className="absolute top-4 left-4">
        <View
          className="w-10 h-10 rounded-full border border-border flex items-center justify-center"
          onClick={() => Taro.navigateBack()}>
          <View className="i-mdi-arrow-left text-2xl text-foreground" />
        </View>
      </View>

      {/* Logo区域 */}
      <View className="w-32 h-32 rounded-full bg-primary/10 flex items-center justify-center mb-8">
        <View className="i-mdi-weather-partly-cloudy text-7xl text-primary" />
      </View>

      {/* 标题 */}
      <Text className="text-3xl font-bold text-foreground mb-2">注册账号</Text>
      <Text className="text-base text-muted-foreground mb-12 text-center">使用手机号注册新账号</Text>

      {/* 手机号输入 */}
      <View className="w-full mb-4">
        <View className="bg-background rounded-2xl border border-border px-4 py-3">
          <View className="flex items-center gap-2">
            <View className="i-mdi-phone text-xl text-muted-foreground" />
            <Text className="text-base text-foreground">+86</Text>
            <Input
              className="flex-1 text-foreground text-base"
              style={{padding: 0, border: 'none', background: 'transparent'}}
              type="number"
              maxlength={11}
              value={phone}
              onInput={(e) => setPhone(e.detail.value)}
              placeholder="请输入手机号"
              placeholderClass="text-muted-foreground"
            />
          </View>
        </View>
      </View>

      {/* 密码输入 */}
      <View className="w-full mb-4">
        <View className="bg-background rounded-2xl border border-border px-4 py-3">
          <View className="flex items-center gap-2">
            <View className="i-mdi-lock text-xl text-muted-foreground" />
            <Input
              className="flex-1 text-foreground text-base"
              style={{padding: 0, border: 'none', background: 'transparent'}}
              password
              value={password}
              onInput={(e) => setPassword(e.detail.value)}
              placeholder="请输入密码（至少6位）"
              placeholderClass="text-muted-foreground"
            />
          </View>
        </View>
      </View>

      {/* 确认密码输入 */}
      <View className="w-full mb-6">
        <View className="bg-background rounded-2xl border border-border px-4 py-3">
          <View className="flex items-center gap-2">
            <View className="i-mdi-lock-check text-xl text-muted-foreground" />
            <Input
              className="flex-1 text-foreground text-base"
              style={{padding: 0, border: 'none', background: 'transparent'}}
              password
              value={confirmPassword}
              onInput={(e) => setConfirmPassword(e.detail.value)}
              placeholder="请再次输入密码"
              placeholderClass="text-muted-foreground"
            />
          </View>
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
      <View className="w-full flex justify-center mt-4">
        <Text className="text-sm text-muted-foreground">已有账号？</Text>
        <Text className="text-sm text-primary ml-2" onClick={() => Taro.navigateBack()}>
          立即登录
        </Text>
      </View>
    </View>
  )
}
