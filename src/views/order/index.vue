<template>
  <section class='f-order'>
    <ul class="f-tabs">
      <li :class="{'f-active-tab':activeTab == 1 }" @click="changeTab(1)">环球套餐</li>
      <li :class="{'f-active-tab':activeTab == 3 }" @click="changeTab(3)">eSIM充次</li>
      <li :class="{'f-active-tab':activeTab == 2 }" @click="changeTab(2)">余额充值</li>
    </ul>
    <van-pull-refresh id="orderPullRefresh" v-model="refreshing" @refresh="onRefresh" style="overflow-y: auto;flex:1">
      <van-list v-model:loading="loading" :finished="finished" finished-text="没有更多了" @load="onLoad">
        <section class="f-card-list" v-for="(item, index) in tableData" :key="index" @click="toDetail(item)">
          <div class="f-title">
            <p>{{item.iccid || '--'}}</p>
            <p style="font-weight: 100;font-size: 11px;">{{getDateTime(item.createTime)[6]}}</p>
          </div>
          <section class="f-content">
            <div class="g-flex-ct" v-if="activeTab == 1">
              <img style="width: 42px;height: 42px;" :src="mealImg" alt="">
              <div style="margin-left: 8px;">
                <p>{{item.packageName}}</p>
                <p class="f-mt-10" style="font-size: 10px;color: #666666;">数量：{{item.buyNum}}</p>
              </div>
            </div>
            <div class="g-flex-ct" v-if="activeTab == 2">
              <img style="width: 42px;height: 42px;" :src="rechargeImg" alt="">
              <div style="margin-left: 8px;">
                <p>充值{{item.rechargeMoney/100}}元</p>
              </div>
            </div>
            <div class="g-flex-ct" v-if="activeTab == 3">
              <img style="width: 42px;height: 42px;" :src="esimImg" alt="">
              <div style="margin-left: 8px;">
                <p>eSIM安装次数 {{ item.increaseCount }}次</p>
              </div>
            </div>
            <div>
              <p style="font-size: 11px;color:#acacac;text-align: right;">{{ orderStatus[item.orderStatus] }}</p>
              <p class="f-mt-10" style="font-size: 14px;color: #FF3F3F;">¥ {{ (item.payMoney/100).toFixed(2) }}</p>
            </div>
          </section>
        </section>
      </van-list>
    </van-pull-refresh>

  </section>
</template>
    
<script>
import { ref, reactive, toRefs, onMounted, nextTick, onActivated } from 'vue';
import { useRouter, useRoute } from 'vue-router'
import { useStateStore } from '@/store'
import api from './api'
import { getDateTime, setStore, getImgUrl } from '@/utils/utils';
import { getStore } from '../../utils/utils';

export default {
  name: 'order',
  setup(props, context) {
    const store = useStateStore()

    const router = useRouter()
    const route = useRoute();

    const state = reactive({
      searchForm: {
        "endTime": "",
        "iccid": "",
        "orderBy": "",
        "page": 1,
        "size": 10,
        "startTime": ""
      },

      loading: false,
      finished: false,
      refreshing: false,
      tableData: [],
      total: 0,

      mealImg: getImgUrl('icon_order.png'),
      rechargeImg: getImgUrl('icon_recharge.png'),
      esimImg: getImgUrl('icon_esim.png'),
      activeTab: 1,

      orderStatus: {
        '5': '待支付',
        '9': '待处理',
        '10': '已支付',
        '130': '已退款',
        '140': '退款失败'
      }
    })

    onMounted(() => {
      store.setNavBar({
        title: '我的订单',
        show: true,
        left: true,
        leftType: 'back',
        right: false,
        rightType: 'search',
        bg: '',
      })
    })

    onActivated(() => {
      let scrollTop = getStore('scrollTop')?.scrollTop
      if (scrollTop) {
        var element = document.getElementById('orderPullRefresh');
        element.scrollTo({
          top: scrollTop,
          // behavior: 'smooth' // 使滚动平滑进行
        });
      }
    })

    const onLoad = () => {
      let json = JSON.parse(JSON.stringify(state.searchForm))

      if (state.refreshing) {
        state.tableData = [];
        state.refreshing = false;
      }

      let apiName = state.activeTab == 1 ? 'yklOrder' : state.activeTab == 2 ? 'yklRechargeOrder' : 'esimOrder'
      api[apiName](json).then(res => {
        state.refreshing = false

        if (res.data.list.length) state.searchForm.page += 1
        state.tableData.push(...res.data.list)

        // 防止触发两次
        if (state.tableData.length >= res.data.total) {
          state.finished = true;
        } else {
          state.finished = false;
        }

        // 加载状态结束
        state.loading = false;

        // 数据全部加载完成
        if (state.tableData.length < 10) {
          state.finished = true;
        }
      }).catch(err => {
        state.loading = false;
        state.finished = true;
        state.refreshing = false
      })
    };

    const onRefresh = () => {
      state.searchForm.page = 1

      // 清空列表数据
      state.finished = false;

      // 重新加载数据
      // 将 loading 设置为 true，表示处于加载状态
      state.loading = true;
      onLoad();
    };

    const toDetail = (data) => {
      var element = document.getElementById('orderPullRefresh');
      var scrollTop = element.scrollTop;
      setStore('scrollTop', { scrollTop: scrollTop })
      setStore('ORDER_DETAIL', data)
      store.addCacheRoute('order');
      router.push({
        path: '/orderDetail',
        query: {
          sysOrderId: data.sysOrderId,
          activeTab: state.activeTab
        }
      })
    }

    const changeTab = (activeTab) => {
      state.tableData = [];
      state.activeTab = activeTab
      onRefresh()
    }

    return {
      ...toRefs(state),
      getDateTime,
      onLoad,
      onRefresh,
      toDetail,
      changeTab
    }
  }
}
</script>
    
<style lang='scss' scoped>
.f-order {
  display: flex;
  flex-direction: column;
  .f-tabs {
    background: #fff;
    display: flex;
    align-items: center;
    justify-content: space-around;
    font-weight: 400;
    font-size: 16px;
    color: #424242;
    padding-top: 20px;
    // margin-bottom: 14px;
    border-bottom: 1px solid #ececec;
    .f-active-tab {
      color: #3967d9;
      border-bottom: 2px solid #3967d9;
    }
    li {
      border-bottom: 2px solid #fff;
      padding-bottom: 9px;
    }
  }
  .f-card-list {
    background: #ffffff;
    border-radius: 13px;
    padding: 18px 15px 23px 14px;
    margin: 19px 14px;
    .f-title {
      display: flex;
      align-items: center;
      justify-content: space-between;
      font-weight: 400;
      font-size: 14px;
      color: #424242;
    }
    .f-content {
      margin-top: 20px;
      display: flex;
      align-items: center;
      justify-content: space-between;
      font-weight: 400;
      font-size: 12px;
      color: #424242;
    }
  }
}
</style>