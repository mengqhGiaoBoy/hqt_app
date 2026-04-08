import _http from "@/utils/http";

export default {
  cardCorrelation(params, loading) {
    return _http("post", {
      url: "/eas/mobile/ykl/nuna/card/correlation",
      apiName: "根据iccid返对应绑定卡",
    }, params, loading);
  },

  getHotDestinations(params, loading) {
    return _http("post", {
      url: "/eas/mobile/ykl_v2/getHotDestinations",
      apiName: "获取热门目的地",
    }, params, loading);
  },

  getHotPackages(params, loading) {
    return _http("post", {
      url: "/eas/mobile/ykl_v2/getHotPackages",
      apiName: "获取热门套餐",
    }, params, loading);
  },

  getHomeFlowData(params, loading) {
    return _http("post", {
      url: "/eas/mobile/ykl_v2/getHomeFlowData",
      apiName: "首页环球流量数据",
    }, params, loading);
  },

  yklPacks(params, loading) {
      return _http("post", {
        url: "/eas/mobile/ykl/nuna/user/packs",
        apiName: "用户已购套餐 - 按主、副卡返数据",
      }, params, loading);
    },
};
