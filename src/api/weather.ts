import Taro from '@tarojs/taro'
import type {Weather1DResponse, Weather7DResponse, Weather15DResponse} from '../db/types'
import {formatCityName} from '../utils/cityName'

const APP_ID = process.env.TARO_APP_APP_ID || ''

// 获取当日天气
export async function getWeather1D(params: {
  areaCn?: string
  areaCode?: string
  ip?: string
  lng?: string
  lat?: string
}): Promise<Weather1DResponse> {
  try {
    console.log('=== 开始请求当日天气 ===')
    console.log('原始请求参数:', params)

    // 格式化城市名称，去掉"市"、"省"等后缀
    const formattedParams = {
      ...params,
      areaCn: params.areaCn ? formatCityName(params.areaCn) : params.areaCn
    }

    console.log('格式化后的请求参数:', formattedParams)
    console.log('APP_ID:', APP_ID)

    const response = await Taro.request({
      url: 'https://api-integrations.appmiaoda.com/app-8cd2jaffrojl/api-bJ0Aaln8LR51/lundear/weather1d',
      method: 'POST',
      header: {
        'Content-Type': 'application/json',
        'X-App-Id': APP_ID
      },
      data: {
        ...formattedParams,
        needalarm: '1',
        needIndex: '1',
        needObserve: '0',
        need3hour: '0',
        need1hour: '0'
      }
    })

    console.log('响应状态码:', response.statusCode)
    console.log('响应数据:', response.data)

    if (response.statusCode !== 200) {
      throw new Error(`请求失败: ${response.statusCode}`)
    }

    const result = response.data as Weather1DResponse

    if (result.status === 999) {
      console.error('API返回错误999:', result.msg)
      throw new Error(result.msg || '天气API请求失败')
    }

    if (result.status !== 0) {
      console.error('API返回错误:', result.status, result.msg)
      throw new Error(result.msg || '获取天气数据失败')
    }

    console.log('=== 当日天气请求成功 ===')
    return result
  } catch (error) {
    console.error('获取当日天气失败:', error)
    if (error instanceof Error) {
      console.error('错误详情:', error.message)
      console.error('错误堆栈:', error.stack)
    }
    throw error
  }
}

// 获取未来7日天气
export async function getWeather7D(params: {
  areaCn?: string
  areaCode?: string
  lng?: string
  lat?: string
}): Promise<Weather7DResponse> {
  try {
    console.log('=== 开始请求7日天气 ===')
    console.log('原始请求参数:', params)

    // 格式化城市名称，去掉"市"、"省"等后缀
    const formattedParams = {
      ...params,
      areaCn: params.areaCn ? formatCityName(params.areaCn) : params.areaCn
    }

    console.log('格式化后的请求参数:', formattedParams)
    console.log('APP_ID:', APP_ID)

    const response = await Taro.request({
      url: 'https://api-integrations.appmiaoda.com/app-8cd2jaffrojl/api-Pq4DYJKyaROd/lundear/weather7d',
      method: 'POST',
      header: {
        'Content-Type': 'application/json',
        'X-App-Id': APP_ID
      },
      data: formattedParams
    })

    console.log('响应状态码:', response.statusCode)
    console.log('响应数据:', response.data)

    if (response.statusCode !== 200) {
      throw new Error(`请求失败: ${response.statusCode}`)
    }

    const result = response.data as Weather7DResponse

    if (result.status === 999) {
      console.error('API返回错误999:', result.msg)
      throw new Error(result.msg || '天气API请求失败')
    }

    if (result.status !== 0) {
      console.error('API返回错误:', result.status, result.msg)
      throw new Error(result.msg || '获取天气数据失败')
    }

    console.log('=== 7日天气请求成功 ===')
    return result
  } catch (error) {
    console.error('获取7日天气失败:', error)
    if (error instanceof Error) {
      console.error('错误详情:', error.message)
      console.error('错误堆栈:', error.stack)
    }
    throw error
  }
}

// 获取未来8-15日天气
export async function getWeather15D(params: {areaCn?: string; areaCode?: string}): Promise<Weather15DResponse> {
  try {
    console.log('=== 开始请求8-15日天气 ===')
    console.log('原始请求参数:', params)

    // 格式化城市名称，去掉"市"、"省"等后缀
    const formattedParams = {
      ...params,
      areaCn: params.areaCn ? formatCityName(params.areaCn) : params.areaCn
    }

    console.log('格式化后的请求参数:', formattedParams)
    console.log('APP_ID:', APP_ID)

    const response = await Taro.request({
      url: 'https://api-integrations.appmiaoda.com/app-8cd2jaffrojl/api-Pq4DYJKyaROd/lundear/weather15d',
      method: 'POST',
      header: {
        'Content-Type': 'application/json',
        'X-App-Id': APP_ID
      },
      data: formattedParams
    })

    console.log('响应状态码:', response.statusCode)
    console.log('响应数据:', response.data)

    if (response.statusCode !== 200) {
      throw new Error(`请求失败: ${response.statusCode}`)
    }

    const result = response.data as Weather15DResponse

    if (result.status === 999) {
      console.error('API返回错误999:', result.msg)
      throw new Error(result.msg || '天气API请求失败')
    }

    if (result.status !== 0) {
      console.error('API返回错误:', result.status, result.msg)
      throw new Error(result.msg || '获取天气数据失败')
    }

    console.log('=== 8-15日天气请求成功 ===')
    return result
  } catch (error) {
    console.error('获取8-15日天气失败:', error)
    if (error instanceof Error) {
      console.error('错误详情:', error.message)
      console.error('错误堆栈:', error.stack)
    }
    throw error
  }
}

// 获取完整的15天天气预报
export async function getWeatherFull15D(params: {
  areaCn?: string
  areaCode?: string
}): Promise<{weather1d: Weather1DResponse; weather7d: Weather7DResponse; weather15d: Weather15DResponse}> {
  try {
    const [weather1d, weather7d, weather15d] = await Promise.all([
      getWeather1D(params),
      getWeather7D(params),
      getWeather15D(params)
    ])

    return {weather1d, weather7d, weather15d}
  } catch (error) {
    console.error('获取完整15天天气失败:', error)
    throw error
  }
}
