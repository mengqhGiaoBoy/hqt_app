<template>
  <section class='f-recharge-list'>
    <section class="f-filter-box">
      <div class="g-flex-ct" @click="openDatePicker">
        <p class="f-mr-05">{{currentDateStr}}</p>
        <van-icon name="arrow-down" />
      </div>
      <div class="g-flex-ct" @click="popup = true">
        <p class="f-mr-05">{{typeName}}</p>
        <van-icon name="arrow-down" />
      </div>
    </section>

    <van-pull-refresh v-model="refreshing" @refresh="onRefresh" style="overflow-y: auto;flex:1;">
      <van-list v-model:loading="loading" :finished="finished" finished-text="没有更多了" @load="onLoad">
        <ul class="f-order-box" v-if="tableData.length">
          <li v-for="(item,index) in tableData" :key="index">
            <p class="f-name" v-if="item.businessType == 1">充值{{item.rechargeMoney/100}}元 </p>
            <p class="f-name" v-else>{{item.packageName}}</p>
            <div class="f-desc">
              <p>{{getDateTime(item.createTime)[6]}}</p>
              <p style="color:#F64842" v-if="item.businessType == 1">+ {{ Number(item.payMoney/100).toFixed(2)}}</p>
              <p v-else>- {{ Number(item.payMoney/100).toFixed(2)}}</p>
            </div>
          </li>
        </ul>
      </van-list>
    </van-pull-refresh>

    <Date-Picker ref="datePickerRef" type="time" @selectDate="selectDate"></Date-Picker>

    <van-popup v-model:show="popup" class="f-popup" closeable position="bottom" round close-icon-position="top-right">
      <p class="f-title">选择类型</p>
      <ul class="f-type-box">
        <li v-for="item in typeList" :key="item.value" :class="{'f-active-li': type == item.value}" @click="selectType(item)">
          {{ item.label }}
        </li>
      </ul>
    </van-popup>
  </section>
</template>

<script>
import { ref, reactive, toRefs, onMounted, watch } from 'vue';
import { useRouter, useRoute } from 'vue-router'
import { useStateStore } from '@/store'
import api from './api';
import { initDatepicker, getDateTime, getUnixTime, toThousands } from '@/utils/utils';
import DatePicker from '@/components/DatePicker.vue'

export default {
  components: { DatePicker },

  setup(props, context) {
    const store = useStateStore()

    const router = useRouter()
    const route = useRoute();

    const datePickerRef = ref()

    const state = reactive({
      searchForm: {
        "businessType": "",
        "endTime": "",
        "orderBy": "",
        "page": 1,
        "size": 10,
        "startTime": ""
      },

      loading: false,
      finished: false,
      refreshing: false,
      tableData: [],
      total: 0,

      currentDateStr: "",
      showFilter: false,

      popup: false,
      type: 0,
      typeName: '全部类型',
      typeList: [
        { label: '全部类型', value: 0 },
        { label: '充值', value: 1 },
        { label: '套餐订购', value: 2 },
      ]
    })

    onMounted(() => {
      store.setNavBar({
        title: '收支明细',
        show: true,
        left: true,
        leftType: 'back',
        right: false,
      })

      state.searchForm.startTime = initDatepicker(4, 30 * 24 * 60 * 60 * 1000);
      state.searchForm.endTime = initDatepicker(3);
      let str = getDateTime(state.searchForm.startTime)[8] + ' 至 ' + getDateTime(state.searchForm.endTime)[8]
      state.currentDateStr = str
    })

    const onLoad = () => {
      let json = JSON.parse(JSON.stringify(state.searchForm))
      if (state.type) {
        json.businessType = state.type
      }

      if (state.refreshing) {
        state.tableData = [];
        state.refreshing = false;
      }

      api.yklRechargeFlow(json).then(res => {
        state.refreshing = false

        if (res.data.list.length) state.searchForm.page += 1
        state.tableData.push(...res.data.list)

        // 防止触发两次
        if (state.tableData.length >= res.data.total) {
          state.finished = true;
        } else {
          state.finished = false;
        }

        // 加载状态结束
        state.loading = false;

        // 数据全部加载完成
        if (state.tableData.length < 10) {
          state.finished = true;
        }
      }).catch(err => {
        state.loading = false;
        state.finished = true;
        state.refreshing = false
      })
    };

    const onRefresh = () => {
      state.searchForm.page = 1

      // 清空列表数据
      state.finished = false;

      // 重新加载数据
      // 将 loading 设置为 true，表示处于加载状态
      state.loading = true;
      onLoad();
    };

    const openDatePicker = () => {
      datePickerRef.value.datePopup = true
    }

    const selectDate = (e) => {
      if (e.popupTabs == 1) {
        let str = e.startStr + ' 至 ' + e.endStr
        state.currentDateStr = str
        state.searchForm.startTime = getUnixTime(e.startStr)
        state.searchForm.endTime = getUnixTime(e.endStr) - 999 + 24 * 60 * 60 * 1000;
        state.searchForm.month = ""
      } else {
        state.currentDateStr = e.currentDateStr
        state.searchForm.month = e.currentDateStr
        state.searchForm.startTime = ""
        state.searchForm.endTime = ""
      }

      state.refreshing = true
      onRefresh()
    }

    const selectType = (e) => {
      state.type = e.value
      state.typeName = e.label
      state.popup = false
      state.refreshing = true
      onRefresh()
    }

    return {
      ...toRefs(state),
      datePickerRef,
      getDateTime,
      onLoad,
      onRefresh,
      openDatePicker,
      selectDate,
      toThousands,
      selectType,
    }
  }
}
</script>

<style lang='scss' scoped>
.f-recharge-list {
  display: flex;
  flex-direction: column;
  .f-filter-box {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 14px 14px 11px 14px;
    font-weight: 300;
    font-size: 12px;
    color: #000000;
  }
  .f-order-box {
    background: #fff;
    padding: 16px 0 0 11px;
    li {
      margin-bottom: 16px;
      padding-bottom: 17px;
      .f-name {
        font-weight: 500;
        font-size: 14px;
        color: #000000;
        margin-left: 5px;
      }
      .f-desc {
        margin-left: 5px;
        margin-top: 10px;
        padding-right: 15px;
        font-weight: 400;
        font-size: 12px;
        color: #666666;
        display: flex;
        align-items: center;
        justify-content: space-between;
      }
    }
    li:not(:last-child) {
      border-bottom: 1px solid #c6c6c6;
    }
  }
  .f-popup {
    padding-bottom: 57px;
    background: #ebeefb;
    .f-title {
      font-weight: 500;
      font-size: 16px;
      color: #000000;
      text-align: center;
      margin-top: 24px;
      margin-bottom: 50px;
    }
    .f-type-box {
      display: flex;
      align-items: center;
      padding-left: 13px;
      li {
        width: 109px;
        height: 61px;
        background: #ffffff;
        border-radius: 10px;
        border: 1px solid #aaaaaa;
        text-align: center;
        line-height: 61px;
        font-weight: 500;
        font-size: 16px;
        color: #424242;
      }
      .f-active-li {
        background: #3c67da;
        border: 1px solid #3c67da;
        color: #ffffff;
      }
      li:nth-child(3n-1) {
        margin: 11px;
      }
    }
  }
}
</style>