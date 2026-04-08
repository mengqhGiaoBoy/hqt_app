<template>
  <div class="f-esim-resources">
    <div class="f-esim-card" v-for="item in state.profilList" :key="item.id">
      <h3 class="f-card-title">{{item.alias || '--'}}</h3>

      <div class="f-card-info">
        <div class="f-info-item">
          <div class="f-img-box">
            <img style="width: 14px;" src="@/assets/icons/esim_icon_notes.png" alt="备注" />
          </div>
          <span>{{item.remark || '--'}}</span>
        </div>
        <div class="f-info-item">
          <div class="f-img-box">
            <img style="width: 13px;" src="@/assets/icons/esim_icon_time.png" alt="时间" />
          </div>
          <span>{{getDateTime(item.createTime )[6] || '--'}}</span>
        </div>
        <div class="f-info-item">
          <div class="f-img-box">
            <img style="width: 11px;" src="@/assets/icons/esim_icon_card.png" alt="卡片" />
          </div>
          <span>{{item.userCode || '--'}}</span>
        </div>
      </div>

      <div class="f-activation-code">
        <p class="f-code-label">激活码</p>
        <div class="f-code-content">
          <p>{{item.activationCodeString || '--'}}</p>
        </div>
        <div v-if="item.status === 1" class="f-installed-tag">已安装</div>
      </div>

      <div class="f-card-buttons">
        <button class="f-btn-edit" @click="editEsimResource(item)">编辑</button>
        <button class="f-btn-reinstall" @click="esmInstall(item)">{{item.status === 1 ? '重新安装' : '安装'}}</button>
      </div>
    </div>

    <div v-if="state.profilList.length === 0" class="f-no-data">暂无eSIM服务资源</div>

    <!-- 底部添加按钮 -->
    <div class="f-add-button" @click="addEsimResource">
      <van-button type="primary" block icon='plus'>添加eSIM服务资源</van-button>
    </div>

    <van-popup v-model:show="state.popup" position="bottom" round class="f-popup" closeable @close="state.popup = false">
      <p class="f-popup-title">
        支付安装服务费
        <span>每次 ¥10.00</span>
      </p>
      <van-radio-group v-model="state.orderForm.payType" shape="dot">
        <section class="f-card">
          <div class="f-content" style="margin-top: 0;">
            <van-radio :name="0" label-position="left" icon-size="16px">
              <div class="f-pay-box">
                eSIM安装剩余次数<span class="f-ml-05" style="color:#3967D9">{{state.remainingQuota}}</span>次
              </div>
            </van-radio>
          </div>
        </section>

        <section class="f-card">
          <p class="f-card-title">
            <span>付款方式</span>
          </p>
          <div class="f-content">
            <van-radio :name="100" label-position="left" icon-size="16px">
              <div class="f-pay-box">
                <img src="@/assets/icons/withdraw_icon_kayuer.png" alt="">
                <p>卡余额 {{state.balance}}元</p>
              </div>
            </van-radio>
            <van-radio :name="1" label-position="left" icon-size="16px" style="margin-top: 15px;">
              <div class="f-pay-box">
                <img src="@/assets/icons/withdraw_icon_wx.png" alt="">
                <p>微信支付</p>
              </div>
            </van-radio>
            <van-radio :name="3" label-position="left" icon-size="16px" style="margin-top: 15px;">
              <div class="f-pay-box">
                <img src="@/assets/icons/withdraw_icon_zfb.png" alt="">
                <p>支付宝支付</p>
              </div>
            </van-radio>
          </div>
        </section>
      </van-radio-group>

      <div class="f-bottom-box">
        <div class="g-flex-ct f-price">
          <p style="color: #0B0000;font-size: 14px;">实 付</p>
          <p class="f-ml-10">￥{{state.orderForm.payType? '10.00': '0.00'}}</p>
        </div>
        <van-button type="primary" round size="small" @click="yklOrderSubmit()">
          <p style="padding: 20px 30px">去支付</p>
        </van-button>
      </div>
    </van-popup>

    <!-- Add eSIM Resource Popup -->
    <van-popup v-model:show="state.addPopup" position="bottom" round class="f-popup" closeable @close="clearEsimForm()">
      <p class="f-popup-title">{{state.esimForm.id ? '修改' : '添加'}}eSIM资源</p>
      <div class="f-popup-content">
        <div class="f-form-item">
          <label class="f-form-label">
            <span class="f-required">*</span>
            服务名称
          </label>
          <van-field v-model="state.esimForm.alias" placeholder="请输入，例如：欧洲多日流量套餐" />
        </div>

        <div class="f-form-item">
          <label class="f-form-label f-flex-between">
            <span class="f-required">*</span>
            <span>激活码（扫码/粘贴/输入）</span>
            <div v-if="!state.esimForm.id" class="f-scan-btn" @click="scanCode">
              <img style="width: 19px;height: 17px;" src="@/assets/icons/icon_scan_blue.png" alt="扫码" />
            </div>
          </label>
          <div class="f-activation-code-input">
            <van-field v-model="state.esimForm.activationCodeString" placeholder="扫码获取或粘贴或输入激活码" type="textarea" rows="3" autosize
              :disabled="Boolean(state.esimForm.id)" />
          </div>
        </div>

        <div class="f-form-item">
          <label class="f-form-label">备注</label>
          <van-field v-model="state.esimForm.remark" placeholder="请输入备注信息，例如：欧洲出差用" />
        </div>

        <div class="f-popup-buttons">
          <van-button color="#DADADA" block round @click="clearEsimForm()">
            <span style="color:#666666">取消</span>
          </van-button>
          <van-button v-if="state.esimForm.id" type="primary" block round @click="editEsimResource">确定修改</van-button>
          <van-button v-else type="primary" block round @click="addEsimResource">确定添加</van-button>
        </div>
      </div>
    </van-popup>

  </div>
