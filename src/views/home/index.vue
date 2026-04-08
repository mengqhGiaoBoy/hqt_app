<template>
  <section class='f-home'>
    <!-- 顶部导航 -->
    <van-nav-bar :class="state.isIOS? 'f-nav-bar-ios': 'f-nav-bar'" v-if="navBarInfo.show" :title="navBarInfo.title"
      :style="{'background': navBarInfo.bg? navBarInfo.bg: '#FFFFFF'}">
      <template v-if="navBarInfo.left" #left>
        <div v-if="navBarInfo.leftType == 'back'" @click="pageBack" class="f-back">
          <van-icon name="arrow-left" size="18" />
        </div>
        <van-icon v-if="navBarInfo.leftType == 'cross'" name="cross" size="18" @click="pageBack" />
      </template>
      <template v-if="navBarInfo.right" #right>
        <p v-if="navBarInfo.rightText" @click="pageJump(navBarInfo.path)">{{navBarInfo.rightText}}</p>
        <div class="f-nav-bluetooth" v-if="navBarInfo.bluetooth" @click="pageJump('/bluetooth')">
          <img v-if="state.bluetoothConnect == 0" src="@/assets/icons/btn_icon_reconnection.png" />
          <img v-if="state.bluetoothConnect == 2" src="@/assets/icons/icon_bluetooth_green.png" />
          <img v-if="state.bluetoothConnect == 1" src="@/assets/icons/bluetooth.gif" />
          <p>{{state.bluetoothConnect == 2? '已连接': state.bluetoothConnect == 1? '连接中': '连接失败'}}</p>
        </div>
      </template>
    </van-nav-bar>

    <!-- 内容 -->
    <router-view class="f-content" :class="{isBottom: ['/index','/meal','/eSIM','/more'].includes(activeMenu)}"
      v-slot="{ Component }">
      <keep-alive :include="cacheRouteList">
        <component :is="Component" />
      </keep-alive>
    </router-view>

    <!-- 底部导航 -->
    <van-tabbar v-if="['/index','/meal','/eSIM','/more'].includes(activeMenu)" v-model="activeMenu" active-color="#488BFE"
      @change="tabbarChange">
      <van-tabbar-item name="/index" icon="home-o">
        <span>首页</span>
        <template #icon="props">
          <img v-if="props.active" src="@/assets/icons/table_icon_home_blue.png" alt="">
          <img v-else src="@/assets/icons/table_icon_home_gray.png" alt="">
        </template>
      </van-tabbar-item>
      <van-tabbar-item name="/meal" icon="setting-o">
        <span>环球套餐</span>
        <template #icon="props">
          <img v-if="props.active" src="@/assets/icons/table_icon_flow_blue.png" alt="">
          <img v-else src="@/assets/icons/table_icon_flow_gray.png" alt="">
        </template>
      </van-tabbar-item>
      <van-tabbar-item name="/eSIM" icon="setting-o">
        <span>eSIM管理</span>
        <template #icon="props">
          <img v-if="props.active" src="@/assets/icons/table_icon_esim_blue.png" alt="">
          <img v-else src="@/assets/icons/table_icon_esim_gray.png" alt="">
        </template>
      </van-tabbar-item>
      <van-tabbar-item name="/more" icon="setting-o">
        <span>我的</span>
        <template #icon="props">
          <img v-if="props.active" src="@/assets/icons/table_icon_me_blue.png" alt="">
          <img v-else src="@/assets/icons/table_icon_me_gray.png" alt="">
        </template>
      </van-tabbar-item>
    </van-tabbar>

    <BluetoothSearchPopup v-model:show="showBluetoothPopup" :max-scan-duration-ms="15000" @confirm="handleBindDevice" />
  </section>
</template>

<script setup>
import { ref, reactive, toRefs, onMounted, watch, computed, onBeforeUnmount, nextTick } from 'vue';
import { useRouter, useRoute } from 'vue-router'
import JsBridge from '@/utils/JsBridge.js'
import { successDeal, warningDeal, errorDeal, getStore, setStore } from '@/utils/utils';
import { showToast } from 'vant';
import { useStateStore } from '@/store'
import BluetoothSearchPopup from '@/components/BluetoothSearchPopup.vue'
import api from './api';

const store = useStateStore()

const router = useRouter()
const route = useRoute();

const activeMenu = computed(() => {
  return route.path
});

const navBarInfo = computed(() => {
  return store.getNavBarInfo;
})

const cacheRouteList = computed(() => {
  return store.getCacheRouteList
})

const noNetwork = computed(() => {
  return store.getNoNetwork
})

const showBluetoothPopup = computed({
  get: () => store.getShowBluetoothPopup,
  set: (value) => store.setShowBluetoothPopup(value)
})

