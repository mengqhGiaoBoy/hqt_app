<template>
  <section class="meal-pay-container">
    <!-- 订单信息区域 -->
    <div class="order-info">
      <div class="package-info">
        <p class="package-name">{{state.formData.packageName}}</p>
        <p class="price">¥ {{ toThousands(state.formData.price/100)}}</p>
      </div>

      <div class="details">
        <div class="detail-item">
          <span class="label">流量</span>
          <span class="value">{{bytesToSize(state.formData.traffic)}}/天</span>
        </div>
        <div class="detail-item">
          <span class="label">有效期</span>
          <span class="value">{{state.formData.period}}天</span>
        </div>
        <div class="detail-item">
          <span class="label">套餐描述</span>
          <span class="value">{{state.formData.remark}}</span>
        </div>
      </div>

      <div class="view-detail">
        <a class="link" @click="state.show = true">查看详情 ></a>
      </div>
    </div>

    <!-- 支付方式选择区域 -->
    <div class="payment-methods">
      <h2 class="section-title">选择支付方式</h2>
      <div class="method-list">
        <van-radio-group v-model="state.orderForm.payType" shape="dot">
          <!-- 环球卡余额 -->
          <van-radio :name="100" icon-size="16px" label-position="left" style="justify-content: space-between;">
            <div class="method-item">
              <div class="method-icon">
                <img src="@/assets/icons/withdraw_icon_kayuer.png" alt="环球卡余额" />
              </div>
              <div class="method-text">
                <span>环球卡余额 {{state.balance}}元</span>
              </div>
            </div>
          </van-radio>

          <!-- 微信支付 -->
          <van-radio :name="1" icon-size="16px" label-position="left" style="justify-content: space-between;">
            <div class="method-item">
              <div class="method-icon">
                <img src="@/assets/icons/withdraw_icon_wx.png" alt="微信支付" />
              </div>
              <div class="method-text">
                <span>微信支付</span>
              </div>
            </div>
          </van-radio>

          <!-- 支付宝支付 -->
          <van-radio :name="3" icon-size="16px" label-position="left" style="justify-content: space-between;">
            <div class="method-item">
              <div class="method-icon">
                <img src="@/assets/icons/withdraw_icon_zfb.png" alt="支付宝支付" />
              </div>
              <div class="method-text">
                <span>支付宝支付</span>
              </div>
            </div>
          </van-radio>

        </van-radio-group>
      </div>
    </div>

    <!-- 底部支付栏 -->
    <div class="footer">
      <div class="total-price">
        实付 <span class="amount f-ml-05">¥
          <span style="font-size: 20px;">{{ toThousands(state.formData.price/100)}}</span>
        </span>
      </div>
      <button class="pay-btn" @click="yklOrderSubmit">去支付</button>
    </div>

    <van-popup class="f-popup" v-model:show="state.show" position="bottom" round closeable>
      <p class="f-title">套餐详情</p>
      <div class="f-card">
        <p class="f-card-title">适用区域</p>
        <p>{{state.formData.applicableArea}}</p>
      </div>
      <div class="f-card">
        <p class="f-card-title">使用须知</p>
        <p>{{ state.formData.hints }}</p>
      </div>
    </van-popup>
  </section>
</template>

<script setup>
import { onMounted, reactive, computed, ref } from 'vue';
import JsBridge from '@/utils/JsBridge.js'
import { useStateStore } from '@/store'
import { errorDeal, successDeal, getStore, bytesToSize, toThousands } from '@/utils/utils';
const store = useStateStore()

import { useRoute, useRouter } from 'vue-router'
const route = useRoute()
const router = useRouter()

import api from './api'

onMounted(() => {
  store.setNavBar({
    title: '确认订单',
    show: true,
    left: true,
    leftType: 'back',
    right: false,
    bluetooth: true,
  })
})

const state = reactive({
  show: false,

  packId: route.query.packId,
  formData: {},

  cardInfo: getStore('CARD_INFO'),
  balance: 0,

  sysOrderId: '',
  fromUserId: route.query.fromUserId,
  orderForm: {
    "openId": "",
    "payType": 100, // 支付方式，1-微信app，2-微信扫码支付，3-支付宝APP支付，6-微信JSAPI支付，7-支付宝网页支付，8-微信H5，9-支付宝手机网站支付,100-账户余额支付
    "returnUrl": "",
    "sysOrderId": ""
  },
});

onMounted(() => {
  getYklPackDetail()
  if (state.cardInfo.code) {
    getYklBalance()
  }
})

const getYklPackDetail = () => {
  let json = {
    packId: state.packId
  }
  api.yklPackDetail(json).then(res => {
    state.formData = res.data
  })
}

// 获取卡余额
const getYklBalance = () => {
  api.yklBalance({ code: state.cardInfo.code }).then(res => {
    if (res.data.balance) {
      state.balance = (res.data.balance / 10 / 10).toFixed(2)
    }
  })
}

// 下单
const yklOrderSubmit = () => {
  if (!state.cardInfo.code) {
    errorDeal('请先绑定卡片')
    return
  }
  let json = {
    "code": state.cardInfo.code,
    num: 1,
    "packageId": state.packId
  }
  api.yklOrderSubmit(json).then(res => {
    state.sysOrderId = res.data.sysOrderId
    if (res.data.topay) {
      onSubmit(res.data)
    } else {
      toOrderDetail()
    }
  })
}

