import type {Session, User} from '@supabase/supabase-js'
import {create} from 'zustand'
import {supabase} from '../client/supabase'
import {getProfile} from '../db/api'
import type {Profile} from '../db/types'

interface AuthState {
  user: User | null
  session: Session | null
  profile: Profile | null
  loading: boolean
  initialized: boolean
  setUser: (user: User | null) => void
  setSession: (session: Session | null) => void
  setProfile: (profile: Profile | null) => void
  setLoading: (loading: boolean) => void
  setInitialized: (initialized: boolean) => void
  initialize: () => Promise<void>
  signOut: () => Promise<void>
}

export const useAuthStore = create<AuthState>((set, _get) => ({
  user: null,
  session: null,
  profile: null,
  loading: true,
  initialized: false,

  setUser: (user) => set({user}),
  setSession: (session) => set({session}),
  setProfile: (profile) => set({profile}),
  setLoading: (loading) => set({loading}),
  setInitialized: (initialized) => set({initialized}),

  initialize: async () => {
    try {
      set({loading: true})

      // 获取当前会话
      const {
        data: {session}
      } = await supabase.auth.getSession()

      if (session) {
        set({session, user: session.user})

        // 获取用户profile
        try {
          const profile = await getProfile(session.user.id)
          set({profile})
        } catch (error) {
          console.error('获取用户profile失败:', error)
        }
      }

      set({initialized: true, loading: false})
    } catch (error) {
      console.error('初始化认证状态失败:', error)
      set({initialized: true, loading: false})
    }
  },

  signOut: async () => {
    try {
      await supabase.auth.signOut()
      set({user: null, session: null, profile: null})
    } catch (error) {
      console.error('退出登录失败:', error)
      throw error
    }
  }
}))
