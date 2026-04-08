<template>
  <section class="f-search-box" v-if="countdown">正在搜索环球卡 {{ countdown }}秒... </section>
</template>

<script setup>
import { ref, watch, onMounted, onBeforeUnmount } from 'vue'
import { showToast } from 'vant'
import JsBridge from '@/utils/JsBridge.js'
import api from '../api/index.js'
import { useRouter, useRoute } from 'vue-router'
const router = useRouter()
const route = useRoute()
const props = defineProps({
  maxScanDurationMs: {
    type: Number,
    default: 10000
  }
})

const emit = defineEmits(['update:show', 'confirm', 'scan-complete'])

const selectedDevice = ref('')
const deviceList = ref([])
const deviceMap = ref({})
const countdown = ref(0)
let countdownTimer = null

const registerCallbacks = () => {
  console.log('注册蓝牙回调')
  JsBridge.registerHandler('onBluetoothDeviceFound', (data, callback) => {
    try {
      const result = JSON.parse(data)
      const device = result.device
      const deviceName = device?.name || ''
      if (device && device.address && !deviceMap.value[device.address] && deviceName.startsWith('GlocalMeSIM')) {
        deviceMap.value[device.address] = device
        getCodeByBluetoothId(device)
      }
    } catch (e) {
      console.error('解析蓝牙设备数据失败:', e)
    }
    callback && callback('received')
  })

  JsBridge.registerHandler('onBluetoothScanComplete', (data, callback) => {
    try {
      const result = JSON.parse(data)
      console.log('扫描完成:', result)
      if (countdownTimer) {
        clearInterval(countdownTimer)
        countdownTimer = null
      }
      if (deviceList.value.length === 0) {
        emit('scan-complete', { success: false, devices: [] })
      } else {
        emit('scan-complete', { success: true, devices: deviceList.value })
      }
    } catch (e) {
      console.error('解析扫描完成数据失败:', e)
      if (countdownTimer) {
        clearInterval(countdownTimer)
        countdownTimer = null
      }
      emit('scan-complete', { success: false, devices: [] })
    }
    callback && callback('received')
  })
}

const startCountdown = () => {
  countdown.value = Math.floor(props.maxScanDurationMs / 1000)

  if (countdownTimer) {
    clearInterval(countdownTimer)
  }

  countdownTimer = setInterval(() => {
    if (countdown.value > 0) {
      countdown.value--
    } else {
      clearInterval(countdownTimer)
      countdownTimer = null
    }
  }, 1000)
}

const startScan = async () => {
  try {
    deviceList.value = []
    deviceMap.value = {}
    selectedDevice.value = ''

    startCountdown()

    JsBridge.callHandler('startBluetoothScan', { maxScanDurationMs: props.maxScanDurationMs }, (response) => {
      try {
        const result = JSON.parse(response)
        if (result.code !== 200) {
          if (countdownTimer) {
            clearInterval(countdownTimer)
            countdownTimer = null
          }
          showToast(result.msg || '启动蓝牙扫描失败')
        }
      } catch (e) {
        if (countdownTimer) {
          clearInterval(countdownTimer)
          countdownTimer = null
        }
        showToast('启动蓝牙扫描失败')
      }
    })
  } catch (e) {
    if (countdownTimer) {
      clearInterval(countdownTimer)
      countdownTimer = null
    }
    console.error('启动扫描失败:', e)
  }
}

const stopScan = () => {
  return new Promise((resolve) => {
    if (countdownTimer) {
      clearInterval(countdownTimer)
      countdownTimer = null
    }
    JsBridge.callHandler('stopBluetoothScan', null, (response) => {
      try {
        const result = JSON.parse(response)
        console.log('停止扫描:', result)
      } catch (e) {
        console.error('停止扫描失败:', e)
      }
      resolve()
    })
  })
}

const handleConfirm = () => {
  if (!selectedDevice.value) {
    showToast('请选择要绑定的设备')
    return
  }
  const device = deviceList.value.find(d => d.address === selectedDevice.value)
  if (device) {
    console.log(device)
  }
}

const getCodeByBluetoothId = (device) => {
  api.codeByBluetoothId({ bluetoothId: device.name || '' }).then(res => {
    device.code = res.data.code
    deviceList.value.push(device)
  }).catch(err => {
    deviceList.value.push(device)
  })
}

onMounted(() => {
  registerCallbacks()
  startScan()
})

onBeforeUnmount(() => {
  stopScan()
})

</script>

<style scoped lang="scss">
.f-search-box {
  text-align: center;
}
</style>
