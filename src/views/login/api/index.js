import _http from "@/utils/http";

export default {
  login(params, loading) {
    return _http("post", {
      url: "/ums/w/company/login/app",
      apiName: "用户登录-企业平台-APP",
    }, params, loading);
  },

  loginEmail(params, loading) {
    return _http("post", {
      url: "/ums/w/company/login/email",
      apiName: "用户登录-企业平台-邮箱",
    }, params, loading);
  },

  loginCode(params, loading) {
    return _http("post", {
      url: "/ums/w/company/loginByCode/app",
      apiName: "用户登录-账号验证码登录",
    }, params, loading);
  },

  loginEmailCode(params, loading) {
    return _http("post", {
      url: "/ums/w/company/loginByCode/email",
      apiName: "用户登录-邮箱验证码登录",
    }, params, loading);
  },

  getSmsCode(params, loading) {
    return _http("post", {
      url: "/ums/sms/getSmsCode",
      apiName: "获取验证码 - 无登陆",
    }, params, loading);
  },

  getCode(params, loading) {
    return _http("post", {
      url: "/ums/email/getCode",
      apiName: "获取邮箱验证码 - 无登陆",
    }, params, loading);
  },

  registerPhone(params, loading) {
    return _http("post", {
      url: "/ums/register/app/user/phone",
      apiName: "用户注册 - 手机号码",
    }, params, loading);
  },

  registerEmail(params, loading) {
    return _http("post", {
      url: "/ums/register/app/user/email",
      apiName: "用户注册 - 邮箱",
    }, params, loading);
  },

  forgetEmail(params, loading) {
    return _http("post", {
      url: "/ums/user/app/forget/email",
      apiName: "APP-忘记密码-通过邮箱",
    }, params, loading);
  },

  forgetPhone(params, loading) {
    return _http("post", {
      url: "/ums/user/app/forget/phone",
      apiName: "APP-忘记密码-通过手机",
    }, params, loading);
  },

  checkAccount(params, loading) {
    return _http("post", {
      url: "/ums/w/checkAccount/app",
      apiName: "校验账号 - app用户",
    }, params, loading);
  },

  checkSmsCode(params, loading) {
    return _http("post", {
      url: "/ums/sms/checkSmsCode",
      apiName: "校验短信验证码",
    }, params, loading);
  },

  checkEmailCode(params, loading) {
    return _http("post", {
      url: "/ums/email/checkEmailCode",
      apiName: "校验短信验证码邮箱",
    }, params, loading);
  },
};
