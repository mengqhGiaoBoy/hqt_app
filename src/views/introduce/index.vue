<template>
  <section class='f-introduce' id="introduce">
    <img class="f-return-img" src="@/assets/icons/return_btn_return.png" alt="" @click="goBack()">

    <div class="f-bg" id="bg">
      <img src="@/assets/imgs/me_introduce_pic01.jpg" alt="">
      <img src="@/assets/imgs/me_introduce_pic02.jpg" alt="">
      <img src="@/assets/imgs/me_introduce_pic03.jpg" alt="">
      <img src="@/assets/imgs/me_introduce_pic04.jpg" alt="">

      <div class="f-op-box">
        <img src="@/assets/imgs/manual_btn_01.png" alt="" @click="pageJump('detail_01')">
        <img src="@/assets/imgs/manual_btn_02.png" alt="" @click="pageJump('detail_02')">
      </div>
    </div>
  </section>
</template>

<script>
import { getStore, setStore } from '@/utils/utils';
import { ref, reactive, toRefs, onMounted, watch, nextTick } from 'vue';
import { useRouter, useRoute } from 'vue-router'

export default {
  setup(props, context) {
    const router = useRouter()
    const route = useRoute();

    const state = reactive({})

    onMounted(() => {
      let scrollTop = getStore('scrollTop')?.scrollTop
      if (scrollTop) {
        var element = document.getElementById('introduce');
        element.scrollTo({
          top: scrollTop,
          // behavior: 'smooth' // 使滚动平滑进行
        });
      }

      nextTick(() => {
        console.log(document.getElementById('bg').height)
      })
    })

    const pageJump = (type) => {
      var element = document.getElementById('introduce');
      var scrollTop = element.scrollTop;
      setStore('scrollTop', { scrollTop: scrollTop })
      router.push({
        path: '/introduce/detail',
        query: {
          type
        }
      })
    }

    const goBack = () => {
      router.go(-1)
    }

    return {
      ...toRefs(state),
      pageJump,
      goBack
    }
  }
}
</script>

<style lang='scss' scoped>
.f-introduce {
  position: relative;
  .f-return-img {
    position: fixed;
    width: 32px;
    top: 43px;
    left: 13px;
  }
  .f-bg {
    width: 100%;
    position: relative;
    img {
      width: 100%;
    }
    .f-op-box {
      position: absolute;
      bottom: 50px;
      display: flex;
      padding: 0 10px;
      img {
        width: 50%;
      }
    }
  }
}
</style>