const onSubmit = () => {
  if (state.fromUserId) {
    /**
     * h5支付
     */
    let json = {
      "openId": state.openId,
      "payType": '', // 	支付方式，2：微信扫码支付，6：微信JSAPI支付，7：支付宝网页支付，8:微信H5，9：支付宝手机网站支付
      "returnUrl": `${location.origin}/app/#/order/success?sysOrderId=${route.query.sysOrderId}&type=2&fromUserId=${state.fromUserId}`,
      "sysOrderId": route.query.sysOrderId
    }
    if (state.orderForm.payType == 1) {
      json.payType = 6
    }
    if (state.orderForm.payType == 3) {
      json.payType = 9
    }

    api.goodsPayH5(json).then(res => {
      // 微信支付
      if (state.orderForm.payType == 1) {
        wxTopay(res.data)
      }

      // 支付宝支付
      if (state.orderForm.payType == 3) {
        // 将接口返回的Form表单显示到页面
        document.querySelector('body').innerHTML = res.data.payQRCode; // res.data就是支付宝返回给你的form
        //调用submit 方法
        document.forms[0].submit()
      }
    })
  } else {
    /**
     * app内支付
     */
    let json = {
      iccid: state.iccid,
      "openId": "",
      "payType": state.orderForm.payType,
      "returnUrl": "",
      "sysOrderId": state.sysOrderId,
      "code": state.cardInfo.code,
    }
    api.yklOrderPay(json).then(res => {
      // 微信支付
      if (state.orderForm.payType == 1) {
        JsBridge.callHandler('wxpay', res.data, (res1) => {
          try {
            let data = JSON.parse(res1)
            const { success } = data
            if (success) {
              toOrderDetail()
            } else {
              errorDeal('支付失败！')
            }
          } catch {
            errorDeal('支付失败！')
          }
        })
      }

      // 支付宝支付
      if (state.orderForm.payType == 3) {
        JsBridge.callHandler('alipay', res.data.payQRCode, (res1) => {
          try {
            let data = JSON.parse(JSON.parse(res1).msg)
            if (data.alipay_trade_app_pay_response.code == 10000) {
              toOrderDetail()
            } else {
              errorDeal('支付失败！')
            }
          } catch {
            errorDeal('支付失败！')
          }
        })
      }

      // 余额支付
      if (state.orderForm.payType == 100 && res.data.result) {
        toOrderDetail()
      }
    })
  }
}

const toOrderDetail = () => {
  successDeal('支付成功！')
  setTimeout(() => {
    router.replace({
      path: '/mealOrderDetail',
      query: {
        sysOrderId: state.sysOrderId
      }
    })
  }, 500)
}
</script>

<style scoped lang="scss">
.meal-pay-container {
  font-family: "PingFang SC", "Microsoft YaHei", sans-serif;
  background-color: #f5f5f5;
  .order-info {
    background-color: #fff;
    margin: 16px;
    border-radius: 8px;
    padding: 20px;
    box-shadow: 0 2px 8px rgba(0, 0, 0, 0.05);

    .package-info {
      margin-bottom: 16px;

      .package-name {
        font-weight: 500;
        font-size: 19px;
        color: #000000;
      }

      .price {
        font-weight: 500;
        font-size: 19px;
        color: #ff4444;
        text-align: right;
        margin-top: 5px;
      }
    }

    .details {
      margin-bottom: 16px;

      .detail-item {
        display: flex;
        justify-content: space-between;
        padding: 8px 0;
        border-bottom: 1px solid #eee;

        &:last-child {
          border-bottom: none;
        }

        .label {
          color: #999;
          font-size: 14px;
        }

        .value {
          color: #333;
          font-size: 14px;
        }
      }
    }

    .view-detail {
      text-align: center;

      .link {
        color: #007aff;
        font-size: 14px;
        text-decoration: none;
      }
    }
  }

  .payment-methods {
    background-color: #fff;
    margin: 16px;
    border-radius: 8px;
    padding: 20px;
    box-shadow: 0 2px 8px rgba(0, 0, 0, 0.05);

    .section-title {
      font-weight: 500;
      font-size: 19px;
      color: #180006;
      margin-bottom: 16px;
    }

    .method-list {
      .method-item {
        display: flex;
        align-items: center;
        padding: 12px 0;
        border-bottom: 1px solid #eee;

        &:last-child {
          border-bottom: none;
        }

        .method-icon {
          width: 32px;
          height: 32px;
          margin-right: 12px;

          img {
            width: 100%;
            height: 100%;
            border-radius: 50%;
          }
        }

        .method-text {
          flex: 1;
          font-size: 15px;
          color: #333;
        }
      }
    }
  }

  .footer {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 16px;
    background-color: #fff;
    box-shadow: 0 -2px 8px rgba(0, 0, 0, 0.05);
    position: fixed;
    bottom: 0;
    left: 0;
    right: 0;

    .total-price {
      font-size: 16px;
      color: #333;

      .amount {
        font-weight: 500;
        font-size: 14px;
        color: #ff3f3f;
      }
    }

    .pay-btn {
      width: 160px;
      height: 40px;
      background-color: #3967d9;
      color: white;
      border: none;
      border-radius: 20px;
      font-size: 16px;
      font-weight: 500;
      cursor: pointer;
      transition: background-color 0.3s ease;

      &:hover {
        background-color: #0056b3;
      }
    }
  }
  .f-popup {
    padding: 16px 16px 24px 16px;
    max-height: 60%;
    background: #f2f3f5;
    .f-title {
      font-weight: 500;
      font-size: 19px;
      color: #000000;
    }
    .f-card {
      background: #ffffff;
      border-radius: 13px;
      margin-top: 18px;
      padding: 15px 13px 20px 19px;
      font-weight: 400;
      font-size: 14px;
      color: #666666;
      .f-card-title {
        font-weight: 500;
        font-size: 16px;
        color: #000000;
        margin-bottom: 15px;
      }
    }
  }
}
</style>