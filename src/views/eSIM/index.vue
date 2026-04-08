<template>
  <section class='f-eSIM'>
    <van-sticky>
      <NavBar title="eSIM管理" />
    </van-sticky>

    <section class="f-body">
      <section class="f-free-box">
        <div>
          <p>eSIM可用安装次数
            <span class="f-tags">赠送3次免费体验</span>
          </p>
          <p class="f-number">
            <span style="color: #666666">剩余</span>
            <span style="font-size: 24px;margin: 0 5px 0 10px;">{{ state.remainingQuota }}</span>
            <span>次</span>
            <span class="f-btn" @click="pageJump('/eSIM/meal')">充次数 ></span>
          </p>
        </div>
        <img src="@/assets/imgs/home_pic_esim.png" alt="">
        <p class="f-tips">{{state.remainingQuota == 0? '提示：您的安装次数已用尽，如需继续安装请支付服务费': '提示：送您3次免费体验权益'}}</p>
      </section>

      <div class="f-btn-box" @click="addEsimResource()">
        <img src="@/assets/icons/esim_icon_install_white.png" alt="">
        <p class="f-ml-20">安装新的eSIM服务</p>
      </div>

      <div class="f-title">
        <p>我的eSIM服务资源</p>
        <p></p>
      </div>
      <section class="f-card" @click="pageJump('/eSIM/resources')">
        <p>可用的eSIM服务资源</p>
        <div class="g-flex-ct">
          <p class="f-mr-10" style="color: #135DFA;">{{state.profilList.length}}</p>
          <img style="width: 6px;height: 10px;" src="@/assets/icons/more_btn_enter.png" alt="">
        </div>
      </section>

      <section class="f-tip-box">
        <p>*环球卡优先使用eSIM，如需要使用环球套餐，请禁用eSIM</p>
      </section>

      <div class="f-title">
        <p>已安装的eSIM服务</p>
        <p @click="pageJump('/eSIM/operationLogs')">操作记录 ></p>
      </div>
      <section class="f-list-box">
        <div class="f-empty" v-if="!state.tableData.length">
          <img src="@/assets/imgs/icon_none_default.png" alt="">
          <p>您还未安装任何 eSIM 服务</p>
          <p class="f-mt-10">请跟随下方指引完成安装</p>
          <img class="esim_pic_flowchart" src="@/assets/imgs/esim_pic_flowchart.png" alt="">
        </div>
        <ul class="f-list" v-else>
          <p class="f-tips">
            <span>1、最多可安装3个eSIM，但仅能同时启用1个。安装第4个前，需先删除一个。</span>
            <span>2、请注意已安装eSIM的时效性，及时删除已过期的eSIM。</span>
          </p>

          <li v-for="(item,index) in state.tableData" :key="index">
            <section class="f-li-body">
              <div class="f-li-title">
                <p>{{item.serviceproviderName || '--'}}</p>
                <van-tag :type="item.profileState == '01'? 'success': 'warning'" round
                  class="f-status">{{state.profileState[item.profileState]}}
                </van-tag>
              </div>
              <div>ICCID：{{item.eSIMIccid}}</div>
              <!-- <div class="f-mt-05">安装时间：2025-12-03 10:00:00</div> -->
            </section>
            <div class="f-li-footer">
              <p v-if="item.profileState == '00'" class="f-active" @click="confirm('启用',item)">启用</p>
              <p v-if="item.profileState == '01'" class="f-disabled" @click="confirm('禁用',item)">禁用</p>
              <p @click="confirm('删除',item)">删除</p>
            </div>
          </li>
        </ul>
      </section>
    </section>

    <van-popup v-model:show="state.addPopup" position="bottom" round class="f-popup" closeable @close="clearEsimForm()">
      <p class="f-popup-title">安装eSIM服务</p>
      <div class="f-popup-content">
        <div class="f-form-item f-mt-30">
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

        <div class="f-popup-buttons">
          <van-button color="#DADADA" block round @click="clearEsimForm()">
            <span style="color:#666666">取消</span>
          </van-button>
          <van-button type="primary" block round @click="addEsimResource">确定安装</van-button>
        </div>
      </div>
    </van-popup>
  </section>
</template>

<script setup>
import { reactive, onMounted, computed, onActivated, ref } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { useStateStore } from '@/store'
import { errorDeal, getStore, setStore, successDeal } from '../../utils/utils'
import api from './api'
import { showConfirmDialog, showLoadingToast, closeToast } from 'vant';
import JsBridge from '@/utils/JsBridge.js'
import NavBar from '@/components/NavBar.vue'

