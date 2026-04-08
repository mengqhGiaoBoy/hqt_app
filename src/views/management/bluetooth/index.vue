<template>
  <section class='f-bluetooth'>
    <section v-show="state.bluetoothConnect == 1" class="f-connecting">
      <img src="@/assets/icons/bluetooth_gif_link.gif" alt="">
      <!-- <p>蓝牙正在连接中</p>
      <p>请耐心等待</p> -->
    </section>

    <section v-show="state.bluetoothConnect == 2" class="f-connecting">
      <img src="@/assets/icons/bluetooth_gif_link.gif" alt="">
      <!-- <p>蓝牙连接成功</p> -->
    </section>

    <section v-show="state.bluetoothConnect == 0 || state.bluetoothConnect == 3" class="f-connecting">
      <img class="f-img" src="@/assets/icons/icon_bluetooth_fail.png" alt="">
      <!-- <p class="f-name">蓝牙连接失败</p> -->
    </section>

    <ul class="f-steps-box">
      <li class="f-step" :class="{'f-success': state.isBluetoothPermission}">
        <img v-if="state.steps == 1" class="f-gif" src="@/assets/icons/loading.gif" alt="">
        <img v-else class="f-img" src="@/assets/icons/steps_circle.svg" alt="">
        <div class="f-name">
          <p :class="{'f-error': !state.isBluetoothPermission && state.showCloseIcon == 'bluetoothPermission'}">蓝牙权限申请</p>
          <van-icon class="f-icon" size="20" color="#67C23A" name="passed" v-if="state.isBluetoothPermission" />
          <van-icon class="f-icon" size="20" color="#E6A23C" name="close"
            v-if="!state.isBluetoothPermission && state.showCloseIcon == 'bluetoothPermission'" />
        </div>
        <div class="f-tips" v-if="!state.isBluetoothPermission && state.showCloseIcon == 'bluetoothPermission'">
          {{state.tips}}
        </div>
      </li>
      <li class="f-step" :class="{'f-success': state.isBluetoothEnabled}">
        <img v-if="state.steps == 2" class="f-gif" src="@/assets/icons/loading.gif" alt="">
        <img v-else class="f-img" src="@/assets/icons/steps_circle.svg" alt="">
        <div class="f-name">
          <p :class="{'f-error': !state.isBluetoothEnabled && state.showCloseIcon == 'bluetoothEnabled'}">蓝牙开启</p>
          <van-icon class="f-icon" size="20" color="#67C23A" name="passed" v-if="state.isBluetoothEnabled" />
          <van-icon class="f-icon" size="20" color="#E6A23C" name="close"
            v-if="!state.isBluetoothEnabled && state.showCloseIcon == 'bluetoothEnabled'" />
        </div>
        <div class="f-tips" v-if="!state.isBluetoothEnabled && state.showCloseIcon == 'bluetoothEnabled'">
          {{state.tips}}
        </div>
      </li>
      <li class="f-step" :class="{'f-success': state.isLocationEnabled}">
        <img v-if="state.steps == 3" class="f-gif" src="@/assets/icons/loading.gif" alt="">
        <img v-else class="f-img" src="@/assets/icons/steps_circle.svg" alt="">
        <div class="f-name">
          <p :class="{'f-error': !state.isLocationEnabled && state.showCloseIcon == 'locationEnabled'}">定位开启</p>
          <van-icon class="f-icon" size="20" color="#67C23A" name="passed" v-if="state.isLocationEnabled" />
          <van-icon class="f-icon" size="20" color="#E6A23C" name="close"
            v-if="!state.isLocationEnabled && state.showCloseIcon == 'locationEnabled'" />
        </div>
        <div class="f-tips" v-if="!state.isLocationEnabled && state.showCloseIcon == 'locationEnabled'">
          {{state.tips}}
        </div>
      </li>
      <li class="f-step" :class="{'f-success': state.isBluetoothConnected}">
        <img v-if="state.steps == 4" class="f-gif" src="@/assets/icons/loading.gif" alt="">
        <img v-else class="f-img" src="@/assets/icons/steps_circle.svg" alt="">
        <div class="f-name">
          <p :class="{'f-error': !state.isBluetoothConnected && state.showCloseIcon == 'bluetoothConnected'}">环球卡连接</p>
          <van-icon class="f-icon" size="20" color="#67C23A" name="passed" v-if="state.isBluetoothConnected" />
          <van-icon class="f-icon" size="20" color="#E6A23C" name="close"
            v-if="!state.isBluetoothConnected && state.showCloseIcon == 'bluetoothConnected'" />
        </div>
        <div class="f-tips" v-if="!state.isBluetoothConnected && state.showCloseIcon == 'bluetoothConnected'">
          {{state.tips}}
        </div>
      </li>
    </ul>

    <BluetoothSearch v-if="state.showBluetoothSearcht" ref="bluetoothSearchRef" :max-scan-duration-ms="15000"
      @scan-complete="handleScanComplete"></BluetoothSearch>

    <van-radio-group class="f-radio-group" v-if="state.deviceList.length" v-model="selectedDevice">
      <van-cell-group inset>
        <van-cell v-for="device in state.deviceList" :key="device.address" clickable @click="selectedDevice = device.address">
          <template #title>
            <div class="device-info">
              <span class="device-name">{{ device.code || '--' }}</span>
              <span class="device-id">{{ device.name || '--' }}</span>
            </div>
          </template>
          <template #right-icon>
            <van-radio :name="device.address" />
          </template>
        </van-cell>
      </van-cell-group>
    </van-radio-group>

    <div class="f-btn-box">
      <van-button v-if="state.isShowBindBtn" round plain type="warning" block @click="handleBindDevice()">
        <p style="padding: 0 30px;">重新绑定</p>
      </van-button>

      <van-button v-if="state.isShowReconnectBtn" round plain type="primary" block @click="handleReconnect()">
        <p style="padding: 0 30px;">重新连接</p>
      </van-button>
    </div>

  </section>