</template>

<script setup>
import { reactive, onMounted, computed, onActivated, ref } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { useStateStore } from '@/store'
import { errorDeal, getDateTime, getStore, removeStore, setStore, successDeal } from '../../utils/utils'
import api from './api'
import { showConfirmDialog, showLoadingToast, closeToast } from 'vant';
import JsBridge from '@/utils/JsBridge.js'

const store = useStateStore()

const router = useRouter()
const route = useRoute();

const state = reactive({
  cardInfo: getStore('CARD_INFO'),
  userInfo: getStore('USER_INFO'),
  tableData: [],
  deepTableData: [],

  profilList: [],
  statusName: {
    '0': '未安装',
    '1': '已安装',
    '2': '已失效',
  },

  remainingQuota: 0,
  popup: false,
  addPopup: false,

  balance: 0,
  sysOrderId: '',
  fromUserId: route.query.fromUserId,
  orderForm: {
    "openId": "",
    "payType": 0, // 支付方式，1-微信app，2-微信扫码支付，3-支付宝APP支付，6-微信JSAPI支付，7-支付宝网页支付，8-微信H5，9-支付宝手机网站支付,100-账户余额支付
    "returnUrl": "",
    "sysOrderId": ""
  },

  esimForm: {
    alias: '',
    activationCodeString: '',
    remark: ''
  },
  flag: true,

  // 蓝牙连接相关
  bluetoothConnect: computed(() => {
    return store.getBluetoothConnect
  }),
  bluetoothData: computed(() => {
    return store.getBluetoothData
  }),
})

onMounted(() => {
  store.setNavBar({
    title: '可用的eSIM服务资源',
    show: true,
    left: true,
    leftType: 'back',
    right: true,
    bluetooth: true,
  })

  // 扫码回调
  JsBridge.registerHandler("scanResult", function (data, responseCallback) {
    console.log('扫码回调', data)
    if (data) {
      state.esimForm.activationCodeString = data
    } else {
      errorDeal('扫码失败')
    }
  });

  if (state.bluetoothConnect == 2) {
    getESIMData()
  }

  if (state.cardInfo.code) {
    getEsimQuery()
  }
  getEsimProfilList()
})

const getEsimQuery = () => {
  let json = {
    userCode: state.cardInfo.code
  }
  api.esimQuery(json).then(res => {
    state.remainingQuota = res.data.remainingQuota
  })
}

// 获取卡esim数据
const getESIMData = () => {
  JsBridge.callHandler('getESIMData', {}, (response) => {
    let data = JSON.parse(response)
    if (data.code == 200) {
      closeToast()
      state.tableData = JSON.parse(data.msg)
      if (state.flag) {
        state.flag = false
        state.deepTableData = JSON.parse(JSON.stringify(state.tableData))
      }

      // 比对两个数组，找出新增的eSIM（在tableData中但不在deepTableData中的项）
      const newEsimList = state.tableData.filter(item => {
        return !state.deepTableData.some(item2 => item2.eSIMIccid === item.eSIMIccid)
      })

      // 如果有新增的eSIM，调用安装接口
      if (newEsimList.length > 0) {
        state.deepTableData = JSON.parse(JSON.stringify(state.tableData))

        newEsimList.forEach(esimItem => {
          // 记录安装操作
          setEsimBatch(esimItem, 1)
        })
      }
    } else {
      errorDeal(data.msg)
    }
  })
}

