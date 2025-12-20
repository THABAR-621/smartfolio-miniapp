/**
 * 天气图标映射工具
 * 将API返回的天气图标代码转换为Material Design Icons类名
 */

/**
 * 天气图标代码映射表
 * API返回的weather_pic格式：d00-d15（白天）、n00-n15（夜晚）
 */
const weatherIconMap: Record<string, string> = {
  // 晴天
  d00: 'i-mdi-weather-sunny',
  n00: 'i-mdi-weather-night',

  // 多云
  d01: 'i-mdi-weather-partly-cloudy',
  n01: 'i-mdi-weather-night-partly-cloudy',

  // 阴天
  d02: 'i-mdi-weather-cloudy',
  n02: 'i-mdi-weather-cloudy',

  // 阵雨
  d03: 'i-mdi-weather-pouring',
  n03: 'i-mdi-weather-pouring',

  // 雷阵雨
  d04: 'i-mdi-weather-lightning-rainy',
  n04: 'i-mdi-weather-lightning-rainy',

  // 雨夹雪
  d05: 'i-mdi-weather-snowy-rainy',
  n05: 'i-mdi-weather-snowy-rainy',

  // 雨
  d06: 'i-mdi-weather-rainy',
  n06: 'i-mdi-weather-rainy',

  // 雪
  d07: 'i-mdi-weather-snowy',
  n07: 'i-mdi-weather-snowy',

  // 雾
  d08: 'i-mdi-weather-fog',
  n08: 'i-mdi-weather-fog',

  // 冻雨
  d09: 'i-mdi-weather-hail',
  n09: 'i-mdi-weather-hail',

  // 沙尘暴
  d10: 'i-mdi-weather-dust',
  n10: 'i-mdi-weather-dust',

  // 浮尘
  d11: 'i-mdi-weather-dust',
  n11: 'i-mdi-weather-dust',

  // 霾
  d12: 'i-mdi-weather-hazy',
  n12: 'i-mdi-weather-hazy',

  // 大风
  d13: 'i-mdi-weather-windy',
  n13: 'i-mdi-weather-windy',

  // 飓风
  d14: 'i-mdi-weather-hurricane',
  n14: 'i-mdi-weather-hurricane',

  // 龙卷风
  d15: 'i-mdi-weather-tornado',
  n15: 'i-mdi-weather-tornado'
}

/**
 * 根据天气图标代码获取对应的MDI图标类名
 *
 * @param weatherCode 天气图标代码（如"d00"、"n01"）
 * @returns MDI图标类名（如"i-mdi-weather-sunny"）
 *
 * @example
 * getWeatherIcon('d00') // 'i-mdi-weather-sunny'
 * getWeatherIcon('n00') // 'i-mdi-weather-night'
 * getWeatherIcon('d01') // 'i-mdi-weather-partly-cloudy'
 */
export function getWeatherIcon(weatherCode: string): string {
  if (!weatherCode) {
    return 'i-mdi-weather-cloudy' // 默认图标
  }

  // 去掉可能的文件扩展名
  const code = weatherCode.replace(/\.(png|jpg|jpeg|gif|svg)$/i, '')

  return weatherIconMap[code] || 'i-mdi-weather-cloudy'
}

/**
 * 根据天气描述获取对应的MDI图标类名
 * 用于没有weather_pic字段的情况
 *
 * @param weatherDesc 天气描述（如"晴"、"多云"、"雨"）
 * @returns MDI图标类名
 *
 * @example
 * getWeatherIconByDesc('晴') // 'i-mdi-weather-sunny'
 * getWeatherIconByDesc('多云') // 'i-mdi-weather-partly-cloudy'
 * getWeatherIconByDesc('雨') // 'i-mdi-weather-rainy'
 */
export function getWeatherIconByDesc(weatherDesc: string): string {
  if (!weatherDesc) {
    return 'i-mdi-weather-cloudy'
  }

  // 根据天气描述关键词匹配图标
  if (weatherDesc.includes('晴')) {
    return 'i-mdi-weather-sunny'
  }
  if (weatherDesc.includes('多云')) {
    return 'i-mdi-weather-partly-cloudy'
  }
  if (weatherDesc.includes('阴')) {
    return 'i-mdi-weather-cloudy'
  }
  if (weatherDesc.includes('雷')) {
    return 'i-mdi-weather-lightning-rainy'
  }
  if (weatherDesc.includes('雪')) {
    if (weatherDesc.includes('雨')) {
      return 'i-mdi-weather-snowy-rainy'
    }
    return 'i-mdi-weather-snowy'
  }
  if (weatherDesc.includes('雨')) {
    if (weatherDesc.includes('阵')) {
      return 'i-mdi-weather-pouring'
    }
    return 'i-mdi-weather-rainy'
  }
  if (weatherDesc.includes('雾') || weatherDesc.includes('霾')) {
    return 'i-mdi-weather-fog'
  }
  if (weatherDesc.includes('风')) {
    return 'i-mdi-weather-windy'
  }
  if (weatherDesc.includes('沙') || weatherDesc.includes('尘')) {
    return 'i-mdi-weather-dust'
  }

  return 'i-mdi-weather-cloudy'
}

/**
 * 获取天气图标的颜色类名
 * 根据天气类型返回合适的颜色
 *
 * @param weatherCode 天气图标代码或天气描述
 * @returns Tailwind颜色类名
 *
 * @example
 * getWeatherIconColor('d00') // 'text-yellow-500'
 * getWeatherIconColor('d06') // 'text-blue-500'
 */
export function getWeatherIconColor(weatherCode: string): string {
  if (!weatherCode) {
    return 'text-foreground'
  }

  const code = weatherCode.toLowerCase()

  // 晴天 - 黄色
  if (code.includes('00') || code.includes('晴')) {
    return 'text-yellow-500'
  }

  // 多云 - 灰色
  if (code.includes('01') || code.includes('多云')) {
    return 'text-gray-400'
  }

  // 阴天 - 深灰色
  if (code.includes('02') || code.includes('阴')) {
    return 'text-gray-500'
  }

  // 雨 - 蓝色
  if (
    code.includes('03') ||
    code.includes('04') ||
    code.includes('05') ||
    code.includes('06') ||
    code.includes('09') ||
    code.includes('雨')
  ) {
    return 'text-blue-500'
  }

  // 雪 - 浅蓝色
  if (code.includes('07') || code.includes('雪')) {
    return 'text-cyan-400'
  }

  // 雾/霾 - 灰色
  if (code.includes('08') || code.includes('12') || code.includes('雾') || code.includes('霾')) {
    return 'text-gray-400'
  }

  // 沙尘 - 棕色
  if (code.includes('10') || code.includes('11') || code.includes('沙') || code.includes('尘')) {
    return 'text-amber-600'
  }

  // 风 - 青色
  if (code.includes('13') || code.includes('14') || code.includes('15') || code.includes('风')) {
    return 'text-teal-500'
  }

  return 'text-foreground'
}
