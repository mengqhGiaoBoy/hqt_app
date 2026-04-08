<template>
  <section class="f-meal-detail">
    <header class="f-head">
      <img class="f-return-img" src="@/assets/icons/return_btn_return.png" alt="" @click="goBack()">
      <van-swipe class="my-swipe" :autoplay="3000" indicator-color="white">
        <template v-if="state.backUrl && state.backUrl.length > 0">
          <van-swipe-item v-for="(item,index) in state.backUrl" :key="index">
            <img :src="item" alt="">
          </van-swipe-item>
        </template>
        <van-swipe-item v-else>
          <img src="@/assets/imgs/default.jpg" alt="">
        </van-swipe-item>
      </van-swipe>
      <div class="f-head-content">
        <p class="f-name">
          <span v-for="(item,index) in state.countryDescs" :key="item">
            {{ item }}
            <span v-show="state.countryDescs.length != index + 1">、</span>
          </span>
        </p>
        <div class="f-desc">
          <p v-show="state.mealSearch.period">使用天数：{{ state.mealSearch.period || '--' }}天</p>
          <p v-show="state.mealSearch.trafficDay">所需日流量：{{ state.mealSearch.trafficDay || '--' }}MB</p>
        </div>
      </div>
    </header>

    <section class="f-pack-box">
      <section v-for="(item,index) in tableData" :key="index">
        <p class="f-pack-title">{{item.name}}</p>
        <section class="f-card">
          <ul class="f-cell-box">
            <li v-for="(myItem,myIndex) in item.packageDataList.slice(0, 3)" :key="myIndex">
              <div>
                <p>{{ myItem.packageName || '--' }}</p>
                <!-- <p class="f-desc">{{ myItem.remark || '--' }}</p> -->
              </div>
              <div class="f-btn" @click="toDetail(myItem)">¥ {{ toThousands(myItem.actualPrice/100 || 0)}}</div>
            </li>
          </ul>
          <div class="f-more-btn" @click="showMore(item)">查看更多</div>
        </section>
      </section>
    </section>

    <van-popup class="f-popup" v-model:show="state.show" position="bottom" round closeable>
      <p class="f-title">{{state.showTitle}}</p>
      <ul class="f-cell-box">
        <li v-for="(item,index) in state.showList" :key="index">
          <div>
            <p>{{ item.packageName || '--' }}</p>
            <p class="f-desc">{{ item.remark || '--' }}</p>
          </div>
          <div class="f-btn" @click="toDetail(item)">¥ {{ toThousands(item.actualPrice/100 || 0)}}</div>
        </li>
      </ul>
    </van-popup>
  </section>
</template>

<script setup>
import { ref, reactive, toRefs, onMounted, watch } from 'vue';
import { useRouter, useRoute } from 'vue-router'
import { getStore, toThousands } from '../../utils/utils';
import api from './api'
import { useStateStore } from '@/store'
const store = useStateStore()

const router = useRouter()
const route = useRoute();

const state = reactive({
  show: false,
  showTitle: '',
  showList: [],

  mealSearch: {},
  countryDescs: [],
  backUrl: []
});

onMounted(() => {
  store.setNavBar({
    title: '',
    show: false,
  })

  state.mealSearch = getStore('mealSearch');
  state.countryDescs = state.mealSearch.countryDescs;

  getPackListMore()
})

let tableData = ref([])
const getPackListMore = () => {
  api.yklPackListMore(state.mealSearch).then(res => {
    tableData.value = res.data.list
    res.data.list.forEach(item => {
      if (item.backUrl) {
        state.backUrl.push(item.backUrl)
      }
    })
  })
}

const showMore = (data) => {
  state.show = true
  state.showTitle = data.name
  state.showList = data.packageDataList
}
const goBack = () => {
  router.go(-1)
}

const toDetail = (data) => {
  router.push({
    path: '/mealPay',
    query: {
      packId: data.packageId
    }
  })
}
</script>

<style scoped lang='scss'>
.f-meal-detail {
  .f-head {
    width: 375px;
    height: 251px;
    background-color: #3156e3;
    position: relative;
    .my-swipe {
      width: 100%;
      height: 100%;
      img {
        width: 100%;
        height: 100%;
      }
    }
    .f-head-content {
      position: absolute;
      bottom: 50px;
      left: 20px;
    }
    .f-name {
      font-weight: 500;
      font-size: 24px;
      color: #ffffff;
    }
    .f-desc {
      margin-top: 10px;
      font-weight: 400;
      font-size: 12px;
      color: #ffffff;
      display: flex;
      align-items: center;
      gap: 0 70px;
    }
  }
  .f-pack-box {
    position: absolute;
    top: 210px;
    width: 100%;
    background: #f2f3f5;
    border-radius: 13px;
    padding: 20px 12px 10px 12px;
    .f-pack-title {
      font-weight: 400;
      font-size: 16px;
      color: #000000;
      margin-left: 5px;
    }
    .f-card {
      margin-top: 10px;
      margin-bottom: 20px;
      width: 351px;
      background: #ffffff;
      border-radius: 15px;
      text-align: center;
      padding-bottom: 10px;
      .f-cell-box {
        li {
          display: flex;
          align-items: center;
          justify-content: space-between;
          font-weight: 400;
          font-size: 14px;
          color: #000000;
          padding: 17px 9px 13px 15px;
          .f-desc {
            font-weight: 400;
            font-size: 10px;
            color: #666666;
            margin-top: 6px;
          }
          .f-btn {
            font-weight: 500;
            font-size: 12px;
            color: #ffffff;
            background: #135dfa;
            border-radius: 20px;
            padding: 7px 11px;
          }
        }
        li:not(:last-child) {
          border-bottom: 1px solid #eeeeee;
        }
      }
      .f-more-btn {
        width: 147px;
        font-weight: 400;
        font-size: 14px;
        color: #000000;
        padding: 11px 0px;
        background: #dcdcdc;
        border-radius: 25px;
        margin: 29px 0 18px 102px;
      }
    }
  }
  .f-popup {
    padding: 16px 16px 24px 16px;
    max-height: 60%;
    .f-title {
      font-weight: 500;
      font-size: 19px;
      color: #000000;
    }
    .f-cell-box {
      margin-top: 10px;
      li {
        display: flex;
        align-items: center;
        justify-content: space-between;
        font-weight: 400;
        font-size: 14px;
        color: #000000;
        padding: 17px 9px 13px 15px;
        .f-desc {
          font-weight: 400;
          font-size: 10px;
          color: #666666;
          margin-top: 6px;
        }
        .f-btn {
          font-weight: 500;
          font-size: 12px;
          color: #ffffff;
          background: #135dfa;
          border-radius: 20px;
          padding: 7px 11px;
        }
      }
      li:not(:last-child) {
        border-bottom: 1px solid #eeeeee;
      }
    }
  }
}
</style>