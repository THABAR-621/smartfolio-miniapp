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
      console.log('天气详情页：没有城市数据')
      Taro.showToast({
        title: '请先选择城市',
        icon: 'none'
      })
      return
    }

    try {
      console.log('天气详情页：开始加载数据，城市:', currentCity)
      setLoading(true)
      const [weather7dData, weather15dData] = await Promise.all([
        getWeather7D({areaCn: currentCity}),
        getWeather15D({areaCn: currentCity})
      ])
      console.log('天气详情页：7天数据:', weather7dData)
      console.log('天气详情页：8-15天数据:', weather15dData)
      setWeather7d(weather7dData)
      setWeather15d(weather15dData)
    } catch (error) {
      console.error('天气详情页：加载天气数据失败:', error)
      Taro.showToast({
        title: '加载天气数据失败，请重试',
        icon: 'none',
        duration: 2000
      })
    } finally {
      setLoading(false)
    }
  }, [currentCity, setWeather7d, setWeather15d])

  // 页面显示时加载数据
  useDidShow(() => {
    console.log('天气详情页：页面显示，当前城市:', currentCity)
    if (currentCity) {
      loadWeatherData()
    }
  })

  // 合并7天和8-15天的天气数据
  const allWeatherDays = useMemo(() => {
    const days: WeatherDay[] = []

    if (weather7d) {
      for (let i = 1; i <= 7; i++) {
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
    {key: 'temperature' as ViewMode, label: '气温', icon: 'i-mdi-thermometer'},
    {key: 'aqi' as ViewMode, label: '空气质量', icon: 'i-mdi-air-filter'},
    {key: 'wind' as ViewMode, label: '风', icon: 'i-mdi-weather-windy'}
  ]

  // 判断是否有降水
  const hasPrecipitation = (weather: string) => {
    return weather.includes('雨') || weather.includes('雪') || weather.includes('雷')
  }

  // 获取降水类型
  const getPrecipitationType = (weather: string) => {
    if (weather.includes('暴雨')) return '暴雨'
    if (weather.includes('大雨')) return '大雨'
    if (weather.includes('中雨')) return '中雨'
    if (weather.includes('小雨')) return '小雨'
    if (weather.includes('阵雨')) return '阵雨'
    if (weather.includes('雷阵雨')) return '雷阵雨'
    if (weather.includes('暴雪')) return '暴雪'
    if (weather.includes('大雪')) return '大雪'
    if (weather.includes('中雪')) return '中雪'
    if (weather.includes('小雪')) return '小雪'
    if (weather.includes('雨夹雪')) return '雨夹雪'
    return '无降水'
  }

  // 模拟空气质量数据（因为API没有返回AQI数据）
  const getSimulatedAQI = (index: number) => {
    const baseAQI = 50 + Math.floor(Math.random() * 100)
    return baseAQI + (index % 3) * 10
  }

  // 获取AQI等级
  const getAQILevel = (aqi: number) => {
    if (aqi <= 50) return {level: '优', color: 'text-green-600'}
    if (aqi <= 100) return {level: '良', color: 'text-yellow-600'}
    if (aqi <= 150) return {level: '轻度污染', color: 'text-orange-600'}
    if (aqi <= 200) return {level: '中度污染', color: 'text-red-600'}
    if (aqi <= 300) return {level: '重度污染', color: 'text-purple-600'}
    return {level: '严重污染', color: 'text-red-800'}
  }

  if (loading) {
    return (
      <View className="min-h-screen bg-background flex items-center justify-center">
        <View className="flex flex-col items-center gap-4">
          <View className="i-mdi-loading text-5xl text-primary animate-spin" />
          <Text className="text-foreground text-lg">加载中...</Text>
        </View>
      </View>
    )
  }

  // 空数据提示
  if (allWeatherDays.length === 0) {
    return (
      <View className="min-h-screen bg-background flex items-center justify-center">
        <View className="flex flex-col items-center gap-4 p-8">
          <View className="i-mdi-weather-cloudy text-7xl text-muted-foreground" />
          <Text className="text-foreground text-lg">暂无天气数据</Text>
          <Text className="text-muted-foreground text-sm text-center">请检查网络连接或稍后重试</Text>
          <View className="mt-4 bg-primary px-6 py-3 rounded-full" onClick={() => loadWeatherData()}>
            <Text className="text-white font-bold">重新加载</Text>
          </View>
        </View>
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

                  {/* 气温模式 */}
                  {viewMode === 'temperature' && (
                    <View className="flex items-center gap-4">
                      <View className="flex flex-col items-center">
                        <View className="flex items-center gap-1 mb-1">
                          <View className="i-mdi-arrow-up text-red-500 text-lg" />
                          <Text className="text-sm text-muted-foreground">最高</Text>
                        </View>
                        <Text className="text-2xl font-bold text-foreground">{day.temperature_max}°</Text>
                      </View>
                      <View className="flex flex-col items-center">
                        <View className="flex items-center gap-1 mb-1">
                          <View className="i-mdi-arrow-down text-blue-500 text-lg" />
                          <Text className="text-sm text-muted-foreground">最低</Text>
                        </View>
                        <Text className="text-2xl font-bold text-foreground">{day.temperature_min}°</Text>
                      </View>
                    </View>
                  )}

                  {/* 风力模式 */}
                  {viewMode === 'wind' && (
                    <View className="flex flex-col items-end gap-2">
                      <View className="flex items-center gap-2">
                        <View className="i-mdi-weather-windy text-2xl text-primary" />
                        <Text className="text-lg font-bold text-foreground">{day.wind}</Text>
                      </View>
                      <View className="bg-primary/10 px-3 py-1 rounded-full">
                        <Text className="text-sm font-bold text-primary">{day.wind_pow}</Text>
                      </View>
                    </View>
                  )}

                  {/* 降水模式 */}
                  {viewMode === 'precipitation' && (
                    <View className="flex flex-col items-end gap-2">
                      {hasPrecipitation(day.weather) ? (
                        <>
                          <View className="flex items-center gap-2">
                            <View className="i-mdi-weather-rainy text-3xl text-blue-500" />
                            <Text className="text-lg font-bold text-foreground">
                              {getPrecipitationType(day.weather)}
                            </Text>
                          </View>
                          <View className="bg-blue-500/10 px-3 py-1 rounded-full">
                            <Text className="text-sm font-bold text-blue-500">有降水</Text>
                          </View>
                        </>
                      ) : (
                        <>
                          <View className="flex items-center gap-2">
                            <View className="i-mdi-weather-sunny text-3xl text-yellow-500" />
                            <Text className="text-lg font-bold text-foreground">无降水</Text>
                          </View>
                          <View className="bg-yellow-500/10 px-3 py-1 rounded-full">
                            <Text className="text-sm font-bold text-yellow-500">适宜出行</Text>
                          </View>
                        </>
                      )}
                    </View>
                  )}

                  {/* 空气质量模式 */}
                  {viewMode === 'aqi' && (
                    <View className="flex flex-col items-end gap-2">
                      {(() => {
                        const aqi = getSimulatedAQI(index)
                        const aqiInfo = getAQILevel(aqi)
                        return (
                          <>
                            <View className="flex items-center gap-2">
                              <View className="i-mdi-air-filter text-3xl text-primary" />
                              <Text className="text-2xl font-bold text-foreground">{aqi}</Text>
                            </View>
                            <View className="bg-primary/10 px-3 py-1 rounded-full">
                              <Text className={`text-sm font-bold ${aqiInfo.color}`}>{aqiInfo.level}</Text>
                            </View>
                          </>
                        )
                      })()}
                    </View>
                  )}
                </View>
              </View>
            ))}
          </View>

          {/* 底部提示 */}
          <View className="mt-8 mb-4">
            <Text className="text-center text-sm text-muted-foreground">
              {viewMode === 'aqi' && '* 空气质量数据为模拟数据，仅供参考'}
            </Text>
          </View>
        </View>
      </ScrollView>
    </View>
  )
}
