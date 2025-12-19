import {createChatDataHandler, sendChatStream} from 'miaoda-taro-utils/chatStream'
import type {ChatMessage} from '../db/types'

const APP_ID = process.env.TARO_APP_APP_ID || ''

// AI助理 - 生成天气建议
export function generateWeatherAdvice(
  weatherData: {
    temp: string
    weather: string
    aqi: string
    cityName: string
  },
  onUpdate: (content: string) => void,
  onComplete: () => void,
  onError: (error: Error) => void
): {abort: () => void} {
  const messages: ChatMessage[] = [
    {
      role: 'system',
      content:
        '你是天气通的智能AI助理。请根据具体天气情况给出针对性建议：晴天建议防晒；雨天建议带伞；温度低建议保暖；温度高建议防暑；空气质量差建议戴口罩减少外出。每次回复控制在4-5句话，总字数不超过40字。'
    },
    {
      role: 'user',
      content: `${weatherData.cityName}当前天气：${weatherData.weather}，温度${weatherData.temp}℃，空气质量指数${weatherData.aqi}。请根据这些具体情况给出今日出行建议。`
    }
  ]

  const handleData = createChatDataHandler(onUpdate)

  return sendChatStream({
    endpoint: 'https://api-integrations.appmiaoda.com/app-8cd2jaffrojl/api-2bk93oeO9NlE/v2/chat/completions',
    appId: APP_ID,
    messages,
    onUpdate: handleData,
    onComplete,
    onError
  })
}

// AI助理 - 气象灾害预警分析
export function analyzeWeatherAlert(
  alertData: {
    signalType: string
    signalLevel: string
    issueContent: string
    cityName: string
  },
  onUpdate: (content: string) => void,
  onComplete: () => void,
  onError: (error: Error) => void
): {abort: () => void} {
  const messages: ChatMessage[] = [
    {
      role: 'system',
      content:
        '你是天气通的智能AI助理，专门分析气象预警信息并给出安全建议。请用简洁、清晰的语言说明预警的影响和应对措施，每次回复控制在150字以内。'
    },
    {
      role: 'user',
      content: `${alertData.cityName}发布了${alertData.signalLevel}${alertData.signalType}预警：${alertData.issueContent}。请分析这个预警的影响并给出安全建议。`
    }
  ]

  const handleData = createChatDataHandler(onUpdate)

  return sendChatStream({
    endpoint: 'https://api-integrations.appmiaoda.com/app-8cd2jaffrojl/api-2bk93oeO9NlE/v2/chat/completions',
    appId: APP_ID,
    messages,
    onUpdate: handleData,
    onComplete,
    onError
  })
}

// AI助理 - 温度变化提醒
export function analyzeTempChange(
  tempData: {
    currentTemp: string
    maxTemp: string
    minTemp: string
    cityName: string
  },
  onUpdate: (content: string) => void,
  onComplete: () => void,
  onError: (error: Error) => void
): {abort: () => void} {
  const tempDiff = Math.abs(Number.parseFloat(tempData.maxTemp) - Number.parseFloat(tempData.minTemp))

  const messages: ChatMessage[] = [
    {
      role: 'system',
      content:
        '你是天气通的智能AI助理，专门提供温度变化相关的穿衣建议。请用温馨、贴心的语言给出建议，每次回复控制在80字以内。'
    },
    {
      role: 'user',
      content: `${tempData.cityName}今日温度${tempData.currentTemp}℃，最高${tempData.maxTemp}℃，最低${tempData.minTemp}℃，温差${tempDiff}℃。请给出穿衣建议。`
    }
  ]

  const handleData = createChatDataHandler(onUpdate)

  return sendChatStream({
    endpoint: 'https://api-integrations.appmiaoda.com/app-8cd2jaffrojl/api-2bk93oeO9NlE/v2/chat/completions',
    appId: APP_ID,
    messages,
    onUpdate: handleData,
    onComplete,
    onError
  })
}
