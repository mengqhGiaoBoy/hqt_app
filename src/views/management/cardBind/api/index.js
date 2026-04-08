import _http from "@/utils/http";

export default {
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
};