const store = useStateStore()

const router = useRouter()
const route = useRoute();

const state = reactive({
  cardInfo: getStore('CARD_INFO'),
  userInfo: getStore('USER_INFO'),
  tableData: [],
  deepTableData: [],
  profileState: {
    '00': '禁用',
    '01': '启用',
  },
  profileStateColor: {
    '00': '#ff3232',
    '01': '#4c7dfa',
  },
  remainingQuota: 0,
  profilList: [],

  addPopup: false,
  esimForm: {
    alias: '',
    activationCodeString: '',
    remark: ''
  },
  flag: true,
  simIndex: '',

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
    title: '',
    show: false,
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

  if (state.cardInfo.code) {
    getEsimQuery()
    getEsimProfilList()

    if (state.bluetoothConnect == 2) {
      getESIMData()
      getCurrentlyUsedSim()
    }
  }
})

// 扫码
const scanCode = () => {
  if (state.bluetoothConnect == 2) {
    JsBridge.callHandler('scanCode', (response) => { })
  }
}

const getEsimQuery = () => {
  let json = {
    userCode: state.cardInfo.code
  }
  api.esimQuery(json).then(res => {
    state.remainingQuota = res.data.remainingQuota
  })
}

// 获取数据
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

// 获取当前工作卡
const getCurrentlyUsedSim = () => {
  JsBridge.callHandler('getCurrentlyUsedSim', {}, (response) => {
    let data = JSON.parse(response) // 01 国内，02 国际
    state.simIndex = data.msg == '01' ? 1 : 2
    console.log('getCurrentlyUsedSim', data)
  })
}

const confirm = (name, params) => {
  showConfirmDialog({
    title: `${name}提示`,
    message: `您确认要${name}eSIM数据吗`,
  }).then(() => {
    showLoadingToast({
      message: `${name}中...`,
      forbidClick: true,
      overlay: true,
      duration: 0
    });
    if (name == '禁用') {
      onDisableESIM(params)
    } else if (name == '启用') {
      onEnableESIM(params)
    } else if (name == '删除') {
      delESIMData(params)
    }
  }).catch(() => { });
}

// 删除eSIM数据
const delESIMData = (params) => {
  JsBridge.callHandler('delESIMData', params.eSIMIccid, (response) => {
    let data = JSON.parse(response)
    if (data.code == 200) {
      successDeal('已删除')
      // 记录删除操作
      setEsimBatch(params, 4)
    } else {
      errorDeal(data.msg)
    }
  })
}

// 禁用eSIM数据
const onDisableESIM = (params) => {
  JsBridge.callHandler('onDisableESIM', params.eSIMIccid, (response) => {
    let data = JSON.parse(response)
    if (data.code == 200) {
      successDeal('已禁用')
      // 记录禁用操作
      setEsimBatch(params, 3)
    } else {
      errorDeal(data.msg)
    }
  })
}

