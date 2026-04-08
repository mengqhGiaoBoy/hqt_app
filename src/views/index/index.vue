<template>
  <section class='f-index-box'>
    <van-sticky>
      <NavBar title="环球通" />
    </van-sticky>

    <van-pull-refresh v-model="refreshing" @refresh="onRefresh" success-text="刷新成功">
      <section class="f-body">
        <section class="f-bind-box" v-if="!cardInfo">
          <p class="f-tips">温馨提示</p>
          <img src="@/assets/imgs/home_pic_nonecard.png" alt="">
          <p>初次使用，请按序准备：</p>
          <p class="f-mt-05">手机联网 — 蓝牙开启 — 将环球智能卡插入卡槽</p>
          <div style="margin-top: 20px;">
            <van-button type="warning" plain round size="small" @click="toCardBind('/cardBind')">
              <p style="padding: 0 30px;">绑定号卡</p>
            </van-button>
            <van-button style="margin-left: 20px;" type="primary" round size="small" @click="handleSmartDetect">
              <p style="padding: 0 30px;">智能检测</p>
            </van-button>
          </div>

        </section>

        <template v-else>
          <!-- 国内 -->
          <section v-if="state.currentCard == 1 && cardInfo.cardType != '环球国际'" class="f-card f-mt-10"
            style="background: linear-gradient(to right, #ff6743, #ff6368);">
            <div class="f-card-title">
              <p class="g-flex-ct">
                {{cardInfo.cardType != '环球国际'? '环球智能': '环球国际'}}卡号:
                {{cardInfo.code}}
              </p>
              <img @click="toCard('/card')" src="@/assets/icons/home_icon_setting_white.png" alt="">
            </div>

            <div class="f-yys-box">
              <div class="f-yys-name">
                <div class="f-left">
                  <img src="@/assets/imgs/home_icon_china_service.png" alt="">
                  <div>
                    <p>中国运营商服务</p>
                    <div v-for="item in cardInfo.cardIspList">
                      <p v-if="item.iccid == cardInfo.gdIccid">中国{{item.ispName}}</p>
                    </div>
                  </div>
                </div>
                <div class="f-right">
                  <!-- <p class="f-status">正常</p> -->
                </div>
              </div>
              <div class="f-yys-phone">
                <div class="f-box">
                  <p>号码</p>
                  <p>{{cardInfo.phone}}</p>
                </div>
                <div class="f-box">
                  <p>实名状态</p>
                  <p>{{cardInfo.gdRealName? '已实名': '未实名'}}</p>
                </div>
              </div>
            </div>
          </section>

          <!-- 国际 -->
          <section v-if='state.currentCard == 2' class="f-card f-mt-10"
            style="background: linear-gradient(to right, #017BEF, #00BAF9);">
            <div class="f-card-title">
              <p class="g-flex-ct">
                {{cardInfo.cardType != '环球国际'? '环球智能': '环球国际'}}卡号:
                {{cardInfo.code}}
              </p>
              <img v-if="cardInfo.cardType != '环球国际'" @click="toCard('/card')" src="@/assets/icons/home_icon_setting_white.png"
                alt="">
            </div>

            <div class="f-yys-box">
              <div class="f-yys-name">
                <div class="f-left">
                  <img src="@/assets/imgs/home_icon_flow_service.png" alt="">
                  <div>
                    <p>国际流量服务</p>
                    <p>{{state.currentMeal.packageName}}</p>
                  </div>
                </div>
                <div class="f-right">
                  <!-- <p class="f-status">使用中</p> -->
                </div>
              </div>
              <div class="f-yys-phone">
                <div class="f-box">
                  <p>剩余流量</p>
                  <p>{{ bytesToSize(state.currentMeal.totalFlow - state.currentMeal.usedFlow)}}</p>
                </div>
                <div class="f-box">
                  <p>有效期</p>
                  <p>{{ calculateRemainingTime(state.currentMeal.expireTime,state.currentMeal.startTime) }}</p>
                </div>
              </div>
            </div>
          </section>

          <!-- eSIM -->
          <section v-if='state.currentCard == 3' class="f-card f-mt-10"
            style="background: linear-gradient(to right, #017BEF, #00BAF9);">
            <div class="f-card-title">
              <p class="g-flex-ct">
                {{cardInfo.cardType != '环球国际'? '环球智能': '环球国际'}}卡号:
                {{cardInfo.code}}
              </p>
              <img v-if="cardInfo.cardType != '环球国际'" @click="toCard('/card')" src="@/assets/icons/home_icon_setting_white.png"
                alt="">
            </div>

            <div class="f-yys-box">
              <div class="f-yys-name">
                <div class="f-left">
                  <img src="@/assets/imgs/home_icon_esim_service.png" alt="">
                  <div>
                    <p>{{state.esimData.profileName}}</p>
                    <p>{{state.esimData.serviceproviderName}}</p>
                  </div>
                </div>
                <div class="f-right">
                  <van-tag :type="state.esimData.profileState == '01'? 'success': 'warning'" round
                    style="padding: 0px 8px;font-size: 12px;">{{state.profileState[state.esimData.profileState]}}
                  </van-tag>
                </div>
              </div>
              <div class="f-yys-phone">
                <div class="f-box" style="width: 100%;">
                  <p>ICCID</p>
                  <p>{{state.esimData.eSIMIccid}}</p>
                </div>
                <!-- <div class="f-box">
                <p>启用时间</p>
                <p>2025-12-13 10:00:00</p>
              </div> -->
              </div>
            </div>
          </section>

          <!-- 无套餐 -->
          <section v-if='state.currentCard == 0' class="f-card f-mt-10"
            style="background: linear-gradient(to right, #017BEF, #00BAF9);">
            <div class="f-card-title">
              <p class="g-flex-ct">
                {{cardInfo.cardType != '环球国际'? '环球智能': '环球国际'}}卡号:
                {{cardInfo.code}}
              </p>
              <img @click="toCard('/card')" src="@/assets/icons/home_icon_setting_white.png" alt="">
            </div>

            <div class="f-yys-box">
              <div class="f-none-box">
                <img src="@/assets/icons/home_icon_none.png" alt="">
                <p>如需办理环球上网服务，请通过以下方式进行：</p>
                <p class="f-mt-10">订购环球流量套餐 或 安装eSIM数据服务</p>
              </div>
            </div>
          </section>
        </template>

        <!-- 热门推荐 -->
        <p class="f-title">出境上网·无需换卡
          <span @click="pageJump('/mealSearch')">更多 ></span>
        </p>
        <ul class="f-hot-recommendation">
          <li class="sim-card bg1 f-sim-china-box">
            <p class="sim-card-title">推荐</p>
            <template v-for="(item,index) in recommendationList" :key="index">
              <div class="f-sim-china f-mt-10" @click="toMealDetail({countryCode:item.zoneCode,countryDesc:item.zoneName})">
                <p>{{item.zoneName}}</p>
                <img src="@/assets/icons/home_icon_arrow_round.png" alt="">
              </div>
              <p class="f-desc">{{item.displayLabel}}</p>
              <div class="f-price-box" v-for="(myItem,myIndex) in packageDataList" :key="myIndex">
                <p>{{ myItem.period }} 天 {{ bytesToSize(myItem.traffic) }}</p>
                <p>¥{{ toThousands(myItem.showPrice/100) }}</p>
              </div>
            </template>
          </li>
          <li class="sim-card bg2">
            <p class="sim-card-title">热门目的地</p>
            <div class="f-recommendation-box" v-for="(item,index) in hotList" :key="index">
              <div class="f-recommendation" @click="toMealDetail({countryCode:item.zoneCode,countryDesc:item.zoneName})">
                <img :src="getIconPath(index+1)" alt="">
                <p class="f-ml-05">{{item.zoneName}}</p>
                <p class="f-tag">{{item.displayLabel}}</p>
              </div>
              <p style="margin:2px 0 0 21px">已售 {{item.soldNum}} 份</p>
            </div>
          </li>
          <li class="sim-card bg3">
            <p class="sim-card-title">免签目的地</p>
            <div class="f-recommendation-box" v-for="(item,index) in freeVisaList" :key="index">
              <div class="f-recommendation" @click="toMealDetail({countryCode:item.zoneCode,countryDesc:item.zoneName})">
                <img :src="getIconPath(index+1)" alt="">
                <p class="f-ml-05">{{item.zoneName}}</p>
                <p class="f-tag">{{item.displayLabel}}</p>
              </div>
              <p style="margin:2px 0 0 21px">已售 {{item.soldNum}} 份</p>
            </div>
          </li>
          <li class="sim-card bg4">
            <p class="sim-card-title">留学目的地</p>
            <div class="f-recommendation-box" v-for="(item,index) in studyAbroadList" :key="index">
              <div class="f-recommendation" @click="toMealDetail({countryCode:item.zoneCode,countryDesc:item.zoneName})">
                <img :src="getIconPath(index+1)" alt="">
                <p class="f-ml-05">{{item.zoneName}}</p>
                <p class="f-tag">{{item.displayLabel}}</p>
              </div>
              <p style="margin:2px 0 0 21px">已售 {{item.soldNum}} 份</p>
            </div>
          </li>
        </ul>

        <p class="f-title">热门目的地</p>
        <ul class="f-hot">
          <li v-for="(item,index) in destinationsList" :key="index"
            :style="{color:state.colorList[index],background:state.bgList[index]}" @click="toMealDetail(item)">
            <img :src="item.host + item.image" :alt="item.countryCode">
            <div>
              <p>{{item.countryDesc}}</p>
              <p>{{ item.priceDesc ||  '¥9.9/天起'}}</p>
            </div>
          </li>
        </ul>

        <p class="f-title">热门套餐</p>
        <ul class="f-hot-mela">
          <li v-for="(item,index) in packagesList" :key="index" @click="toMealPay(item)">
            <img style="border-radius: 10px;" :src="item.image" :alt="item.packageName">
            <p class="f-packageName">{{ item.packageName }}</p>
          </li>
        </ul>
      </section>
    </van-pull-refresh>

  </section>
