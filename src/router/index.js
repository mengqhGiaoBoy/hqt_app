import { createRouter, createWebHashHistory } from 'vue-router'
import JsBridge from '@/utils/JsBridge.js'
import { getStore } from '../utils/utils'

const routes = [
   {
    path: "/",
    component: () => import("@/views/login/index.vue"),
  },
  {
    path: "/forget",
    component: () => import("@/views/login/forget.vue"),
  },
  {
    path: "/register",
    component: () => import("@/views/login/register.vue"),
  },
  {
    path: '/home',
    component: () => import('@/views/home/index.vue'),
    redirect: '/index',
    children: [
      {
        path: '/index',
        name: '首页',
        component: () => import('@/views/index/index.vue'),
      },

      {
        path: '/meal',
        name: '环球套餐',
        component: () => import('@/views/meal/index.vue'),
      },
      {
        path: '/mealSearch',
        name: '套餐搜索',
        component: () => import('@/views/meal/mealSearch.vue'),
      },
      {
        path: '/mealDetail',
        name: '套餐详情',
        component: () => import('@/views/meal/mealDetail.vue'),
      },
      {
        path: '/mealPay',
        name: '套餐购买',
        component: () => import('@/views/meal/mealPay.vue'),
      },
      {
        path: '/mealOrder',
        name: '套餐订单列表',
        component: () => import('@/views/meal/mealOrder.vue'),
      },
      {
        path: '/mealOrderDetail',
        name: '套餐订单详情',
        component: () => import('@/views/meal/mealOrderDetail.vue'),
      },

      {
        path: '/eSIM',
        name: 'eSIM管理',
        component: () => import('@/views/eSIM/index.vue'),
      },
      {
        path: '/eSIM/operationLogs',
        name: '操作记录',
        component: () => import('@/views/eSIM/operationLogs.vue'),
      },
      {
        path: '/eSIM/resources',
        name: 'eSIM服务资源',
        component: () => import('@/views/eSIM/esimResources.vue'),
      },
      {
        path: '/eSIM/meal',
        name: 'eSIM套餐',
        component: () => import('@/views/eSIM/meal.vue'),
      },

      {
        path: '/card',
        name: '环球卡管理',
        component: () => import('@/views/management/card/index.vue'),
      },
      {
        path: '/cardBind',
        name: '环球卡绑定',
        component: () => import('@/views/management/cardBind/index.vue'),
      },
      {
        path: '/cardUnBind',
        name: '环球卡解绑',
        component: () => import('@/views/management/cardUnBind/index.vue'),
      },
      {
        path: '/bluetooth',
        name: '连接管理',
        component: () => import('@/views/management/bluetooth/index.vue'),
      },

      // 我的
      {
        path: '/more',
        name: '我的',
        component: () => import('@/views/more/index.vue'),
      },
      {
        path: "/account",
        name: "账号与安全",
        component: () => import("@/views/account/index.vue"),
      },
      {
        path: "/changePassword",
        name: "更换密码",
        component: () => import("@/views/account/changePassword/index.vue"),
      },
      {
        path: "/changePhone",
        name: "更换手机号",
        component: () => import("@/views/account/changePhone/index.vue"),
      },
           {
        path: "/introduce",
        name: "了解全讯物联环球卡",
        component: () => import("@/views/introduce/index.vue"),
      },
      {
        path: "/introduce/detail",
        name: "了解全讯物联环球卡-详情",
        component: () => import("@/views/introduce/detail.vue"),
      },
            {
        path: "/about",
        name: "关于",
        component: () => import("@/views/about/index.vue"),
      },
      {
        path: "/share",
        name: "分享",
        component: () => import("@/views/share/index.vue"),
      },
      {
        path: "/recharge",
        name: "充值",
        component: () => import("@/views/more/recharge.vue"),
      },
      {
        path: "/rechargeList",
        name: "收支明细",
        component: () => import("@/views/more/rechargeList.vue"),
      },
      {
        path: "/order",
        name: "订单",
        component: () => import("@/views/order/index.vue"),
      },
      {
        path: "/orderDetail",
        name: "订单详情",
        component: () => import("@/views/order/detail.vue"),
      },
    ],
  },
]

const router = createRouter({
  history: createWebHashHistory(),
  routes,
})

// 设置头的字体颜色
let darkTextColorPath = []
export const setStatusBarTextColor = (color) => {
  JsBridge.callHandler('setStatusBarTextColor', color, (res) => {
    console.log('setStatusBarTextColor 响应值 ： ', res);
  })
}

// light dark
setStatusBarTextColor('dark')

let wtiterPath =['/','/forget','/register']
router.beforeEach((to, from, next) => {
  let token = getStore('USER_INFO').token
  if (!token && !wtiterPath.includes(to.path)) {
    next({ path: '/' })
    return
  }

  next()
})

router.afterEach(() => {
})

export default router
