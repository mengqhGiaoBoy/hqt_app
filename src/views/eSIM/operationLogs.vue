<template>
  <section class='f-order'>
    <van-pull-refresh v-model="refreshing" @refresh="onRefresh" style="overflow-y: auto;flex:1">
      <van-list v-model:loading="loading" :finished="finished" finished-text="没有更多了" @load="onLoad">
        <section class="f-card-list" v-for="(item, index) in tableData" :key="index">
          <div class="f-title">
            <p>{{item.opTimeText}}</p>
            <p :style="{'color': opTypeText[item.opTypeText]}">{{ item.opTypeText }}</p>
          </div>
          <div class="f-name">{{item.cardName}}</div>
        </section>
      </van-list>
    </van-pull-refresh>
  </section>
</template>
  
<script>
import { ref, reactive, toRefs, onMounted, watch } from 'vue';
import { useRouter, useRoute } from 'vue-router'
import { useStateStore } from '@/store'
import api from './api'
import { getDateTime, getStore } from '@/utils/utils';

export default {
  setup(props, context) {
    const store = useStateStore()

    const router = useRouter()
    const route = useRoute();

    const state = reactive({
      searchForm: {
        userCode: getStore('CARD_INFO').code,
        "orderBy": "",
        "page": 1,
        "size": 10,
      },

      loading: false,
      finished: false,
      refreshing: false,
      tableData: [],
      total: 0,

      opTypeText: {
        '启用': '#135DFA',
        '删除': '#FF3232',
        '禁用': '#FF872E',
        '写入': '#424242',
      },
    })

    onMounted(() => {
      store.setNavBar({
        title: '操作记录',
        show: true,
        left: true,
        leftType: 'back',
        right: false,
        rightType: 'search',
        bg: '',
      })
    })

    const onLoad = () => {
      let json = JSON.parse(JSON.stringify(state.searchForm))

      if (state.refreshing) {
        state.tableData = [];
        state.refreshing = false;
      }

      api.esimOperationLogs(json).then(res => {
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

    return {
      ...toRefs(state),
      getDateTime,
      onLoad,
      onRefresh,
    }
  }
}
  </script>
  
<style lang='scss' scoped>
.f-order {
  display: flex;
  flex-direction: column;
  padding: 19px 14px;
  .f-card-list {
    background: #ffffff;
    border-radius: 13px;
    padding: 18px 15px 23px 14px;
    margin-bottom: 14px;
    .f-title {
      font-weight: 400;
      font-size: 14px;
      color: #666666;
      display: flex;
      align-items: center;
      justify-content: space-between;
    }
    .f-name {
      font-weight: 500;
      font-size: 16px;
      color: #000000;
      margin-top: 12px;
    }
  }
}
</style>