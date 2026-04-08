import _http from '@/utils/http'

export default {
  autoHtmlDetail(params, loading, headers) {
    return _http('post', {
      url: '/eas/applet/nuna/feimao/goods/index/model',
      apiName: '详情',
    }, params, loading, headers)
  },

  goodsList(params, loading) {
    return _http('post', {
      url: '/eas/applet/nuna/feimao/goods/qry-list',
      apiName: '商品列表'
    }, params, loading)
  },

  goodsIndex(params, loading) {
    return _http('post', {
      url: '/eas/applet/nuna/feimao/goods/index',
      apiName: '商品首页'
    }, params, loading)
  },

  goodsDetail(params, loading) {
    return _http('post', {
      url: '/eas/applet/nuna/feimao/goods/qry-detail',
      apiName: '商品详情'
    }, params, loading)
  },

  areaAll(params, loading) {
    return _http('post', {
      url: '/eas/area/area/all',
      apiName: '区域列表'
    }, params, loading)
  },

  phoneQry(params, loading) {
    return _http('post', {
      url: "/eas/mobile/goods/phone/qry",
      apiName: '拉取号码'
    }, params, loading)
  },

  orderSubmit(params, loading) {
    return _http('post', {
      url: '/eas/mobile/feimao/goods/order-submit',
      apiName: '提交订单信息'
    }, params, loading)
  },

  orderSubmitH5(params, loading) {
    return _http('post', {
      url: '/eas/h5/nuna/feimao/goods/order-submit',
      apiName: '提交订单信息H5'
    }, params, loading)
  },

  shopInfo(params, loading) {
    return _http('post', {
      url: "/ums/shop/info/detail",
      apiName: '我的商铺信息 - 店铺资料'
    }, params, loading)
  },

  goodsInfo(params, loading) {
    return _http('post', {
      url: "/eas/mobile/goods/ziliao/qry",
      apiName: '查询商品资料'
    }, params, loading)
  },

  orderQryDetail(params, loading, headers) {
    return _http("post", {
      url: "/eas/mobile/order/qry/detail",
      apiName: "直接订单详情",
    }, params, loading, headers);
  },

  goodsPay(params, loading, headers) {
    return _http("post", {
      url: '/eas/mobile/feimao/pay',
      apiName: "用户申请支付",
    }, params, loading, headers);
  },

  goodsPayH5(params, loading, headers) {
    return _http("post", {
      url: '/eas/h5/nuna/feimao/pay',
      apiName: "用户申请支付H5",
    }, params, loading, headers);
  },

  newMessageCount(params, loading) {
    return _http('post', {
      url: "/mnc/message/newMessageCount",
      apiName: '获取最新消息数量'
    }, params, loading)
  },

  bannerList(params, loading) {
    return _http('post', {
      url: "/eas/manage/banner/list",
      apiName: 'banner列表'
    }, params, loading)
  },

  packageList(params, loading) {
    return _http('post', {
      url: '/eas/applet/nuna/feimao/goods/package/list',
      apiName: '产品列表'
    }, params, loading)
  },

  orderDetail(params, loading) {
    return _http('post', {
      url: '/eas/applet/nuna/order/my/detail',
      apiName: '订单详情'
    }, params, loading)
  },

  appOrderDetail(params, loading) {
    return _http('post', {
      url: '/eas/applet/nuna/order/app/my/detail',
      apiName: '根据key查询订单详情'
    }, params, loading)
  },

  joinOrderDetail(params, loading) {
    return _http('post', {
      url: '/eas/applet/nuna/order/myJoin/detail',
      apiName: '加盟订单详情'
    }, params, loading)
  },

  wxPreAuth(params, loading, headers) {
    return _http("post", {
      url: "/ums/wx/pre/auth",
      apiName: "获取微信授权需要的参数",
    }, params, loading, headers);
  },

  wxAuthResult(params, loading, headers) {
    return _http("post", {
      url: "/ums/wx/auth/result",
      apiName: "微信授权结果解析",
    }, params, loading, headers);
  },

  faceValueList(params, loading, headers) {
    return _http("post", {
      url: "/eas/mobile/feimao/choose/face_value",
      apiName: "面值列表",
    }, params, loading, headers);
  },

  mealList(params, loading, headers) {
    return _http("post", {
      url: "/eas/mobile/feimao/goods/package/list",
      apiName: "获取套餐列表",
    }, params, loading, headers);
  },

  mealDetail(params, loading, headers) {
    return _http("post", {
      url: "/eas/mobile/feimao/goods/package/detail",
      apiName: "套餐详情",
    }, params, loading, headers);
  },

  areaBelong(params, loading, headers) {
    return _http("post", {
      url: "/eas/area/belong/listNew",
      apiName: "归属地",
    }, params, loading, headers);
  },

  topicList(params, loading, headers) {
    return _http("post", {
      url: "/eas/applet/nuna/feimao/detail",
      apiName: "栏目更多",
    }, params, loading, headers);
  },
}



