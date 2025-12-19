import {Input, ScrollView, Text, View} from '@tarojs/components'
import Taro from '@tarojs/taro'
import {useCallback, useState} from 'react'
import {useWeatherStore} from '../../store/weather'

// 热门城市列表
const HOT_CITIES = [
  {name: '北京', code: '110000'},
  {name: '上海', code: '310000'},
  {name: '广州', code: '440100'},
  {name: '深圳', code: '440300'},
  {name: '杭州', code: '330100'},
  {name: '成都', code: '510100'},
  {name: '重庆', code: '500000'},
  {name: '西安', code: '610100'},
  {name: '武汉', code: '420100'},
  {name: '南京', code: '320100'},
  {name: '天津', code: '120000'},
  {name: '苏州', code: '320500'}
]

// 所有城市列表（简化版，实际应该从API获取）
const ALL_CITIES = [
  ...HOT_CITIES,
  {name: '长沙', code: '430100'},
  {name: '郑州', code: '410100'},
  {name: '济南', code: '370100'},
  {name: '青岛', code: '370200'},
  {name: '大连', code: '210200'},
  {name: '宁波', code: '330200'},
  {name: '厦门', code: '350200'},
  {name: '福州', code: '350100'},
  {name: '沈阳', code: '210100'},
  {name: '哈尔滨', code: '230100'},
  {name: '长春', code: '220100'},
  {name: '石家庄', code: '130100'},
  {name: '合肥', code: '340100'},
  {name: '南昌', code: '360100'},
  {name: '昆明', code: '530100'},
  {name: '贵阳', code: '520100'},
  {name: '太原', code: '140100'},
  {name: '兰州', code: '620100'},
  {name: '银川', code: '640100'},
  {name: '西宁', code: '630100'},
  {name: '乌鲁木齐', code: '650100'},
  {name: '拉萨', code: '540100'},
  {name: '呼和浩特', code: '150100'},
  {name: '南宁', code: '450100'},
  {name: '海口', code: '460100'},
  {name: '三亚', code: '460200'}
]

export default function CitySearch() {
  const {setCurrentCity, clearWeather} = useWeatherStore()
  const [searchText, setSearchText] = useState('')
  const [filteredCities, setFilteredCities] = useState(ALL_CITIES)

  // 搜索城市
  const handleSearch = useCallback((text: string) => {
    setSearchText(text)
    if (text.trim()) {
      const filtered = ALL_CITIES.filter((city) => city.name.toLowerCase().includes(text.toLowerCase()))
      setFilteredCities(filtered)
    } else {
      setFilteredCities(ALL_CITIES)
    }
  }, [])

  // 选择城市
  const handleSelectCity = useCallback(
    (cityName: string, cityCode: string) => {
      setCurrentCity(cityName, cityCode)
      clearWeather()
      Taro.showToast({
        title: `已切换到${cityName}`,
        icon: 'success'
      })
      setTimeout(() => {
        Taro.navigateBack()
      }, 500)
    },
    [setCurrentCity, clearWeather]
  )

  // 获取当前位置
  const handleGetLocation = useCallback(async () => {
    try {
      const type = Taro.getEnv() === Taro.ENV_TYPE.WEB ? 'wgs84' : 'gcj02'
      const _location = await Taro.getLocation({type})

      // 这里应该调用逆地理编码API获取城市名称
      // 暂时使用默认提示
      Taro.showToast({
        title: '已获取当前位置',
        icon: 'success'
      })

      clearWeather()
      setTimeout(() => {
        Taro.navigateBack()
      }, 500)
    } catch (error) {
      console.error('获取位置失败:', error)
      Taro.showToast({
        title: '获取位置失败，请授权位置权限',
        icon: 'none'
      })
    }
  }, [clearWeather])

  return (
    <View className="min-h-screen bg-background">
      <View className="p-6">
        {/* 顶部搜索框和返回按钮 */}
        <View className="flex items-center gap-3 mb-6">
          <View
            className="w-10 h-10 rounded-full bg-card shadow-card flex items-center justify-center"
            onClick={() => Taro.navigateBack()}>
            <View className="i-mdi-arrow-left text-2xl text-foreground" />
          </View>
          <View className="flex-1 bg-card rounded-2xl p-4 shadow-card">
            <View className="flex items-center gap-3">
              <View className="i-mdi-magnify text-2xl text-muted-foreground" />
              <Input
                className="flex-1 text-foreground"
                type="text"
                placeholder="搜索城市"
                value={searchText}
                onInput={(e) => handleSearch(e.detail.value)}
              />
            </View>
          </View>
        </View>

        {/* 当前位置按钮 */}
        <View
          className="bg-primary rounded-2xl p-4 shadow-button mb-6 flex items-center justify-center gap-2"
          onClick={handleGetLocation}>
          <View className="i-mdi-crosshairs-gps text-2xl text-white" />
          <Text className="text-lg font-bold text-white">使用当前位置</Text>
        </View>

        {/* 热门城市 */}
        {!searchText && (
          <View className="mb-6">
            <Text className="text-lg font-bold text-foreground mb-4">热门城市</Text>
            <View className="flex flex-wrap gap-3">
              {HOT_CITIES.map((city) => (
                <View
                  key={city.code}
                  className="bg-card rounded-xl px-6 py-3 shadow-card"
                  onClick={() => handleSelectCity(city.name, city.code)}>
                  <Text className="text-base text-foreground">{city.name}</Text>
                </View>
              ))}
            </View>
          </View>
        )}

        {/* 城市列表 */}
        <View>
          <Text className="text-lg font-bold text-foreground mb-4">{searchText ? '搜索结果' : '所有城市'}</Text>
          <ScrollView scrollY className="max-h-96">
            <View className="space-y-2">
              {filteredCities.length > 0 ? (
                filteredCities.map((city) => (
                  <View
                    key={city.code}
                    className="bg-card rounded-xl p-4 shadow-card flex justify-between items-center"
                    onClick={() => handleSelectCity(city.name, city.code)}>
                    <Text className="text-base text-foreground">{city.name}</Text>
                    <View className="i-mdi-chevron-right text-xl text-muted-foreground" />
                  </View>
                ))
              ) : (
                <View className="text-center py-8">
                  <Text className="text-muted-foreground">未找到相关城市</Text>
                </View>
              )}
            </View>
          </ScrollView>
        </View>
      </View>
    </View>
  )
}
