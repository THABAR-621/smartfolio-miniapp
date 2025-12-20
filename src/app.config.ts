const pages = [
  'pages/login/index',
  'pages/home/index',
  'pages/weather-detail/index',
  'pages/city-search/index',
  'pages/email-login/index',
  'pages/register/index',
  'pages/phone-login/index',
  'pages/phone-register/index',
  'pages/profile/index',
  'pages/api-test/index'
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
