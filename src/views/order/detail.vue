<template>
  <section class='f-order-detail'>
    <section v-if="activeTab == 1 || activeTab == 3" class="f-goods-box">
      <p>{{ orderInfo.iccid || '--' }}</p>
      <section class="f-flex-between f-desc">
        <div>
          <p>{{orderInfo.packageName}}</p>
          <p class="f-mt-05" style="font-size: 10px;color: #666666;">数量：{{orderInfo.buyNum}}</p>
        </div>
        <img style="width: 42px;height: 42px;" :src="activeTab == 1? mealImg: esimImg" alt="">
      </section>
    </section>

    <ul class="f-list-box">
      <li>
        <p>系统订单号</p>
        <p>{{orderInfo.sysOrderId}}</p>
      </li>
      <li>
        <p>交易流水号</p>
        <p>{{orderInfo.payOrderId || '--'}}</p>
      </li>
      <li v-if="orderInfo.orderStatus">
        <p>订单状态</p>
        <p>{{ orderStatus[orderInfo.orderStatus] }}</p>
      </li>
      <li>
        <p>下单时间</p>
        <p>{{getDateTime(orderInfo.createTime)[6]}}</p>
      </li>
      <li>
        <p>支付方式</p>
        <p>{{orderInfo.payType == 2? '微信支付': orderInfo.payType == 3? '支付宝支付': '余额支付'}}</p>
      </li>
      <li>
        <p>支付时间</p>
        <p>{{getDateTime(orderInfo.payTime)[6]}}</p>
      </li>
      <li>
        <p>支付金额</p>
        <p style="color:#FF3F3F">¥ {{ (orderInfo.payMoney/100).toFixed(2) }}</p>
      </li>
    </ul>
  </section>
</template>
  
<script>
import { ref, reactive, toRefs, onMounted, watch, onBeforeUnmount } from 'vue';
import { useRouter, useRoute } from 'vue-router'
import { useStateStore } from '@/store'
import { getDateTime, getStore, getImgUrl } from '@/utils/utils';
import api from './api';

export default {
  setup(props, context) {
    const store = useStateStore()

    const router = useRouter()
    const route = useRoute();

    const state = reactive({
      activeTab: route.query.activeTab,
      orderInfo: {},

      orderStatus: {
        '5': '待支付',
        '9': '待处理',
        '10': '已支付',
        '130': '已退款',
        '140': '退款失败'
      },

      mealImg: getImgUrl('icon_order.png'),
      rechargeImg: getImgUrl('icon_recharge.png'),
      esimImg: getImgUrl('icon_esim.png'),
    })

    onMounted(() => {
      store.setNavBar({
        title: '订单详情',
        show: true,
        left: true,
        leftType: 'back',
        right: false,
        rightType: 'search',
        bg: '',
      })

      if (state.activeTab == 1) {
        getYklOrderDetail()
      } else {
        state.orderInfo = getStore('ORDER_DETAIL')
      }
    })

    const getYklOrderDetail = () => {
      api.yklOrderDetail({ sysOrderId: route.query.sysOrderId }).then(res => {
        state.orderInfo = res.data
      })
    }

    onBeforeUnmount(() => {
    })

    return {
      ...toRefs(state),
      getDateTime
    }
  }
}
</script>
  
<style lang='scss' scoped>
.f-order-detail {
  padding: 19px 14px;
  .f-goods-box {
    background: #ffffff;
    border-radius: 13px;
    font-weight: 400;
    font-size: 14px;
    color: #000000;
    padding: 18px 15px 23px 14px;
    margin-bottom: 14px;
    .f-desc {
      margin-top: 20px;
      font-weight: 400;
      font-size: 12px;
      color: #424242;
    }
  }
  .f-list-box {
    background: #ffffff;
    border-radius: 13px;
    font-weight: 300;
    font-size: 11px;
    color: #666666;
    padding: 18px 15px 23px 14px;
    li {
      display: flex;
      justify-content: space-between;
      align-items: center;
      height: 30px;
      p:last-child {
        color: #000000;
      }
    }
  }
}
</style>