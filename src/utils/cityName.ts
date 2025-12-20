/**
 * 城市名称处理工具函数
 */

/**
 * 格式化城市名称，去掉"市"、"省"、"自治区"等后缀
 * API需要的是城市名称，不需要行政区划后缀
 *
 * @param cityName 原始城市名称
 * @returns 格式化后的城市名称
 *
 * @example
 * formatCityName('北京市') // '北京'
 * formatCityName('上海市') // '上海'
 * formatCityName('广东省') // '广东'
 * formatCityName('内蒙古自治区') // '内蒙古'
 * formatCityName('朝阳区') // '朝阳区' (保留区)
 */
export function formatCityName(cityName: string): string {
  if (!cityName) return ''

  // 去掉常见的行政区划后缀
  return cityName
    .replace(/市$/, '') // 去掉"市"
    .replace(/省$/, '') // 去掉"省"
    .replace(/自治区$/, '') // 去掉"自治区"
    .trim()
}

/**
 * 格式化城市名称用于显示
 * 保留完整的城市名称用于UI显示
 *
 * @param cityName 原始城市名称
 * @returns 用于显示的城市名称
 */
export function formatCityNameForDisplay(cityName: string): string {
  if (!cityName) return ''
  return cityName.trim()
}

/**
 * 检查城市名称是否有效
 *
 * @param cityName 城市名称
 * @returns 是否有效
 */
export function isValidCityName(cityName: string): boolean {
  if (!cityName || typeof cityName !== 'string') return false
  return cityName.trim().length > 0
}
