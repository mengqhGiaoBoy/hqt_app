import { defineStore } from 'pinia'

export const useStateStore = defineStore('state', {
  state: () => ({
    loadingGlobal: false,
    navBarInfo: {
      title: '',
      show: false,
    },

    // 需要缓存的组件列表
    cacheRouteList: [],

    noNetwork: false,

    bluetoothConnect: 3, // 0：失败 1：连接中 2：连接成功 3：未连接
    bluetoothData: {},
    simSwitchLastTime: 0, // 环球卡切换保护时间戳
    cardInfo: null, // 卡信息
    showBluetoothPopup: false, // 蓝牙弹窗显示状态
  }),
  getters: {
    getNavBarInfo: (state) => {
      return state.navBarInfo
    },
    getCacheRouteList: (state) => {
      return state.cacheRouteList
    },
    getNoNetwork: (state) => {
      return state.noNetwork
    },
    getBluetoothConnect: (state) => {
      return state.bluetoothConnect
    },
    getBluetoothData: (state) => {
      return state.bluetoothData
    },
    getSimSwitchLastTime: (state) => {
      return state.simSwitchLastTime
    },
    getCardInfo: (state) => {
      return state.cardInfo
    },
    getShowBluetoothPopup: (state) => {
      return state.showBluetoothPopup
    },
  },
  actions: {
    // 设置页面头
    setNavBar(data) {
      this.navBarInfo = data;
    },

    // 设置网络状态
    setNoNetwork(data) {
      this.noNetwork = data;
    },

    // 设置蓝牙连接状态
    setBluetoothConnect(data) {
      this.bluetoothConnect = data;
    },

    // 设置蓝牙连接数据
    setBluetoothData(data) {
      console.log('设置蓝牙连接数据', data)
      this.bluetoothData = data;
    },

    //设置环球卡切换保护时间戳
    setSimSwitchLastTime(data) {
      this.simSwitchLastTime = data;
    },

    // 设置卡信息
    setCardInfo(data) {
      this.cardInfo = data;
    },

    //添加缓存组件
    addCacheRoute(name) {
      this.cacheRouteList.push(name);
    },

    //删除缓存组件
    removeCacheRoute(name) {
      for (let i = this.cacheRouteList.length - 1; i >= 0; i--) {
        if (this.cacheRouteList[i] === name) {
          this.cacheRouteList.splice(i, 1);
        }
      }
    },

    // 设置蓝牙弹窗显示状态
    setShowBluetoothPopup(data) {
      this.showBluetoothPopup = data;
    },
  },
  modules: {
  }
})