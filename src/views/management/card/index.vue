<template>
  <section class='f-card'>
    <p class="f-title">切卡策略</p>
    <div class="f-cell">
      <div class="f-flex-between">
        <p>客户端自动切换</p>
        <van-switch v-model="state.appChecked" size="18px" @change="setChangeStrategy" />
      </div>
      <p class="f-desc">App根据位置信息自动选择中国/环球 运营商服务</p>
    </div>
    <div class="f-cell">
      <div class="f-flex-between">
        <p>环球卡自动切换</p>
        <van-switch v-model="state.cardChecked" size="18px" @change="setSimSwitchByMcc" />
      </div>
      <p class="f-desc">环球卡 根据位置信息自动选择中国/环球 运营商服务</p>
    </div>

    <template v-if="!state.appChecked && !state.cardChecked">
      <p class="f-title" style="margin-top: 30px;">您可手动切换以下服务：</p>
      <van-radio-group v-model="state.simIndex" shape="dot">
        <div class="f-cell f-flex-between" @click="setSwitchCurrentlyUsedSim(1)">中国运营商服务
          <van-radio :name="1" icon-size="18px"></van-radio>
        </div>
        <div class="f-cell f-flex-between" @click="setSwitchCurrentlyUsedSim(2)">环球运营商服务
          <van-radio :name="2" icon-size="18px"></van-radio>
        </div>
      </van-radio-group>
    </template>
  </section>
</template>

<script setup>
import { onMounted, reactive, computed } from 'vue';
import { useStateStore } from '@/store'
const store = useStateStore()
import JsBridge from '@/utils/JsBridge.js'
import { errorDeal, successDeal } from '../../../utils/utils';
import { showConfirmDialog, showLoadingToast } from 'vant';

onMounted(() => {
  store.setNavBar({
    title: '连接管理',
    show: true,
    left: true,
    leftType: 'back',
    right: true,
    bluetooth: true,
  })

  getCurrentlyUsedSim()
  getStrategy()

  setTimeout(() => {
    getSimSwitchByMccStatus()
  }, 1000)
})

const state = reactive({
  simIndex: '', //  卡序号
  deepSimIndex: '',
  appChecked: false,
  cardChecked: false,

  // 蓝牙连接相关
  bluetoothConnect: computed(() => {
    return store.getBluetoothConnect
  }),
  bluetoothData: computed(() => {
    return store.getBluetoothData
  }),
  lastSwitchTime: computed(() => {
    return store.getSimSwitchLastTime
  }),
})

// 查询当前工作卡
const getCurrentlyUsedSim = () => {
  JsBridge.callHandler('getCurrentlyUsedSim', {}, (response) => {
    let data = JSON.parse(response) // 01 国内，02 国际
    state.simIndex = data.msg == '01' ? 1 : 2
    state.deepSimIndex = JSON.parse(JSON.stringify(state.simIndex))
    console.log('查询当前工作卡', data)
  })
}

// 切换当前工作卡
const setSwitchCurrentlyUsedSim = (e) => {
  const now = Date.now()
  const remainingTime = Math.ceil((90000 - (now - state.lastSwitchTime)) / 1000)

  if (state.lastSwitchTime && now - state.lastSwitchTime < 90000) {
    errorDeal(`频繁操作，请${remainingTime}秒后再试`)
    state.simIndex = JSON.parse(JSON.stringify(state.deepSimIndex))
    return
  }

  showConfirmDialog({
    title: '提示',
    message: `您确定要切换服务吗？`,
  }).then(() => {
    state.simIndex = e
    store.setSimSwitchLastTime(Date.now())
    JsBridge.callHandler('switchCurrentlyUsedSim', state.simIndex, (response) => {
      let data = JSON.parse(response)
      state.deepSimIndex = JSON.parse(JSON.stringify(state.simIndex))
      successDeal('指令已下发')
      console.log('切换当前工作卡', data)
    })
  }).catch(() => {
    state.simIndex = JSON.parse(JSON.stringify(state.deepSimIndex))
  });
}

// 获取客户端自动切换信息
const getStrategy = () => {
  JsBridge.callHandler('getStrategy', {}, (response) => {
    let data = JSON.parse(response).data
    console.log('获取客户端自动切换信息', JSON.parse(response))
    state.appChecked = data.appTaskState
  })
}

// 设置客户端自动切换信息
const setChangeStrategy = (e) => {
  let json = {
    strategy: 'APP', // 传APP
    appStrategy: e, // true开启 false关闭
    gnkIndex: 1, // 国内卡卡序
  }
  if (state.cardChecked && e) {
    state.cardChecked = false
    setSimSwitchByMcc(false)
  }
  JsBridge.callHandler('changeStrategy', json, (response) => {
    let data = JSON.parse(response)
    console.log('设置客户端自动切换信息', data)
    if (data.code != 200) {
      errorDeal(data.msg)
    }
    if (state.bluetoothConnect != 2) {
      errorDeal('蓝牙未连接，下次蓝牙连接后生效')
    }
  })
}

// 获取环球卡自动切换信息
const getSimSwitchByMccStatus = () => {
  JsBridge.callHandler('getSimSwitchByMccStatus', {}, (response) => {
    // 00：关闭 01：开启
    let data = JSON.parse(response)
    if (data.code == 200) {
      state.cardChecked = data.msg == '00' ? false : true
    } else {
      errorDeal(data.msg)
    }
    console.log('获取环球卡自动切换信息', data)
  })
}

// 设置环球卡自动切换信息
const setSimSwitchByMcc = (e) => {
  if (e) {
    if (state.appChecked) {
      state.appChecked = false
      setChangeStrategy(false)
    }
    // 开启mcc自动切网
    JsBridge.callHandler('enableSimSwitchByMcc', {}, (response) => {
      let data = JSON.parse(response)
      console.log(data)
    })
  } else {
    // 关闭mcc自动切网
    JsBridge.callHandler('onDisableSimSwitchByMcc', {}, (response) => {
      let data = JSON.parse(response)
      console.log(data)
    })
  }
}
</script>

<style scoped lang='scss'>
.f-card {
  padding: 15px 12px 10px 12px;
  .f-tips {
    font-weight: 400;
    font-size: 14px;
    color: #666666;
  }
  .f-cell {
    width: 351px;
    background: #ffffff;
    border-radius: 13px;
    font-weight: 500;
    font-size: 16px;
    color: #000000;
    padding: 22px 15px;
    margin-top: 14px;
    .f-desc {
      font-weight: 400;
      font-size: 12px;
      color: #666666;
      margin-top: 10px;
    }
  }
  .f-title {
    font-weight: 400;
    font-size: 16px;
    color: #000000;
    margin: 0px 0 3px 5px;
  }
}
</style>