</template>

<script setup>
import { reactive, onMounted, computed, onActivated, ref, defineOptions, watch } from 'vue'
import { useRouter, useRoute, onBeforeRouteLeave } from 'vue-router'
import { useStateStore } from '@/store'
import { errorDeal, getStore, setStore, bytesToSize, toThousands, getDateTime, removeStore, warningDeal } from '../../utils/utils'
import api from './api'
import JsBridge from '@/utils/JsBridge.js'
import NavBar from '@/components/NavBar.vue'

// 设置组件名称，用于 keep-alive 缓存
defineOptions({
  name: 'IndexPage'
})

const store = useStateStore()

const router = useRouter()
const route = useRoute();

const state = reactive({
  colorList: ['#CD9B08', '#097BAF', '#19AB1B', '#11949B', '#BC5A07', '#3254AD'],
  bgList: ['#F3F1E4', '#E1EEF6', '#E5F0E8', '#E0EFF4', '#F3E8E2', '#E0E6F6'],
  currentCard: 0, // 0无套餐 1国内套餐 2国际套餐 3esim套餐
  simIndex: 0,

  unMealList: [],
  mealList: [],
  currentMeal: {},
  esimData: {},
  profileState: {
    '00': '禁用',
    '01': '启用',
  },

  userInfo: getStore('USER_INFO') || {},

  // 蓝牙连接相关
  bluetoothConnect: computed(() => {
    return store.getBluetoothConnect
  }),
  bluetoothData: computed(() => {
    return store.getBluetoothData
  }),

  noNetwork: computed(() => {
    return store.getNoNetwork
  }),
})

