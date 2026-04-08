
import axios from 'axios'
import { errorDeal, getStore, setStore, successDeal } from '@/utils/utils'
import JsBridge from '@/utils/JsBridge.js'
import { showLoadingToast, closeToast, showToast } from 'vant';
import { useStateStore } from '@/store'
const store = useStateStore()
const userAgent = navigator.userAgent
const isAndroid = userAgent.indexOf('Android') > -1 || userAgent.indexOf('Adr') > -1
const isIOS = !!userAgent.match(/\(i[^;]+;( U;)? CPU.+Mac OS X/)
const isWeb = !isAndroid && !isIOS
const platform = isAndroid ? 'android' : isIOS ? 'ios' : 'web'
// const platform = false

console.log('当前终端类型:', platform)

axios.interceptors.request.use(function (config) {
  return config;
}, function (error) {

  return Promise.reject(error);
});

axios.interceptors.response.use(function (response) {
  return response;
}, function (error) {
  if (!error.response) {
    store.setNoNetwork(true)

    throw new Error('当前无网络，请检查您的网络是否可用')
  }
  return Promise.reject(error);
});


export const setUserInfo = () => {
  return new Promise((resolve, reject) => {
    console.log('请求app:getLoginUser')
    JsBridge.callHandler('getLoginUser', {}, (response) => {
      let res = JSON.parse(response)
      console.log('getAuth成功返回:', res)
      if (res.userInfo) {
        let data = JSON.parse(res.userInfo)
        setStore('USER_INFO', data)
      }
      resolve(res)
    })
  })
}

/**
 * 
 * 获取鉴权信息
 */
export const getAuth = (timestamp) => {
  return new Promise((resolve, reject) => {
    let userInfo = getStore('USER_INFO')

    if (!userInfo) {
      resolve(false)
    } else {
      // console.log('请求app:getAuth')
      let json = {
        "timestamp":timestamp,
        "tmsi": userInfo.tmsi,
        "userId": userInfo.userId,
      }
      JsBridge.callHandler('getAuthInfo', json, (response) => {
        let res = ""
        try {
          res = JSON.parse(response)
          // console.log('getAuth成功返回:', res)
          resolve(res.data)
        } catch (err) {
          console.log('getAuth失败返回:', err)
          showToast(err.message)
        }
      })
    }
  })
}

/**
 *@describe http请求
 *@method {String} 请求方式
 *@url {String} 接口地址
 *@params {Object} 对应接口参数
 **/
export default async function _http(method = 'post', { url, apiName = '', storeName }, params = {}, loading = true, headers = {}) {
 if (loading && !store.getNoNetwork) {
    showLoadingToast({
      message: '请求中...',
      forbidClick: true,
      duration: 0,
    });
  }

  let boryaAuth = {}
  let Authorization = {}
  let json = {}
  let body = {}
  let userInfo = getStore('USER_INFO')
  if (platform == "android" || platform == "ios") {
    // await setUserInfo()
    let  timestamp = new Date().getTime()
    boryaAuth = await getAuth(timestamp)
    Authorization = { Authorization: boryaAuth ? boryaAuth.authString : '' }
    json = {
      Token: boryaAuth ? boryaAuth.token : '',
      timestamp: timestamp,
      userId: userInfo.userId,
      platformHeadType: 'COMPANY_APP'
    }
    body = {}
  } else {
    if (userInfo && !params.noAuthorization) {
      Authorization = { Authorization: `${userInfo.userId},'','',3,20,''` }
      json = {
        Token: `Bearer ${userInfo.token}`,
        platformHeadType: 'ilinkPlatform'
      }
    } else {
      Authorization = { Authorization: `'','','',3,20,''` }
    }
    body = {}
  }
  return axios({
    method: method,
    // url: API_URL + url, // 打包                                         
    url: '' + url, // 本地
    headers: Object.assign({
      'Content-Type': params.contentType ? 'multipart/form-data; boundary=----WebKitFormBoundarynl6gT1BKdPWIejNq' : 'application/json;charset=UTF-8;'
    }, json, boryaAuth ? Authorization : '', headers,{ resourceVersion: RESOURCE_VERSION }),
    params: method === 'get' ? params : '' || method === 'delete' ? params : '',
    data: Object.assign(params, body),
    // data: typeof params === 'object' ? JSON.stringify(params) : params,
    timeout: 1000 * 60 * 2,
    responseType: params.responseType == 'blob' ? 'blob' : undefined,
    withCredentials: true
  }).then(res => {
    store.setNoNetwork(false)
    if (loading) {
      closeToast()
    }
    // 数据流，直接返回
    if (params.responseType == 'blob') {
      return res
    }

    if (res && res.data && res.data.code == 200) {
       if (storeName) {
        // 设置无网环境下展示内容
        setStore(storeName, res.data.data)
      }
      return res.data
    } else throw res.data
  }).catch(error => {
    if (loading) {
      closeToast()
    }
    errorDeal(error)
    throw error
  })
}
