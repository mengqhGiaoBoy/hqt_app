import _http from "@/utils/http";

export default {
  yklOrder(params, loading) {
    return _http("post", {
      url: "/eas/mobile/ykl/order/qry",
      apiName: "用户订单",
    }, params, loading);
  },

  yklOrderDetail(params, loading) {
    return _http("post", {
      url: "/eas/mobile/ykl/order/detail",
      apiName: "用户订单详情",
    }, params, loading);
  },

  yklRechargeOrder(params, loading) {
    return _http("post", {
      url: "/eas/mobile/ykl/recharge/userOrders",
      apiName: "充值订单 - 用户纬度",
    }, params, loading);
  },

  esimOrder(params, loading) {
    return _http("post", {
      url: "/eas/mobile/esim/order/page",
      apiName: "eSIM订单",
    }, params, loading);
  },
};
