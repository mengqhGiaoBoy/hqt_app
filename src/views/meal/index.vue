<template>
  <section class='f-meal'>
    <van-sticky>
      <NavBar title="环球套餐" />
    </van-sticky>

    <section class="f-body">
      <section class="f-search-box">
        <section class="f-search" @click="pageJump('/mealSearch')">
          <img src="@/assets/icons/package_icon_search.png" alt="">
          <p>想去哪里？搜目的地试试</p>
        </section>
        <div class="f-hot-city">
          <p style="white-space: nowrap;color: #666666;">热门目的地：</p>
          <div class="f-city">
            <p v-for="(item,index) in destinationsList" :key="index" @click="toDetail(item)">
              <span>{{ item.countryDesc }}</span>
              <span v-show="destinationsList.length != index + 1" class="f-divider"></span>
            </p>
          </div>
        </div>
      </section>

      <section class="f-tip-box">
        <div>
          <p>1.请手动打开环球卡所在卡槽的数据漫游</p>
          <p>2.并设置APN csl(mobile)</p>
        </div>
      </section>

      <section class="f-meal-box" v-if="state.mealList.length">
        <div class="f-meal-title">
          <p><span style="color:#135DFA;">已生效</span>·环球流量套餐</p>
        </div>
        <ul class="f-meal-list">
          <li v-for="item in state.mealList">
            <p class="f-name">{{item.packageName || '--'}}</p>
            <div class="f-box-01 f-mt-10">
              <p>已使用{{(100-((item.totalFlow - item.usedFlow)/item.totalFlow*100)).toFixed(2)}}%</p>
              <p>剩余{{((item.totalFlow - item.usedFlow)/item.totalFlow*100).toFixed(2)}}%</p>
            </div>
            <div class="f-chart">
              <p class="f-chart-inner" :style="{'width': (item.totalFlow - item.usedFlow)/item.totalFlow*100 + '%'}"></p>
            </div>
            <div class="f-box-02">
              <p>{{ bytesToSize(item.totalFlow - item.usedFlow)}}</p>
              <p>{{ bytesToSize(item.totalFlow) }}</p>
            </div>
            <div class="f-box-03">{{getDateTime(item.startTime)[6]}} 至 {{getDateTime(item.expireTime)[6]}}有效</div>
          </li>
        </ul>
      </section>

      <section class="f-meal-box">
        <div class="f-meal-title">
          <p><span style="color:#FD6A56;">待生效</span>·环球流量套餐</p>
        </div>
        <div class="f-free-box" v-if="!state.isFree">
          <div style="flex: 1;">
            <p style="font-size: 12px;color: #000000;">【免费体验】全球通用流量包 </p>
            <p class="f-mt-05 f-ml-05" style="font-size: 10px;color: #EB8A3A;">新用户专享限定礼遇，领用后当日全天畅享</p>
          </div>
          <div class="f-btn" @click="setExperienceSubmit()">立即领用</div>
        </div>
        <div v-if="!state.unMealList.length" class="f-empty">
          <img src="@/assets/imgs/icon_none_default.png" alt="">
          <p>我们发现您还没有环球流量套餐</p>
          <p class="f-mt-05">快来领用您的新用户专享体验套餐吧！</p>
        </div>
        <ul class="f-un-meal-list">
          <li v-for="item in state.unMealList" :key="item.packageId">
            <div>
              <p>{{item.packageName}}</p>
              <!-- <p class="f-mt-05" style="font-size: 10px;color: #FD6A56;">未激活</p> -->
            </div>
            <!-- <div class="f-btn">去激活</div> -->
            <p style="color:#666666">待生效</p>
            <div class="f-time">购买时间：{{getDateTime(item.createTime)[6]}}</div>
          </li>
        </ul>
      </section>

      <section class="f-meal-box">
        <div class="f-meal-title" @click="pageJump('/mealOrder',true)">
          <p>订购记录</p>
          <img style="width: 6px;height: 10px;" src="@/assets/icons/more_btn_enter.png" alt="">
        </div>
      </section>

    </section>
  </section>
</template>

<script setup>
import { reactive, onMounted, computed, onActivated, ref } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { useStateStore } from '@/store'
import { errorDeal, getStore, setStore, bytesToSize, getDateTime, successDeal } from '../../utils/utils'
import api from './api'
import NavBar from '@/components/NavBar.vue'

const store = useStateStore()

const router = useRouter()
const route = useRoute();

const state = reactive({
  // 蓝牙连接相关
  bluetoothConnect: computed(() => {
    return store.getBluetoothConnect
  }),
  bluetoothData: computed(() => {
    return store.getBluetoothData
  }),

  unMealList: [],
  mealList: [],

  cardInfo: getStore('CARD_INFO'),
  isFree: true,
})

onMounted(() => {
  store.setNavBar({
    title: '',
    show: false,
  })

  getHotDestinations()
  if (state.cardInfo.code) {
    getPacks()
    getExperienceCheck()
  }
})

