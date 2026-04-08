<template>
  <section class='f-detail'>
    <img class="f-return-img" src="@/assets/icons/return_btn_return.png" alt="" @click="goBack()">

    <template v-if="type == 'detail_01'">
      <img src="@/assets/imgs/me_introduce_course01.jpg" alt="">
      <img src="@/assets/imgs/me_introduce_course02.jpg" alt="">
      <img src="@/assets/imgs/me_introduce_course03.jpg" alt="">
    </template>

    <template v-if="type == 'detail_02'">
      <img src="@/assets/imgs/me_introduce_flow01.jpg" alt="">
      <img src="@/assets/imgs/me_introduce_flow02.jpg" alt="">
      <img src="@/assets/imgs/me_introduce_flow03.jpg" alt="">
    </template>

    <!-- <template v-else>
      <img :src="img" alt="">
    </template> -->
  </section>
</template>
<script>
import { ref, reactive, toRefs, onMounted, watch } from 'vue';
import { useRouter, useRoute } from 'vue-router'
export default {
  setup(props, context) {
    const router = useRouter()
    const route = useRoute();
    const state = reactive({
      img: '',
      type: route.query.type
    })

    onMounted(() => {
      if (route.query.type == 'detail_01') {

      } else {
        state.img = getImgUrl(`${route.query.type}.jpg`)
      }
    })

    const getImgUrl = (img) => {
      return new URL(`../../assets/imgs/${img}`, import.meta.url).href
    }

    const goBack = () => {
      router.go(-1)
    }

    return {
      ...toRefs(state),
      goBack
    }
  }
}
</script>
<style lang='scss' scoped>
.f-detail {
  background: #f4f4f4;
  .f-return-img {
    position: fixed;
    width: 32px;
    top: 43px;
    left: 13px;
  }
  img {
    width: 100%;
  }
}
</style>