const setEsimBatch = (params, opType) => {
  let json = {
    "operationLogs": [
      {
        "cardName": params.serviceproviderName || "",
        "esimId": params.eSIMIccid || "",
        "iccid": params.eSIMIccid || "",
        "opTime": new Date().getTime(),
        "opType": opType, // 操作类型: 1-写入/安装, 2-启用, 3-禁用, 4-删除
        "remark": "",
        "status": 1, // 执行状态: 0-失败, 1-成功, 2-处理中
        "userCode": state.cardInfo.code,
        "userId": state.userInfo.userId
      }
    ]
  }
  api.esimBatch(json).then(res => {
    if (res.code === '200' || res.code === 200) {
      console.log('操作记录上传成功:', params.eSIMIccid)
    } else {
      console.error('操作记录上传失败:', res.msg)
    }
  }).catch(err => {
    console.error('操作记录上传失败:', err)
  })
}

// 扫码
const scanCode = () => {
  if (state.bluetoothConnect == 2) {
    JsBridge.callHandler('scanCode', (response) => { })
  }
}

// 获取后台eSIM服务资源列表
const getEsimProfilList = () => {
  let json = {
    "alias": "",
    "orderBy": "id DESC",
    "page": 1,
    "size": 100,
    "status": '',
    "userCode": state.cardInfo.code
  }
  api.esimProfilList(json).then(res => {
    state.profilList = res.data.list
  })
}

// 添加eSIM服务资源
const addEsimResource = () => {
  if (!state.addPopup) {
    state.addPopup = true
  } else {
    let json = {
      "activationCodeString": state.esimForm.activationCodeString,
      "alias": state.esimForm.alias,
      "remark": state.esimForm.remark,
      "userCode": state.cardInfo.code
    }
    api.esimProfilAadd(json).then(res => {
      clearEsimForm()
      successDeal('添加成功')
      setTimeout(() => {
        getEsimProfilList()
      }, 500)
    })
  }
}

// 编辑eSIM服务资源
const editEsimResource = (item) => {
  if (!state.addPopup) {
    state.esimForm = item
    state.addPopup = true
  } else {
    let json = state.esimForm
    json.userCode = state.cardInfo.code
    api.esimProfilUpdate(state.esimForm).then(res => {
      clearEsimForm()
      successDeal('修改成功')
      setTimeout(() => {
        getEsimProfilList()
      }, 500)
    })
  }
}

// 清除eismForm
const clearEsimForm = () => {
  state.addPopup = false
  state.esimForm = {
    alias: '',
    activationCodeString: '',
    remark: ''
  }
}

// 安装eSIM服务资源
const esmInstall = (params) => {
  if (state.bluetoothConnect != 2) {
    errorDeal('请先连接蓝牙')
    return
  }
  if (state.remainingQuota <= 0) {
    errorDeal('eSIM可用安装次数已用完，请购买安装次数')
    return
  }
  state.esimForm = params
  showConfirmDialog({
    title: `${params.status == 1 ? '重新安装' : '安装'}提示`,
    message: `您确认要${params.status == 1 ? '重新安装' : '安装'}eSIM数据吗`,
  }).then(() => {
    let json = {
      "activationCodeId": params.activationCodeId,
      "userCode": state.cardInfo.code
    }
    api.esimDeduct(json).then(res => {
      downloadESIMData(params.activationCodeString)
    })
  }).catch(() => { });
}

// 下载eSIM数据
const downloadESIMData = (code) => {
  showLoadingToast({
    message: '正在下载eSIM数据...',
    forbidClick: true,
    overlay: true,
    duration: 0
  });

  JsBridge.callHandler('downloadESIMData', code, (response) => {
    let data = JSON.parse(response)
    if (data.code == 200) {
      state.deepTableData = JSON.parse(JSON.stringify(state.tableData))
      getESIMData()
      successDeal('下载成功')
      clearEsimForm()
    } else {
      errorDeal(data.msg)
      state.popup = false
    }
  })
}

