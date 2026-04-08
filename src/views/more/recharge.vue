<template>
  <section class='f-recharge'>
    <section class="f-header">
      <p>{{cardInfo.yklIccid}}</p>
      <p>卡余额（元）</p>
      <p>{{balance}}</p>
    </section>

    <section class="f-recharge-box">
      <ul class="f-price-box">
        <li v-for="(item,index) in tableData" :key="index" @click="setPrice(item)">
          <p>{{ (item.rechargeMoney/100) }}&nbsp;<span style="font-size: 14px;">元</span></p>
          <p>售价 {{ (item.payMoney/100).toFixed(2)}}元</p>
        </li>
        <li class="f-custom" v-show="!showInput" @click="setShowInput">自定义</li>
        <li class="f-input-box" v-show="showInput" style="margin: 0;">
          <input class="f-input" v-model="price" type="number" placeholder="请输入10~1000元(整数）" @input="validateInput">
          <van-button class="f-input-btn" type="primary" v-if="price"
            @click="openPopup()">售价{{ Number(price).toFixed(2)}}元</van-button>
        </li>
      </ul>

      <div class="f-tips">
        <p>温馨提示：卡余额&nbsp;<span style="color:#FB4544">仅用于订购本号卡的国外套餐订购业务使用</span>，</p>
        <p class="f-mt-05">不支持代充以及其它业务使用。</p>
      </div>
    </section>

    <van-popup v-model:show="popup" position="bottom" round class="f-popup" closeable style="background: #F5F5F5;">
      <p class="f-title">卡余额充值</p>
      <section class="f-card">
        <p>环球运营商服务标识</p>
        <p class="f-mt-10">
          <span>{{cardInfo.code}}</span>
        </p>
      </section>

      <section class="f-card">
        <p class="f-card-title">
          <span>充值金额</span>
          <span>{{rechargeMoney}} 元</span>
        </p>
        <p class="f-mt-05" style="color: #FF5959;">售价：{{ Number(price).toFixed(2)}}元</p>
      </section>

      <section class="f-card">
        <p class="f-card-title">
          <span>付款方式</span>
        </p>
        <div class="f-content">
          <van-radio-group v-model="orderForm.payType" shape="dot">
            <van-radio :name="1" label-position="left" icon-size="16px">
              <div class="f-pay-box">
                <img src="@/assets/icons/withdraw_icon_wx.png" alt="">
                <p>微信支付</p>
              </div>
            </van-radio>
            <van-radio :name="3" label-position="left" icon-size="16px" style="margin-top: 15px;">
              <div class="f-pay-box">
                <img src="@/assets/icons/withdraw_icon_zfb.png" alt="">
                <p>支付宝支付</p>
              </div>
            </van-radio>
          </van-radio-group>
        </div>
      </section>

      <div class="f-agreement">
        <van-checkbox v-model="checked" checked-color="#3366FF" icon-size="16px">
          我已阅读并同意
          <span style="color: #3967D9;">《全讯物联充值协议》</span>
        </van-checkbox>
      </div>

      <div class="f-bottom-box">
        <div class="g-flex-ct f-price">
          <p style="color: #0B0000;font-size: 14px;">合计</p>
          <p class="f-ml-10">CNY {{ Number(price).toFixed(2)}}</p>
        </div>
        <van-button type="primary" round size="small" @click="yklRechargeSubmit()">
          <p style="padding: 20px 30px">去支付</p>
        </van-button>
      </div>
    </van-popup>
  </section>
</template>
  
<script>
import { errorDeal, getStore, successDeal } from '@/utils/utils';
import { ref, reactive, toRefs, onMounted, watch, nextTick } from 'vue';
import { useRouter, useRoute } from 'vue-router'
import { useStateStore } from '@/store'
import api from './api';
import JsBridge from '@/utils/JsBridge.js'

