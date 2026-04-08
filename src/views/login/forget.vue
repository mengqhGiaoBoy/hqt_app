<template>
  <section class='f-forget'>
    <div class="f-back-box" @click="stepBack()">
      <img style="width: 10px;height: 17px;" src="@/assets/icons/icon_arrow.png" alt="">
    </div>
    <p class="f-app-name">{{step == 1? '输入验证码': '设置密码'}}</p>

    <template v-if="step == 1">
      <div class="f-account">
        <p>账号：{{loginType == 1? form.phone: form.email}}</p>
        <van-button class="f-msg-btn" size="mini" @click="getMsgCodeHandle">{{count? count + '秒': '重新获取'}}
        </van-button>
      </div>

      <Verification-Code @emailCode="setCodeList" @emailCodeDelete="verificationCode = ''"></Verification-Code>

      <section class="f-btn-box" :class="verificationCode? 'f-primary-bg': 'f-info-bg'" style="margin-top: 110px;"
        @click="handleStep(2)">
        下一步
      </section>
    </template>

    <template v-if="step == 2">
      <section class="f-input-box" style="margin-top: 57px;">
        <div class="f-pwd-input">
          <input v-model="form.resetPassword" :type="form.showResetPassword?'text': 'password'" maxlength="18"
            placeholder="请输入密码">
          <img class="f-pwd-icon" :src="form.showResetPassword? pwdShow: pwdClose" alt=""
            @click="form.showResetPassword = !form.showResetPassword">
        </div>
        <div class="f-pwd-input">
          <input v-model="form.confirmPassword" :type="form.showConfirmPassword?'text': 'password'" maxlength="18"
            placeholder="请确认密码">
          <img class="f-pwd-icon" :src="form.showConfirmPassword? pwdShow: pwdClose" alt=""
            @click="form.showConfirmPassword = !form.showConfirmPassword">
        </div>
      </section>

      <section class="f-btn-box" :class="(form.resetPassword && form.confirmPassword)? 'f-primary-bg': 'f-info-bg'"
        style="margin-top: 62px;" @click="onSubmit()">
        确定
      </section>
    </template>
  </section>
</template>

<script>
import { ref, reactive, toRefs, onMounted, watch } from 'vue';
import { useRouter, useRoute } from 'vue-router'
import VerificationCode from '@/components/VerificationCode.vue';
import api from './api'
import { successDeal, errorDeal, getImgUrl } from '@/utils/utils';
import { showDialog } from 'vant';
import hexMD5 from "@/utils/md5.min.js"

