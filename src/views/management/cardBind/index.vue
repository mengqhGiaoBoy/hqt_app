<template>
  <section class='f-card-bind'>
    <!-- <section class="f-card-tips">温馨提示：如果您是初次使用，请采用用户码绑定。</section> -->

    <section class="f-contnet">
      <!-- <van-radio-group v-model="formData.radio" shape="dot" direction="horizontal" @change="errMsg = ''">
        <van-radio :name="1" icon-size="16px">用户码</van-radio>
        <van-radio :name="2" icon-size="16px">手机号码(全讯环球卡)</van-radio>
      </van-radio-group> -->

      <section class="f-iccid-box">
        <p class="f-title">{{formData.radio == 1? '用户码': '手机号码'}}</p>
        <van-search v-if="formData.radio == 1" v-model="formData.code" placeholder="请输入或者扫描卡板上的二维码" clearable left-icon>
          <template #right-icon>
            <div class="g-flex-ct" @click="scanCode()">
              <img style="width:18px;height: 16px;" src="@/assets/icons/btn_scan.png" alt="">
            </div>
          </template>
        </van-search>
        <van-search v-else v-model="formData.phone" placeholder="请输入全讯环球卡的国内卡号码" clearable left-icon type="number">
        </van-search>
        <p class="f-tips" v-html="formData.errMsg"></p>

        <div class="f-history-list f-mt-20" v-if="historyList.length > 0">
          <p class="f-history-title">历史记录</p>
          <div class="f-history-items">
            <span v-for="(item, index) in historyList" :key="index" class="f-history-item" @click="selectHistory(item)">
              {{ item }}
            </span>
          </div>
        </div>
        <div class="f-submit-btn">
          <van-button round block type="primary" color="#337ACC" @click="onSubmit">
            下一步
          </van-button>
        </div>
      </section>
    </section>
  </section>
</template>

<script setup>
import { onMounted, ref } from 'vue';
import JsBridge from '@/utils/JsBridge.js'
import api from './api'
import { errorDeal, setStore, getStore, successDeal } from '@/utils/utils';
import { useStateStore } from '@/store'
import { useRouter, useRoute } from 'vue-router'

const store = useStateStore()

const router = useRouter()
const route = useRoute();

const formData = ref({
  code: '',
  phone: '',
  radio: 1,
  errMsg: ''
})

const historyList = ref([])

onMounted(() => {
  store.setNavBar({
    title: '绑定号卡',
    show: true,
    left: true,
    leftType: 'back',
    right: false,
    bluetooth: true,
  })

  const cachedList = getStore('BIND_CARD_HISTORY')
  if (cachedList && Array.isArray(cachedList)) {
    historyList.value = cachedList
  }

  // 扫码回调
  JsBridge.registerHandler("scanResult", function (data, responseCallback) {
    formData.value.code = data
  });
})

// 扫码
const scanCode = () => {
  JsBridge.callHandler('scanCode', (response) => { })
}

const selectHistory = (code) => {
  formData.value.code = code
}

const onSubmit = () => {
  // 校验用户码
  if (formData.value.radio == 1) {
    if (formData.value.code) {
      getCardCorrelation()
    } else {
      errorDeal('请输入用户码')
    }
  }

  // 校验手机号
  if (formData.value.radio == 2) {
    if (formData.value.phone) {
      getCardCorrelation()
    } else {
      errorDeal('请输入手机号')
    }
  }
}

// 获取卡信息
const getCardCorrelation = () => {
  let json = {
    "code": formData.value.code,
    "iccid": '',
    "phone": formData.value.phone
  }
  api.cardCorrelation(json).then(res => {
    setAppBind(res.data)
  }).catch((err => {
    formData.value.errMsg = err.msg
  }))
}

const setAppBind = (data) => {
  let json = {
    "userCode": formData.value.code,
  }
  api.appBind(json).then(res => {
    bindSuccess(data)
  }).catch((err => {
    formData.value.errMsg = err.msg
  }))
}

const bindSuccess = (data) => {
  setStore('CARD_INFO', data)
  store.setBluetoothData({
    iccid: data.yklIccid,
    eId: data.yklEid,
    bleName: data.bluetoothId,
    blePwd: data.bluetoothPwd,
  })
  if (formData.value.code) {
    const list = historyList.value.filter(item => item !== formData.value.code)
    list.unshift(formData.value.code)
    if (list.length > 10) {
      list.pop()
    }
    historyList.value = list
    setStore('BIND_CARD_HISTORY', list)
  }
  successDeal('绑定成功')
  store.setBluetoothConnect(1)
  setTimeout(() => {
    router.go(-1)
  }, 500)
}
</script>

<style scoped lang='scss'>
.f-card-bind {
  font-weight: 400;
  font-size: 14px;
  color: #424242;
  .f-card-tips {
    padding-left: 14px;
    width: 100%;
    height: 28px;
    line-height: 28px;
    background: #faf7cc;
    font-weight: 300;
    font-size: 12px;
    color: #000000;
  }
  .f-contnet {
    padding: 21px 14px;
  }
  .f-iccid-box {
    margin-top: 13px;
    width: 347px;
    background: rgba(255, 255, 255, 1);
    border-radius: 13px;
    padding-bottom: 8px;
    .f-title {
      font-weight: 400;
      font-size: 14px;
      color: #000000;
      padding: 17px 0 0px 14px;
    }
    .f-tips {
      font-weight: 300;
      font-size: 12px;
      color: #fd6a56;
      margin-left: 16px;
      line-height: 20px;
    }
  }
  :deep(.van-search__content) {
    border: 1px solid #aaaaaa;
    background: #fff;
  }
  .f-history-list {
    padding: 0 14px 10px;
    .f-history-title {
      font-size: 12px;
      color: #999;
      margin-bottom: 8px;
    }
    .f-history-items {
      display: flex;
      flex-wrap: wrap;
      gap: 8px;
    }
    .f-history-item {
      display: inline-block;
      padding: 6px 12px;
      background: #f5f5f5;
      border-radius: 4px;
      font-size: 13px;
      color: #333;
      cursor: pointer;
      &:active {
        background: #e8e8e8;
      }
    }
  }
  .f-submit-btn {
    margin-top: 19px;
    padding: 30px 38px;
  }
}
</style>
