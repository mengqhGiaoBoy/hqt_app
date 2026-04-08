<template>
  <van-popup v-model:show="visible" position="bottom" round closeable :close-on-click-overlay="false"
    :style="{ height: '60%', 'box-sizing': 'border-box', 'padding-top': '40px' }" @close="handleClose">
    <div class="bluetooth-search">
      <h3 class="title">环球卡列表</h3>

      <div class="search-status" v-if="isSearching">
        <van-loading size="24px">正在搜索环球卡 {{ countdown }}秒... </van-loading>
      </div>

      <div class="device-list">
        <div class="empty-tip" v-if="deviceList.length === 0 && !isSearching">
          <p>暂未搜索到环球卡</p>
          <van-button size="small" type="primary" @click="startScan">重新搜索</van-button>
        </div>

        <van-radio-group v-if="deviceList.length" v-model="selectedDevice">
          <van-cell-group inset>
            <van-cell v-for="device in deviceList" :key="device.address" clickable @click="selectedDevice = device.address">
              <template #title>
                <div class="device-info">
                  <span class="device-name">{{ device.code || '--' }}</span>
                  <span class="device-id">{{ device.name }}</span>
                </div>
              </template>
              <template #right-icon>
                <van-radio :name="device.address" />
              </template>
            </van-cell>
          </van-cell-group>
        </van-radio-group>
      </div>

      <div class="footer-btn">
        <van-button round block type="warning" plain @click="pageJump('/cardBind')">
          手动绑定
        </van-button>
        <van-button round block type="primary" :disabled="!selectedDevice" @click="handleConfirm">
          确定绑定
        </van-button>
      </div>
    </div>
  </van-popup>
</template>

<script setup>
import { ref, watch, onMounted, onBeforeUnmount } from 'vue'
import { showToast } from 'vant'
import JsBridge from '@/utils/JsBridge.js'
import api from '../views/home/api.js'
import { useRouter, useRoute } from 'vue-router'
const router = useRouter()
const route = useRoute()
const props = defineProps({
  show: {
    type: Boolean,
    default: false
  },
  maxScanDurationMs: {
    type: Number,
    default: 10000
  }
})

const emit = defineEmits(['update:show', 'confirm'])

const visible = ref(false)
const selectedDevice = ref('')
const isSearching = ref(false)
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
      isSearching.value = false
      if (countdownTimer) {
        clearInterval(countdownTimer)
        countdownTimer = null
      }
      if (result.deviceCount === 0) {
        showToast('未搜索到蓝牙设备')
      }
    } catch (e) {
      console.error('解析扫描完成数据失败:', e)
      isSearching.value = false
      if (countdownTimer) {
        clearInterval(countdownTimer)
        countdownTimer = null
      }
    }
    callback && callback('received')
  })
}

const checkPermissions = () => {
  return new Promise((resolve, reject) => {
    JsBridge.callHandler('checkBluetoothPermissions', null, (response) => {
      try {
        const result = JSON.parse(response)
        if (result.code === 200 && result.data.hasPermissions) {
          resolve(true)
        } else {
          showToast('蓝牙权限不足，请先申请权限')
          reject(new Error('蓝牙权限不足'))
        }
      } catch (e) {
        showToast('检查蓝牙权限失败')
        reject(e)
      }
    })
  })
}

const checkBluetoothEnabled = () => {
  return new Promise((resolve, reject) => {
    JsBridge.callHandler('isBluetoothEnabled', {}, (response) => {
      try {
        const result = JSON.parse(response)
        if (result.code === 200 && result.data.enabled) {
          resolve(true)
        } else {
          showToast('蓝牙未开启，请先开启蓝牙')
          reject(new Error('蓝牙未开启'))
        }
      } catch (e) {
        showToast('检查蓝牙状态失败')
        reject(e)
      }
    })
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
    await checkPermissions()
    await checkBluetoothEnabled()

    deviceList.value = []
    deviceMap.value = {}
    selectedDevice.value = ''
    isSearching.value = true

    startCountdown()

    JsBridge.callHandler('startBluetoothScan', { maxScanDurationMs: props.maxScanDurationMs }, (response) => {
      try {
        const result = JSON.parse(response)
        if (result.code !== 200) {
          isSearching.value = false
          if (countdownTimer) {
            clearInterval(countdownTimer)
            countdownTimer = null
          }
          showToast(result.msg || '启动蓝牙扫描失败')
        }
      } catch (e) {
        isSearching.value = false
        if (countdownTimer) {
          clearInterval(countdownTimer)
          countdownTimer = null
        }
        showToast('启动蓝牙扫描失败')
      }
    })
  } catch (e) {
    isSearching.value = false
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
    emit('confirm', device)
    visible.value = false
  }
}

const handleClose = () => {
  if (isSearching.value) {
    stopScan()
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

const pageJump = (path) => {
  visible.value = false
  router.push(path)
}

watch(() => props.show, (val) => {
  visible.value = val
  if (val) {
    selectedDevice.value = ''
    deviceList.value = []
    deviceMap.value = {}
    registerCallbacks()
    startScan()
  }
})

watch(visible, (val) => {
  emit('update:show', val)
})

onMounted(() => {
})

onBeforeUnmount(() => {
  if (isSearching.value) {
    stopScan()
  }
})

defineExpose({
  open: () => {
    visible.value = true
  },
  close: () => {
    visible.value = false
  },
  startScan,
  stopScan
})
</script>

<style scoped lang="scss">
.bluetooth-search {
  height: 100%;
  display: flex;
  flex-direction: column;
  padding: 0 16px;

  .title {
    text-align: center;
    font-size: 16px;
    font-weight: 500;
    color: #323233;
    margin-bottom: 16px;
  }

  .search-status {
    height: 50px;
    display: flex;
    align-items: center;
    justify-content: center;
  }

  .device-list {
    flex: 1;
    overflow-y: auto;

    .empty-tip {
      text-align: center;
      padding: 40px 0;
      color: #969799;

      p {
        margin-bottom: 16px;
      }
    }

    .device-info {
      display: flex;
      flex-direction: column;

      .device-name {
        font-size: 14px;
        color: #323233;
      }

      .device-id {
        font-size: 12px;
        color: #969799;
        margin-top: 4px;
      }
    }
  }

  .footer-btn {
    padding: 16px 0;
    border-top: 1px solid #ebedf0;
    display: flex;
    justify-content: center;
    gap: 0 10px;
  }
}
</style>
