import {Button, Input, Text, View} from '@tarojs/components'
import Taro from '@tarojs/taro'
import {useState} from 'react'
import {supabase} from '../../client/supabase'

export default function PhoneLogin() {
  const [phone, setPhone] = useState('')
  const [password, setPassword] = useState('')
  const [code, setCode] = useState('')
  const [loginMode, setLoginMode] = useState<'password' | 'code'>('password')
  const [loading, setLoading] = useState(false)
  const [sendingCode, setSendingCode] = useState(false)
  const [countdown, setCountdown] = useState(0)

  // 验证手机号格式
  const validatePhone = (phoneNumber: string) => {
    const phoneRegex = /^1[3-9]\d{9}$/
    return phoneRegex.test(phoneNumber)
  }

  // 发送验证码
  const handleSendCode = async () => {
    if (!validatePhone(phone)) {
      Taro.showToast({
        title: '请输入正确的手机号',
        icon: 'none'
      })
      return
    }

    try {
      setSendingCode(true)
      const {error} = await supabase.auth.signInWithOtp({
        phone: `+86${phone}`
      })

      if (error) {
        Taro.showToast({
          title: error.message || '发送验证码失败',
          icon: 'none'
        })
      } else {
        Taro.showToast({
          title: '验证码已发送',
          icon: 'success'
        })
        // 开始倒计时
        setCountdown(60)
        const timer = setInterval(() => {
          setCountdown((prev) => {
            if (prev <= 1) {
              clearInterval(timer)
              return 0
            }
            return prev - 1
          })
        }, 1000)
      }
    } catch (error) {
      console.error('发送验证码失败:', error)
      Taro.showToast({
        title: '发送验证码失败',
        icon: 'none'
      })
    } finally {
      setSendingCode(false)
    }
  }

  // 手机号+密码登录
  const handlePasswordLogin = async () => {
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

    try {
      setLoading(true)
      // 使用手机号作为邮箱格式登录
      const email = `${phone}@phone.login`
      const {error} = await supabase.auth.signInWithPassword({
        email,
        password
      })

      if (error) {
        Taro.showToast({
          title: error.message || '登录失败',
          icon: 'none'
        })
      } else {
        Taro.showToast({
          title: '登录成功',
          icon: 'success'
        })
        setTimeout(() => {
          Taro.reLaunch({url: '/pages/home/index'})
        }, 1000)
      }
    } catch (error) {
      console.error('登录失败:', error)
      Taro.showToast({
        title: '登录失败',
        icon: 'none'
      })
    } finally {
      setLoading(false)
    }
  }

  // 手机号+验证码登录
  const handleCodeLogin = async () => {
    if (!validatePhone(phone)) {
      Taro.showToast({
        title: '请输入正确的手机号',
        icon: 'none'
      })
      return
    }

    if (!code || code.length !== 6) {
      Taro.showToast({
        title: '请输入6位验证码',
        icon: 'none'
      })
      return
    }

    try {
      setLoading(true)
      const {error} = await supabase.auth.verifyOtp({
        phone: `+86${phone}`,
        token: code,
        type: 'sms'
      })

      if (error) {
        Taro.showToast({
          title: error.message || '登录失败',
          icon: 'none'
        })
      } else {
        Taro.showToast({
          title: '登录成功',
          icon: 'success'
        })
        setTimeout(() => {
          Taro.reLaunch({url: '/pages/home/index'})
        }, 1000)
      }
    } catch (error) {
      console.error('登录失败:', error)
      Taro.showToast({
        title: '登录失败',
        icon: 'none'
      })
    } finally {
      setLoading(false)
    }
  }

  // 注册账号
  const handleRegister = () => {
    Taro.navigateTo({url: '/pages/phone-register/index'})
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
      <Text className="text-3xl font-bold text-foreground mb-2">手机号登录</Text>
      <Text className="text-base text-muted-foreground mb-12 text-center">使用手机号快速登录</Text>

      {/* 登录模式切换 */}
      <View className="w-full flex mb-6">
        <View
          className={`flex-1 py-3 text-center ${loginMode === 'password' ? 'border-b-2 border-primary' : ''}`}
          onClick={() => setLoginMode('password')}>
          <Text
            className={`text-base ${loginMode === 'password' ? 'text-primary font-bold' : 'text-muted-foreground'}`}>
            密码登录
          </Text>
        </View>
        <View
          className={`flex-1 py-3 text-center ${loginMode === 'code' ? 'border-b-2 border-primary' : ''}`}
          onClick={() => setLoginMode('code')}>
          <Text className={`text-base ${loginMode === 'code' ? 'text-primary font-bold' : 'text-muted-foreground'}`}>
            验证码登录
          </Text>
        </View>
      </View>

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

      {/* 密码登录模式 */}
      {loginMode === 'password' && (
        <View className="w-full mb-6">
          <View className="bg-background rounded-2xl border border-border px-4 py-3">
            <View className="flex items-center gap-2">
              <View className="i-mdi-lock text-xl text-muted-foreground" />
              <Input
                className="flex-1 text-foreground text-base"
                style={{padding: 0, border: 'none', background: 'transparent'}}
                password
                value={password}
                onInput={(e) => setPassword(e.detail.value)}
                placeholder="请输入密码"
                placeholderClass="text-muted-foreground"
              />
            </View>
          </View>
        </View>
      )}

      {/* 验证码登录模式 */}
      {loginMode === 'code' && (
        <View className="w-full mb-6">
          <View className="bg-background rounded-2xl border border-border px-4 py-3">
            <View className="flex items-center gap-2">
              <View className="i-mdi-message-text text-xl text-muted-foreground" />
              <Input
                className="flex-1 text-foreground text-base"
                style={{padding: 0, border: 'none', background: 'transparent'}}
                type="number"
                maxlength={6}
                value={code}
                onInput={(e) => setCode(e.detail.value)}
                placeholder="请输入验证码"
                placeholderClass="text-muted-foreground"
              />
              <Button
                className="bg-primary text-white px-4 py-1 rounded-lg text-sm break-keep border-0"
                size="mini"
                onClick={countdown > 0 || sendingCode ? undefined : handleSendCode}
                disabled={countdown > 0 || sendingCode}>
                {countdown > 0 ? `${countdown}秒` : sendingCode ? '发送中...' : '发送验证码'}
              </Button>
            </View>
          </View>
        </View>
      )}

      {/* 登录按钮 */}
      <Button
        className="w-full bg-primary text-white py-4 rounded-full break-keep text-base border-0"
        size="default"
        onClick={loading ? undefined : loginMode === 'password' ? handlePasswordLogin : handleCodeLogin}>
        {loading ? '登录中...' : '登录'}
      </Button>

      {/* 注册提示 */}
      {loginMode === 'password' && (
        <View className="w-full flex justify-center mt-4">
          <Text className="text-sm text-muted-foreground">还没有账号？</Text>
          <Text className="text-sm text-primary ml-2" onClick={handleRegister}>
            立即注册
          </Text>
        </View>
      )}
    </View>
  )
}