// 安装回调
const esimCallbackt = (result, failReason, eSIMIccid) => {
  let json = {
    "activationCodeId": state.esimForm.activationCodeId,
    "failReason": failReason,
    "result": result, // 1-成功, 0-失败
    "userCode": state.cardInfo.code,
    "virtualIccid": result == 1 ? eSIMIccid : ""
  }
  api.esimCallbackt(json).then(res => {
    if (res.code === '200' || res.code === 200) {
      removeStore('ESIM_FORM')
      getEsimProfilList()
    } else {
      errorDeal(res.msg || '安装回调失败')
      setStore('ESIM_FORM', json)
    }
  }).catch(err => {
    errorDeal(err.msg || '安装回调失败')
    setStore('ESIM_FORM', json)
  })
}

// 下单
const yklOrderSubmit = () => {
  if (state.orderForm.payType) {
    let json = {
      "code": state.cardInfo.code,
      num: 1,
      "packageId": state.packId
    }
    api.yklOrderSubmit(json).then(res => {
      state.sysOrderId = res.data.sysOrderId
      if (res.data.topay) {
        onSubmit(res.data)
      } else {
        successDeal('购买成功')
        getEsimQuery()
      }
    })
  } else {
    esmInstall(state.esimForm)
  }
}

const onSubmit = () => {
  if (state.fromUserId) {
    /**
     * h5支付
     */
    let json = {
      "openId": state.openId,
      "payType": '', // 	支付方式，2：微信扫码支付，6：微信JSAPI支付，7：支付宝网页支付，8:微信H5，9：支付宝手机网站支付
      "returnUrl": `${location.origin}/app/#/order/success?sysOrderId=${route.query.sysOrderId}&type=2&fromUserId=${state.fromUserId}`,
      "sysOrderId": route.query.sysOrderId
    }
    if (state.orderForm.payType == 1) {
      json.payType = 6
    }
    if (state.orderForm.payType == 3) {
      json.payType = 9
    }

    api.goodsPayH5(json).then(res => {
      // 微信支付
      if (state.orderForm.payType == 1) {
        wxTopay(res.data)
      }

      // 支付宝支付
      if (state.orderForm.payType == 3) {
        // 将接口返回的Form表单显示到页面
        document.querySelector('body').innerHTML = res.data.payQRCode; // res.data就是支付宝返回给你的form
        //调用submit 方法
        document.forms[0].submit()
      }
    })
  } else {
    /**
     * app内支付
     */
    let json = {
      iccid: state.iccid,
      "openId": "",
      "payType": state.orderForm.payType,
      "returnUrl": "",
      "sysOrderId": state.sysOrderId,
      "code": state.cardInfo.code,
    }
    api.yklOrderPay(json).then(res => {
      // 微信支付
      if (state.orderForm.payType == 1) {
        JsBridge.callHandler('wxpay', res.data, (res1) => {
          try {
            let data = JSON.parse(res1)
            const { success } = data
            if (success) {
              successDeal('购买成功')
              getEsimQuery()
            } else {
              errorDeal('支付失败！')
            }
          } catch {
            errorDeal('支付失败！')
          }
        })
      }

      // 支付宝支付
      if (state.orderForm.payType == 3) {
        JsBridge.callHandler('alipay', res.data.payQRCode, (res1) => {
          try {
            let data = JSON.parse(JSON.parse(res1).msg)
            if (data.alipay_trade_app_pay_response.code == 10000) {
              successDeal('购买成功')
              getEsimQuery()
            } else {
              errorDeal('支付失败！')
            }
          } catch {
            errorDeal('支付失败！')
          }
        })
      }

      // 余额支付
      if (state.orderForm.payType == 100 && res.data.result) {
        successDeal('购买成功')
        getEsimQuery()
      }
    })
  }
}
</script>