export default {
  components: {
    VerificationCode,
  },

  setup(props, context) {
    const router = useRouter()
    const route = useRoute();

    const state = reactive({
      form: {
        phone: '',
        email: '',
        resetPassword: '',
        verificationCode: '',
        source: 1,
      },

      keepPWD: false,
      checked: false,

      loginType: 1,
      counter: 0, // 计时器
      count: 0,

      step: 1,
      verificationCode: '',

      pwdClose: getImgUrl('pwdClose.png'),
      pwdShow: getImgUrl('pwdShow.png'),
    })

    onMounted(() => {
      state.loginType = route.query.loginType
      if (state.loginType == 1) {
        state.form.phone = route.query.account
      } else {
        state.form.email = route.query.account
      }

      setTimeout(() => {
        getMsgCodeHandle()
      }, 500)
    })

    const handleStep = async (step) => {
      if (state.verificationCode) {
        let apiName = state.loginType == 1 ? 'checkSmsCode' : 'checkEmailCode'
        let json = {
          "phone": state.form.phone,
          "email": state.form.email,
          "smsWay": "forget",
          "source": 1,
          "verificationCode": state.verificationCode
        }
        api[apiName](json).then(res => {
          state.step = step
        })
      } else {
        errorDeal('请输入验证码')
      }
    }

    const stepBack = () => {
      if (state.step == 1) {
        router.go(-1)
      } else {
        state.step = 1
        state.form.resetPassword = ''
        state.form.confirmPassword = ''
      }
    }

    const setCodeList = (data) => {
      state.verificationCode = data.split(',')[0]
    }

    // 获取短信验证码
    const getMsgCodeHandle = () => {
      if (state.count) return

      let apiName = ''
      if (state.loginType == 1) {
        apiName = 'getSmsCode'
      } else {
        apiName = 'getCode'
      }

      state.count = 120;
      countDown();

      let json = {
        phone: state.form.phone,
        email: state.form.email,
        source: 1,
        smsWay: 'forget', // forget|login|modify|register
      }
      api[apiName](json).then((res) => {
        successDeal('短信已发送！')
      }).catch(err => {
        state.count = 0
        clearCounter()
      })
    }

    //计时
    const countDown = () => {
      let count = state.count;

      clearCounter();
      state.counter = setInterval(() => {
        count--;
        state.count = count;
        if (count == 0) {
          clearCounter();
        }
      }, 1000);
    }

    //清除定时器
    const clearCounter = () => {
      clearInterval(state.counter);
    }

    const onSubmit = async () => {
      let json = JSON.parse(JSON.stringify(state.form))
      if (!json.resetPassword) {
        errorDeal('请输入密码')
        return
      }
      const reg = /^(?![a-zA-Z]+$)(?![A-Z0-9]+$)(?![A-Z\\W_!@#$%^&*`~()-+=]+$)(?![a-z0-9]+$)(?![a-z\\W_!@#$%^&*`~()-+=]+$)(?![0-9\\W_!@#$%^&*`~()-+=]+$)[a-zA-Z0-9\\W_!@#$%^&*`~()-+=]{6,18}$/;
      if (!reg.test(json.resetPassword)) {
        errorDeal('密码长度6位以上,由大写字母、小写字母、数字、特殊符号中两种以上方式组成')
        return
      }
      if (!json.confirmPassword) {
        errorDeal('请输入确认密码')
        return
      }
      if (json.resetPassword != json.confirmPassword) {
        errorDeal('两次密码不一致')
        return
      }

      json.resetPassword = hexMD5(json.resetPassword)
      json.confirmPassword = hexMD5(json.confirmPassword)
      json.verificationCode = state.verificationCode

      let apiName = ''
      if (state.loginType == 1) {
        apiName = 'forgetPhone'
      } else {
        apiName = 'forgetEmail'
      }

      api[apiName](json).then(res => {
        showDialog({
          title: '提示',
          message: '重置密码成功，请重新登录！',
        }).then(() => {
          router.go(-1)
        });
      })
    };

    return {
      ...toRefs(state),
      onSubmit,
      getMsgCodeHandle,
      handleStep,
      stepBack,
      setCodeList,
    }
  }
}
</script>

<style lang='scss' scoped>
.f-forget {
  background: #eaeefa;
  height: 100%;
  padding: 54px 20px;
  .f-app-name {
    font-weight: 500;
    font-size: 24px;
    color: #000000;
    margin-top: 50px;
  }
  .f-tabs {
    margin-top: 45px;
    margin-bottom: 40px;
    display: flex;
    align-items: center;
    font-weight: 400;
    font-size: 16px;
    color: #666666;
    p {
      margin-right: 89px;
      padding-bottom: 5px;
      border-bottom: 2px solid #eaeefa;
    }
    .f-tab {
      color: #3967d9;
      border-bottom: 2px solid #3967d9;
    }
  }
  .f-input-box {
    input {
      width: 335px;
      height: 48px;
      border-radius: 7px;
      border: 1px solid #3967d9;
      font-weight: 400;
      font-size: 16px;
      padding: 0 16px;
      background: #eaeefa;
    }
    input::input-placeholder {
      color: #aaaaaa;
    }
    .f-pwd-input {
      position: relative;
      .f-pwd-icon {
        position: absolute;
        top: 50%;
        right: 10px;
        transform: translateY(-50%);
        width: 20px;
        height: 20px;
      }
    }
    .f-pwd-input:not(:first-child) {
      margin-top: 28px;
    }
  }
  .f-btn-box {
    width: 335px;
    height: 48px;
    border-radius: 7px;
    font-weight: 500;
    font-size: 16px;
    color: #ffffff;
    text-align: center;
    line-height: 48px;
  }
  .f-agree-box {
    margin-top: 16px;
    // margin-left: 5px;
    width: 100%;
    display: flex;
    font-size: 13px;
    color: #424242;
    .van-checkbox__icon--round .van-icon {
      border-color: #424242;
    }
    .van-checkbox__icon--checked .van-icon {
      border-color: var(--van-checkbox-checked-icon-color);
    }
    .link-box {
      color: #3366ff;
      margin: 0 5px;
    }
  }
  .f-back-box {
    width: 36px;
  }
  .f-account {
    font-weight: 500;
    font-size: 16px;
    color: #424242;
    margin: 57px 0 35px 0;
    display: flex;
    align-items: center;
    justify-content: space-between;
  }
  .f-password-box {
    display: flex;
    align-items: center;
    justify-content: space-between;
    font-weight: 300;
    font-size: 12px;
    color: #424242;
    margin-top: 13px;
  }
}
</style>

<style lang="scss">
.van-dialog__message {
  padding: 30px 0 !important;
}
.f-msg-btn {
  width: 88px;
  height: 28px;
  padding: 0 !important;
  background: #3967d9;
  border-radius: 7px;
  font-weight: 400;
  font-size: 14px;
  color: #ffffff;
}
</style>