watch(() => state.bluetoothConnect, (newVal, oldVal) => {
  console.log('首页监听蓝牙状态bluetoothConnect', newVal, oldVal)
  if (newVal == 2) {
    getCurrentlyUsedSim()
  }
})

let cardInfo = ref()
let scrollTop = ref(0)
let refreshing = ref(false)

watch(() => store.getCardInfo, (newVal, oldVal) => {
  if (newVal) {
    init()
  }
}, { deep: true })

onMounted(() => {
  // store.addCacheRoute('IndexPage')
  init()
})

// 组件激活时恢复滚动位置
onActivated(() => {
  // init()

  // let dom = document.querySelector('.f-content')
  // dom.scrollTop = scrollTop.value
})

// 组件停用时保存滚动位置
onBeforeRouteLeave(() => {
  let dom = document.querySelector('.f-content')
  scrollTop.value = dom.scrollTop
})

const init = () => {
  store.setNavBar({
    title: '',
    show: false,
  })

  cardInfo.value = getStore('CARD_INFO') || false

  getHotDestinations()
  getHotPackages()
  getHomeFlowData()

  if (cardInfo.value) {
    getCardCorrelation()
    if (state.bluetoothConnect == 2) {
      getCurrentlyUsedSim()
    }
  } else {
    state.currentCard = 0
  }

  refreshing.value = false
}