</template>

<script setup>
import { ref, onMounted, reactive, computed, watch, onBeforeUnmount } from 'vue';
import JsBridge from '@/utils/JsBridge.js'
import { useStateStore } from '@/store'
import { errorDeal, setStore, successDeal } from '../../../utils/utils';
const store = useStateStore()
import BluetoothSearch from './components/BluetoothSearch.vue'
import api from './api/index.js'

onMounted(() => {
  store.setNavBar({
    title: '连接管理',
    show: true,
    left: true,
    leftType: 'back',
    right: false,
    bluetooth: true,
  })
  handleCheck()
})
const selectedDevice = ref('')

const state = reactive({
  // 蓝牙连接相关
  isAuthorize: false,
  bluetoothConnect: computed(() => {
    return store.getBluetoothConnect
  }),
  bluetoothData: computed(() => {
    return store.getBluetoothData
  }),

  steps: 1,
  isBluetoothPermission: false,
  isBluetoothEnabled: false,
  isLocationEnabled: false,
  isBluetoothConnected: false,
  showCloseIcon: '',
  showBluetoothSearcht: false,
  isShowReconnectBtn: false,
  isShowBindBtn: false,
  tips: '',

  deviceList: []
})

watch(() => state.bluetoothConnect, (newVal, oldVal) => {
  if (newVal == 2) {
    state.isBluetoothConnected = true
    state.steps = 5
  } else if (newVal == 0) {
    state.isBluetoothConnected = false
    state.showCloseIcon = 'bluetoothConnected'
    state.showBluetoothSearcht = true
  }
})

