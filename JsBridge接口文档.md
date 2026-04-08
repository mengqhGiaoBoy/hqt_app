# JsBridge.callHandler 接口文档

## 1. 接口概览

本文档汇总了项目中所有调用 `JsBridge.callHandler` 方法的接口，包括接口名称、参数说明和功能描述。

## 2. 接口详情

### 2.1 卡片管理相关接口

| 接口名称 | 参数 | 功能描述 |
|---------|------|---------|
| `getCurrentlyUsedSim` | `{}` | 获取当前工作卡信息 |
| `switchCurrentlyUsedSim` | `simIndex` (1: 中国运营商服务, 2: 环球运营商服务) | 切换当前工作卡 |
| `getStrategy` | `{}` | 获取客户端自动切换策略信息 |
| `changeStrategy` | `{strategy: 'APP', appStrategy: Boolean, gnkIndex: 1}` | 设置客户端自动切换策略 |
| `getSimSwitchByMccStatus` | `{}` | 获取环球卡自动切换状态 |
| `enableSimSwitchByMcc` | `{}` | 开启环球卡自动切换功能 |
| `onDisableSimSwitchByMcc` | `{}` | 关闭环球卡自动切换功能 |

### 2.2 应用初始化相关接口

| 接口名称 | 参数 | 功能描述 |
|---------|------|---------|
| `onLoadSucc` | `resourceVersion` (资源版本号) | 应用加载成功通知 |
| `checkPermissions` | `permissions` (权限列表) | 检查应用权限 |
| `requestPermissions` | `permissions` (权限列表) | 请求应用权限 |

### 2.3 ESIM 相关接口

| 接口名称 | 参数 | 功能描述 |
|---------|------|---------|
| `getESIMData` | `{}` | 获取 ESIM 数据信息 |
| `downloadESIMData` | `code` (ESIM 下载码) | 下载 ESIM 数据 |
| `delESIMData` | `eSIMIccid` (ESIM ICCID) | 删除 ESIM 数据 |
| `onDisableESIM` | `eSIMIccid` (ESIM ICCID) | 禁用 ESIM |
| `onEnableESIM` | `eSIMIccid` (ESIM ICCID) | 启用 ESIM |

### 2.4 认证与用户信息相关接口

| 接口名称 | 参数 | 功能描述 |
|---------|------|---------|
| `getLoginUser` | `{}` | 获取登录用户信息 |
| `getAuthInfo` | `{timestamp, tmsi, userId}` | 获取认证信息（新增） |

### 2.5 支付相关接口

| 接口名称 | 参数 | 功能描述 |
|---------|------|---------|
| `wxpay` | `paymentParams` (微信支付参数) | 调用微信支付 |
| `alipay` | `payQRCode` (支付宝支付二维码) | 调用支付宝支付 |

### 2.6 蓝牙相关接口

| 接口名称 | 参数 | 功能描述 |
|---------|------|---------|
| `authorize` | `authParams` (授权参数) | 蓝牙授权 |
| `connectByBle` | `connectParams` (连接参数) | 蓝牙连接 |
| `checkBluetoothPermissions` | `null` | 检查蓝牙权限（新增） |
| `isBluetoothEnabled` | `{}` | 检查蓝牙是否开启（新增） |
| `startBluetoothScan` | `{maxScanDurationMs}` | 开始蓝牙扫描（新增） |
| `stopBluetoothScan` | `null` | 停止蓝牙扫描（新增） |

### 2.7 其他接口

| 接口名称 | 参数 | 功能描述 |
|---------|------|---------|
| `toKF` | `kfParams` (客服参数) | 联系客服 |
| `setStatusBarTextColor` | `color` (状态栏文字颜色) | 设置状态栏文字颜色 |
| `scanCode` | 无 | 扫描二维码 |
| `update` | `{}` | 检查应用更新 |
| `checkWebUpdate` | `resourceVersion` (资源版本号) | 检查网页更新 |
| `getDomain` | `{}` | 获取域名信息 |
| `saveFileByBase64` | `{base64, fileName}` | 保存 Base64 编码的文件 |
| `share` | `shareData` (分享数据) | 分享内容 |
| `exit` | `{}` | 退出应用 |
| `openUrl` | `url` (URL地址) | 打开指定URL |
| `getAppVersion` | `{}` | 获取应用版本信息（新增） |

