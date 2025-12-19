const pages = [
  'pages/home/index',
  'pages/login/index',
  'pages/weather-detail/index',
  'pages/city-search/index',
  'pages/email-login/index',
  'pages/phone-login/index'
]

export default {
  pages,
  window: {
    backgroundTextStyle: 'light' as const,
    navigationBarBackgroundColor: '#0080FF',
    navigationBarTitleText: '天气通',
    navigationBarTextStyle: 'white' as const
  },
  permission: {
    'scope.userLocation': {
      desc: '您的位置信息将用于获取当前位置的天气预报'
    }
  },
  requiredPrivateInfos: ['getLocation']
}
