<template>
  <section class='f-register'>
    <div class="f-back-box" @click="stepBack()">
      <img style="width: 10px;height: 17px;" src="@/assets/icons/icon_arrow.png" alt="">
    </div>
    <p class="f-app-name">{{step == 1? '注册账号': step == 2? '输入验证码': '设置密码'}}</p>

    <template v-if="step == 1">
      <section class="f-tabs">
        <p :class="{'f-tab': loginType == 1}" @click="setLoginType(1)">手机号</p>
        <p :class="{'f-tab': loginType == 2}" @click="setLoginType(2)">邮箱</p>
      </section>

      <section class="f-input-box">
        <input v-if="loginType == 1" v-model="form.userPhone" type="number" placeholder="请输入手机号码">
        <input v-if="loginType == 2" v-model="form.email" type="email" placeholder="请输入你的邮箱">
      </section>

      <section class="f-btn-box" :class="form.userPhone || form.email? 'f-primary-bg': 'f-info-bg'" style="margin-top: 32px;"
        @click="handleStep(2)">
        下一步
      </section>

      <section class="f-agree-box">
        <van-checkbox v-model="checked" checked-color="#3366FF" icon-size="15px">
          <span>我已阅读并同意</span>
          <span class="link-box" @click.stop="lookxieyi(0)">服务协议</span>
          <span>和</span>
          <span class="link-box" @click.stop="lookxieyi(1)">隐私政策</span>
        </van-checkbox>
      </section>
    </template>

    <template v-if="step == 2">
      <div class="f-account">
        <p>账号：{{loginType == 1? form.userPhone: form.email}}</p>
        <van-button class="f-msg-btn" size="mini" @click="getMsgCodeHandle">{{count? count + '秒': '重新获取'}}
        </van-button>
      </div>

      <Verification-Code @emailCode="setCodeList" @emailCodeDelete="verificationCode = ''"></Verification-Code>

      <section class="f-btn-box" :class="verificationCode? 'f-primary-bg': 'f-info-bg'" style="margin-top: 110px;"
        @click="handleStep(3)">
        下一步
      </section>
    </template>

    <template v-if="step == 3">
      <section class="f-input-box" style="margin-top: 57px;">
        <div class="f-pwd-input">
          <input v-model="form.firstPassword" :type="form.showFirstPassword?'text': 'password'" maxlength="18"
            placeholder="请输入密码">
          <img class="f-pwd-icon" :src="form.showFirstPassword? pwdShow: pwdClose" alt=""
            @click="form.showFirstPassword = !form.showFirstPassword">
        </div>
        <div class="f-pwd-input">
          <input v-model="form.secondPassword" :type="form.showSecondPassword?'text': 'password'" maxlength="18"
            placeholder="请确认密码">
          <img class="f-pwd-icon" :src="form.showSecondPassword? pwdShow: pwdClose" alt=""
            @click="form.showSecondPassword = !form.showSecondPassword">
        </div>
      </section>

      <section class="f-btn-box" :class="(form.firstPassword && form.secondPassword)? 'f-primary-bg': 'f-info-bg'"
        style="margin-top: 62px;" @click="onSubmit()">
        完成并登录
      </section>
    </template>

    <xieyi-pop ref="xieyiPopRef" />
  </section>
</template>

<script>
import { ref, reactive, toRefs, onMounted, watch } from 'vue';
import { useRouter, useRoute } from 'vue-router'
import JsBridge from '@/utils/JsBridge.js'
import { showConfirmDialog } from 'vant';
import { getImgUrl, setStore, regularValid, errorDeal, successDeal } from '@/utils/utils';
import hexMD5 from "@/utils/md5.min.js"
import api from './api'
import xieyiPop from '@/components/xieyiPop.vue'
import VerificationCode from '@/components/VerificationCode.vue';

