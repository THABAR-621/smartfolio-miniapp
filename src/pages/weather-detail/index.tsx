import {ScrollView, Text, View} from '@tarojs/components'
import Taro, {useDidShow} from '@tarojs/taro'
import {useCallback, useMemo, useState} from 'react'
import {getWeather7D, getWeather15D} from '../../api/weather'
import type {WeatherDay} from '../../db/types'
import {useWeatherStore} from '../../store/weather'

type ViewMode = 'precipitation' | 'temperature' | 'aqi' | 'wind'

export default function WeatherDetail() {
  const {currentCity, weather7d, weather15d, setWeather7d, setWeather15d} = useWeatherStore()
  const [viewMode, setViewMode] = useState<ViewMode>('temperature')
  const [loading, setLoading] = useState(false)

  // 加载15天天气数据
  const loadWeatherData = useCallback(async () => {
    if (!currentCity) {
      Taro.showToast({
        title: '请先选择城市',
        icon: 'none'
      })
      return
    }

    try {
      setLoading(true)
      const [weather7dData, weather15dData] = await Promise.all([
        getWeather7D({areaCn: currentCity}),
        getWeather15D({areaCn: currentCity})
      ])
      setWeather7d(weather7dData)
      setWeather15d(weather15dData)
    } catch (error) {
      console.error('加载天气数据失败:', error)
      Taro.showToast({
        title: '加载天气数据失败',
        icon: 'none'
      })
    } finally {
      setLoading(false)
    }
  }, [currentCity, setWeather7d, setWeather15d])

  // 页面显示时加载数据
  useDidShow(() => {
    if (currentCity && !weather7d && !weather15d) {
      loadWeatherData()
    }
  })

  // 合并7天和8-15天的天气数据
  const allWeatherDays = useMemo(() => {
    const days: WeatherDay[] = []

    if (weather7d) {
      for (let i = 8; i <= 14; i++) {
        const key = `d${i}` as keyof typeof weather7d.data
        const dayData = weather7d.data[key]
        if (dayData && typeof dayData === 'object' && 'time' in dayData) {
          days.push(dayData as WeatherDay)
        }
      }
    }

    if (weather15d) {
      for (let i = 8; i <= 15; i++) {
        const key = `d${i}` as keyof typeof weather15d.data
        const dayData = weather15d.data[key]
        if (dayData && typeof dayData === 'object' && 'time' in dayData) {
          days.push(dayData as WeatherDay)
        }
      }
    }

    return days
  }, [weather7d, weather15d])

  // 视图模式选项
  const viewModes = [
    {key: 'precipitation' as ViewMode, label: '降水', icon: 'i-mdi-weather-rainy'},
    {key: 'temperature' as ViewMode, label: '温度', icon: 'i-mdi-thermometer'},
    {key: 'aqi' as ViewMode, label: '空气质量', icon: 'i-mdi-air-filter'},
    {key: 'wind' as ViewMode, label: '风速', icon: 'i-mdi-weather-windy'}
  ]

  if (loading) {
    return (
      <View className="min-h-screen bg-background flex items-center justify-center">
        <Text className="text-foreground text-lg">加载中...</Text>
      </View>
    )
  }

  return (
    <View className="min-h-screen bg-background">
      <ScrollView scrollY className="min-h-screen">
        <View className="p-6">
          {/* 顶部标题和返回按钮 */}
          <View className="flex justify-between items-center mb-6">
            <View className="flex-1">
              <Text className="text-3xl font-bold text-foreground mb-2">{currentCity}</Text>
              <Text className="text-base text-muted-foreground">15天天气预报</Text>
            </View>
            <View
              className="w-10 h-10 rounded-full bg-card shadow-card flex items-center justify-center"
              onClick={() => Taro.navigateBack()}>
              <View className="i-mdi-arrow-left text-2xl text-foreground" />
            </View>
          </View>

          {/* 视图模式切换 */}
          <View className="bg-card rounded-2xl p-4 shadow-card mb-6">
            <View className="flex justify-around">
              {viewModes.map((mode) => (
                <View
                  key={mode.key}
                  className={`flex flex-col items-center gap-2 p-3 rounded-xl ${
                    viewMode === mode.key ? 'bg-primary/10' : ''
                  }`}
                  onClick={() => setViewMode(mode.key)}>
                  <View
                    className={`${mode.icon} text-2xl ${viewMode === mode.key ? 'text-primary' : 'text-muted-foreground'}`}
                  />
                  <Text
                    className={`text-sm ${viewMode === mode.key ? 'text-primary font-bold' : 'text-muted-foreground'}`}>
                    {mode.label}
                  </Text>
                </View>
              ))}
            </View>
          </View>

          {/* 天气列表 */}
          <View className="space-y-3">
            {allWeatherDays.map((day, index) => (
              <View key={index} className="bg-card rounded-2xl p-4 shadow-card">
                <View className="flex justify-between items-center">
                  <View className="flex-1">
                    <Text className="text-base font-bold text-foreground mb-1">{day.time}</Text>
                    <Text className="text-sm text-muted-foreground">{day.weather}</Text>
                  </View>

                  {viewMode === 'temperature' && (
                    <View className="flex items-center gap-4">
                      <View className="flex items-center gap-1">
                        <View className="i-mdi-arrow-up text-destructive" />
                        <Text className="text-lg font-bold text-foreground">{day.temperature_max}</Text>
                      </View>
                      <View className="flex items-center gap-1">
                        <View className="i-mdi-arrow-down text-primary" />
                        <Text className="text-lg font-bold text-foreground">{day.temperature_min}</Text>
                      </View>
                    </View>
                  )}

                  {viewMode === 'wind' && (
                    <View className="flex flex-col items-end">
                      <Text className="text-base font-bold text-foreground">{day.wind}</Text>
                      <Text className="text-sm text-muted-foreground">{day.wind_pow}</Text>
                    </View>
                  )}

                  {viewMode === 'precipitation' && (
                    <View className="flex items-center gap-2">
                      <View className="i-mdi-weather-rainy text-2xl text-primary" />
                      <Text className="text-base font-bold text-foreground">
                        {day.weather.includes('雨') || day.weather.includes('雪') ? '有' : '无'}
                      </Text>
                    </View>
                  )}

                  {viewMode === 'aqi' && (
                    <View className="flex items-center gap-2">
                      <View className="i-mdi-air-filter text-2xl text-primary" />
                      <Text className="text-base font-bold text-foreground">--</Text>
                    </View>
                  )}
                </View>
              </View>
            ))}
          </View>

          {/* 底部提示 */}
          <View className="mt-8 mb-4 text-center"></View>
        </View>
      </ScrollView>
    </View>
  )
}