const state = reactive({
  tabbar: 'index',

  // 蓝牙连接相关
  isAuthorize: false,
  bluetoothConnect: computed(() => {
    return store.getBluetoothConnect
  }),
  bluetoothData: computed(() => {
    return store.getBluetoothData
  }),
  reconnectCount: 0,
  timer: null,
  isUnmounted: false,

  userInfo: getStore('USER_INFO'),
  cardInfo: getStore('CARD_INFO'),

  isIOS: !!navigator.userAgent.match(/\(i[^;]+;( U;)? CPU.+Mac OS X/)
})

watch(() => state.bluetoothConnect, (newVal, oldVal) => {
  console.log('蓝牙连接 ===>', newVal)
  if (newVal != 3 && newVal != 0) {
    connectByBle()
  }
})

// watch(() => state.bluetoothData, (newProps, oldProps) => {
//   if (state.isAuthorize) {
//     connectByBle()
//   } else {
//     authorize()
//   }
// })

onMounted(() => {
  onBleConnectState()

  if (!state.cardInfo.code) {
    if (state.userInfo.userCode) {
      getCardCorrelation(state.userInfo.userCode, true)
    }
    // else {
    //   setTimeout(() => {
    //     showBluetoothPopup.value = true
    //   }, 500)
    // }
  }

  // 监听手势返回
  JsBridge.registerHandler("onBack", function (data, responseCallback) {
    let urlList = ['/index', '/meal', '/more', '/eSIM']
    if (urlList.includes(route.path)) {
      if (!state.isExit) {
        showToast({
          message: '是否确定退出App',
          duration: 1000
        })
        state.isExit = true
        setTimeout(() => {
          state.isExit = false
        }, 1000)
      } else {
        JsBridge.callHandler('exit', {}, (response) => {
          successDeal('退出App！')
        })
      }
    }

    if (!urlList.includes(route.path)) {
      pageBack()
    }
    if (route.path == '/more/changePwd') {
      if (route.query.flag) {
        warningDeal('为保证你的账户安全，请您修改账户密码并重新登录')
      } else {
        pageBack()
      }
    }
  });
})

// 授权
const authorize = () => {
  let json = {
    iccid: state.bluetoothData.iccid
  }
  JsBridge.callHandler('authorize', json, (response) => {
    state.isAuthorize = true
    console.log('授权成功')
    connectByBle()
  })
}

// 连接蓝牙
const connectByBle = () => {
  if (state.bluetoothConnect == 2) return
  let json = {
    iccid: state.bluetoothData.iccid,
    eId: state.bluetoothData.eId,
    bleName: state.bluetoothData.bleName,
    blePwd: state.bluetoothData.blePwd,
  }

  JsBridge.callHandler('connectByBle', json, (response) => {
    let data = JSON.parse(response)
    if (data.code == 200) {
      store.setBluetoothConnect(2)
      state.reconnectCount = 0
    } else {
      store.setBluetoothConnect(0)
      errorDeal(data.msg)
    }
    console.log('连接', data)
  })
}

// 监听蓝牙消息
const onBleConnectState = () => {
  JsBridge.registerHandler("onBleConnectState", function (response, responseCallback) {
    if (state.bluetoothConnect == 3) return
    let data = JSON.parse(response)
    console.log('蓝牙消息', data)
    if (!data) {
      // if (state.reconnectCount < 1) {
      store.setBluetoothConnect(1)
      //   state.reconnectCount++
      //   state.timer = setTimeout(() => {
      //     if (state.isUnmounted) return
      // connectByBle()
      //   }, 1000)
      // } else {
      //   store.setBluetoothConnect(0)
      //   errorDeal('蓝牙连接失败')
      // }
    }
  });
}

const pageBack = () => {
  router.go(-1)
};

const pageJump = (path) => {
  router.push(path)
}

const tabbarChange = (path) => {
  router.replace(path)
  state.tabbar = path
}

const handleBindDevice = (device) => {
  console.log('绑定设备:', device)
  getCardCorrelation(device.code)
}

// 获取卡信息
const getCardCorrelation = (code, flag) => {
  let json = {
    "code": code,
    "iccid": '',
    "phone": ''
  }
  api.cardCorrelation(json).then(res => {
    store.setBluetoothData({
      iccid: res.data.yklIccid,
      eId: res.data.yklEid,
      bleName: res.data.bluetoothId,
      blePwd: res.data.bluetoothPwd,
    });

    store.setBluetoothConnect(1)

    if (flag) {
      setStore('CARD_INFO', res.data)
      store.setCardInfo(res.data)
    } else {
      setAppBind(res.data, code)
    }
  })
}

const setAppBind = (data, code) => {
  let json = {
    "userCode": code,
  }
  api.appBind(json).then(res => {
    bindSuccess(data)
  })
}

const bindSuccess = (data) => {
  setStore('CARD_INFO', data)
  store.setCardInfo(data)
  successDeal('绑定成功')
}

const disconnectByBle = () => {
  JsBridge.callHandler('disConnectByBle', {}, (response) => {
    let data = JSON.parse(response)
    console.log('断开蓝牙', data)
  })
}

onBeforeUnmount(() => {
  disconnectByBle()
  state.isUnmounted = true
  clearTimeout(state.timer)
  state.timer = null
  state.reconnectCount = 0
})
</script>

<style scoped lang='scss'>
.f-home {
  background-color: #f2f3f5;
  height: 100%;
  display: flex;
  flex-direction: column;
  .f-content {
    background-color: #f2f3f5;
    overflow-y: auto;
    overflow-x: hidden;
    flex: 1;
  }
  .isTop {
    padding-top: 27px;
  }
  .isBottom {
    margin-bottom: 50px;
  }
  .f-nav-bluetooth {
    display: flex;
    align-items: center;
    font-weight: 400;
    font-size: 12px;
    color: #424242;
    img {
      width: 16px;
      margin-right: 5px;
    }
  }
  .f-back {
    width: 50px;
    text-align: left;
  }
}
</style>
