<template>
  <section class="app">
    <router-view></router-view>
  </section>
</template>

<script>
import { onMounted } from 'vue'
import JsBridge from '@/utils/JsBridge.js'

export default {
  setup(props) {
    // 权限申请
    let authorizationIndex = 0
    let authorizationList = [
      ['android.permission.READ_PHONE_STATE',
        'android.permission.READ_CONTACTS',
        'android.permission.WRITE_CONTACTS',
      ],
      [
        'android.permission.ACCESS_COARSE_LOCATION',
        'android.permission.ACCESS_FINE_LOCATION',
      ],
      [
        'android.permission.CAMERA',
      ],
      [
        'android.permission.BLUETOOTH',
        'android.permission.BLUETOOTH_SCAN',
        'android.permission.BLUETOOTH_CONNECT',
        'android.permission.BLUETOOTH_ADVERTISE',
        'android.permission.ACCESS_FINE_LOCATION'
      ],
    ]

    onMounted(() => {
      JsBridge.callHandler('onLoadSucc', RESOURCE_VERSION, (res) => { })

      // 申请权限回调
      JsBridge.registerHandler("onRequestPermissionsResult", function (data, responseCallback) {
        console.log('申请权限', JSON.parse(data))
        authorizationIndex += 1
        checkPermissions()
      });


      checkPermissions()
    })

    // 申请权限
    const checkPermissions = () => {
      JsBridge.callHandler('checkPermissions', authorizationList[authorizationIndex], (res) => {
        const obj = JSON.parse(res)
        if (obj.code == 200) {
          authorizationIndex += 1
          checkPermissions()
        } else {
          setTimeout(() => {
            JsBridge.callHandler('requestPermissions', authorizationList[authorizationIndex], (res) => {
              console.log(res)
            })
          }, 500);
        }
      })
    }

    function getLocalStorageSize() {
      let totalSize = 0;
      for (let i = 0; i < localStorage.length; i++) {
        const key = localStorage.key(i);
        const itemSize = (localStorage.getItem(key).length * 2) / 1024 / 1024; // 将字节转换为MB
        totalSize += itemSize;
      }
      return totalSize.toFixed(2) + ' MB'; // 返回总大小，保留两位小数
    }

    // 删除过时的数据
    function clearOldData() {
      for (let i = localStorage.length - 1; i >= 0; i--) {
        const key = localStorage.key(i);
        if (/* 检查条件，例如日期 */ new Date(key) < new Date('2023-01-01')) {
          localStorage.removeItem(key);
        }
      }
    }
  }
}
</script>

<style lang="scss" scoped>
.app {
  height: 100%;
}
</style>