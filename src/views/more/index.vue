<template>
  <section class='f-more'>
    <section class="f-user-box">
      <div class="g-flex-ct">
        <img class="f-img01" src="@/assets/icons/me_icon_head.png" alt="">
        <p class="f-ml-10">{{state.userInfo.name}}</p>
      </div>
      <!-- <img class="f-img02" src="@/assets/icons/me_icon_notify_s.png" alt=""> -->
    </section>

    <section class="f-price-box">
      <div class="f-price-body">
        <div class="f-price-title">
          <img src="@/assets/icons/me_icon_account.png" alt="">
          <p>环球卡余额</p>
        </div>
        <div class="f-price">
          <p>
            <span style="font-weight: 400;font-size: 16px;">¥</span>
            <span class="f-ml-05">{{toThousands(state.balance)}}</span>
          </p>
          <!-- <p class="f-btn" @click="setYklCardActivate()">余额激活</p> -->
        </div>
        <p class="f-price-tips">温馨提示：该卡余额可用于订购环球套餐套餐和eSIM安装次数</p>
      </div>
      <div class="f-price-footer">
        <div @click="pageJump('/recharge',true)">充值</div>
        <div @click="pageJump('/rechargeList')">收支明细</div>
      </div>
    </section>

    <ul class="f-cell-box">

      <li class="f-cell f-mb-16" @click="pageJump('/order')">
        <div class="f-flex-end">
          <img style="width: 18px" src="@/assets/icons/more_icon_eim_order.png" alt="">
          <p class="f-ml-10">我的订单</p>
        </div>
        <img style="width: 6px;height: 10px;" src="@/assets/icons/more_btn_enter.png" alt="">
      </li>
      <!-- <li class="f-cell f-no-radius-top f-mb-16">
        <div class="f-flex-end">
          <img style="width: 18px;" src="@/assets/icons/more_icon_eim_order.png" alt="">
          <p class="f-ml-10">eSIM订单</p>
        </div>
        <img style="width: 6px;height: 10px;" src="@/assets/icons/more_btn_enter.png" alt="">
      </li> -->

      <!-- <li class="f-cell f-no-radius-bottom" @click="pageJump('/card')">
        <div class="f-flex-end">
          <img style="width: 20px" src="@/assets/icons/more_icon_manage.png" alt="">
          <p class="f-ml-10">环球卡管理</p>
        </div>
        <img style="width: 6px;height: 10px;" src="@/assets/icons/more_btn_enter.png" alt="">
      </li> -->
      <li class="f-cell f-no-radius-bottom " @click="pageJump('/cardUnBind')">
        <div class="f-flex-end">
          <img style="width: 20px" src="@/assets/icons/more_icon_manage.png" alt="">
          <p class="f-ml-10">环球卡管理</p>
        </div>
        <img style="width: 6px;height: 10px;" src="@/assets/icons/more_btn_enter.png" alt="">
      </li>
      <li class="f-cell f-no-radius-top f-mb-16" @click="pageJump('/account')">
        <div class="f-flex-end">
          <img style="width: 19px;" src="@/assets/icons/more_icon_account.png" alt="">
          <p class="f-ml-10">账号与安全</p>
        </div>
        <img style="width: 6px;height: 10px;" src="@/assets/icons/more_btn_enter.png" alt="">
      </li>

      <li class="f-cell f-no-radius-bottom" @click="pageJump('/introduce')">
        <div class="f-flex-end">
          <img style="width: 18px" src="@/assets/icons/more_icon_introduce.png" alt="">
          <p class="f-ml-10">了解eSIM<sup>+</sup> 环球卡</p>
        </div>
        <img style="width: 6px;height: 10px;" src="@/assets/icons/more_btn_enter.png" alt="">
      </li>
      <li class="f-cell f-no-radius" @click="toKF('')">
        <div class="f-flex-end">
          <img style="width: 21px;" src="@/assets/icons/more_icon_service.png" alt="">
          <p class="f-ml-10">客服中心</p>
        </div>
        <img style="width: 6px;height: 10px;" src="@/assets/icons/more_btn_enter.png" alt="">
      </li>
      <li class="f-cell f-no-radius" @click="pageJump('/about')">
        <div class="f-flex-end">
          <img style="width: 20px" src="@/assets/icons/more_icon_about.png" alt="">
          <p class="f-ml-10">关于环球通</p>
        </div>
        <img style="width: 6px;height: 10px;" src="@/assets/icons/more_btn_enter.png" alt="">
      </li>
      <li class="f-cell f-no-radius-top f-mb-16" @click="pageJump('/share')">
        <div class="f-flex-end">
          <img style="width: 19px;" src="@/assets/icons/more_icon_share.png" alt="">
          <p class="f-ml-10">分享环球通</p>
        </div>
        <img style="width: 6px;height: 10px;" src="@/assets/icons/more_btn_enter.png" alt="">
      </li>

      <li class="f-cell" @click="handleQuit()">
        <div class="f-flex-end">
          <img style="width: 21px;" src="@/assets/icons/more_icon_logout.png" alt="">
          <p class="f-ml-10">退出登录</p>
        </div>
        <img style="width: 6px;height: 10px;" src="@/assets/icons/more_btn_enter.png" alt="">
      </li>
    </ul>
  </section>
