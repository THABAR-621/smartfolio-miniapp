// 数据库类型定义

export interface Profile {
  id: string
  openid: string | null
  username: string | null
  nickname: string | null
  avatar_url: string | null
  created_at: string
  updated_at: string
}

export interface FavoriteCity {
  id: string
  user_id: string
  city_name: string
  area_code: string
  is_current_location: boolean
  sort_order: number
  created_at: string
}

// 天气API响应类型
export interface WeatherNow {
  temp: string
  weather: string
  weathercode: string
  WD: string
  WS: string
  SD: string
  aqi: string
  aqi_pm25: string
  date: string
  time: string
  cityname: string
}

export interface WeatherDay {
  time: string
  temperature_max: string
  temperature_min: string
  weather: string
  wind: string
  wind_pow: string
  day_weather_pic: string
  night_weather_pic: string
}

export interface Weather1DResponse {
  status: number
  msg: string
  desc: string
  data: {
    now: WeatherNow
    day: {
      time: string
      temperature: string
      weather: string
      weather_pic: string
      wind: string
      wind_pow: string
      sunUp: string
    }
    night: {
      time: string
      temperature: string
      weather: string
      weather_pic: string
      wind: string
      wind_pow: string
      sunDown: string
    }
    cityInfo: {
      areaCn: string
      areaCode: string
      cityCn: string
      provCn: string
    }
    lifeIndex?: {
      [key: string]: {
        state: string
        reply: string
      }
    }
  }
}

export interface Weather7DResponse {
  status: number
  msg: string
  desc: string
  data: {
    d8?: WeatherDay
    d9?: WeatherDay
    d10?: WeatherDay
    d11?: WeatherDay
    d12?: WeatherDay
    d13?: WeatherDay
    d14?: WeatherDay
    cityInfo: {
      areaCn: string
      areaCode: string
      cityCn: string
      provCn: string
    }
  }
}

export interface Weather15DResponse {
  status: number
  msg: string
  desc: string
  data: {
    d8?: WeatherDay
    d9?: WeatherDay
    d10?: WeatherDay
    d11?: WeatherDay
    d12?: WeatherDay
    d13?: WeatherDay
    d14?: WeatherDay
    d15?: WeatherDay
    cityInfo: {
      areaCn: string
      areaCode: string
      cityCn: string
      provCn: string
    }
  }
}

// AI对话消息类型
export interface ChatMessage {
  role: 'user' | 'assistant' | 'system'
  content: string
}