// 检测蓝牙权限是否开启
const checkPermissions = () => {
  return new Promise((resolve, reject) => {
    // setTimeout(() => {
    //   state.isBluetoothPermission = true
    //   state.steps = 2
    //   resolve(true)
    // }, 1000)
    // return
    JsBridge.callHandler('checkBluetoothPermissions', null, (response) => {
      try {
        const result = JSON.parse(response)
        if (result.code === 200 && result.data.hasPermissions) {
          setTimeout(() => {
            state.isBluetoothPermission = true
            state.steps = 2
            resolve(true)
          }, 500)
        } else {
          state.tips = '蓝牙权限不足，请先申请App蓝牙权限'
          state.isBluetoothPermission = false
          state.isShowReconnectBtn = true
          state.showCloseIcon = 'bluetoothPermission'
          reject(new Error('蓝牙权限不足'))
        }
      } catch (e) {
        state.tips = '检查蓝牙权限失败'
        state.isBluetoothPermission = false
        state.isShowReconnectBtn = true
        state.showCloseIcon = 'bluetoothPermission'
        reject(e)
      }
    })
  })
}

// 检查蓝牙是否开启
const checkBluetoothEnabled = () => {
  return new Promise((resolve, reject) => {
    // setTimeout(() => {
    //   state.isBluetoothEnabled = true
    //   state.steps = 3
    //   resolve(true)
    // }, 1000)
    // return
    JsBridge.callHandler('isBluetoothEnabled', {}, (response) => {
      try {
        const result = JSON.parse(response)
        if (result.code === 200 && result.data.enabled) {
          setTimeout(() => {
            state.isBluetoothEnabled = true
            state.steps = 3
            resolve(true)
          }, 500)
        } else {
          state.tips = '蓝牙未开启，请先开启手机蓝牙'
          state.isBluetoothEnabled = false
          state.isShowReconnectBtn = true
          state.showCloseIcon = 'bluetoothEnabled'
          reject(new Error('蓝牙未开启'))
        }
      } catch (e) {
        state.tips = '检查蓝牙状态失败'
        state.isBluetoothEnabled = false
        state.isShowReconnectBtn = true
        state.showCloseIcon = 'bluetoothEnabled'
        reject(e)
      }
    })
  })
}

// 检查定位是否开启
const checkLocationEnabled = () => {
  return new Promise((resolve, reject) => {
    // setTimeout(() => {
    //   state.isLocationEnabled = false
    //   state.showCloseIcon = 'locationEnabled'
    //   resolve(false)
    // }, 1000)
    // return
    JsBridge.callHandler('isLocationEnabled', {}, (response) => {
      try {
        const result = JSON.parse(response)
        if (result.code === 200 && result.data.enabled) {
          setTimeout(() => {
            state.isLocationEnabled = true
            state.steps = 4
            resolve(true)
          }, 500)
        } else {
          state.tips = '定位未开启，请先开启手机定位'
          state.isLocationEnabled = false
          state.isShowReconnectBtn = true
          state.showCloseIcon = 'locationEnabled'
          reject(new Error('定位未开启'))
        }
      } catch (e) {
        state.tips = '检查定位状态失败'
        state.isLocationEnabled = false
        state.isShowReconnectBtn = true
        state.showCloseIcon = 'locationEnabled'
        reject(e)
      }
    })
  })
}

const handleCheck = async () => {
  state.steps = 1
  state.isBluetoothPermission = false
  state.isBluetoothEnabled = false
  state.isLocationEnabled = false
  state.isBluetoothConnected = false
  state.showCloseIcon = ''
  state.showBluetoothSearcht = false
  state.isShowReconnectBtn = false
  state.isShowBindBtn = false
  state.isShowReconnectBtn = false
  state.tips = ''

  try {
    await checkPermissions()
    await checkBluetoothEnabled()
    await checkLocationEnabled()
    if (state.bluetoothConnect == 0 || state.bluetoothConnect == 3) {
      store.setBluetoothConnect(1)
    } else if (state.bluetoothConnect == 2) {
      state.isBluetoothConnected = true
      state.steps = 5
    }
  } catch (e) {
    console.log('handleCheck', e.message)
  }
}

