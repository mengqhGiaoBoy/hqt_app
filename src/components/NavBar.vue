<template>
  <section>
    <header class="f-nav">
      <div class="f-left">{{title}}</div>
      <div v-if="state.cardInfo" class="f-right" @click="pageJump('/bluetooth')">
        <img v-if="state.bluetoothConnect == 0 || state.bluetoothConnect == 3" src="@/assets/icons/btn_icon_reconnection.png" />
        <img v-if="state.bluetoothConnect == 2" src="@/assets/icons/icon_bluetooth_green.png" />
        <img v-if="state.bluetoothConnect == 1" src="@/assets/icons/bluetooth.gif" />
        <p>{{state.bluetoothConnectName[state.bluetoothConnect] || '未知'}}</p>
      </div>
    </header>

    <section class="f-no-network" v-if="state.noNetwork">
      <img src="@/assets/icons/icon_prompt.png" alt="">
      <span>当前无法连接网络，可检查网络设置是否正常。</span>
    </section>
  </section>

</template>

<script setup>
import { reactive, onMounted, computed, onActivated, watch } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { useStateStore } from '@/store'
import { getStore } from '@/utils/utils'

defineProps({
  title: {
    type: String,
    default: ''
  }
})

const router = useRouter()
const route = useRoute();

const store = useStateStore()

const state = reactive({
  cardInfo: getStore('CARD_INFO'),

  // 蓝牙连接相关
  bluetoothConnect: computed(() => {
    return store.getBluetoothConnect
  }),

  bluetoothConnectName: {
    '0': '连接失败',
    '1': '连接中',
    '2': '已连接',
    '3': '未连接'
  },

  noNetwork: computed(() => {
    return store.getNoNetwork
  }),
})

watch(() => store.getCardInfo, (newVal, oldVal) => {
  if (newVal) {
    state.cardInfo = newVal
  }
}, { deep: true })

const pageJump = (path) => {
  router.push(path)
}
</script>

<style scoped lang='scss'>
.f-no-network {
  display: flex;
  align-items: center;
  background-color: #fdeded;
  line-height: 40px;
  padding: 0 20px;
  font-size: 12px;
  img {
    width: 14px;
  }
  span {
    margin: 0 10px;
  }
}
</style>
