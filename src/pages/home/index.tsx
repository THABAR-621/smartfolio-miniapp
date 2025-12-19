import {Image, ScrollView, Text, View} from '@tarojs/components'
import Taro, {useDidShow} from '@tarojs/taro'
import {useCallback, useEffect, useState} from 'react'
import {generateWeatherAdvice} from '../../api/ai'
import {getWeather1D} from '../../api/weather'
import {useAuthStore} from '../../store/auth'
import {useWeatherStore} from '../../store/weather'
import {getWeatherBackground} from '../../utils/weatherBackground'

export default function Home() {
  const {user, profile, initialized} = useAuthStore()
  const {weather1d, currentCity, setWeather1d, setCurrentCity, setLoading} = useWeatherStore()
  const [backgroundImage, setBackgroundImage] = useState('')
  const [aiAdvice, setAiAdvice] = useState('')
  const [aiLoading, setAiLoading] = useState(false)

  // 获取当前位置
  const getCurrentLocation = useCallback(async () => {
    try {
      const type = Taro.getEnv() === Taro.ENV_TYPE.WEB ? 'wgs84' : 'gcj02'
      const location = await Taro.getLocation({type})
      return location
    } catch (error) {
      console.error('获取位置失败:', error)
      Taro.showToast({
        title: '获取位置失败，请授权位置权限',
        icon: 'none'
      })
      return null
    }
  }, [])

  // 加载天气数据
  const loadWeatherData = useCallback(async () => {
    try {
      setLoading(true)

      // 如果没有选择城市，使用当前位置
      if (!currentCity) {
        const location = await getCurrentLocation()
        if (location) {
          const weatherData = await getWeather1D({
            lng: location.longitude.toString(),
            lat: location.latitude.toString()
          })
          setWeather1d(weatherData)
          setCurrentCity(weatherData.data.cityInfo.areaCn, weatherData.data.cityInfo.areaCode)
        } else {
          // 如果获取位置失败，使用默认城市（北京）
          const weatherData = await getWeather1D({areaCn: '北京'})
          setWeather1d(weatherData)
          setCurrentCity('北京', '110000')
        }
      } else {
        // 使用已选择的城市
        const weatherData = await getWeather1D({areaCn: currentCity})
        setWeather1d(weatherData)
      }
    } catch (error) {
      console.error('加载天气数据失败:', error)
      Taro.showToast({
        title: '加载天气数据失败',
        icon: 'none'
      })
    } finally {
      setLoading(false)
    }
  }, [currentCity, getCurrentLocation, setWeather1d, setCurrentCity, setLoading])

  // 生成AI建议
  const generateAIAdvice = useCallback(() => {
    if (!weather1d || aiLoading) return

    setAiLoading(true)
    setAiAdvice('')

    generateWeatherAdvice(
      {
        temp: weather1d.data.now.temp,
        weather: weather1d.data.now.weather,
        aqi: weather1d.data.now.aqi,
        cityName: weather1d.data.cityInfo.areaCn
      },
      (content) => {
        setAiAdvice(content)
      },
      () => {
        setAiLoading(false)
      },
      (error) => {
        console.error('生成AI建议失败:', error)
        setAiLoading(false)
        Taro.showToast({
          title: 'AI助理暂时无法使用',
          icon: 'none'
        })
      }
    )
  }, [weather1d, aiLoading])

  // 页面显示时加载数据
  useDidShow(() => {
    if (initialized && user) {
      loadWeatherData()
    }
  })

  // 更新背景图片
  useEffect(() => {
    if (weather1d) {
      const hour = new Date().getHours()
      const bg = getWeatherBackground(weather1d.data.now.weather, hour)
      setBackgroundImage(bg)
    }
  }, [weather1d])

  // 自动生成AI建议
  useEffect(() => {
    if (weather1d && !aiAdvice && !aiLoading) {
      generateAIAdvice()
    }
  }, [weather1d, aiAdvice, aiLoading, generateAIAdvice])

  // 检查登录状态
  useEffect(() => {
    if (initialized && !user) {
      Taro.setStorageSync('loginRedirectPath', '/pages/home/index')
      Taro.navigateTo({url: '/pages/login/index'})
    }
  }, [initialized, user])

  if (!initialized || !user || !weather1d) {
    return (
      <View className="min-h-screen bg-gradient-primary flex items-center justify-center">
        <Text className="text-white text-lg">加载中...</Text>
      </View>
    )
  }

  return (
    <View className="min-h-screen relative overflow-hidden">
      {/* 背景图片 - 优化显示效果 */}
      {backgroundImage && (
        <View className="absolute top-0 left-0 w-full h-full">
          <Image
            src={backgroundImage}
            mode="aspectFill"
            className="w-full h-full"
            style={{filter: 'blur(8px)', transform: 'scale(1.1)'}}
          />
          {/* 渐变遮罩层 */}
          <View
            className="absolute top-0 left-0 w-full h-full"
            style={{
              background: 'linear-gradient(to bottom, rgba(0,0,0,0.2) 0%, rgba(0,0,0,0.4) 100%)'
            }}
          />
        </View>
      )}

      {/* 内容区域 */}
      <ScrollView scrollY className="relative z-10 min-h-screen" style={{background: 'transparent'}}>
        <View className="p-6">
          {/* 顶部时间和状态 */}
          <View className="flex justify-between items-center mb-8">
            <Text className="text-white text-base">{weather1d.data.now.date}</Text>
            <Text className="text-white text-base">{weather1d.data.now.time}</Text>
          </View>

          {/* 当前天气卡片 */}
          <View className="bg-white/80 backdrop-blur-sm rounded-3xl p-6 shadow-card mb-6">
            <View className="flex flex-col items-center">
              <Text className="text-2xl font-bold text-foreground mb-2">{weather1d.data.cityInfo.areaCn}</Text>
              <Text className="text-6xl font-bold text-primary mb-4">{weather1d.data.now.temp}°</Text>
              <Text className="text-xl text-foreground mb-4">{weather1d.data.now.weather}</Text>

              <View className="flex justify-around w-full pt-4 border-t border-border">
                <View className="flex flex-col items-center">
                  <Text className="text-sm text-muted-foreground mb-1">最高</Text>
                  <Text className="text-lg font-bold text-foreground">{weather1d.data.day.temperature}°</Text>
                </View>
                <View className="flex flex-col items-center">
                  <Text className="text-sm text-muted-foreground mb-1">最低</Text>
                  <Text className="text-lg font-bold text-foreground">{weather1d.data.night.temperature}°</Text>
                </View>
                <View className="flex flex-col items-center">
                  <Text className="text-sm text-muted-foreground mb-1">空气质量</Text>
                  <Text className="text-lg font-bold text-foreground">{weather1d.data.now.aqi}</Text>
                </View>
              </View>
            </View>
          </View>

          {/* AI助理建议卡片 */}
          {(aiAdvice || aiLoading) && (
            <View className="bg-white/80 backdrop-blur-sm rounded-3xl p-6 shadow-card mb-6">
              <View className="flex items-center gap-2 mb-3">
                <View className="i-mdi-robot text-2xl text-primary" />
                <Text className="text-lg font-bold text-foreground">AI助理建议</Text>
              </View>
              {aiLoading ? (
                <Text className="text-muted-foreground">正在生成建议...</Text>
              ) : (
                <Text className="text-foreground leading-relaxed">{aiAdvice}</Text>
              )}
            </View>
          )}

          {/* 今日详情 */}
          <View className="bg-white/80 backdrop-blur-sm rounded-3xl p-6 shadow-card mb-6">
            <Text className="text-lg font-bold text-foreground mb-4">今日详情</Text>
            <View className="grid grid-cols-2 gap-4">
              <View className="flex items-center gap-3">
                <View className="i-mdi-weather-windy text-2xl text-primary" />
                <View>
                  <Text className="text-sm text-muted-foreground">风向风力</Text>
                  <Text className="text-base font-bold text-foreground">
                    {weather1d.data.now.WD} {weather1d.data.now.WS}
                  </Text>
                </View>
              </View>
              <View className="flex items-center gap-3">
                <View className="i-mdi-water-percent text-2xl text-primary" />
                <View>
                  <Text className="text-sm text-muted-foreground">湿度</Text>
                  <Text className="text-base font-bold text-foreground">{weather1d.data.now.SD}</Text>
                </View>
              </View>
              <View className="flex items-center gap-3">
                <View className="i-mdi-weather-sunset-up text-2xl text-primary" />
                <View>
                  <Text className="text-sm text-muted-foreground">日出</Text>
                  <Text className="text-base font-bold text-foreground">{weather1d.data.day.sunUp}</Text>
                </View>
              </View>
              <View className="flex items-center gap-3">
                <View className="i-mdi-weather-sunset-down text-2xl text-primary" />
                <View>
                  <Text className="text-sm text-muted-foreground">日落</Text>
                  <Text className="text-base font-bold text-foreground">{weather1d.data.night.sunDown}</Text>
                </View>
              </View>
            </View>
          </View>

          {/* 底部导航按钮 */}
          <View className="flex justify-between items-center mt-8 mb-4">
            <View
              className="w-16 h-16 rounded-full bg-white/80 backdrop-blur-sm shadow-button flex items-center justify-center"
              onClick={() => Taro.navigateTo({url: '/pages/weather-detail/index'})}>
              <View className="i-mdi-chart-line text-3xl text-primary" />
            </View>
            <View
              className="w-16 h-16 rounded-full bg-white/80 backdrop-blur-sm shadow-button flex items-center justify-center"
              onClick={() => Taro.navigateTo({url: '/pages/city-search/index'})}>
              <View className="i-mdi-map-marker text-3xl text-primary" />
            </View>
          </View>
        </View>
      </ScrollView>
    </View>
  )
}