// 重新连接
const handleReconnect = () => {
  // if (state.isSearchCard) {
  //   state.showBluetoothSearcht = false
  //   handleCheck()
  //   store.setBluetoothConnect(1)
  // } else {
  handleCheck()
  // }
}

// 处理扫描完成
const handleScanComplete = (result) => {
  console.log(result)
  if (result.success) {
    state.deviceList = result.devices || []
    state.tips = '当前绑定号卡不匹配，请重新绑定号卡'
    state.isShowBindBtn = true
    state.steps = 5
  } else {
    state.deviceList = []
    state.tips = '未搜索到环球卡，请插入环球卡后重试'
    state.isShowReconnectBtn = true
    state.steps = 5
  }
}

const handleBindDevice = () => {
  if (!selectedDevice.value) {
    errorDeal('请选择要绑定的设备')
    return
  }
  const device = state.deviceList.find(d => d.address === selectedDevice.value)
  if (device) {
    getCardCorrelation(device.code)
  }
}

// 获取卡信息
const getCardCorrelation = (code) => {
  let json = {
    "code": code,
    "iccid": '',
    "phone": ''
  }
  api.cardCorrelation(json).then(res => {
    setAppBind(res.data, code)
  })
}

const setAppBind = (data, code) => {
  let json = {
    "userCode": code,
  }
  api.appBind(json).then(res => {
    store.setBluetoothData({
      iccid: data.yklIccid,
      eId: data.yklEid,
      bleName: data.bluetoothId,
      blePwd: data.bluetoothPwd,
    });
    bindSuccess(data)
  })
}

const bindSuccess = (data) => {
  setStore('CARD_INFO', data)
  store.setCardInfo(data)
  successDeal('绑定成功')

  selectedDevice.value = ''
  state.deviceList = []
  store.setBluetoothConnect(1)

  handleCheck()
}

onBeforeUnmount(() => {
  state.showBluetoothSearcht = false
})
</script>

<style scoped lang='scss'>
.f-bluetooth {
  .f-connecting {
    font-weight: 400;
    font-size: 16px;
    color: #424242;
    text-align: center;
    padding: 20px 0 0 0;
    line-height: 30px;
    img {
      width: 150px;
    }
    .f-img {
      width: 93px;
    }
  }
  .f-steps-box {
    display: flex;
    flex-direction: column;
    align-items: flex-start;
    position: relative;
    padding: 20px 0 20px 80px;
    // 连接线
    &::before {
      content: "";
      position: absolute;
      top: 30px;
      bottom: 30px;
      left: 89px;
      width: 2px;
      background-color: #e5e5e5;
      z-index: 1;
    }

    .f-step {
      text-align: left;
      font-size: 16px;
      color: #a9a9a9;
      display: flex;
      align-items: center;
      position: relative;
      z-index: 2;
      margin-bottom: 50px;
      width: 100%;
      .f-name {
        display: flex;
        align-items: center;
        p {
          width: 150px;
        }
        .f-icon {
          margin-top: 2px;
        }
      }

      .f-img {
        width: 20px;
        height: 20px;
        border-radius: 50%;
      }

      img {
        margin-right: 15px;
      }

      .f-gif {
        width: 20px;
        height: 20px;
      }
    }

    .f-step:last-child {
      margin-bottom: 0;
    }

    .f-success {
      color: black;
    }
    .f-error {
      color: #e6a23c;
    }

    .f-tips {
      position: absolute;
      font-size: 10px;
      color: red;
      bottom: -25px;
      left: 35px;
      width: 100%;
    }
  }
  .f-btn-box {
    position: absolute;
    bottom: 25px;
    left: 50%;
    transform: translateX(-50%);
    width: 100%;
    text-align: center;
    padding: 0 50px;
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
  .f-radio-group {
    height: 200px;
    overflow-y: auto;
    margin-top: 10px;
  }
}
</style>