export default {
  components: {
    xieyiPop,
    VerificationCode,
  },
  setup(props, context) {
    const router = useRouter()
    const route = useRoute();

    const xieyiPopRef = ref(null)

    const state = reactive({
      form: {
        autoLogin: 1,//1-注册成功后自动登录，0-只注册
        userPhone: '',
        email: '',
        firstPassword: '',
        secondPassword: '',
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

    })

    const setLoginType = (loginType) => {
      state.loginType = loginType
      if (!state.keepPWD) {
        if (loginType == 1) {
          state.form.email = ''
        } else {
          state.form.userPhone = ''
        }
      }
    }

    const handleStep = async (step) => {
      if (step == 2) {
        if (state.loginType == 1) {
          if (!state.form.userPhone) {
            errorDeal('请输入手机号')
            return
          } else if (!regularValid('phone', state.form.userPhone)) {
            errorDeal('请输入正确的手机号')
            return
          }
        } else if (state.loginType == 2) {
          if (!state.form.email) {
            errorDeal('请输入邮箱')
            return
          } else if (!regularValid('email', state.form.email)) {
            errorDeal('请输入正确的邮箱')
            return
          }
        }

        if (!state.checked) {
          await showConfirmDialog({
            title: '使用协议',
            message: '我已阅读并同意 服务协议 和 隐私政策',
            confirmButtonText: '同意',
            cancelButtonText: '拒绝',
          }).then(() => {
            state.checked = true
          }).catch(() => {
            return
          })
        }

        if (state.checked) {
          state.step = step
          getMsgCodeHandle()
        }
      } else if (step == 3) {
        if (state.verificationCode) {
          let apiName = state.loginType == 1 ? 'checkSmsCode' : 'checkEmailCode'
          let json = {
            "phone": state.form.userPhone,
            "email": state.form.email,
            "smsWay": "register",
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
    }

    const stepBack = () => {
      if (state.step == 1) {
        router.go(-1)
      } else if (state.step == 3) {
        state.step = 2
        state.form.firstPassword = ''
        state.form.secondPassword = ''
        state.verificationCode = ''
      } else if (state.step == 2) {
        state.step = 1
        state.verificationCode = ''
        // state.count = 0
        // clearCounter()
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
        phone: state.form.userPhone,
        email: state.form.email,
        source: 1,
        smsWay: 'register', // forget|login|modify|register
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
      if (!json.firstPassword) {
        errorDeal('请输入密码')
        return
      }
      const reg = /^(?![a-zA-Z]+$)(?![A-Z0-9]+$)(?![A-Z\\W_!@#$%^&*`~()-+=]+$)(?![a-z0-9]+$)(?![a-z\\W_!@#$%^&*`~()-+=]+$)(?![0-9\\W_!@#$%^&*`~()-+=]+$)[a-zA-Z0-9\\W_!@#$%^&*`~()-+=]{6,18}$/;
      if (!reg.test(json.firstPassword)) {
        errorDeal('密码长度6位以上,由大写字母、小写字母、数字、特殊符号中两种以上方式组成')
        return
      }
      if (!json.secondPassword) {
        errorDeal('请输入确认密码')
        return
      }
      if (json.firstPassword != json.secondPassword) {
        errorDeal('两次密码不一致')
        return
      }

      json.firstPassword = hexMD5(json.firstPassword)
      json.secondPassword = hexMD5(json.secondPassword)
      json.verificationCode = state.verificationCode
      let apiName = ''
      if (state.loginType == 1) {
        apiName = 'registerPhone'
      } else {
        apiName = 'registerEmail'
      }
      api[apiName](json).then(res => {
        successDeal('注册成功')
        setTimeout(() => {
          setStore('USER_INFO', res.data)
          router.replace('/index')
        }, 1000)
      })
    };

    function lookxieyi(type) {
      xieyiPopRef.value.dialogShow(type)
    }

    return {
      ...toRefs(state),
      xieyiPopRef,
      onSubmit,
      lookxieyi,
      getMsgCodeHandle,
      handleStep,
      setLoginType,
      stepBack,
      setCodeList,
    }
  }
}
</script>

<style lang='scss' scoped>
.f-register {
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