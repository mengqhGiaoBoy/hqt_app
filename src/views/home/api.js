import _http from '@/utils/http'

export default {
    companyQuit(params, loading, headers) {
        return _http('post', {
            url: '/ums/w/manage/quit',
            apiName: '用户登录-企业平台退出',
        }, params, loading, headers)
    },
    newMessageCount(params, loading, headers) {
        return _http('post', {
            url: '/mnc/message/newMessageCount',
            apiName: '获取最新消息数量',
        }, params, loading, headers)
    },
    codeByBluetoothId(params, loading, headers) {
        return _http('post', {
            url: '/eas/mobile/ykl_v2/card/code/byBluetoothId',
            apiName: '根据蓝牙ID获取卡片信息',
        }, params, loading, headers)
    },
    cardCorrelation(params, loading) {
        return _http("post", {
            url: "/eas/mobile/ykl/nuna/card/correlation",
            apiName: "根据iccid返对应绑定卡",
        }, params, loading);
    },
    appBind(params, loading) {
        return _http("post", {
        url: "/ums/user/code/app/bind",
        apiName: "用户和卡绑定",
    }, params, loading);
  },
}