<style scoped lang="scss">
.f-esim-resources {
  padding: 14px 12px 80px 12px;
  // eSIM卡片
  .f-esim-card {
    background-color: #ffffff;
    border-radius: 12px;
    padding: 15px;
    margin-bottom: 15px;
    box-shadow: 0 1px 4px rgba(0, 0, 0, 0.05);

    // 卡片标题
    .f-card-title {
      font-weight: 500;
      font-size: 19px;
      color: #000000;
      margin-bottom: 15px;
    }

    // 卡片信息
    .f-card-info {
      margin-bottom: 15px;

      .f-info-item {
        display: flex;
        align-items: center;
        margin-bottom: 8px;

        .f-img-box {
          width: 16px;
          height: 16px;
          margin-right: 11px;
          text-align: center;
        }

        span {
          font-size: 14px;
          color: #666666;
        }
      }
    }

    // 激活码
    .f-activation-code {
      background-color: #f0f7ff;
      border-radius: 8px;
      padding: 12px;
      margin-bottom: 15px;
      position: relative;

      .f-code-label {
        font-size: 14px;
        font-weight: 500;
        color: #333333;
        margin-bottom: 8px;
      }

      .f-code-content {
        font-size: 14px;
        color: #666666;
        line-height: 1.4;
      }

      .f-installed-tag {
        position: absolute;
        top: 12px;
        right: 12px;
        background: #ceffd6;
        font-weight: 400;
        font-size: 10px;
        color: #249836;
        border: 1px solid #249836;
        padding: 2px 6px;
        border-radius: 5px;
      }
    }

    // 卡片按钮
    .f-card-buttons {
      display: flex;
      justify-content: flex-end;
      gap: 12px;

      button {
        padding: 8px 35px;
        border-radius: 20px;
        font-size: 14px;
        border: none;
        cursor: pointer;
      }

      .f-btn-edit {
        background-color: #ffffff;
        color: #333333;
        border: 1px solid #dddddd;
      }

      .f-btn-install,
      .f-btn-reinstall {
        background-color: #ffffff;
        color: #3967d9;
        border: 1px solid #3967d9;
      }
    }
  }

  // 底部添加按钮
  .f-add-button {
    position: fixed;
    bottom: 0px;
    left: 0;
    background: #ffffff;
    box-shadow: -2px 0px 7px 1px rgba(171, 171, 171, 0.85);
    width: 100%;
    padding: 16px 25px 13px 25px;
    img {
      width: 20px;
      height: 20px;
      margin-right: 8px;
    }
  }

  .f-popup {
    background-color: #f2f3f5;
    .f-popup-title {
      font-weight: 500;
      font-size: 19px;
      color: #000000;
      text-align: left;
      padding-left: 15px;
      margin-bottom: 16px;
      border-bottom: none;
      span {
        font-size: 16px;
        margin-left: 10px;
        color: #ff3f3f;
      }
    }
    .f-card {
      width: 347px;
      background: rgba(255, 255, 255, 0.7);
      border-radius: 13px;
      margin: 14px;
      font-weight: 500;
      font-size: 14px;
      color: #0b0000;
      padding: 17px 15px 20px 20px;
      .f-card-title {
        font-weight: 500;
        font-size: 14px;
        color: #0b0000;
        display: flex;
        align-items: center;
        justify-content: space-between;
      }
      .f-content {
        margin-top: 20px;
        font-weight: 400;
        font-size: 12px;
        color: #424242;
        .p {
          height: 20px;
        }
        .f-pay-box {
          display: flex;
          align-items: center;
          font-weight: 400;
          font-size: 14px;
          color: #000000;
          width: 280px;
          img {
            width: 30px;
            height: 30px;
            margin-right: 10px;
          }
        }
      }
    }
    .f-agreement {
      display: flex;
      align-items: center;
      font-weight: 300;
      font-size: 12px;
      color: #424242;
      margin: 12px 24px;
    }
    .f-bottom-box {
      width: 375px;
      background: #ffffff;
      box-shadow: -2px 0px 7px 1px rgba(171, 171, 171, 0.85);
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 14px 17px 20px 17px;
      .f-price {
        font-weight: 500;
        font-size: 16px;
        color: #ff3f3f;
      }
    }

    // Add eSIM Resource Popup Styles
    .f-popup-content {
      padding: 0 16px 20px;
    }

    .f-form-item {
      margin-bottom: 16px;
    }

    .f-form-label {
      font-size: 14px;
      font-weight: 500;
      color: #333333;
      margin-bottom: 8px;
      display: block;
      position: relative;
    }

    .f-required {
      color: #ff3f3f;
      margin-right: 4px;
    }

    .f-activation-code-input {
      position: relative;
    }

    .f-scan-btn {
      position: absolute;
      right: 10px;
      top: 60%;
      transform: translateY(-50%);
      width: 24px;
      height: 24px;
      cursor: pointer;
      img {
        width: 100%;
        height: 100%;
      }
    }

    .f-popup-buttons {
      margin-top: 24px;
      display: flex;
      justify-content: space-between;
      gap: 0 30px;
      width: 100%;
      padding: 0 10px;
    }
  }

  .f-no-data {
    text-align: center;
    font-size: 14px;
    font-weight: 400;
    color: #424242;
    margin-top: 24px;
  }
}
</style>