// 获取订购套餐
const getPacks = () => {
  let json = {
    "iccid": state.cardInfo.yklIccid,
    "isPrimary": true
  }
  api.yklPacks(json).then(res => {
    let data = res.data
    state.unMealList = data.unablePacks ? data.unablePacks : []
    state.mealList = data.enablePacks ? data.enablePacks : []
  }).catch(err => {
    let data = getStore('yklPacks')
    if (data) {
      state.unMealList = data.unablePacks ? data.unablePacks : []
      state.mealList = data.enablePacks ? data.enablePacks : []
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

// 获取是否领取过免费套餐
const getExperienceCheck = () => {
  let json = {
    code: state.cardInfo.code
  }
  api.experienceCheck(json).then(res => {
    state.isFree = res.data
  })
}

// 购买体验套餐
const setExperienceSubmit = () => {
  if (!state.cardInfo.code) {
    errorDeal('请先绑定卡片')
    return
  }
  let json = {
    code: state.cardInfo.code
  }
  api.experienceSubmit(json).then(res => {
    successDeal('领取成功')
    setTimeout(() => {
      getPacks()
      getExperienceCheck()
    }, 500)
  })
}

const pageJump = (path, flag) => {
  if (flag && !state.cardInfo.code) {
    errorDeal('请先绑定号卡')
    return
  }
  router.push(path)
}

const toDetail = (item) => {
  console.log(item)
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
</script>

<style scoped lang='scss'>
.f-meal {
  .f-body {
    padding: 16px 12px 10px 12px;
    .f-search-box {
      width: 351px;
      background: #ffffff;
      border-radius: 13px;
      padding: 11px 9px 16px 9px;
      .f-search {
        width: 333px;
        height: 54px;
        background: #ffffff;
        border-radius: 17px;
        border: 1px solid #aaaaaa;
        display: flex;
        align-items: center;
        font-weight: 400;
        font-size: 16px;
        color: #aaaaaa;
        padding-left: 14px;
        img {
          width: 21px;
          margin-right: 10px;
        }
      }
      .f-hot-city {
        display: flex;
        font-weight: 400;
        font-size: 13px;
        color: #135dfa;
        padding-left: 5px;
        margin-top: 14px;
        .f-city {
          display: flex;
          align-items: center;
          flex-wrap: wrap;
          .f-divider {
            display: inline-block;
            width: 1px;
            height: 10px;
            background: #135dfa;
            margin: 0 10px;
          }
        }
      }
    }
    .f-tip-box {
      margin-top: 13px;
      width: 351px;
      background: #fff7e6;
      border: 1px solid #ffd591;
      border-radius: 8px;
      padding: 12px;
      p {
        font-weight: 400;
        font-size: 12px;
        color: #ff8c00;
        line-height: 18px;
      }
    }
    .f-meal-box {
      margin-top: 13px;
      width: 351px;
      background: #ffffff;
      border-radius: 13px;
      padding-bottom: 10px;
      .f-meal-title {
        font-weight: 500;
        font-size: 16px;
        color: #000000;
        display: flex;
        align-items: center;
        justify-content: space-between;
        padding: 20px 10px 5px 16px;
      }
      .f-free-box {
        width: 317px;
        height: 71px;
        background: rgba(255, 214, 181, 0.3);
        border-radius: 13px;
        font-weight: 400;
        font-size: 12px;
        color: #424242;
        display: flex;
        align-items: center;
        justify-content: space-between;
        padding: 0 13px 0 15px;
        margin-left: 17px;
        margin-top: 25px;
        .f-btn {
          padding: 5px 10px;
          background: #f28a33;
          border-radius: 15px;
          font-weight: 400;
          font-size: 11px;
          color: #ffffff;
        }
      }
      .f-empty {
        padding: 40px 0 0px 0;
        font-weight: 400;
        font-size: 14px;
        color: #666666;
        text-align: center;
        img {
          width: 68px;
          margin-bottom: 20px;
        }
      }
      .f-un-meal-list {
        margin-left: 17px;
        margin-top: 10px;
        li {
          margin-bottom: 14px;
          width: 317px;
          height: 71px;
          background: rgba(132, 167, 255, 0.3);
          border-radius: 13px;
          font-weight: 400;
          font-size: 12px;
          color: #424242;
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding: 0 13px 0 19px;
          position: relative;
          .f-btn {
            background: #135dfa;
            border-radius: 13px;
            font-weight: 400;
            font-size: 11px;
            color: #ffffff;
            padding: 5px 20px;
          }
          .f-time {
            position: absolute;
            right: 13px;
            bottom: 8px;
            text-align: right;
            font-weight: 300;
            font-size: 9px;
            color: #424242;
          }
        }
      }
      .f-meal-list {
        padding: 0 17px;
        margin-top: 20px;
        li {
          background: rgba(132, 167, 255, 0.3);
          border-radius: 13px;
          padding: 18px 13px;
          margin-bottom: 14px;
        }
        .f-name {
          font-weight: 400;
          font-size: 12px;
          color: #424242;
        }
        .f-chart {
          width: 100%;
          height: 5px;
          background: #ffffff;
          border-radius: 6px;
          position: relative;
          margin: 5px 0 5px 0;
          .f-chart-inner {
            content: "";
            position: absolute;
            left: 0;
            top: 0;
            height: 5px;
            border-radius: 6px;
            background: linear-gradient(270deg, #c6379c 0%, #3c65aa 100%);
          }
        }
        .f-box-01 {
          display: flex;
          align-items: center;
          justify-content: space-between;
          font-weight: 300;
          font-size: 8px;
          color: #666666;
        }
        .f-box-02 {
          display: flex;
          align-items: center;
          justify-content: space-between;
          font-weight: 500;
          font-size: 12px;
          color: #000000;
          margin-bottom: 15px;
        }
        .f-box-03 {
          text-align: right;
          font-weight: 300;
          font-size: 9px;
          color: #424242;
        }
      }
    }
  }
}
</style>
