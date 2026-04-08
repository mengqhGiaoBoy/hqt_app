<template>
  <section class='f-esim-meal'>
    <div class="f-card f-user-code">
      <p>用户码</p>
      <p>{{ state.cardInfo.code }}</p>
    </div>

    <div class="f-card f-meal-box">
      <div class="f-meal">
        <img src="@/assets/imgs/home_pic_esim.png" alt="">
        <div class="f-meal-info">
          <p class="f-name">eSIM安装次数</p>
          <p class="f-desc">已选次数：<span>{{ state.formData.increaseCount }} 次</span></p>
          <p class="f-price">¥ {{ toThousands(state.formData.priceFen/100) }}
            <span>原价{{ toThousands(state.formData.showPriceFen/100) }}</span>
          </p>
        </div>
      </div>
      <p class="f-title">选择充值次数</p>
      <ul class="f-number-box">
        <li v-for="(item,index) in tableData" :key="index" :class="{'f-active':item.id == state.formData.id}"
          @click="state.formData = item">
          {{item.increaseCount}} 次
        </li>
      </ul>
    </div>

    <!-- 支付方式选择区域 -->
    <div class="f-card payment-methods">
      <p class="section-title">选择支付方式</p>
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
          <span style="font-size: 20px;">{{ toThousands(state.formData.priceFen/100) }}</span>
        </span>
      </div>
      <button class="pay-btn" @click="setEsimOrderSubmit(state.formData)">去支付</button>
    </div>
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

const state = reactive({
  packId: '',
  formData: {},

  cardInfo: getStore('CARD_INFO'),
  balance: 0,

  sysOrderId: '',
  orderForm: {
    "openId": "",
    "payType": 100, // 支付方式，1-微信app，2-微信扫码支付，3-支付宝APP支付，6-微信JSAPI支付，7-支付宝网页支付，8-微信H5，9-支付宝手机网站支付,100-账户余额支付
    "returnUrl": "",
    "sysOrderId": ""
  },
});

onMounted(() => {
  store.setNavBar({
    title: '充次数',
    show: true,
    left: true,
    leftType: 'back',
    right: true,
    bluetooth: true,
  })

  getEsimPackage();
  getYklBalance()
});

let tableData = ref([]);
const getEsimPackage = () => {
  let json = {
    "increaseCountMax": '',
    "increaseCountMin": '',
    "orderBy": "id DESC",
    "packageName": "",
    "page": 1,
    "size": 100
  }
  api.esimPackage(json).then(res => {
    tableData.value = res.data.list;
    if (res.data.list.length) {
      state.formData = res.data.list[0]
    }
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

// 订单提交
const setEsimOrderSubmit = (params) => {
  let json = {
    "code": state.cardInfo.code,
    num: 1,
    "packageId": params.id
  }
  api.esimOrderSubmit(json).then(res => {
    state.sysOrderId = res.data.sysOrderId
    if (res.data.topay) {
      setEsimToPay(res.data)
    } else {
      toOrderDetail()
    }
  })
}

// 订单支付
const setEsimToPay = () => {
  let json = {
    "openId": "",
    "payType": state.orderForm.payType,
    "returnUrl": "",
    "sysOrderId": state.sysOrderId,
    "code": state.cardInfo.code,
  }
  api.esimToPay(json).then(res => {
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

const toOrderDetail = () => {
  successDeal('支付成功！')
  setTimeout(() => {
    router.go(-1)
  }, 500)
}
</script>

<style scoped lang='scss'>
.f-esim-meal {
  .f-card {
    background-color: #fff;
    margin: 16px;
    border-radius: 8px;
    padding: 20px;
    box-shadow: 0 2px 8px rgba(0, 0, 0, 0.05);
  }
  .f-user-code {
    font-weight: 400;
    font-size: 16px;
    color: #0b0000;
    display: flex;
    align-items: center;
    justify-content: space-between;
  }
  .f-meal-box {
    .f-meal {
      display: flex;
      align-items: center;
      img {
        width: 76px;
        margin-right: 15px;
      }
      .f-meal-info {
        .f-name {
          font-weight: 500;
          font-size: 19px;
          color: #000000;
        }
        .f-desc {
          margin: 10px 0 5px 0;
          font-weight: 300;
          font-size: 14px;
          color: #666666;
          span {
            font-weight: 500;
            font-size: 14px;
            color: #3967d9;
          }
        }
        .f-price {
          font-weight: 500;
          font-size: 16px;
          color: #fd0100;
          span {
            margin-left: 15px;
            font-weight: 400;
            font-size: 11px;
            color: #666666;
            text-decoration-line: line-through;
          }
        }
      }
    }
    .f-title {
      font-weight: 400;
      font-size: 14px;
      color: #424242;
      margin: 20px 0;
    }
    .f-number-box {
      display: flex;
      align-items: center;
      flex-wrap: wrap;
      gap: 10px 26px;
      li {
        background: #ebebeb;
        border: 1px solid #ebebeb;
        border-radius: 25px;
        font-weight: 400;
        font-size: 14px;
        color: #000000;
        padding: 8px 28px;
      }
      .f-active {
        background: #edf2ff;
        border: 1px solid #3967d9;
        color: #3967d9;
      }
    }
  }
  .payment-methods {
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
}
</style>
