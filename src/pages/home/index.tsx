import {ScrollView, Text, View} from '@tarojs/components'
import Taro, {useDidShow} from '@tarojs/taro'
import {useCallback, useEffect, useState} from 'react'
import {generateWeatherAdvice} from '../../api/ai'
import {getWeather1D, getWeather7D} from '../../api/weather'
import {useAuthStore} from '../../store/auth'
import {useWeatherStore} from '../../store/weather'

export default function Home() {
  const {user, initialized} = useAuthStore()
  const {weather1d, weather7d, currentCity, setWeather1d, setWeather7d, setCurrentCity, setLoading} = useWeatherStore()
  const [aiAdvice, setAiAdvice] = useState('')
  const [aiLoading, setAiLoading] = useState(false)
  const [currentCityIndex, setCurrentCityIndex] = useState(0)
  const [favoriteCities] = useState(['北京', '上海', '广州']) // 示例收藏城市
  const [locationDetail, setLocationDetail] = useState('') // 精确到区的位置信息

  // 路由守卫
  useDidShow(() => {
    if (initialized && !user) {
      const currentPath = Taro.getCurrentInstance().router?.path
      if (currentPath) {
        Taro.setStorageSync('loginRedirectPath', `/${currentPath}`)
      }
      Taro.redirectTo({url: '/pages/login/index'})
    }
  })

  // 获取当前位置
  const getCurrentLocation = useCallback(async () => {
    try {
      const type = Taro.getEnv() === Taro.ENV_TYPE.WEB ? 'wgs84' : 'gcj02'
      const location = await Taro.getLocation({type})
      return location
    } catch (error) {
      console.error('获取位置失败:', error)
      return null
    }
  }, [])

  // 加载天气数据
  const loadWeatherData = useCallback(
    async (cityName?: string) => {
      try {
        setLoading(true)

        const targetCity = cityName || currentCity

        if (!targetCity) {
          const location = await getCurrentLocation()
          if (location) {
            const weatherData = await getWeather1D({
              lng: location.longitude.toString(),
              lat: location.latitude.toString()
            })
            const weather7dData = await getWeather7D({
              lng: location.longitude.toString(),
              lat: location.latitude.toString()
            })
            setWeather1d(weatherData)
            setWeather7d(weather7dData)
            // 精确到区
            const detailLocation = weatherData.data.cityInfo.areaCn || '北京'
            setLocationDetail(detailLocation)
            setCurrentCity(detailLocation, weatherData.data.cityInfo.areaCode)
          } else {
            const weatherData = await getWeather1D({areaCn: '北京'})
            const weather7dData = await getWeather7D({areaCn: '北京'})
            setWeather1d(weatherData)
            setWeather7d(weather7dData)
            setLocationDetail('北京')
            setCurrentCity('北京', '110000')
          }
        } else {
          const weatherData = await getWeather1D({areaCn: targetCity})
          const weather7dData = await getWeather7D({areaCn: targetCity})
          setWeather1d(weatherData)
          setWeather7d(weather7dData)
          setLocationDetail(targetCity)
        }
      } catch (error) {
        console.error('加载天气数据失败:', error)
        Taro.showToast({title: '加载天气数据失败', icon: 'none'})
      } finally {
        setLoading(false)
      }
    },
    [currentCity, getCurrentLocation, setWeather1d, setWeather7d, setCurrentCity, setLoading]
  )

  // 生成AI建议 - 根据城市切换而改变
  const generateAIAdvice = useCallback(() => {
    if (!weather1d || aiLoading) return

    setAiLoading(true)
    setAiAdvice('')

    generateWeatherAdvice(
      {
        temp: weather1d.data.now.temp,
        weather: weather1d.data.now.weather,
        cityName: weather1d.data.cityInfo.areaCn,
        aqi: weather1d.data.now.aqi
      },
      (text) => {
        setAiAdvice((prev) => prev + text)
      },
      () => {
        setAiLoading(false)
      },
      (error) => {
        console.error('AI建议生成失败:', error)
        setAiLoading(false)
      }
    )
  }, [weather1d, aiLoading])

  // 页面加载时获取天气数据
  useEffect(() => {
    if (initialized && user && !weather1d) {
      loadWeatherData()
    }
  }, [initialized, user, weather1d, loadWeatherData])

  // 天气数据变化时生成AI建议
  useEffect(() => {
    if (weather1d && !aiAdvice && !aiLoading) {
      generateAIAdvice()
    }
  }, [weather1d, aiAdvice, aiLoading, generateAIAdvice])

  // 切换城市
  const switchCity = useCallback(
    (index: number) => {
      setCurrentCityIndex(index)
      const city = favoriteCities[index]
      setCurrentCity(city, '')
      setAiAdvice('') // 清空AI建议
      loadWeatherData(city)
    },
    [favoriteCities, setCurrentCity, loadWeatherData]
  )

  // 获取AQI等级
  const getAQILevel = (aqi: string) => {
    const aqiNum = parseInt(aqi, 10)
    if (aqiNum <= 50) return '优'
    if (aqiNum <= 100) return '良'
    if (aqiNum <= 150) return '轻度污染'
    if (aqiNum <= 200) return '中度污染'
    if (aqiNum <= 300) return '重度污染'
    return '严重污染'
  }

  // 获取小时天气数据
  const getHourlyWeather = () => {
    if (!weather7d) return []
    const hours = []
    const now = new Date()
    for (let i = 0; i < 24; i++) {
      const hour = (now.getHours() + i) % 24
      hours.push({
        time: `${hour}:00`,
        temp: weather1d?.data.now.temp || '--',
        weather: weather1d?.data.now.weather || '--'
      })
    }
    return hours
  }

  // 获取10天天气预报
  const get10DaysForecast = () => {
    if (!weather7d) return []
    const days = []
    for (let i = 1; i <= 7; i++) {
      const key = `d${i}` as keyof typeof weather7d.data
      const dayData = weather7d.data[key]
      if (dayData && typeof dayData === 'object' && 'time' in dayData) {
        days.push(dayData)
      }
    }
    return days
  }

  if (!initialized || !user || !weather1d) {
    return (
      <View className="min-h-screen bg-background flex items-center justify-center">
        <Text className="text-white text-lg" style={{color: '#FFFFFF'}}>
          加载中...
        </Text>
      </View>
    )
  }

  const hourlyWeather = getHourlyWeather()
  const forecast10Days = get10DaysForecast()

  return (
    <View className="min-h-screen bg-background relative">
      <ScrollView scrollY className="min-h-screen">
        <View className="px-6 pt-6 pb-32">
          {/* 当前温度展示 - 完全透明融入背景，居中对齐 */}
          <View className="mb-6 flex flex-col items-center">
            {/* 城市名称 */}
            <Text className="text-2xl font-bold mb-4" style={{color: '#FFFFFF'}}>
              {locationDetail}
            </Text>

            {/* 当前温度 */}
            <Text className="text-8xl font-bold mb-4" style={{color: '#FFFFFF'}}>
              {weather1d.data.now.temp}°
            </Text>

            {/* 最高最低温度 - 竖排 */}
            <View className="flex items-center gap-4 mb-4">
              <View className="flex flex-col items-center">
                <Text className="text-base mb-1" style={{color: '#FFFFFF'}}>
                  最
                </Text>
                <Text className="text-base mb-1" style={{color: '#FFFFFF'}}>
                  高
                </Text>
                <Text className="text-3xl font-bold" style={{color: '#FFFFFF'}}>
                  {weather1d.data.day.temperature}°
                </Text>
              </View>
              <View className="flex flex-col items-center">
                <Text className="text-base mb-1" style={{color: '#FFFFFF'}}>
                  最
                </Text>
                <Text className="text-base mb-1" style={{color: '#FFFFFF'}}>
                  低
                </Text>
                <Text className="text-3xl font-bold" style={{color: '#FFFFFF'}}>
                  {weather1d.data.night.temperature}°
                </Text>
              </View>
            </View>

            {/* 天气描述 - 另起一行 */}
            <Text className="text-2xl" style={{color: '#FFFFFF'}}>
              {weather1d.data.now.weather}
            </Text>
          </View>

          {/* 空气质量卡片 */}
          <View className="bg-white/20 backdrop-blur-md rounded-3xl p-6 shadow-card mb-6">
            <View className="flex justify-between items-center">
              <View>
                <Text className="text-base mb-2" style={{color: '#FFFFFF'}}>
                  空气质量
                </Text>
                <View className="flex items-center gap-3">
                  <Text className="text-4xl font-bold" style={{color: '#FFFFFF'}}>
                    {weather1d.data.now.aqi}
                  </Text>
                  <Text className="text-xl" style={{color: '#FFFFFF'}}>
                    {getAQILevel(weather1d.data.now.aqi)}
                  </Text>
                </View>
              </View>
              <View className="i-mdi-air-filter text-6xl" style={{color: 'rgba(255, 255, 255, 0.6)'}} />
            </View>
          </View>

          {/* 今天的天气变化 - 每小时预报 */}
          <View className="bg-white/20 backdrop-blur-md rounded-3xl p-6 shadow-card mb-6">
            <Text className="text-lg font-bold mb-4" style={{color: '#FFFFFF'}}>
              今天的天气变化
            </Text>
            <ScrollView scrollX className="w-full">
              <View className="flex gap-6">
                {hourlyWeather.map((hour, index) => (
                  <View key={index} className="flex flex-col items-center gap-2 min-w-20">
                    <Text className="text-sm" style={{color: '#FFFFFF'}}>
                      {hour.time}
                    </Text>
                    <View className="i-mdi-weather-partly-cloudy text-3xl" style={{color: '#FFFFFF'}} />
                    <Text className="text-lg font-bold" style={{color: '#FFFFFF'}}>
                      {hour.temp}°
                    </Text>
                  </View>
                ))}
              </View>
            </ScrollView>
          </View>

          {/* 10天天气预报 */}
          <View className="bg-white/20 backdrop-blur-md rounded-3xl p-6 shadow-card mb-6">
            <Text className="text-lg font-bold mb-4" style={{color: '#FFFFFF'}}>
              10天天气预报
            </Text>
            <View className="space-y-4">
              {forecast10Days.map((day, index) => (
                <View key={index} className="flex justify-between items-center py-2">
                  <Text className="flex-1" style={{color: '#FFFFFF'}}>
                    {day.time}
                  </Text>
                  <View className="flex items-center gap-2 flex-1 justify-center">
                    <View className="i-mdi-weather-partly-cloudy text-2xl" style={{color: '#FFFFFF'}} />
                    <Text className="text-sm" style={{color: '#FFFFFF'}}>
                      {day.weather}
                    </Text>
                  </View>
                  <View className="flex items-center gap-3 flex-1 justify-end">
                    <Text style={{color: '#FFFFFF'}}>{day.temperature_min}°</Text>
                    <Text className="font-bold" style={{color: '#FFFFFF'}}>
                      {day.temperature_max}°
                    </Text>
                  </View>
                </View>
              ))}
            </View>
          </View>

          {/* AI助理建议卡片 */}
          {(aiAdvice || aiLoading) && (
            <View className="bg-white/20 backdrop-blur-md rounded-3xl p-6 shadow-card mb-6">
              <View className="flex items-center gap-2 mb-3">
                <View className="i-mdi-robot text-2xl" style={{color: '#FFFFFF'}} />
                <Text className="text-lg font-bold" style={{color: '#FFFFFF'}}>
                  AI助理建议
                </Text>
              </View>
              {aiLoading ? (
                <Text style={{color: 'rgba(255, 255, 255, 0.8)'}}>正在生成建议...</Text>
              ) : (
                <Text className="leading-relaxed" style={{color: 'rgba(255, 255, 255, 0.9)'}}>
                  {aiAdvice}
                </Text>
              )}
            </View>
          )}
        </View>
      </ScrollView>

      {/* 底部固定区域 */}
      <View className="absolute bottom-0 left-0 right-0 bg-transparent pb-8">
        {/* 底部按钮和城市切换指示器 */}
        <View className="flex justify-between items-center px-4">
          {/* 左侧按钮 */}
          <View
            className="w-14 h-14 rounded-full bg-white/20 backdrop-blur-md shadow-button flex items-center justify-center"
            onClick={() => Taro.navigateTo({url: '/pages/weather-detail/index'})}>
            <View className="i-mdi-chart-timeline-variant text-3xl" style={{color: '#FFFFFF'}} />
          </View>

          {/* 中间城市切换指示器 */}
          <View className="flex justify-center items-center gap-2">
            {favoriteCities.map((_, index) => (
              <View
                key={index}
                className="w-2 h-2 rounded-full"
                style={{backgroundColor: index === currentCityIndex ? '#FFFFFF' : 'rgba(255, 255, 255, 0.4)'}}
                onClick={() => switchCity(index)}
              />
            ))}
          </View>

          {/* 右侧按钮 */}
          <View
            className="w-14 h-14 rounded-full bg-white/20 backdrop-blur-md shadow-button flex items-center justify-center"
            onClick={() => Taro.navigateTo({url: '/pages/city-search/index'})}>
            <View className="i-mdi-map-marker-outline text-3xl" style={{color: '#FFFFFF'}} />
          </View>
        </View>
      </View>
    </View>
  )
}