</template>

<script setup>
import { reactive, onMounted, computed, onActivated, ref } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { useStateStore } from '@/store'
import { errorDeal, getStore, removeStore, toThousands, successDeal } from '../../utils/utils'
import api from './api'
import { showConfirmDialog, showLoadingToast, closeToast } from 'vant';
import JsBridge from '@/utils/JsBridge.js'

const store = useStateStore()

const router = useRouter()
const route = useRoute();

const state = reactive({
  userInfo: {},
  cardInfo: {},

  balance: 0
})

onMounted(() => {
  store.setNavBar({
    title: '',
    show: false,
  })
  store.removeCacheRoute('order');

  state.userInfo = getStore('USER_INFO')
  state.cardInfo = getStore('CARD_INFO')
  removeStore('scrollTop')

  if (state.cardInfo.code) {
    getYklBalance()
  }
})

const pageJump = (path, flag) => {
  if (flag && !state.cardInfo.code) {
    errorDeal('请先绑定卡片')
    return
  }
  // if (path == '/share') {
  //   successDeal('功能开发中，敬请期待~')
  //   return
  // }
  router.push(path)
}

const handleQuit = () => {
  showConfirmDialog({
    title: '提示',
    message: '您确定要退出登录吗？',
  }).then(() => {
    state.userInfo = {}
    // removeStore('CARD_INFO')
    api.quit().then(res => {
      removeStore('USER_INFO')
      router.replace('/')
    }).catch(err => {
      removeStore('USER_INFO')
      router.replace('/')
    })
  }).catch(() => { });
}

// 打开客服
const toKF = () => {
  let json = {
    appid: 'wx7e5c92d32d8422d0', // 基座appId
    corpId: 'ww7a13be32a551585b', // 企业id
    url: 'https://work.weixin.qq.com/kfid/kfc06dc254e586f06b9', // 企业客服链接
  }
  JsBridge.callHandler('toKF', json, (response) => { })
}

// 卡激活
const setYklCardActivate = () => {
  api.yklCardActivate({ code: state.cardInfo.code }).then(res => {
    successDeal('激活成功')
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
</script>

<style scoped lang='scss'>
.f-more {
  background-color: #ebeefb !important;
  background-image: url("@/assets/imgs/me_bg_pic.jpg");
  background-size: 100% 350px;
  background-repeat: no-repeat;
  padding: 12px 12px 25px 12px;
  .f-user-box {
    display: flex;
    align-items: center;
    justify-content: space-between;
    font-weight: 500;
    font-size: 19px;
    color: #000000;
    padding: 27px 4px 15px 5px;
    .f-img01 {
      width: 45px;
    }
    .f-img02 {
      width: 24px;
    }
  }
  .f-price-box {
    background-image: url("@/assets/imgs/me_pic_balance_bg.png");
    background-size: 100% 121px;
    background-repeat: no-repeat;
    font-weight: 500;
    font-size: 27px;
    color: #000000;
    position: relative;
    background-color: #e9f2fd;
    border-radius: 17px;
    box-shadow: 1px 1px 1px rgba(0, 0, 0, 0.1);
    .f-price-body {
      padding: 15px 19px 7px 16px;
    }
    .f-price-title {
      display: flex;
      align-items: end;
      font-weight: 500;
      font-size: 16px;
      color: #003f8d;
      img {
        width: 21px;
        margin-right: 5px;
      }
    }
    .f-price {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-top: 15px;
      .f-btn {
        padding: 6px 9px;
        background: #abd5ff;
        border-radius: 20px;
        font-weight: 500;
        font-size: 12px;
        color: #003f8d;
      }
    }
    .f-price-tips {
      font-weight: 300;
      font-size: 8px;
      color: #003f8d;
      text-align: right;
      margin-top: 10px;
    }
    .f-price-footer {
      display: flex;
      align-items: center;
      font-weight: 500;
      font-size: 14px;
      color: #003f8d;
      padding: 20px 0 12px 0;
      div {
        width: 50%;
        text-align: center;
      }
      div:first-child {
        border-right: 1px solid #8cbdee;
      }
    }
  }
  .f-cell-box {
    margin-top: 19px;
    .f-cell {
      position: relative;
      padding: 18px 11px;
      background: #ffffff;
      border-radius: 13px;
      display: flex;
      align-items: center;
      justify-content: space-between;
      font-weight: 400;
      font-size: 16px;
      color: #000000;
    }
    .f-mb-16 {
      margin-bottom: 16px;
    }
    .f-no-radius-bottom {
      border-radius: 13px 13px 0 0;
    }
    .f-no-radius-bottom::before {
      content: "";
      width: 94%;
      height: 1px;
      background: rgba(170, 170, 170, 0.2);
      position: absolute;
      bottom: 0;
      left: 2%;
    }
    .f-no-radius-top {
      border-radius: 0 0 13px 13px;
    }
    .f-no-radius {
      border-radius: 0;
    }
    .f-no-radius::before {
      content: "";
      width: 94%;
      height: 1px;
      background: rgba(170, 170, 170, 0.2);
      position: absolute;
      bottom: 0;
      left: 2%;
    }
  }
}
</style>