// 获取当前工作卡
const getCurrentlyUsedSim = () => {
  JsBridge.callHandler('getCurrentlyUsedSim', {}, (response) => {
    let data = JSON.parse(response) // 01 国内，02 国际
    state.simIndex = data.msg == '01' ? 1 : 2

    if (state.simIndex == 1) {
      state.currentCard = 1
    } else {
      getESIMData()
    }
    console.log('getCurrentlyUsedSim', data)
  })
}

// 获取ESIM数据
const getESIMData = () => {
  JsBridge.callHandler('getESIMData', {}, (response) => {
    let data = JSON.parse(response)
    if (data.code == 200) {
      let esimData = JSON.parse(data.msg)
      if (esimData.length) {
        // 无网络时，直接显示最后一个ESIM套餐
        if (state.noNetwork) {
          state.esimData = esimData[esimData.length - 1]
          state.currentCard = 3
        } else {
          let findIndex = esimData.findIndex(item => item.profileState == '01')
          if (findIndex > -1) {
            state.esimData = esimData[findIndex]
            state.currentCard = 3
          } else {
            state.esimData = esimData[esimData.length - 1]
            getPacks(true)
          }
        }
      } else {
        getPacks()
      }
    } else {
      console.log('getESIMData', data.msg)
    }
  })
}

// 获取订购套餐
const getPacks = (flag) => {
  let json = {
    "iccid": cardInfo.value.yklIccid,
    "isPrimary": true
  }
  api.yklPacks(json).then(res => {
    let data = res.data
    state.mealList = data.enablePacks ? data.enablePacks : []
    if (state.mealList.length) {
      state.currentCard = 2
      state.currentMeal = state.mealList[state.mealList.length - 1]
    } else {
      if (flag) {
        state.currentCard = 3
      } else {
        state.currentCard = 0
      }
    }
  })
}

// 获取卡信息
const getCardCorrelation = () => {
  let json = {
    "code": cardInfo.value.code,
    "iccid": cardInfo.value.yklIccid,
    "phone": cardInfo.value.phone
  }
  api.cardCorrelation(json).then(res => {
    cardInfo.value = res.data

    store.setBluetoothData({
      iccid: cardInfo.value.yklIccid,
      eId: cardInfo.value.yklEid,
      bleName: cardInfo.value.bluetoothId,
      blePwd: cardInfo.value.bluetoothPwd,
    });
    if (state.bluetoothConnect != 2) {
      store.setBluetoothConnect(1)
    }
    setStore('CARD_INFO', res.data)
  }).catch(err => {
    store.setBluetoothData({
      iccid: cardInfo.value.yklIccid,
      eId: cardInfo.value.yklEid,
      bleName: cardInfo.value.bluetoothId,
      blePwd: cardInfo.value.bluetoothPwd,
    });
    if (state.bluetoothConnect != 2) {
      store.setBluetoothConnect(1)
    }
  })
}

let destinationsList = ref([])
const getHotDestinations = () => {
  let json = {
    limit: 6
  }
  api.getHotDestinations(json).then(res => {
    destinationsList.value = res.data
  })
}

let packagesList = ref([])
const getHotPackages = () => {
  let json = {
    limit: 6
  }
  api.getHotPackages(json).then(res => {
    packagesList.value = res.data
  })
}

// 首页环球流量数据
let recommendationList = ref([])
let hotList = ref([])
let freeVisaList = ref([])
let studyAbroadList = ref([])
let packageDataList = ref([])
const getHomeFlowData = () => {
  api.getHomeFlowData().then(res => {
    recommendationList.value = res.data[0].zones
    packageDataList.value = res.data[0].packageDataList
    hotList.value = res.data[1].zones
    freeVisaList.value = res.data[2].zones
    studyAbroadList.value = res.data[3].zones
  })
}

