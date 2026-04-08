import { defineConfig, loadEnv } from 'vite'
import vue from '@vitejs/plugin-vue'
import path from 'path'
import postcsspxtoviewport from 'postcss-px-to-viewport'


export default defineConfig(({ mode }) => {
  // 根据不同的模式加载对应的.env 文件
  const env = loadEnv(mode, process.cwd())
  const apiBaseUrl = env.VITE_APP_BASE_API;

  return {
    base: './',
    plugins: [vue()],

    resolve: {
      alias: {
        "@": path.resolve(__dirname, "./src") // 相对路径别名配置，使用 @ 代替 src
      }
    },

    define: {
      RESOURCE_VERSION: JSON.stringify('1'), // 全局暴露 RESOURCE_VERSION 版本字段
      // RESOURCE_VERSION: JSON.stringify('1000'), // 本地测试版本号
      API_URL: JSON.stringify(apiBaseUrl)
    },

    css: {
      postcss: {
        plugins: [
          postcsspxtoviewport({
            unitToConvert: 'px', // 要转化的单位
            viewportWidth: 375, // UI设计稿的宽度
            unitPrecision: 6, // 转换后的精度，即小数点位数
            propList: ['*'], // 指定转换的css属性的单位，*代表全部css属性的单位都进行转换
            viewportUnit: 'vw', // 指定需要转换成的视窗单位，默认vw
            fontViewportUnit: 'vw', // 指定字体需要转换成的视窗单位，默认vw
            selectorBlackList: ['ignore-'], // 指定不转换为视窗单位的类名，
            minPixelValue: 1, // 默认值1，小于或等于1px则不进行转换
            mediaQuery: false, // 是否在媒体查询的css代码中也进行转换，默认false
            replace: true, // 是否转换后直接更换属性值
            // exclude: [/node_modules/], // 设置忽略文件，用正则做目录名匹配
            // exclude: [],
            include: [], //如果设置了include，那将只有匹配到的文件才会被转换
            landscape: false // 是否处理横屏情况
          })
        ]
      },
    },

    server: {
      host: true,
      port: 5080,
      open: true,
      proxy: { // 配置跨域
        '/ums': {
          target: apiBaseUrl, //请求后台接口
          changeOrigin: true, // 允许跨域
        },
        '/eas': {
          target: apiBaseUrl,
          changeOrigin: true,
        },
      }
    },
  }
})
