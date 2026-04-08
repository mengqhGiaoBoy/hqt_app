import _http from '@/utils/http'

export default {
  getSmsForModifyPhone(params, loading) {
    return _http('post', {
      url: "/ums/sms/getSmsForModifyPhone/app",
      apiName: '登陆后-修改手机号-获取短信验证码'
    }, params, loading)
  },

  updatePhone(params, loading) {
    return _http('post', {
      url: "/ums/user/updatePhone/web",
      apiName: '修改手机号'
    }, params, loading)
  },

  updatePassword(params, loading) {
    return _http('post', {
      url: "/ums/user/updatePwd/web",
      apiName: '修改密码'
    }, params, loading)
  },

  logOff(params, loading) {
    return _http('post', {
      url: "/ums/user/logOff",
      apiName: '注销账号'
    }, params, loading)
  },
};
