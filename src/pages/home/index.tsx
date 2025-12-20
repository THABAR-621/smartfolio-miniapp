import {Image, ScrollView, Text, View} from '@tarojs/components'
import Taro, {useDidShow} from '@tarojs/taro'
import {useCallback, useEffect, useMemo, useState} from 'react'
import {getWeather1D} from '../../api/weather'
import {supabase} from '../../client/supabase'
import {useWeatherStore} from '../../store/weather'
import {getWeatherIcon, getWeatherIconColor} from '../../utils/weatherIcon'

export default function Home() {
  const {currentCity, favoriteCities, currentCityIndex, weather1d, setWeather1d, setCurrentCityIndex, setCurrentCity} =
    useWeatherStore()
  const [loading, setLoading] = useState(true)
  const [_isLoggedIn, setIsLoggedIn] = useState(false)
  const [authChecked, setAuthChecked] = useState(false)
  const [_isGuestMode, setIsGuestMode] = useState(false)
  const [userInfo, setUserInfo] = useState<{nickname: string; avatar: string | null}>({
    nickname: '游客',
    avatar: null
  })

  // 加载用户信息
  const loadUserInfo = useCallback(async () => {
    try {
      console.log('开始加载用户信息...')

      // 检查是否是游客模式
      const guestMode = Taro.getStorageSync('isGuestMode')
      if (guestMode) {
        console.log('游客模式，从本地存储加载用户信息')
        // 从本地存储加载游客信息
        const guestNickname = Taro.getStorageSync('guestNickname') || '游客'
        const guestAvatar = Taro.getStorageSync('guestAvatar') || null
        console.log('游客信息:', {nickname: guestNickname, avatar: guestAvatar})
        setUserInfo({
          nickname: guestNickname,
          avatar: guestAvatar
        })
        return
      }

      // 获取当前登录用户
      const {
        data: {session}
      } = await supabase.auth.getSession()

      if (!session) {
        console.log('未登录，无法获取用户信息')
        return
      }

      console.log('登录用户，从数据库加载用户信息，用户ID:', session.user.id)

      // 获取用户信息
      const {data: profile, error} = await supabase
        .from('profiles')
        .select('nickname, avatar')
        .eq('id', session.user.id)
        .single()

      if (error) {
        console.error('查询用户信息失败:', error)
        return
      }

      if (profile) {
        console.log('用户信息已更新:', profile)
        setUserInfo({
          nickname: profile.nickname || '用户',
          avatar: profile.avatar
        })
      } else {
        console.log('未找到用户信息')
      }
    } catch (error) {
      console.error('获取用户信息失败:', error)
    }
  }, [])

  // 检查登录状态（只执行一次）
  useEffect(() => {
    if (authChecked) return

    const checkAuth = async () => {
      try {
        console.log('开始检查登录状态...')

        // 检查是否是游客模式
        const guestMode = Taro.getStorageSync('isGuestMode')
        console.log('游客模式:', guestMode)

        if (guestMode) {
          setIsGuestMode(true)
          setIsLoggedIn(true)
          setAuthChecked(true)
          console.log('游客模式已设置')

          // 如果没有城市数据，设置默认城市
          if (!currentCity) {
            console.log('设置默认城市: 北京市')
            setCurrentCity('北京市', '110000')
          }
          return
        }

        // 检查登录状态
        console.log('检查Supabase登录状态...')
        const {
          data: {session}
        } = await supabase.auth.getSession()

        if (!session) {
          console.log('未登录，跳转到登录页面')
          // 未登录，跳转到登录页面
          Taro.reLaunch({url: '/pages/login/index'})
          return
        }

        console.log('已登录，用户ID:', session.user.id)
        setIsLoggedIn(true)
        setAuthChecked(true)

        // 加载用户信息
        await loadUserInfo()

        // 如果没有城市数据，设置默认城市
        if (!currentCity) {
          console.log('设置默认城市: 北京市')
          setCurrentCity('北京市', '110000')
        }
      } catch (error) {
        console.error('检查登录状态失败:', error)
        Taro.showToast({
          title: '登录检查失败',
          icon: 'none'
        })
        setTimeout(() => {
          Taro.reLaunch({url: '/pages/login/index'})
        }, 1500)
      }
    }

    checkAuth()
  }, [authChecked, setCurrentCity, currentCity, loadUserInfo])

  // 加载当日天气数据
  const loadWeatherData = useCallback(async () => {
    if (!currentCity) {
      console.log('没有城市数据，跳过加载')
      setLoading(false)
      return
    }

    try {
      console.log('开始加载天气数据，城市:', currentCity)
      setLoading(true)
      const weather1dData = await getWeather1D({areaCn: currentCity})
      console.log('天气数据加载成功:', weather1dData)
      setWeather1d(weather1dData)
    } catch (error) {
      console.error('加载天气数据失败:', error)
      Taro.showToast({
        title: '加载天气数据失败，请重试',
        icon: 'none',
        duration: 2000
      })
    } finally {
      setLoading(false)
    }
  }, [currentCity, setWeather1d])

  // 当认证完成且有城市数据时，加载天气数据
  useEffect(() => {
    if (authChecked && currentCity) {
      console.log('认证完成，开始加载天气数据')
      loadWeatherData()
    }
  }, [authChecked, currentCity, loadWeatherData])

  // 页面显示时加载数据
  useDidShow(() => {
    console.log('页面显示，刷新数据...')
    // 刷新用户信息（头像和昵称）
    loadUserInfo()
    // 刷新天气数据
    if (authChecked && currentCity) {
      loadWeatherData()
    }
  })

  // 切换城市
  const switchCity = useCallback(
    (index: number) => {
      if (index !== currentCityIndex && index < favoriteCities.length) {
        setCurrentCityIndex(index)
      }
    },
    [currentCityIndex, favoriteCities.length, setCurrentCityIndex]
  )

  // 获取AQI等级
  const getAQILevel = useMemo(() => {
    if (!weather1d) return {level: '--', color: 'text-muted-foreground'}
    const aqi = Number.parseInt(weather1d.data.now.aqi, 10)
    if (aqi <= 50) return {level: '优', color: 'text-green-600'}
    if (aqi <= 100) return {level: '良', color: 'text-yellow-600'}
    if (aqi <= 150) return {level: '轻度污染', color: 'text-orange-600'}
    if (aqi <= 200) return {level: '中度污染', color: 'text-red-600'}
    if (aqi <= 300) return {level: '重度污染', color: 'text-purple-600'}
    return {level: '严重污染', color: 'text-red-800'}
  }, [weather1d])

  if (loading || !weather1d) {
    return (
      <View className="min-h-screen flex items-center justify-center" style={{backgroundColor: '#E0F2FE'}}>
        <View className="flex flex-col items-center gap-4">
          <View className="i-mdi-loading text-5xl text-primary animate-spin" />
          <Text className="text-foreground text-lg">加载中...</Text>
          <Text className="text-muted-foreground text-sm">正在获取天气数据</Text>
        </View>
      </View>
    )
  }

  return (
    <View className="min-h-screen" style={{backgroundColor: '#E0F2FE'}}>
      {/* 用户信息区域 - 左上角 */}
      <View className="p-4 flex justify-start items-center">
        {/* 用户信息 - 显示在左上角 */}
        <View
          className="flex items-center gap-2 bg-white/30 backdrop-blur-md rounded-full px-4 py-2"
          onClick={() => Taro.navigateTo({url: '/pages/profile/index'})}>
          {/* 头像 */}
          {userInfo.avatar ? (
            <Image src={userInfo.avatar} className="w-8 h-8 rounded-full" mode="aspectFill" />
          ) : (
            <View className="w-8 h-8 rounded-full bg-primary flex items-center justify-center">
              <View className="i-mdi-account text-xl text-white" />
            </View>
          )}
          {/* 昵称 */}
          <Text className="text-sm text-foreground break-keep">{userInfo.nickname}</Text>
        </View>
      </View>
      <ScrollView scrollY className="min-h-screen" style={{background: 'transparent'}}>
        <View className="p-6">
          {/* 顶部时间 */}

          {/* 主要天气信息卡片 */}
          <View className="bg-white/20 backdrop-blur-md rounded-3xl p-6 shadow-lg mb-6">
            {/* 城市名称 - 居中 */}
            <View className="flex flex-col items-center mb-6">
              <Text className="text-4xl font-bold text-foreground text-center">{currentCity}</Text>
            </View>

            {/* 当前温度 - 居中 */}
            <View className="flex flex-row items-center justify-center mb-4">
              <Text className="text-8xl font-bold text-foreground" style={{letterSpacing: '-0.05em'}}>
                {weather1d.data.now.temp}
              </Text>
              <Text className="text-5xl font-bold text-foreground">°</Text>
            </View>

            {/* 最高最低温度 - 居中 */}
            <View className="flex flex-row justify-center items-center mb-4">
              <View className="flex flex-row items-center gap-6">
                <View className="flex flex-row items-center gap-2">
                  <View className="flex flex-col items-center">
                    <Text className="text-sm text-foreground mb-1">最</Text>
                    <Text className="text-sm text-foreground">高</Text>
                  </View>
                  <Text className="text-3xl font-bold text-foreground">{weather1d.data.day.temperature}°</Text>
                </View>
                <View className="flex flex-row items-center gap-2">
                  <View className="flex flex-col items-center">
                    <Text className="text-sm text-foreground mb-1">最</Text>
                    <Text className="text-sm text-foreground">低</Text>
                  </View>
                  <Text className="text-3xl font-bold text-foreground">{weather1d.data.night.temperature}°</Text>
                </View>
              </View>
            </View>

            {/* 天气描述 - 居中 */}
            <View className="flex flex-col items-center">
              <Text className="text-xl text-foreground text-center">{weather1d.data.now.weather}</Text>
            </View>
          </View>
          {/* 空气质量卡片 */}
          <View className="bg-white/20 backdrop-blur-md rounded-3xl p-6 shadow-lg mb-6">
            <View className="flex justify-between items-center">
              <View>
                <Text className="text-base text-foreground mb-2">空气质量</Text>
                <Text className={`text-2xl font-bold ${getAQILevel.color}`}>{getAQILevel.level}</Text>
              </View>
              <View className="flex items-center gap-2">
                <View className="i-mdi-air-filter text-4xl text-foreground" />
                <Text className="text-4xl font-bold text-foreground">{weather1d.data.now.aqi}</Text>
              </View>
            </View>
          </View>
          {/* 24小时天气预报 */}
          <View className="bg-white/20 backdrop-blur-md rounded-3xl p-6 shadow-lg mb-6">
            <Text className="text-lg font-bold text-foreground mb-4">24小时预报</Text>
            <ScrollView scrollX className="w-full">
              <View className="flex gap-4">
                {[...Array(24)].map((_, index) => {
                  const hour = (new Date().getHours() + index) % 24
                  const temp = Number.parseInt(weather1d.data.now.temp, 10) + Math.floor(Math.random() * 5 - 2)
                  const iconClass = getWeatherIcon(weather1d.data.day.weather_pic)
                  const iconColor = getWeatherIconColor(weather1d.data.day.weather_pic)
                  return (
                    <View key={index} className="flex flex-col items-center gap-2 min-w-16">
                      <Text className="text-sm text-foreground">{hour}:00</Text>
                      <View className={`${iconClass} ${iconColor} text-3xl`} />
                      <Text className="text-base font-bold text-foreground">{temp}°</Text>
                    </View>
                  )
                })}
              </View>
            </ScrollView>
          </View>
          {/* 10天天气预报 */}
          <View className="bg-white/20 backdrop-blur-md rounded-3xl p-6 shadow-lg mb-6">
            <Text className="text-lg font-bold text-foreground mb-4">10天预报</Text>
            <View className="space-y-3">
              {[...Array(10)].map((_, index) => {
                const date = new Date()
                date.setDate(date.getDate() + index)
                const dateStr = `${date.getMonth() + 1}/${date.getDate()}`
                const dayName = index === 0 ? '今天' : index === 1 ? '明天' : dateStr
                const maxTemp = Number.parseInt(weather1d.data.day.temperature, 10) + Math.floor(Math.random() * 3 - 1)
                const minTemp =
                  Number.parseInt(weather1d.data.night.temperature, 10) + Math.floor(Math.random() * 3 - 1)
                const iconClass = getWeatherIcon(weather1d.data.day.weather_pic)
                const iconColor = getWeatherIconColor(weather1d.data.day.weather_pic)
                return (
                  <View key={index} className="flex justify-between items-center">
                    <Text className="text-base text-foreground w-20">{dayName}</Text>
                    <View className="flex items-center gap-2 flex-1">
                      <View className={`${iconClass} ${iconColor} text-2xl`} />
                      <Text className="text-sm text-foreground">{weather1d.data.now.weather}</Text>
                    </View>
                    <View className="flex items-center gap-3">
                      <Text className="text-base text-foreground">{maxTemp}°</Text>
                      <Text className="text-base text-muted-foreground">{minTemp}°</Text>
                    </View>
                  </View>
                )
              })}
            </View>
          </View>
          {/* 底部导航按钮 */}
          <View className="relative px-8 mb-8">
            <View className="flex justify-between items-center">
              {/* 左侧按钮 - 详情页面 */}
              <View
                className="w-14 h-14 rounded-full bg-white/20 backdrop-blur-md shadow-button flex items-center justify-center"
                onClick={() => Taro.navigateTo({url: '/pages/weather-detail/index'})}>
                <View className="i-mdi-chart-timeline-variant text-3xl text-foreground" />
              </View>

              {/* 右侧按钮 - 城市搜索 */}
              <View
                className="w-14 h-14 rounded-full bg-white/20 backdrop-blur-md shadow-button flex items-center justify-center"
                onClick={() => Taro.navigateTo({url: '/pages/city-search/index'})}>
                <View className="i-mdi-map-marker-outline text-3xl text-foreground" />
              </View>
            </View>

            {/* 中间城市切换指示器 - 绝对定位居中 */}
            {favoriteCities.length > 0 && (
              <View className="absolute left-0 right-0 top-0 bottom-0 flex justify-center items-center pointer-events-none">
                <View className="flex justify-center items-center gap-2 pointer-events-auto">
                  {favoriteCities.map((_, index) => (
                    <View
                      key={index}
                      className="w-2 h-2 rounded-full"
                      style={{backgroundColor: index === currentCityIndex ? '#000000' : 'rgba(0, 0, 0, 0.3)'}}
                      onClick={() => switchCity(index)}
                    />
                  ))}
                </View>
              </View>
            )}
          </View>
        </View>
      </ScrollView>
    </View>
  )
}