export default {
  setup(props, context) {
    const store = useStateStore()

    const router = useRouter()
    const route = useRoute();

    const state = reactive({
      cardInfo: getStore('CARD_INFO'),

      tableData: [],
      showInput: false,
      price: "",
      rechargeMoney: "",

      popup: false,
      checked: false,
      orderForm: {
        "openId": "",
        "payType": 1, // 支付方式，1-微信app，2-微信扫码支付，3-支付宝APP支付，6-微信JSAPI支付，7-支付宝网页支付，8-微信H5，9-支付宝手机网站支付,100-账户余额支付
        "returnUrl": "",
        "sysOrderId": ""
      },

      balance: 0,
      bindInfo: getStore('BIND_INFO'),

      id: '',
    })

    onMounted(() => {
      store.setNavBar({
        title: '充值',
        show: true,
        left: true,
        leftType: 'back',
        right: true,
        rightText: '收支明细',
        path: '/rechargeList'
      })

      getYklRecharge()
      getYklBalance()
    })

    // 获取充值金额配置
    const getYklRecharge = () => {
      api.yklRecharge({ iccid: state.cardInfo.yklIccid }).then(res => {
        state.tableData = res.data.reverse()
      })
    }

    // 获取卡余额
    const getYklBalance = () => {
      api.yklBalance({ code: state.cardInfo.code }).then(res => {
        if (res.data.balance) {
          state.balance = (res.data.balance / 10 / 10).toFixed(2)
        }
      }).catch(err => {
        let data = getStore('yklBalance')
        if (data && data.balance) {
          state.balance = (data.balance / 10 / 10).toFixed(2)
        }
      })
    }

    const setShowInput = () => {
      state.showInput = true
      nextTick(() => {
        let dom = document.getElementsByClassName('f-input')[0]
        dom.focus()
      })
    }

    const validateInput = (event) => {
      let value = JSON.parse(JSON.stringify(event.target.value));

      // 移除非数字字符
      let rawValue = value.replace(/[^0-9]/g, '');
      let num = parseInt(rawValue, 10);

      // 处理超过1000的情况，立即调整
      if (rawValue && num > 1000) {
        state.price = '1000';
        return;
      }

      // 允许暂时输入小于10的值，显示处理后的数字（去除前导零）
      state.price = rawValue === '' ? '' : num.toString();
    }

    const openPopup = () => {
      if (state.price < 10) {
        errorDeal('请输入10~1000元(整数）')
        return
      }
      state.id = ''
      state.popup = true
    }

    const setPrice = (data) => {
      state.price = data.payMoney / 100
      state.rechargeMoney = data.rechargeMoney / 100
      state.id = data.id
      state.popup = true
    }

    // 下单
    const yklRechargeSubmit = () => {
      if (!state.checked) {
        errorDeal("请阅读并同意服务协议")
        return
      }

      let money = JSON.parse(JSON.stringify(state.price))
      let json = {
        code: state.cardInfo.code,
        "money": money * 10 * 10,
        id: state.id,
        rechargeType: state.id ? 1 : 2
      }
      api.yklRechargeSubmit(json).then(res => {
        state.sysOrderId = res.data.sysOrderId
        if (res.data.topay) {
          onSubmit(res.data)
        } else {
          successDeal('订单完成')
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
          "iccid": state.iccid,
          "openId": "",
          "payType": state.orderForm.payType,
          "returnUrl": "",
          "sysOrderId": state.sysOrderId
        }
        api.yklRechargePay(json).then(res => {
          // 微信支付
          if (state.orderForm.payType == 1) {
            JsBridge.callHandler('wxpay', res.data, (res1) => {
              try {
                let data = JSON.parse(res1)
                const { success } = data
                if (success) {
                  successDeal('订单完成')
                  state.popup = false
                  getYklBalance()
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
                  successDeal('订单完成')
                  state.popup = false
                  getYklBalance()
                } else {
                  errorDeal('支付失败！')
                }
              } catch {
                errorDeal('支付失败！')
              }
            })
          }
        })
      }
    }

    return {
      ...toRefs(state),
      validateInput,
      setShowInput,
      openPopup,
      yklRechargeSubmit,
      onSubmit,
      setPrice
    }
  }
}
</script>
  
<style lang='scss' scoped>
.f-recharge {
  .f-header {
    background-image: url("@/assets/imgs/recharge_bg_pic.png");
    background-size: 100% 100%;
    margin: 18px 14px 0 14px;
    padding: 18px 20px 20px 19px;
    color: #ffffff;
    font-weight: 400;
    font-size: 12px;
    p:first-child {
      font-weight: 500;
      font-size: 14px;
      text-align: right;
      margin-bottom: 3px;
    }
    p:last-child {
      font-weight: 500;
      font-size: 24px;
      margin-top: 10px;
    }
  }
  .f-recharge-box {
    width: 100%;
    background: linear-gradient(180deg, #c0d6ff 0%, #ffffff 94%);
    border-radius: 13px;
    padding: 28px 0 35px 0;
    .f-price-box {
      display: flex;
      align-items: center;
      justify-content: left;
      flex-wrap: wrap;
      padding-left: 13px;
      padding-right: 15px;
      li {
        margin-bottom: 17px;
        width: 108px;
        height: 61px;
        background: #ffffff;
        border-radius: 10px;
        border: 1px solid #aaaaaa;
        font-weight: 400;
        font-size: 10px;
        color: #666666;
        text-align: center;
        p:first-child {
          font-weight: 500;
          font-size: 24px;
          color: #fb4544;
          margin-top: 5px;
        }
      }
      li:nth-child(3n-1) {
        margin-left: 11px;
        margin-right: 11px;
      }
      .f-custom {
        line-height: 61px;
        font-weight: 500;
        font-size: 16px;
        color: #000000;
      }
      .f-input-box {
        width: 100%;
        position: relative;
        .f-input {
          width: 100%;
          height: 100%;
          padding-left: 18px;
          border-radius: 10px;
          font-weight: 500;
          font-size: 24px;
          color: #000000;
        }
        input::-webkit-input-placeholder {
          font-size: 16px;
          color: #aaaaaa;
        }
        .f-input-btn {
          position: absolute;
          right: 10px;
          top: 50%;
          transform: translateY(-50%);
          font-size: 12px;
          border-radius: 10px;
        }
      }
    }
    .f-tips {
      font-weight: 400;
      font-size: 12px;
      color: #010101;
      padding-left: 16px;
      margin-top: 27px;
    }
  }
  .f-popup {
    .f-title {
      font-weight: 500;
      font-size: 16px;
      color: #000000;
      text-align: center;
      padding: 14px 0 0px 0;
    }
    .f-card {
      width: 347px;
      background: rgba(255, 255, 255, 0.7);
      border-radius: 13px;
      margin: 14px;
      font-weight: 500;
      font-size: 14px;
      color: #0b0000;
      padding: 17px 15px 20px 20px;
      .f-card-title {
        font-weight: 500;
        font-size: 14px;
        color: #0b0000;
        display: flex;
        align-items: center;
        justify-content: space-between;
      }
      .f-content {
        margin-top: 20px;
        font-weight: 400;
        font-size: 12px;
        color: #424242;
        .p {
          height: 20px;
        }
        .f-pay-box {
          display: flex;
          align-items: center;
          font-weight: 400;
          font-size: 14px;
          color: #000000;
          width: 280px;
          img {
            width: 30px;
            height: 30px;
            margin-right: 10px;
          }
        }
      }
    }
    .f-agreement {
      display: flex;
      align-items: center;
      font-weight: 300;
      font-size: 12px;
      color: #424242;
      margin: 12px 24px;
    }
    .f-bottom-box {
      width: 375px;
      background: #ffffff;
      box-shadow: -2px 0px 7px 1px rgba(171, 171, 171, 0.85);
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 14px 17px 20px 17px;
      .f-price {
        font-weight: 500;
        font-size: 16px;
        color: #ff3f3f;
      }
    }
  }
}
</style>