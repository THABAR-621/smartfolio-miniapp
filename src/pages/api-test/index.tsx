import {Button, ScrollView, Text, View} from '@tarojs/components'
import Taro from '@tarojs/taro'
import {useState} from 'react'
import {getWeather1D, getWeather7D, getWeather15D} from '../../api/weather'

export default function ApiTest() {
  const [testResult, setTestResult] = useState<string>('')
  const [testing, setTesting] = useState(false)

  // 测试当日天气API
  const testWeather1D = async () => {
    setTesting(true)
    setTestResult('正在测试当日天气API...\n')

    try {
      const result = await getWeather1D({areaCn: '北京市'})
      setTestResult((prev) => `${prev}\n✅ 当日天气API测试成功！\n${JSON.stringify(result, null, 2)}`)
      Taro.showToast({title: '测试成功', icon: 'success'})
    } catch (error) {
      const errorMsg = error instanceof Error ? error.message : String(error)
      setTestResult((prev) => `${prev}\n❌ 当日天气API测试失败：${errorMsg}`)
      Taro.showToast({title: '测试失败', icon: 'none'})
    } finally {
      setTesting(false)
    }
  }

  // 测试7日天气API
  const testWeather7D = async () => {
    setTesting(true)
    setTestResult('正在测试7日天气API...\n')

    try {
      const result = await getWeather7D({areaCn: '北京市'})
      setTestResult((prev) => `${prev}\n✅ 7日天气API测试成功！\n${JSON.stringify(result, null, 2)}`)
      Taro.showToast({title: '测试成功', icon: 'success'})
    } catch (error) {
      const errorMsg = error instanceof Error ? error.message : String(error)
      setTestResult((prev) => `${prev}\n❌ 7日天气API测试失败：${errorMsg}`)
      Taro.showToast({title: '测试失败', icon: 'none'})
    } finally {
      setTesting(false)
    }
  }

  // 测试8-15日天气API
  const testWeather15D = async () => {
    setTesting(true)
    setTestResult('正在测试8-15日天气API...\n')

    try {
      const result = await getWeather15D({areaCn: '北京市'})
      setTestResult((prev) => `${prev}\n✅ 8-15日天气API测试成功！\n${JSON.stringify(result, null, 2)}`)
      Taro.showToast({title: '测试成功', icon: 'success'})
    } catch (error) {
      const errorMsg = error instanceof Error ? error.message : String(error)
      setTestResult((prev) => `${prev}\n❌ 8-15日天气API测试失败：${errorMsg}`)
      Taro.showToast({title: '测试失败', icon: 'none'})
    } finally {
      setTesting(false)
    }
  }

  // 测试所有API
  const testAllApis = async () => {
    setTesting(true)
    setTestResult('正在测试所有天气API...\n\n')

    // 测试当日天气
    try {
      setTestResult((prev) => `${prev}1. 测试当日天气API...\n`)
      const _result1d = await getWeather1D({areaCn: '北京市'})
      setTestResult((prev) => `${prev}✅ 当日天气API成功\n\n`)
    } catch (error) {
      const errorMsg = error instanceof Error ? error.message : String(error)
      setTestResult((prev) => `${prev}❌ 当日天气API失败：${errorMsg}\n\n`)
    }

    // 测试7日天气
    try {
      setTestResult((prev) => `${prev}2. 测试7日天气API...\n`)
      const _result7d = await getWeather7D({areaCn: '北京市'})
      setTestResult((prev) => `${prev}✅ 7日天气API成功\n\n`)
    } catch (error) {
      const errorMsg = error instanceof Error ? error.message : String(error)
      setTestResult((prev) => `${prev}❌ 7日天气API失败：${errorMsg}\n\n`)
    }

    // 测试8-15日天气
    try {
      setTestResult((prev) => `${prev}3. 测试8-15日天气API...\n`)
      const _result15d = await getWeather15D({areaCn: '北京市'})
      setTestResult((prev) => `${prev}✅ 8-15日天气API成功\n\n`)
    } catch (error) {
      const errorMsg = error instanceof Error ? error.message : String(error)
      setTestResult((prev) => `${prev}❌ 8-15日天气API失败：${errorMsg}\n\n`)
    }

    setTestResult((prev) => `${prev}=== 测试完成 ===`)
    setTesting(false)
  }

  return (
    <View className="min-h-screen bg-background p-6">
      {/* 标题 */}
      <View className="mb-6">
        <Text className="text-3xl font-bold text-foreground mb-2">API测试工具</Text>
        <Text className="text-base text-muted-foreground">测试天气API是否正常工作</Text>
      </View>

      {/* 测试按钮 */}
      <View className="space-y-3 mb-6">
        <Button
          className="w-full bg-primary text-white py-4 rounded-xl break-keep text-base"
          size="default"
          onClick={testing ? undefined : testWeather1D}>
          {testing ? '测试中...' : '测试当日天气API'}
        </Button>

        <Button
          className="w-full bg-primary text-white py-4 rounded-xl break-keep text-base"
          size="default"
          onClick={testing ? undefined : testWeather7D}>
          {testing ? '测试中...' : '测试7日天气API'}
        </Button>

        <Button
          className="w-full bg-primary text-white py-4 rounded-xl break-keep text-base"
          size="default"
          onClick={testing ? undefined : testWeather15D}>
          {testing ? '测试中...' : '测试8-15日天气API'}
        </Button>

        <Button
          className="w-full bg-secondary text-white py-4 rounded-xl break-keep text-base"
          size="default"
          onClick={testing ? undefined : testAllApis}>
          {testing ? '测试中...' : '测试所有API'}
        </Button>

        <Button
          className="w-full bg-muted text-foreground py-4 rounded-xl break-keep text-base"
          size="default"
          onClick={() => setTestResult('')}>
          清除结果
        </Button>

        <Button
          className="w-full bg-card text-foreground py-4 rounded-xl break-keep text-base border border-border"
          size="default"
          onClick={() => Taro.navigateBack()}>
          返回
        </Button>
      </View>

      {/* 测试结果 */}
      {testResult && (
        <View className="bg-card rounded-xl p-4 shadow-card">
          <Text className="text-sm font-bold text-foreground mb-2">测试结果：</Text>
          <ScrollView scrollY style={{height: '400px'}}>
            <Text className="text-xs text-foreground whitespace-pre-wrap font-mono">{testResult}</Text>
          </ScrollView>
        </View>
      )}

      {/* 说明 */}
      <View className="mt-6 bg-yellow-50 rounded-xl p-4">
        <Text className="text-sm text-yellow-800 font-bold mb-2">使用说明：</Text>
        <Text className="text-xs text-yellow-700">
          1. 点击对应按钮测试单个API{'\n'}
          2. 点击"测试所有API"一次性测试所有接口{'\n'}
          3. 查看控制台日志了解详细的请求和响应信息{'\n'}
          4. 如果测试失败，请检查网络连接和APP_ID配置
        </Text>
      </View>
    </View>
  )
}