const pageJump = (path) => {
  router.push(path)
}

const toCard = (path) => {
  router.push(path)
}

const toCardBind = (path) => {
  if (state.noNetwork) {
    warningDeal('请先连接网络！')
    return
  } else {
    router.push(path)
  }
}

const toMealDetail = (item) => {
  let json = {
    "continentCode": "",
    "countryCodes": [item.countryCode],
    "countryDescs": [item.countryDesc],
    "orderBy": "",
    "page": 1,
    "period": '',
    "serverEnum": null,
    "size": 100,
    "trafficDay": '',
    "trafficEnd": "",
    "trafficStart": "",
    "typeEnum": null
  }

  setStore('mealSearch', json)
  router.push({
    path: '/mealDetail'
  })
}

const toMealPay = (item) => {
  router.push({
    path: '/mealPay',
    query: {
      packId: item.packageId
    }
  })
}

const getIconPath = (num) => {
  const iconMap = {
    1: new URL('@/assets/icons/icon_number1.png', import.meta.url).href,
    2: new URL('@/assets/icons/icon_number2.png', import.meta.url).href,
    3: new URL('@/assets/icons/icon_number3.png', import.meta.url).href
  }
  return iconMap[num] || ''
}

// 计算剩余时间
const calculateRemainingTime = (expireTime, startTime) => {
  const totalMilliseconds = expireTime - startTime
  const days = Math.floor(totalMilliseconds / (1000 * 60 * 60 * 24))

  if (days >= 1) {
    return `${days} 天`
  } else {
    const hours = Math.floor(totalMilliseconds / (1000 * 60 * 60))
    return `${hours} 小时`
  }
}

// 下拉刷新
const onRefresh = () => {
  // 设置刷新状态为true
  refreshing.value = true

  // 重新加载数据
  init()
}

// 智能检测
const handleSmartDetect = () => {
  if (state.noNetwork) {
    warningDeal('请先连接网络！')
    return
  } else {
    store.setShowBluetoothPopup(true)
  }
}
</script>

