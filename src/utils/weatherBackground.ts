// 天气背景图片映射
export const weatherBackgrounds = {
  sunny: 'https://miaoda-site-img.cdn.bcebos.com/images/baidu_image_search_b14fd906-c5a0-4683-865d-57c31409cc7f.jpg',
  cloudy: 'https://miaoda-site-img.cdn.bcebos.com/images/baidu_image_search_f4fb3d43-ecfb-45ee-b154-46c452f4075b.jpg',
  rainy: 'https://miaoda-site-img.cdn.bcebos.com/images/baidu_image_search_b3698f14-9531-4729-b65b-2efd8bd06b60.jpg',
  night: 'https://miaoda-site-img.cdn.bcebos.com/images/baidu_image_search_16911c8c-c31a-4a34-94fe-87dbcdd8c53f.jpg'
}

// 根据天气状况和时间获取背景图片
export function getWeatherBackground(weather: string, hour: number): string {
  // 判断是否为夜晚（18:00-6:00）
  if (hour >= 18 || hour < 6) {
    return weatherBackgrounds.night
  }

  // 根据天气状况返回对应背景
  const weatherLower = weather.toLowerCase()

  if (weatherLower.includes('晴')) {
    return weatherBackgrounds.sunny
  }

  if (weatherLower.includes('雨') || weatherLower.includes('雪') || weatherLower.includes('雷')) {
    return weatherBackgrounds.rainy
  }

  if (weatherLower.includes('云') || weatherLower.includes('阴')) {
    return weatherBackgrounds.cloudy
  }

  // 默认返回晴天背景
  return weatherBackgrounds.sunny
}

// 根据天气获取渐变背景类名
export function getWeatherGradient(weather: string, hour: number): string {
  // 判断是否为夜晚
  if (hour >= 18 || hour < 6) {
    return 'bg-gradient-night'
  }

  const weatherLower = weather.toLowerCase()

  if (weatherLower.includes('晴')) {
    return 'bg-gradient-sunny'
  }

  if (weatherLower.includes('雨') || weatherLower.includes('雪') || weatherLower.includes('雷')) {
    return 'bg-gradient-rainy'
  }

  if (weatherLower.includes('云') || weatherLower.includes('阴')) {
    return 'bg-gradient-cloudy'
  }

  return 'bg-gradient-sunny'
}
