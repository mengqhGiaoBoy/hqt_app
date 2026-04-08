import _http from '@/utils/http'

export default {
  // eSIM相关接口
  esimDelete(params, loading, headers) {
    return _http("post", {
      url: "/eas/mobile/esim/delete",
      apiName: "eSIM删除",
    }, params, loading, headers);
  },

  esimInstall(params, loading, headers) {
    return _http("post", {
      url: "/eas/mobile/esim/install",
      apiName: "eSIM安装",
    }, params, loading, headers);
  },

  esimOperationLogs(params, loading, headers) {
    return _http("post", {
      url: "/eas/mobile/esim/operation/logs",
      apiName: "eSIM操作日志",
    }, params, loading, headers);
  },

  esimBatch(params, loading, headers) {
    return _http("post", {
      url: "/eas/mobile/esim/operation/logs/batch",
      apiName: "eSIM批量操作",
    }, params, loading, headers);
  },

  esimQuery(params, loading, headers) {
    return _http("post", {
      url: "/eas/mobile/esim/quota/query",
      apiName: "查询eSIM可用次数",
    }, params, loading, headers);
  },

  yklBalance(params, loading) {
    return _http("post", {
      url: "/eas/mobile/ykl/nuna/card/balance",
      apiName: "查询卡余额",
    }, params, loading);
  },

  esimProfilAadd(params, loading) {
    return _http("post", {
      url: "/eas/mobile/esim/profile/add",
      apiName: "录入Profile激活码",
    }, params, loading);
  },

  esimProfilList(params, loading) {
    return _http("post", {
      url: "/eas/mobile/esim/profile/page",
      apiName: "分页查询Profile列表",
    }, params, loading);
  },

  esimProfilUpdate(params, loading) {
    return _http("post", {
      url: "/eas/mobile/esim/profile/update",
      apiName: "修改Profile信息",
    }, params, loading);
  },

  esimDeduct(params, loading) {
    return _http("post", {
      url: "/eas/mobile/esim/quota/deduct",
      apiName: "扣减eSIM可用次数",
    }, params, loading);
  },

  esimCallbackt(params, loading) {
    return _http("post", {
      url: "/eas/mobile/esim/profile/install/callback",
      apiName: "安装结果回调",
    }, params, loading);
  },

  esimPackage(params, loading) {
    return _http("post", {
      url: "/eas/mobile/esim/package/page",
      apiName: "分页查询eSIM套餐",
    }, params, loading);
  },

  esimOrderSubmit(params, loading) {
    return _http("post", {
      url: "/eas/mobile/esim/order-submit",
      apiName: "eSIM套餐下单",
    }, params, loading);
  },

  esimToPay(params, loading) {
    return _http("post", {
      url: "/eas/mobile/esim/toPay",
      apiName: "eSIM套餐支付",
    }, params, loading);
  },
}



