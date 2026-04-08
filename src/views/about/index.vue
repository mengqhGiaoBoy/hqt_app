<template>
  <section class='f-about'>
    <img style="width: 70px;height: 70px;" src="@/assets/icons/login_icon_logo.png" alt="">
    <p style="margin-top: 15px;">当前版本：{{ version || '--'}}</p>

    <ul class="f-cell-box">
      <li class="f-cell f-mb-16" @click="checkUpdate()">
        <div class="g-flex-ct">
          <p class="f-ml-10">检查新版本</p>
        </div>
        <img style="width: 6px;height: 10px;" src="@/assets/icons/more_btn_enter.png" alt="">
      </li>

      <li class="f-cell f-no-radius-bottom">
        <div class="g-flex-ct">
          <p class="f-ml-10">隐私协议</p>
        </div>
        <img style="width: 6px;height: 10px;" src="@/assets/icons/more_btn_enter.png" alt="">
      </li>
      <li class="f-cell f-mb-16 f-no-radius-top">
        <div class="g-flex-ct">
          <p class="f-ml-10">使用条款</p>
        </div>
        <img style="width: 6px;height: 10px;" src="@/assets/icons/more_btn_enter.png" alt="">
      </li>
    </ul>

    <section class="f-mark">
      <p>Copyright © 2025~2028</p>
      <p>全讯物联技术(济南)有限公司</p>
      <p>版权所有</p>
    </section>
  </section>
</template>
    
<script>
import { ref, reactive, toRefs, onMounted, watch } from 'vue';
import { useRouter, useRoute } from 'vue-router'
import { useStateStore } from '@/store'
import JsBridge from '@/utils/JsBridge.js'
import { warningDeal } from '@/utils/utils';
import { showConfirmDialog, showLoadingToast } from 'vant';

export default {
  setup(props, context) {
    const store = useStateStore()

    const router = useRouter()
    const route = useRoute();

    const state = reactive({
      version: ''
    })

    onMounted(() => {
      store.setNavBar({
        title: '关于',
        show: true,
        left: true,
        leftType: 'back',
        right: false,
        rightType: 'search',
      })

      getAppVersion()
    })

    const getAppVersion = () => {
      JsBridge.callHandler('getAppVersion', {}, (response) => {
        let data = JSON.parse(response)
        state.version = data?.data?.data
      })
    }

    const checkUpdate = () => {
      showLoadingToast({
        message: '',
        forbidClick: true,
        duration: 1000,
      });

      JsBridge.callHandler('update', {}, (response) => {
        let data = JSON.parse(response)
        if (data.msg == 'success') {
          warningDeal('已是最新版本')
        }
      })
    }

    return {
      ...toRefs(state),
      checkUpdate
    }
  }
}
</script>
    
<style lang='scss' scoped>
.f-about {
  text-align: center;
  font-weight: 400;
  font-size: 14px;
  color: #000000;
  padding: 48px 14px 79px 14px;
  .f-cell-box {
    margin-top: 33px;
    .f-cell {
      position: relative;
      padding: 18px 11px;
      background: #ffffff;
      border-radius: 7px;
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
      border-radius: 7px 7px 0 0;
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
      border-radius: 0 0 7px 7px;
    }
  }
  .f-mark {
    font-weight: 300;
    font-size: 12px;
    color: #424242;
    position: absolute;
    bottom: 79px;
    left: 50%;
    transform: translateX(-50%);
    p {
      height: 25px;
    }
  }
}
</style>