<style scoped lang='scss'>
.f-index-box {
  .f-body {
    padding: 11px 10px 14px 10px;
  }
  .f-bind-box {
    position: relative;
    padding: 10px 0;
    width: 351px;
    background: #e4e9f5;
    border-radius: 13px;
    font-weight: 400;
    font-size: 12px;
    color: #000000;
    text-align: center;
    img {
      width: 110px;
    }
  }
  .f-card {
    border-radius: 13px;
    padding: 20px 14px 20px 14px;
    .f-card-title {
      display: flex;
      align-items: center;
      justify-content: space-between;
      font-weight: 400;
      font-size: 14px;
      color: #ffffff;
      img {
        width: 14px;
        margin-left: 5px;
      }
    }
    .f-yys-box {
      width: 327px;
      height: 135px;
      background: rgba(255, 255, 255, 0.15);
      border-radius: 13px;
      margin-top: 20px;
      padding: 17px 11px 13px 12px;
      .f-yys-name {
        display: flex;
        align-items: center;
        justify-content: space-between;
        .f-left {
          display: flex;
          align-items: center;
          justify-content: space-between;
          font-weight: 400;
          font-size: 10px;
          color: #f4f5f9;
          img {
            width: 35px;
            margin-right: 10px;
          }
          p:last-child {
            font-size: 14px;
            margin-top: 5px;
          }
        }
        .f-right {
          .f-status {
            background: #20e740;
            border-radius: 20px;
            font-weight: 400;
            font-size: 10px;
            color: #045d12;
            padding: 3px 7px;
          }
        }
      }
      .f-yys-phone {
        display: flex;
        gap: 0 16px;
        margin-top: 15px;
        .f-box {
          width: 144px;
          background: rgba(255, 255, 255, 0.2);
          border-radius: 13px;
          font-weight: 300;
          font-size: 10px;
          color: #f4f5f9;
          padding: 10px 0 10px 13px;
          p:last-child {
            font-size: 12px;
            font-weight: 500;
            margin-top: 5px;
          }
        }
      }
      .f-none-box {
        text-align: center;
        font-weight: 400;
        font-size: 11px;
        color: #f2f3f5;
        img {
          width: 35px;
          height: 42px;
          margin-bottom: 10px;
        }
      }
    }
  }
  .f-title {
    font-weight: 500;
    font-size: 19px;
    color: #000000;
    margin: 23px 0 15px 5px;
    display: flex;
    align-items: end;
    justify-content: space-between;
    span {
      font-weight: 400;
      font-size: 12px;
      color: #666666;
    }
  }
  .f-hot {
    display: flex;
    flex-wrap: wrap;
    gap: 9px 10px;
    li {
      width: 110px;
      height: 51px;
      border-radius: 13px;
      font-weight: 400;
      font-size: 12px;
      display: flex;
      align-items: center;
      padding: 10px 0 10px 9px;
      img {
        width: 30px;
        margin-right: 8px;
      }
      p:last-child {
        font-size: 9px;
        margin-top: 5px;
      }
    }
  }
  .f-hot-mela {
    li {
      margin-bottom: 10px;
      border: 1px dashed #fff;
      background: #fff;
      border-radius: 10px;
      min-height: 100px;
      position: relative;
      img {
        width: 100%;
      }
      .f-packageName {
        position: absolute;
        font-weight: 400;
        font-size: 14px;
        color: #fff;
        background: rgba(255, 255, 255, 0.2);
        width: 100%;
        padding: 10px 10px 12px 10px;
        bottom: 0;
      }
    }
  }
  .f-tips {
    position: absolute;
    top: 21px;
    left: 14px;
    font-weight: 400;
    font-size: 11px;
    color: #424242;
  }

  .f-hot-recommendation {
    display: flex;
    overflow-x: auto;
    gap: 12px;
    padding: 0 10px;
    margin: 0 -10px;
    -webkit-overflow-scrolling: touch;

    &::-webkit-scrollbar {
      display: none;
    }

    .bg1 {
      background-image: url("@/assets/imgs/home_card_bg01.png");
    }
    .bg2 {
      background-image: url("@/assets/imgs/home_card_bg02.png");
    }
    .bg3 {
      background-image: url("@/assets/imgs/home_card_bg03.png");
    }
    .bg4 {
      background-image: url("@/assets/imgs/home_card_bg04.png");
    }
    .sim-card {
      background-size: 100%;
      background-repeat: no-repeat;
      width: 166px;
      height: 216px;
      border-radius: 17px;
      flex-shrink: 0;
      padding: 20px 5px 15px 15px;
      .sim-card-title {
        font-weight: 500;
        font-size: 16px;
        color: rgba(255, 255, 255, 0.6);
      }
      .f-recommendation-box {
        font-weight: 400;
        font-size: 10px;
        color: #ebebeb;
        margin-top: 15px;
        .f-recommendation {
          display: flex;
          align-items: center;
          font-weight: 500;
          font-size: 17px;
          color: #ffffff;
          .f-tag {
            font-weight: 400;
            font-size: 8px;
            background: #ff7024;
            border-radius: 3px;
            padding: 2px 5px;
            margin-left: 8px;
          }
        }
      }
      img {
        width: 14px;
        height: 16px;
      }
    }
    .f-sim-china-box {
      font-weight: 500;
      font-size: 12px;
      color: rgba(255, 255, 255, 0.6);
      .f-sim-china {
        font-weight: 500;
        font-size: 22px;
        color: #ffffff;
        display: flex;
        align-items: center;
        img {
          width: 16px;
          margin-left: 15px;
        }
      }
      .f-desc {
        margin: 9px 0 23px 0;
      }
      .f-price-box {
        background-image: url("@/assets/icons/home_wireframe.png");
        background-size: 100%;
        background-repeat: no-repeat;
        width: 132px;
        font-weight: 500;
        font-size: 14px;
        color: #ffffff;
        text-align: center;
        padding: 19px 0;
        p:last-child {
          font-size: 12px;
          color: #fddd42;
          margin-top: 10px;
        }
      }
    }
  }
}
</style>
