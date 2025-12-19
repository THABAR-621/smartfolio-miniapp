import {supabase} from '../client/supabase'
import type {FavoriteCity, Profile} from './types'

// 获取用户profile
export async function getProfile(userId: string): Promise<Profile | null> {
  const {data, error} = await supabase.from('profiles').select('*').eq('id', userId)

  if (error) {
    console.error('获取用户profile失败:', error)
    throw error
  }

  return data && data.length > 0 ? data[0] : null
}

// 更新用户profile
export async function updateProfile(userId: string, updates: Partial<Profile>): Promise<Profile> {
  const {data, error} = await supabase.from('profiles').update(updates).eq('id', userId).select().single()

  if (error) {
    console.error('更新用户profile失败:', error)
    throw error
  }

  return data
}

// 获取用户收藏的城市列表
export async function getFavoriteCities(userId: string): Promise<FavoriteCity[]> {
  const {data, error} = await supabase
    .from('favorite_cities')
    .select('*')
    .eq('user_id', userId)
    .order('sort_order', {ascending: true})

  if (error) {
    console.error('获取收藏城市失败:', error)
    throw error
  }

  return data || []
}

// 添加收藏城市
export async function addFavoriteCity(
  userId: string,
  cityName: string,
  areaCode: string,
  isCurrentLocation = false
): Promise<FavoriteCity> {
  // 获取当前最大的sort_order
  const {data: existingCities} = await supabase
    .from('favorite_cities')
    .select('sort_order')
    .eq('user_id', userId)
    .order('sort_order', {ascending: false})
    .limit(1)

  const maxSortOrder = existingCities && existingCities.length > 0 ? existingCities[0].sort_order : -1

  const {data, error} = await supabase
    .from('favorite_cities')
    .insert({
      user_id: userId,
      city_name: cityName,
      area_code: areaCode,
      is_current_location: isCurrentLocation,
      sort_order: maxSortOrder + 1
    })
    .select()
    .single()

  if (error) {
    console.error('添加收藏城市失败:', error)
    throw error
  }

  return data
}

// 删除收藏城市
export async function removeFavoriteCity(cityId: string): Promise<void> {
  const {error} = await supabase.from('favorite_cities').delete().eq('id', cityId)

  if (error) {
    console.error('删除收藏城市失败:', error)
    throw error
  }
}

// 更新城市排序
export async function updateCitySortOrder(cityId: string, sortOrder: number): Promise<void> {
  const {error} = await supabase.from('favorite_cities').update({sort_order: sortOrder}).eq('id', cityId)

  if (error) {
    console.error('更新城市排序失败:', error)
    throw error
  }
}

// 设置当前位置城市
export async function setCurrentLocationCity(userId: string, cityId: string): Promise<void> {
  // 先清除所有城市的当前位置标记
  await supabase.from('favorite_cities').update({is_current_location: false}).eq('user_id', userId)

  // 设置新的当前位置城市
  const {error} = await supabase.from('favorite_cities').update({is_current_location: true}).eq('id', cityId)

  if (error) {
    console.error('设置当前位置城市失败:', error)
    throw error
  }
}