## 3. 回调参数格式

大部分接口的回调参数格式为 JSON 字符串，解析后包含以下字段：

| 字段 | 类型 | 描述 |
|------|------|------|
| `code` | Number | 状态码，200 表示成功 |
| `msg` | String | 状态消息或返回数据 |
| `data` | Object | 详细数据（部分接口） |

## 4. 调用示例

### 4.1 基本调用格式

```javascript
JsBridge.callHandler('接口名称', 参数, (response) => {
  let data = JSON.parse(response)
  console.log('接口返回数据', data)
  // 处理回调逻辑
})
```

### 4.2 具体示例

```javascript
// 获取当前工作卡
JsBridge.callHandler('getCurrentlyUsedSim', {}, (response) => {
  let data = JSON.parse(response)
  console.log('当前工作卡信息', data)
})

// 切换工作卡
JsBridge.callHandler('switchCurrentlyUsedSim', 2, (response) => {
  let data = JSON.parse(response)
  console.log('切换工作卡结果', data)
})
```

## 5. 注意事项

1. 所有接口调用都需要在蓝牙连接状态下才能正常工作（状态码 2 表示已连接）
2. 部分接口需要特定权限才能调用，如蓝牙相关接口需要蓝牙权限
3. 接口参数需要严格按照文档要求传递，否则可能导致调用失败
4. 建议在调用接口前检查网络连接和蓝牙状态，确保接口能够正常执行

## 6. 接口调用流程图

```
应用初始化 -> 检查/请求权限 -> 蓝牙连接 -> 调用具体功能接口 -> 处理回调结果
```

## 7. 总结

本项目共使用了 44 个不同的 `JsBridge.callHandler` 接口，涵盖了卡片管理、应用初始化、ESIM 管理、认证授权、支付、蓝牙连接等多个功能模块。这些接口通过 JsBridge 与原生应用进行交互，实现了 Web 应用与原生功能的无缝集成。

## 8. JsBridge.registerHandler 方法说明

`JsBridge.registerHandler` 用于注册原生应用调用 Web 应用的回调方法，实现原生到 Web 的通信。

### 8.1 注册的回调方法

| 回调方法名称 | 功能描述 | 参数说明 |
|------------|---------|---------|
| `onRequestPermissionsResult` | 权限请求结果回调 | `data`: 权限请求结果数据 |
| `scanResult` | 扫描二维码结果回调 | `data`: 扫描得到的二维码数据 |
| `onBack` | 原生返回键回调 | `data`: 回调数据 |
| `onBleConnectState` | 蓝牙连接状态回调 | `response`: 蓝牙连接状态数据 |

### 8.2 调用示例

```javascript
// 注册权限请求结果回调
JsBridge.registerHandler("onRequestPermissionsResult", function (data, responseCallback) {
  console.log('申请权限', JSON.parse(data))
  // 处理回调逻辑
});

// 注册蓝牙连接状态回调
JsBridge.registerHandler("onBleConnectState", function (response, responseCallback) {
  console.log('蓝牙连接状态', response)
  // 处理回调逻辑
});
```

### 8.3 注意事项

1. 回调方法需要在应用初始化时注册，确保原生应用调用时能够正确响应
2. 回调方法中的 `responseCallback` 参数用于向原生应用返回数据，如果需要返回结果，调用该函数并传入数据
3. 注册的回调方法名称需要与原生应用保持一致，否则无法接收到回调

文档已按照功能分类整理，提供了完整的接口信息，可作为开发和维护的参考依据。