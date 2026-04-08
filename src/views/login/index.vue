<template>
  <section class='f-login'>
    <template v-if="step == 1">
      <!-- <div class="f-close-box" @click="goBack()">
        <img style="width: 16px;height: 16px;" src="@/assets/icons/login_icon_close.png" alt="">
      </div> -->

      <img style="width: 58px;height: 59px;margin-bottom:30px" src="@/assets/icons/login_icon_logo.png" alt="">

      <p class="f-app-name">欢迎使用全讯环球通</p>

      <section class="f-tabs">
        <p :class="{'f-tab': loginType == 1}" @click="setLoginType(1)">手机号</p>
        <p :class="{'f-tab': loginType == 2}" @click="setLoginType(2)">邮箱</p>
      </section>

      <section class="f-input-box">
        <input v-if="loginType == 1" v-model="form.account" type="number" placeholder="请输入手机号码">
        <input v-if="loginType == 2" v-model="form.email" type="email" placeholder="请输入你的邮箱">
      </section>

      <section class="f-btn-box" :class="form.account || form.email? 'f-primary-bg': 'f-info-bg'" style="margin-top: 32px;"
        @click="handleStep">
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

      <section class="f-register-box">
        <span>新用户？</span>
        <span @click="toRegister()">去注册</span>
      </section>
    </template>

    <template v-if="step == 2">
      <div class="f-back-box" @click="stepBack()">
        <img style="width: 10px;height: 17px;" src="@/assets/icons/icon_arrow.png" alt="">
      </div>

      <div class="f-account-box">
        <p>{{passwordType == 1? '输入密码': '输入验证码'}}</p>
        <p v-if="passwordType == 1" @click="setPasswordType(2)">切换到验证码登录</p>
        <p v-if="passwordType == 2" @click="setPasswordType(1)">切换到密码登录</p>
      </div>

      <div class="f-account">
        <p>账号：{{loginType == 1? form.account: form.email}}</p>
        <van-button v-if="passwordType == 2" class="f-msg-btn" size="mini"
          @click="getMsgCodeHandle">{{count? count + '秒': '重新获取'}}
        </van-button>
      </div>
      <!-- {{ getAssetsImg('/icons/pwdClose.png') }} -->

      <section class="f-input-box" v-if="passwordType == 1">
        <div class="f-pwd-input" v-if="loginType == 1">
          <input v-model="form.password" :type="form.showPassword?'text': 'password'" maxlength="18" placeholder="请输入登录密码">
          <img class="f-pwd-icon" :src="form.showPassword? pwdShow: pwdClose" alt=""
            @click="form.showPassword = !form.showPassword">
        </div>
        <div class="f-pwd-input" v-if="loginType == 2">
          <input v-model="form.emailPassword" :type="form.showEmailPassword?'text': 'password'" maxlength="18"
            placeholder="请输入登录密码">
          <img class="f-pwd-icon" :src="form.showEmailPassword? pwdShow: pwdClose" alt=""
            @click="form.showEmailPassword = !form.showEmailPassword">
        </div>
      </section>

      <Verification-Code v-if="passwordType == 2" @emailCode="setCodeList"
        @emailCodeDelete="verificationCode = ''"></Verification-Code>

      <section class="f-password-box" v-if="passwordType == 1">
        <van-checkbox v-model="keepPWD" shape="square" icon-size="14px" checked-color="#3967D9">记住密码</van-checkbox>
        <div class="g-flex-ct" @click="toForget()">
          <p>忘记密码？</p>
          <p style="color:#3967D9">重置密码</p>
        </div>
      </section>

      <section class="f-btn-box"
        :class="(passwordType == 1? (form.password || form.emailPassword): verificationCode)? 'f-primary-bg': 'f-info-bg'"
        style="margin-top: 110px;" @click="onSubmit()">
        登录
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
import { removeStore, setStore, getStore, warningDeal, errorDeal, successDeal, regularValid, getImgUrl } from '@/utils/utils';
import hexMD5 from "@/utils/md5.min.js"
import api from './api'
import xieyiPop from '@/components/xieyiPop.vue'
import VerificationCode from '@/components/VerificationCode.vue';
import pwdClose from '../../assets/icons/pwdClose.png';
import pwdShow from '../../assets/icons/pwdShow.png';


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
        account: '',
        password: '',
        email: '',
        emailPassword: '',
      },

      keepPWD: false,
      checked: false,

      loginType: 1,
      counter: 0, // 计时器
      count: 0,

      step: 1,
      passwordType: 1,
      verificationCode: '',

      pwdClose: getImgUrl('pwdClose.png'),
      pwdShow: getImgUrl('pwdShow.png'),
    })

    onMounted(() => {
      let userInfo = getStore('USER_INFO')
      if (userInfo.token) {
        router.replace('/index')
        return
      }


      let userAccont = getStore('USER_ACCONT')
      if (userAccont) {
        state.keepPWD = true
        state.form.account = userAccont.account
        state.form.password = userAccont.password
        state.form.email = userAccont.email
        state.form.emailPassword = userAccont.emailPassword
      }
    })

    const setLoginType = (loginType) => {
      state.loginType = loginType
      state.count = 0
      clearCounter()
      if (!state.keepPWD) {
        if (loginType == 1) {
          state.form.email = ''
        } else {
          state.form.account = ''
        }
      }
    }

    const handleStep = async () => {
      if (state.loginType == 1) {
        if (!state.form.account) {
          errorDeal('请输入手机号')
          return
        } else if (!regularValid('phone', state.form.account)) {
          errorDeal('请输入正确的手机号')
          return
        } else {
          api.checkAccount({ account: state.form.account }).then(res => {
            checkAccount()
          })
        }
      } else if (state.loginType == 2) {
        if (!state.form.email) {
          errorDeal('请输入邮箱')
          return
        } else if (!regularValid('email', state.form.email)) {
          errorDeal('请输入正确的邮箱')
          return
        } else {
          api.checkAccount({ account: state.form.email }).then(res => {
            checkAccount()
          })
        }
      }
    }

    const checkAccount = () => {
      if (!state.checked) {
        showConfirmDialog({
          title: '使用协议',
          message: '我已阅读并同意 服务协议 和 隐私政策',
          confirmButtonText: '同意',
          cancelButtonText: '拒绝',
        }).then(() => {
          state.checked = true
          state.step = 2
        }).catch(() => {
          return
        })
      }

      if (state.checked) {
        state.step = 2
      }
    }

    const stepBack = () => {
      state.step = 1
      state.form.password = ''
      state.form.emailPassword = ''
      state.verificationCode = ''
    }

    const setPasswordType = (passwordType) => {
      state.passwordType = passwordType
      if (passwordType == 2) {
        getMsgCodeHandle()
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
        phone: state.form.account,
        email: state.form.email,
        source: 1,
        smsWay: 'login', // forget|login|modify|register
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
      if (state.passwordType == 1) {
        if (state.loginType == 1 && !state.form.password) {
          errorDeal('请输入密码')
          return
        } else if (state.loginType == 2 && !state.form.emailPassword) {
          errorDeal('请输入密码')
          return
        }
      }

      let json = {
        noAuthorization: true
      }

      let apiName = ''
      if (state.loginType == 1) {
        json.account = state.form.account
        json.password = hexMD5(state.form.password)
        apiName = 'login'
        if (state.passwordType == 2) {
          apiName = 'loginCode'
          json.verificationCode = state.verificationCode
          json.source = 1
        }
      } else {
        json.account = state.form.email
        json.password = hexMD5(state.form.emailPassword)
        apiName = 'loginEmail'
        if (state.passwordType == 2) {
          apiName = 'loginEmailCode'
          json.verificationCode = state.verificationCode
          json.source = 1
        }
      }

      api[apiName](json).then(res => {
        setStore('USER_INFO', res.data)
        setRemoveStore()
        if (state.keepPWD) {
          setStore("USER_ACCONT", {
            "account": state.form.account,
            "password": state.form.password,
            "email": state.form.email,
            "emailPassword": state.form.emailPassword,
          });
        } else {
          removeStore("USER_ACCONT")
        }
        if (route.query.onBack) {
          router.go(-1)
        } else {
          router.replace('/index')
        }
      })
    };

    const setRemoveStore = () => {
      removeStore('cardCorrelation')
      removeStore('yklPacks')
      removeStore('yklHotLocation')
      removeStore('yklContinent')
      removeStore('yklPackList')
      removeStore('yklPackDetail')
      removeStore('yklPackListMore')
      removeStore('yklBalance')
    }

    const toForget = () => {
      router.push({
        path: '/forget',
        query: {
          loginType: state.loginType,
          account: state.loginType == 1 ? state.form.account : state.form.email
        }
      })
    }

    const toRegister = () => {
      router.push({
        path: '/register'
      })
    }

    const goBack = () => {
      if (route.query.onBack) {
        router.go(-1)
      } else {
        router.push({
          path: '/'
        })
      }
    }

    function lookxieyi(type) {
      xieyiPopRef.value.dialogShow(type)
    }

    const openUrl = () => {
      JsBridge.callHandler('openUrl', 'https://www.baidu.com/', (response) => {
        console.log('openUrl', response)
      })
    }

    return {
      ...toRefs(state),
      xieyiPopRef,
      onSubmit,
      toForget,
      toRegister,
      lookxieyi,
      getMsgCodeHandle,
      handleStep,
      setLoginType,
      stepBack,
      setPasswordType,
      setCodeList,
      goBack,
    }
  }
}
</script>

<style lang='scss' scoped>
.f-login {
  background: #eaeefa;
  height: 100%;
  padding: 54px 20px;
  .f-close-box {
    width: 36px;
    padding-left: 10px;
  }
  .f-app-name {
    font-weight: 500;
    font-size: 24px;
    color: #000000;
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
  .f-register-box {
    font-weight: 300;
    font-size: 16px;
    color: #000000;
    margin-top: 159px;
    text-align: center;
    span:last-child {
      color: #3967d9;
    }
  }

  .f-back-box {
    width: 36px;
  }
  .f-account-box {
    margin-top: 50px;
    display: flex;
    align-items: flex-end;
    justify-content: space-between;
    font-weight: 500;
    font-size: 24px;
    color: #000000;
    p:last-child {
      font-weight: 400;
      font-size: 14px;
      color: #3967d9;
    }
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