// 启用eSIM数据
const onEnableESIM = (params) => {
  JsBridge.callHandler('onEnableESIM', params.eSIMIccid, (response) => {
    let data = JSON.parse(response)
    if (data.code == 200) {
      successDeal('已启用')
      // 记录启用操作
      setEsimBatch(params, 2)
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
    getESIMData()
  }).catch(err => {
    console.error('操作记录上传失败:', err)
  })
}

// 添加eSIM服务资源
const addEsimResource = () => {
  if (state.bluetoothConnect != 2) {
    errorDeal('请先连接蓝牙')
    return
  }
  if (state.remainingQuota <= 0) {
    errorDeal('eSIM可用安装次数已用完，请购买安装次数')
    return
  }
  if (!state.addPopup) {
    state.addPopup = true
  } else {
    esmInstall(state.esimForm)
  }
}

// 安装eSIM服务资源
const esmInstall = (params) => {
  console.log('params', params)
  if (state.bluetoothConnect != 2) {
    errorDeal('请先连接蓝牙')
    return
  }
  if (state.simIndex == 1) {
    errorDeal('请先切换到国际卡再操作')
    return
  }
  if (state.remainingQuota <= 0) {
    errorDeal('eSIM可用安装次数已用完，请购买安装次数')
    return
  }
  showConfirmDialog({
    title: `安装提示`,
    message: `您确认要安装eSIM数据吗`,
  }).then(() => {
    let json = {
      "activationCodeId": params.activationCodeString,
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
      getEsimQuery()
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

// 清除eismForm
const clearEsimForm = () => {
  state.addPopup = false
  state.esimForm = {
    alias: '',
    activationCodeString: '',
    remark: ''
  }
}

const pageJump = (path) => {
  if (!state.cardInfo.code) {
    errorDeal('请先绑定卡片')
    return
  }
  router.push(path)
}
</script>

<style scoped lang='scss'>
.f-eSIM {
  .f-body {
    padding: 16px 12px;
    .f-free-box {
      position: relative;
      width: 351px;
      background: #eaf0ff;
      border-radius: 13px;
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 20px 12px 30px 20px;
      font-weight: 400;
      font-size: 14px;
      color: #135dfa;
      img {
        width: 76px;
      }
      .f-number {
        font-weight: 500;
        font-size: 12px;
        color: #000000;
        margin-top: 10px;
        display: flex;
        align-items: center;
        .f-btn {
          background: #135dfa;
          border-radius: 20px;
          border: 1px solid #3967d9;
          font-weight: 400;
          font-size: 10px;
          color: #ffffff;
          padding: 6px 11px;
          margin-left: 20px;
        }
      }
      .f-tips {
        position: absolute;
        bottom: 3px;
        right: 13px;
        font-weight: 300;
        font-size: 9px;
        color: #666666;
      }
      .f-tags {
        background: #ff7024;
        border-radius: 3px;
        font-weight: 400;
        font-size: 8px;
        color: #ffffff;
        padding: 2px 4px;
        margin-left: 10px;
      }
    }
    .f-btn-box {
      margin-top: 29px;
      background: #4c7dfa;
      border-radius: 13px;
      font-weight: 400;
      font-size: 16px;
      display: flex;
      align-items: center;
      justify-content: center;
      color: #ffffff;
      padding: 16px 0;
      img {
        width: 14px;
      }
    }
    .f-title {
      font-weight: 500;
      font-size: 16px;
      color: #000000;
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 30px 10px 10px 10px;
      p:last-child {
        font-size: 14px;
        color: #095af4;
      }
    }
    .f-card {
      width: 351px;
      background: #ffffff;
      border-radius: 13px;
      padding: 20px 15px;
      display: flex;
      align-items: center;
      justify-content: space-between;
      font-weight: 500;
      font-size: 16px;
      color: #000000;
    }
    .f-tip-box {
      margin-top: 13px;
      width: 351px;
      background: #fff7e6;
      border: 1px solid #ffd591;
      border-radius: 8px;
      padding: 12px;
      p {
        font-weight: 400;
        font-size: 12px;
        color: #ff8c00;
        line-height: 18px;
      }
    }
    .f-list-box {
      width: 351px;
      background: #ffffff;
      border-radius: 13px;
      .f-empty {
        padding: 20px 0 10px 0;
        font-weight: 400;
        font-size: 14px;
        color: #666666;
        text-align: center;
        img {
          width: 68px;
          margin-bottom: 10px;
        }
        .esim_pic_flowchart {
          width: 95%;
          margin-top: 10px;
          margin-bottom: 0px;
        }
      }
      .f-list {
        margin-top: 5px;
        max-height: 390px;
        overflow-y: auto;
        padding: 15px;
        .f-tips {
          font-weight: 300;
          font-size: 11px;
          color: red;
          margin-bottom: 10px;
          span {
            display: block;
          }
        }
        li {
          background: rgba(132, 167, 255, 0.3);
          border-radius: 13px;
          margin-bottom: 13px;
          .f-li-body {
            padding: 17px 14px 17px 19px;
            font-weight: 400;
            font-size: 12px;
            color: #666666;
            .f-li-title {
              display: flex;
              justify-content: space-between;
              align-items: center;
              font-weight: 500;
              font-size: 16px;
              color: #010101;
              margin-bottom: 10px;
              .f-status {
                font-weight: 400;
                font-size: 12px;
                padding: 3px 8px;
              }
            }
          }
          .f-li-footer {
            display: flex;
            border-top: 1px solid #aaaaaa;
            font-weight: 400;
            font-size: 14px;
            color: #666666;
            padding: 4px 0 2px 0;
            height: 45px;
            line-height: 37px;
            p {
              width: 50%;
              text-align: center;
            }
            p:first-child {
              border-right: 1px solid #aaaaaa;
            }
          }
        }
      }
      .f-active {
        color: #4c7dfa;
      }
      .f-disabled {
        color: #ff3232;
      }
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
      margin-top: 40px;
      display: flex;
      justify-content: space-between;
      gap: 0 30px;
      width: 100%;
      padding: 0 10px;
    }
  }
}
</style>
