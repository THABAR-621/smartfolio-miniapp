/**
 * @file Taro application entry file
 */

import type React from 'react'
import type {PropsWithChildren} from 'react'
import {useEffect} from 'react'
import {useAuthStore} from './store/auth'

import './app.scss'

const App: React.FC = ({children}: PropsWithChildren<unknown>) => {
  const initialize = useAuthStore((state) => state.initialize)

  useEffect(() => {
    // 初始化认证状态
    initialize()
  }, [initialize])

  return children
}

export default App
