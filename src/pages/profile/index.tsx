import {Button, Image, Input, Text, View} from '@tarojs/components'
import Taro from '@tarojs/taro'
import {useEffect, useState} from 'react'
import {supabase} from '../../client/supabase'

export default function Profile() {
  const [isGuestMode, setIsGuestMode] = useState(false)
  const [userInfo, setUserInfo] = useState<{nickname: string; avatar: string | null}>({
    nickname: '游客',
    avatar: null
  })
  const [editingNickname, setEditingNickname] = useState(false)
  const [newNickname, setNewNickname] = useState('')
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    const loadUserInfo = async () => {
      // 检查是否是游客模式
      const guestMode = Taro.getStorageSync('isGuestMode')
      if (guestMode) {
        setIsGuestMode(true)
        // 从本地存储加载游客信息
        const guestNickname = Taro.getStorageSync('guestNickname') || '游客'
        const guestAvatar = Taro.getStorageSync('guestAvatar') || null
        setUserInfo({nickname: guestNickname, avatar: guestAvatar})
        return
      }

      // 获取登录用户信息
      const {
        data: {session}
      } = await supabase.auth.getSession()
      if (session) {
        const {data: profile} = await supabase
          .from('profiles')
          .select('nickname, avatar')
          .eq('id', session.user.id)
          .single()
        if (profile) {
          setUserInfo({
            nickname: profile.nickname || '用户',
            avatar: profile.avatar
          })
        }
      }
    }

    loadUserInfo()
  }, [])

  // 选择头像
  const handleChooseAvatar = async () => {
    try {
      const res = await Taro.chooseImage({
        count: 1,
        sizeType: ['compressed'],
        sourceType: ['album', 'camera']
      })

      if (res.tempFilePaths && res.tempFilePaths.length > 0) {
        const avatarUrl = res.tempFilePaths[0]

        if (isGuestMode) {
          // 游客模式，保存到本地存储
          Taro.setStorageSync('guestAvatar', avatarUrl)
          setUserInfo({...userInfo, avatar: avatarUrl})
          Taro.showToast({
            title: '头像已更新',
            icon: 'success'
          })
        } else {
          // 登录用户，上传到服务器
          setLoading(true)
          const {
            data: {session}
          } = await supabase.auth.getSession()
          if (session) {
            const {error} = await supabase.from('profiles').update({avatar: avatarUrl}).eq('id', session.user.id)

            if (error) {
              Taro.showToast({
                title: '更新失败',
                icon: 'none'
              })
            } else {
              setUserInfo({...userInfo, avatar: avatarUrl})
              Taro.showToast({
                title: '头像已更新',
                icon: 'success'
              })
            }
          }
          setLoading(false)
        }
      }
    } catch (error) {
      console.error('选择头像失败:', error)
    }
  }

  // 开始编辑昵称
  const handleEditNickname = () => {
    setNewNickname(userInfo.nickname)
    setEditingNickname(true)
  }

  // 保存昵称
  const handleSaveNickname = async () => {
    if (!newNickname.trim()) {
      Taro.showToast({
        title: '昵称不能为空',
        icon: 'none'
      })
      return
    }

    try {
      setLoading(true)

      if (isGuestMode) {
        // 游客模式，保存到本地存储
        Taro.setStorageSync('guestNickname', newNickname)
        setUserInfo({...userInfo, nickname: newNickname})
        setEditingNickname(false)
        Taro.showToast({
          title: '昵称已更新',
          icon: 'success'
        })
      } else {
        // 登录用户，更新到服务器
        const {
          data: {session}
        } = await supabase.auth.getSession()
        if (session) {
          const {error} = await supabase.from('profiles').update({nickname: newNickname}).eq('id', session.user.id)

          if (error) {
            Taro.showToast({
              title: '更新失败',
              icon: 'none'
            })
          } else {
            setUserInfo({...userInfo, nickname: newNickname})
            setEditingNickname(false)
            Taro.showToast({
              title: '昵称已更新',
              icon: 'success'
            })
          }
        }
      }
    } catch (error) {
      console.error('保存昵称失败:', error)
      Taro.showToast({
        title: '保存失败',
        icon: 'none'
      })
    } finally {
      setLoading(false)
    }
  }

  // 退出登录
  const handleLogout = async () => {
    Taro.showModal({
      title: '提示',
      content: '确定要退出登录吗？',
      success: async (res) => {
        if (res.confirm) {
          try {
            if (isGuestMode) {
              // 清除游客模式标记
              Taro.removeStorageSync('isGuestMode')
              Taro.removeStorageSync('guestNickname')
              Taro.removeStorageSync('guestAvatar')
            } else {
              // 退出登录
              await supabase.auth.signOut()
            }

            Taro.showToast({
              title: '已退出登录',
              icon: 'success'
            })

            setTimeout(() => {
              Taro.reLaunch({url: '/pages/login/index'})
            }, 1000)
          } catch (error) {
            console.error('退出登录失败:', error)
            Taro.showToast({
              title: '退出失败',
              icon: 'none'
            })
          }
        }
      }
    })
  }

  return (
    <View className="min-h-screen bg-white">
      {/* 返回按钮 */}
      <View className="p-4 flex justify-start">
        <View
          className="w-10 h-10 rounded-full border border-border flex items-center justify-center"
          onClick={() => Taro.navigateBack()}>
          <View className="i-mdi-arrow-left text-2xl text-foreground" />
        </View>
      </View>

      {/* 头像区域 */}
      <View className="flex flex-col items-center mb-8">
        <View className="relative" onClick={handleChooseAvatar}>
          {userInfo.avatar ? (
            <Image src={userInfo.avatar} className="w-24 h-24 rounded-full" mode="aspectFill" />
          ) : (
            <View className="w-24 h-24 rounded-full bg-primary flex items-center justify-center">
              <View className="i-mdi-account text-6xl text-white" />
            </View>
          )}
          {/* 编辑图标 */}
          <View className="absolute bottom-0 right-0 w-8 h-8 rounded-full bg-primary flex items-center justify-center">
            <View className="i-mdi-camera text-lg text-white" />
          </View>
        </View>
        <Text className="text-sm text-muted-foreground mt-2">点击修改头像</Text>
      </View>

      {/* 昵称区域 */}
      <View className="px-6 mb-8">
        <View className="bg-background rounded-2xl p-4">
          <View className="flex items-center justify-between mb-2">
            <Text className="text-base text-foreground font-bold">昵称</Text>
            {!editingNickname && (
              <View className="flex items-center gap-1" onClick={handleEditNickname}>
                <View className="i-mdi-pencil text-lg text-primary" />
                <Text className="text-sm text-primary">编辑</Text>
              </View>
            )}
          </View>

          {editingNickname ? (
            <View className="flex items-center gap-2">
              <View className="flex-1 border border-border rounded-xl px-3 py-2">
                <Input
                  className="w-full text-foreground text-base"
                  style={{padding: 0, border: 'none', background: 'transparent'}}
                  value={newNickname}
                  onInput={(e) => setNewNickname(e.detail.value)}
                  placeholder="请输入昵称"
                  placeholderClass="text-muted-foreground"
                />
              </View>
              <Button
                className="bg-primary text-white px-4 py-2 rounded-xl text-sm break-keep border-0"
                size="mini"
                onClick={loading ? undefined : handleSaveNickname}>
                {loading ? '保存中...' : '保存'}
              </Button>
              <Button
                className="bg-background text-foreground px-4 py-2 rounded-xl text-sm break-keep border border-border"
                size="mini"
                onClick={() => setEditingNickname(false)}>
                取消
              </Button>
            </View>
          ) : (
            <Text className="text-lg text-foreground">{userInfo.nickname}</Text>
          )}
        </View>
      </View>

      {/* 账号类型 */}
      <View className="px-6 mb-8">
        <View className="bg-background rounded-2xl p-4">
          <Text className="text-base text-foreground font-bold mb-2">账号类型</Text>
          <Text className="text-lg text-foreground">{isGuestMode ? '游客模式' : '已登录'}</Text>
        </View>
      </View>

      {/* 退出登录按钮 */}
      <View className="px-6">
        <Button
          className="w-full bg-red-500 text-white py-4 rounded-full break-keep text-base border-0"
          size="default"
          onClick={handleLogout}>
          退出登录
        </Button>
      </View>
    </View>
  )
}
