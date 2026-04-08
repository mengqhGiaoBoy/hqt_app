<template>
  <section class='f-card-unbind'>
    <section class="f-card-info" v-if="state.cardInfo && state.cardInfo.code">
      <div class="f-card-header">
        <img src="@/assets/icons/more_icon_manage.png" alt="">
        <p>当前绑定号卡</p>
      </div>
      <div class="f-card-body">
        <div class="f-card-item">
          <p class="f-label">卡号</p>
          <p class="f-value">{{ state.cardInfo.code }}</p>
        </div>
        <div class="f-card-item">
          <p class="f-label">卡类型</p>
          <p class="f-value">{{ state.cardInfo.cardType || '环球智能' }}</p>
        </div>
      </div>
    </section>

    <section class="f-no-card" v-else>
      <img src="@/assets/imgs/home_pic_nonecard.png" alt="">
      <p>暂无绑定号卡</p>
      <p class="f-tips">请先绑定号卡后使用相关功能</p>
    </section>

    <div class="f-btn-group">
      <van-button round block type="primary" color="#337ACC" @click="handleRebind">
        {{ state.cardInfo? '重新绑定': '绑定号卡' }}
      </van-button>
      <van-button v-if="state.cardInfo" round block type="danger" plain @click="handleUnbind">
        解除绑定
      </van-button>
    </div>
  </section>
</template>

<script setup>
import { onMounted, reactive } from 'vue';
import { useStateStore } from '@/store'
import { useRouter, useRoute } from 'vue-router'
import { getStore, removeStore, successDeal, errorDeal } from '@/utils/utils'
import { showConfirmDialog } from 'vant'
import api from './api'
import JsBridge from '@/utils/JsBridge.js'

const store = useStateStore()

const router = useRouter()
const route = useRoute();

const state = reactive({
  cardInfo: {}
})

onMounted(() => {
  store.setNavBar({
    title: '环球卡管理',
    show: true,
    left: true,
    leftType: 'back',
    right: false,
    bluetooth: true,
  })

  state.cardInfo = getStore('CARD_INFO') || false
  console.log(state.cardInfo)
})

const handleRebind = () => {
  router.push('/cardBind')
}

const handleUnbind = () => {
  if (!state.cardInfo.code) {
    errorDeal('暂无绑定的号卡')
    return
  }

  showConfirmDialog({
    title: '解除绑定',
    message: '确定要解除当前号卡的绑定吗？解除后将无法使用相关功能。',
    confirmButtonColor: '#337ACC',
  }).then(() => {
    api.unbind().then(res => {
      unbindCard()
    }).catch(() => {
      unbindCard()
    })
  }).catch(() => { })
}

const unbindCard = () => {
  disconnectByBle()
  store.setBluetoothConnect(3)
  store.setBluetoothData({
    iccid: '',
    eId: '',
    bleName: '',
    blePwd: '',
  });
  removeStore('CARD_INFO')
  successDeal('解绑成功')
  setTimeout(() => {
    router.go(-1)
  }, 500)
}

const disconnectByBle = () => {
  JsBridge.callHandler('disConnectByBle', {}, (response) => {
    let data = JSON.parse(response)
    console.log('断开蓝牙', data)
  })
}
</script>

<style scoped lang='scss'>
.f-card-unbind {
  padding: 15px 12px;
  display: flex;
  flex-direction: column;

  .f-card-info {
    background: #ffffff;
    border-radius: 13px;
    padding: 15px;

    .f-card-header {
      display: flex;
      align-items: center;
      font-weight: 500;
      font-size: 16px;
      color: #000000;
      padding-bottom: 15px;
      border-bottom: 1px solid rgba(170, 170, 170, 0.2);

      img {
        width: 20px;
        height: 20px;
        margin-right: 10px;
      }
    }

    .f-card-body {
      padding-top: 15px;
    }

    .f-card-item {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 10px 0;

      .f-label {
        font-weight: 400;
        font-size: 14px;
        color: #666666;
      }

      .f-value {
        font-weight: 500;
        font-size: 14px;
        color: #000000;
      }

      .f-iccid {
        font-size: 12px;
        max-width: 200px;
        word-break: break-all;
        text-align: right;
      }
    }
  }

  .f-no-card {
    flex: 1;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    padding: 50px 0;

    img {
      width: 110px;
      margin-bottom: 20px;
    }

    p {
      font-weight: 400;
      font-size: 14px;
      color: #000000;
    }

    .f-tips {
      font-size: 12px;
      color: #666666;
      margin-top: 10px;
    }
  }

  .f-btn-group {
    margin-top: auto;
    padding: 30px 20px;

    .van-button {
      margin-bottom: 15px;
    }
  }
}
</style>
