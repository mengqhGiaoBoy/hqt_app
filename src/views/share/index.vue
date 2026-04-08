<template>
  <section class='f-share'>
    <qrcode-vue class="f-qrcode" style="width:195px;height:195px" :value="shopQrCode" :size="200" level="H" :margin="1" />
    <p class="f-text">— 扫码下载全讯环球通APP —</p>

    <section class="f-share-box">
      <van-divider style="color:#fff">分享到</van-divider>
      <ul class="f-ul">
        <li @click="handleShare('微信好友')">
          <img src="@/assets/icons/ic_share_wechat_green.png" alt="">
          <p>微信好友</p>
        </li>
        <!-- <li>
          <img src="@/assets/icons/ic_share_ding_blue.png" alt="">
          <p>钉钉</p>
        </li>
        <li @click="handleShare('朋友圈')">
          <img src="@/assets/icons/ic_share_moments_green.png" alt="">
          <p>朋友圈</p>
        </li>
        <li>
          <img src="@/assets/icons/ic_share_message_white.png" alt="">
          <p>短信</p>
        </li> -->
        <li @click="handleShare('复制链接')">
          <img src="@/assets/icons/ic_share_link.png" alt="">
          <p>复制</p>
        </li>
      </ul>
    </section>
  </section>
</template>
  
<script>
import { ref, reactive, toRefs, onMounted, watch, nextTick } from 'vue';
import { useRouter, useRoute } from 'vue-router'
import { useStateStore } from '@/store'
import { successDeal, toThousands, bytesToSize } from '@/utils/utils';
import html2canvas from 'html2canvas'
import JsBridge from '@/utils/JsBridge.js'
import { showToast, showLoadingToast, closeToast } from 'vant';
import QrcodeVue from 'qrcode.vue'

export default {
  components: { QrcodeVue },

  setup(props, context) {
    const store = useStateStore()

    const router = useRouter()
    const route = useRoute();

    const state = reactive({
      shopQrCode: ''
    })

    onMounted(() => {
      store.setNavBar({
        title: '分享',
        show: true,
        left: true,
        leftType: 'back',
        right: false,
        rightType: 'search',
      })

      getDomain()
    })

    const getDomain = () => {
      JsBridge.callHandler('getDomain', {}, (response) => {
        let domain = JSON.parse(response).data.domain
        state.shopQrCode = getUrl(domain)
      })
    }

    const getUrl = (domain) => {
      let url = `${domain}/h5/#/shareH5`
      return url
    }

    // 生成海报
    const createPoster = (data) => {
      state.off.overlay = true
      state.off.share = true
      state.posterData = data
      state.shopQrCode = state.shopQrCode

      nextTick(() => {
        let posterDOM = document.getElementById('posterHtml')
        html2canvas(posterDOM, {
          width: posterDOM.offsetWidth,
          height: posterDOM.offsetHeight,
          //按比例增加分辨率
          scale: window.devicePixelRatio, // 设备像素比
          useCORS: true,//（图片跨域相关）
          allowTaint: true,//允许跨域（图片跨域相关）
          logging: false,
          letterRendering: true,
        }).then(function (canvas) {
          state.posterImgURL = canvas.toDataURL('image/png')
        })
      })
    }

    // 下载海报
    const downloadPoster = (base64, fileName) => {
      JsBridge.callHandler('checkPermissions', 'android.permission.WRITE_EXTERNAL_STORAGE', (res) => {
        const obj = JSON.parse(res)
        const { result } = obj
        if (!result) {
          showLoadingToast({
            message: '保存中...',
            forbidClick: true,
            duration: 0,
          });
          JsBridge.callHandler('saveFileByBase64', { base64, fileName: fileName }, (res) => {
            console.log(res)
            showToast('保存成功，请前往相册查看！')
          })
        } else {
          showToast('该功能需要访问您的相册，请打开权限')
          setTimeout(() => {
            JsBridge.callHandler('requestPermissions', 'android.permission.WRITE_EXTERNAL_STORAGE', (res) => {
              console.log(res)
            })
          }, 500);
        }
      })
    }

    const handleShare = (name) => {
      if (name == '保存图片') {
        downloadPoster(state.posterImgURL, state.posterData.goodsName)
      }
      if (name == '微信好友') {
        let url = state.shopQrCode
        const data = {
          type: "wechat_session",
          url: url,
          key: "wx7e5c92d32d8422d0",
          title: '环球通',
          description: '环球通'
        }
        JsBridge.callHandler('share', data, (res) => {
          console.log('share 响应值 ： ', res);
        })
      }
      if (name == '朋友圈') {
        let url = state.shopQrCode
        const data = {
          type: "wechat_pyq",
          url: url,
          key: "wx7e5c92d32d8422d0",
          title: '环球通',
          description: '环球通'
        }
        JsBridge.callHandler('share', data, (res) => {
          console.log('share 响应值 ： ', res);
        })
      }
      if (name == '复制链接') {
        handleCopy()
      }
    }

    function handleCopy() {
      const input = document.createElement('input');
      document.body.appendChild(input)

      let url = state.shopQrCode
      console.log(url)
      input.setAttribute('value', url);
      input.select();
      if (document.execCommand('copy')) {
        document.execCommand('copy');
        successDeal('复制成功！')
      }
      document.body.removeChild(input);
    }

    return {
      ...toRefs(state),
      handleCopy,
      handleShare,
    }
  }
}
</script>

<style lang="scss" >
.f-share {
  .f-qrcode {
    margin-top: 144px;
    margin-left: 90px;
  }
}
</style>
  
<style lang='scss' scoped>
.f-share {
  background-image: url("@/assets/imgs/share_bg_pic.jpg");
  background-size: 100% 100%;
  .f-text {
    text-align: center;
    font-weight: 500;
    font-size: 14px;
    color: #ffffff;
    margin-top: 29px;
  }
  .f-share-box {
    font-weight: 400;
    font-size: 14px;
    color: #ffffff;
    position: absolute;
    bottom: 41px;
    width: 100%;
    .f-ul {
      display: flex;
      align-items: center;
      justify-content: space-around;
      li {
        text-align: center;
        font-size: 11px;
        img {
          width: 47px;
          height: 47px;
        }
      }
    }
  }
}
</style>