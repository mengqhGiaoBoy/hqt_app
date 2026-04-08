# 蓝牙扫描功能 HTML 对接文档

## 概述

本文档描述了 HTML 页面如何调用 Android 原生蓝牙扫描功能。通过 JsBridge 机制，HTML 页面可以启动/停止蓝牙扫描，并实时接收扫描到的设备信息。

---

## 前置条件

### 1. 权限要求

使用蓝牙扫描功能前，需要确保应用已获取以下权限：

| 权限名称 | 说明 |
|---------|------|
| `android.permission.BLUETOOTH` | 蓝牙基础权限 (Android 12以下) |
| `android.permission.BLUETOOTH_ADMIN` | 蓝牙管理权限 (Android 12以下) |
| `android.permission.BLUETOOTH_SCAN` | 蓝牙扫描权限 (Android 12+) |
| `android.permission.BLUETOOTH_CONNECT` | 蓝牙连接权限 (Android 12+) |
| `android.permission.ACCESS_FINE_LOCATION` | 精确定位权限 |

### 2. 检查权限

```javascript
// 检查是否拥有蓝牙权限
window.WebViewJavascriptBridge.callHandler(
    "checkBluetoothPermissions",
    null,
    function(response) {
        var result = JSON.parse(response);
        if (result.code === 200) {
            console.log("权限检查结果:", result.data.hasPermissions);
            console.log("所需权限列表:", result.data.requiredPermissions);
        } else {
            console.log("检查失败:", result.msg);
        }
    }
);
```

### 3. 检查蓝牙状态

```javascript
// 检查蓝牙是否开启
window.WebViewJavascriptBridge.callHandler(
    "isBluetoothEnabled",
    null,
    function(response) {
        var result = JSON.parse(response);
        if (result.code === 200) {
            console.log("蓝牙是否开启:", result.data.enabled);
        }
    }
);
```

---

## 接口说明

### 接口列表

| 接口名 | 功能 | 调用方式 |
|-------|------|---------|
| `startBluetoothScan` | 开始蓝牙扫描 | callHandler |
| `stopBluetoothScan` | 停止蓝牙扫描 | callHandler |
| `checkBluetoothPermissions` | 检查蓝牙权限 | callHandler |
| `isBluetoothEnabled` | 检查蓝牙状态 | callHandler |
| `onBluetoothDeviceFound` | 接收扫描到的设备 | registerHandler |
| `onBluetoothScanComplete` | 接收扫描完成通知 | registerHandler |

---

## 详细接口文档

### 1. 开始蓝牙扫描 (startBluetoothScan)

**功能**: 启动蓝牙设备扫描

**请求参数**:

| 参数名 | 类型 | 必填 | 默认值 | 说明 |
|-------|------|------|-------|------|
| maxScanDurationMs | Number | 否 | 10000 | 最长扫描时长(毫秒) |

**请求示例**:

```javascript
// 开始扫描，最长扫描10秒
window.WebViewJavascriptBridge.callHandler(
    "startBluetoothScan",
    { maxScanDurationMs: 10000 },
    function(response) {
        var result = JSON.parse(response);
        if (result.code === 200) {
            console.log("扫描已启动");
            console.log("扫描时长:", result.data.maxScanDurationMs);
        } else {
            console.log("启动失败:", result.msg);
        }
    }
);
```

**成功响应**:

```json
{
    "code": 200,
    "msg": "success",
    "data": {
        "started": true,
        "maxScanDurationMs": 10000
    }
}
```

**失败响应**:

```json
{
    "code": -1,
    "msg": "蓝牙权限不足，请先申请权限"
}
```

**可能的错误信息**:

| 错误信息 | 原因 |
|---------|------|
| 蓝牙权限不足，请先申请权限 | 未获取必要的蓝牙权限 |
| 蓝牙未开启，请先开启蓝牙 | 设备蓝牙未开启 |
| 扫描正在进行中 | 已有扫描任务在进行 |
| 启动蓝牙扫描失败 | 扫描启动异常 |

---

### 2. 停止蓝牙扫描 (stopBluetoothScan)

**功能**: 停止正在进行的蓝牙扫描

**请求参数**: 无

**请求示例**:

```javascript
window.WebViewJavascriptBridge.callHandler(
    "stopBluetoothScan",
    null,
    function(response) {
        var result = JSON.parse(response);
        if (result.code === 200) {
            console.log("扫描已停止");
            console.log("已扫描设备数量:", result.data.deviceCount);
        } else {
            console.log("停止失败:", result.msg);
        }
    }
);
```

**成功响应**:

```json
{
    "code": 200,
    "msg": "success",
    "data": {
        "stopped": true,
        "deviceCount": 5
    }
}
```

**失败响应**:

```json
{
    "code": -1,
    "msg": "当前没有正在进行的扫描"
}
```

---

### 3. 接收扫描结果 (onBluetoothDeviceFound)

**功能**: 接收实时扫描到的蓝牙设备信息

**注册方式**: 使用 `registerHandler` 注册回调

**注册示例**:

```javascript
// 必须在开始扫描前注册此回调
window.WebViewJavascriptBridge.registerHandler(
    "onBluetoothDeviceFound",
    function(data, callback) {
        var result = JSON.parse(data);
        console.log("发现设备:");
        console.log("  名称:", result.device.name);
        console.log("  地址:", result.device.address);
        console.log("  信号强度:", result.device.rssi);
        
        // 必须调用callback确认接收
        callback("received");
    }
);
```

**回调数据格式**:

```json
{
    "event": "deviceFound",
    "device": {
        "name": "设备名称",
        "address": "XX:XX:XX:XX:XX:XX",
        "rssi": -50
    }
}
```

**字段说明**:

| 字段 | 类型 | 说明 |
|-----|------|------|
| event | String | 事件类型，固定为 "deviceFound" |
| device.name | String | 设备名称，未知设备为 "Unknown" |
| device.address | String | 设备MAC地址 |
| device.rssi | Number | 信号强度(dBm)，通常为负值，越接近0信号越强 |

---

### 4. 接收扫描完成通知 (onBluetoothScanComplete)

**功能**: 接收扫描完成的通知

**注册方式**: 使用 `registerHandler` 注册回调

**注册示例**:

```javascript
window.WebViewJavascriptBridge.registerHandler(
    "onBluetoothScanComplete",
    function(data, callback) {
        var result = JSON.parse(data);
        console.log("扫描完成:");
        console.log("  是否超时:", result.isTimeout);
        console.log("  设备数量:", result.deviceCount);
        
        callback("received");
    }
);
```

**回调数据格式**:

```json
{
    "event": "scanComplete",
    "isTimeout": true,
    "deviceCount": 5
}
```

**字段说明**:

| 字段 | 类型 | 说明 |
|-----|------|------|
| event | String | 事件类型，固定为 "scanComplete" |
| isTimeout | Boolean | 是否因超时而完成 (true=超时, false=手动停止) |
| deviceCount | Number | 扫描到的设备总数 |

---

## 完整使用示例

```html
<!DOCTYPE html>
<html>
<head>
    <meta charset="UTF-8">
    <title>蓝牙扫描示例</title>
</head>
<body>
    <h1>蓝牙扫描示例</h1>
    
    <div>
        <button id="checkBtn">检查权限</button>
        <button id="startBtn">开始扫描</button>
        <button id="stopBtn">停止扫描</button>
    </div>
    
    <div>
        <h3>状态: <span id="status">未开始</span></h3>
        <h3>设备列表:</h3>
        <ul id="deviceList"></ul>
    </div>

    <script>
        var deviceMap = {};
        
        // 页面加载完成后初始化
        document.addEventListener('DOMContentLoaded', function() {
            initBridge();
        });
        
        // 初始化JsBridge
        function initBridge() {
            if (window.WebViewJavascriptBridge) {
                registerCallbacks();
                bindEvents();
            } else {
                document.addEventListener('WebViewJavascriptBridgeReady', function() {
                    registerCallbacks();
                    bindEvents();
                }, false);
            }
        }
        
        // 注册回调
        function registerCallbacks() {
            // 注册设备发现回调
            window.WebViewJavascriptBridge.registerHandler(
                "onBluetoothDeviceFound",
                function(data, callback) {
                    var result = JSON.parse(data);
                    var device = result.device;
                    
                    // 去重处理
                    if (!deviceMap[device.address]) {
                        deviceMap[device.address] = device;
                        addDeviceToList(device);
                    }
                    
                    callback("received");
                }
            );
            
            // 注册扫描完成回调
            window.WebViewJavascriptBridge.registerHandler(
                "onBluetoothScanComplete",
                function(data, callback) {
                    var result = JSON.parse(data);
                    var status = document.getElementById('status');
                    
                    if (result.isTimeout) {
                        status.textContent = '扫描完成(超时)，共发现 ' + result.deviceCount + ' 个设备';
                    } else {
                        status.textContent = '扫描已停止，共发现 ' + result.deviceCount + ' 个设备';
                    }
                    
                    callback("received");
                }
            );
        }
        
        // 绑定按钮事件
        function bindEvents() {
            // 检查权限
            document.getElementById('checkBtn').onclick = function() {
                window.WebViewJavascriptBridge.callHandler(
                    "checkBluetoothPermissions",
                    null,
                    function(response) {
                        var result = JSON.parse(response);
                        if (result.code === 200) {
                            alert('权限状态: ' + (result.data.hasPermissions ? '已授权' : '未授权'));
                        } else {
                            alert('检查失败: ' + result.msg);
                        }
                    }
                );
            };
            
            // 开始扫描
            document.getElementById('startBtn').onclick = function() {
                deviceMap = {};
                document.getElementById('deviceList').innerHTML = '';
                document.getElementById('status').textContent = '扫描中...';
                
                window.WebViewJavascriptBridge.callHandler(
                    "startBluetoothScan",
                    { maxScanDurationMs: 10000 },
                    function(response) {
                        var result = JSON.parse(response);
                        if (result.code !== 200) {
                            document.getElementById('status').textContent = '启动失败: ' + result.msg;
                        }
                    }
                );
            };
            
            // 停止扫描
            document.getElementById('stopBtn').onclick = function() {
                window.WebViewJavascriptBridge.callHandler(
                    "stopBluetoothScan",
                    null,
                    function(response) {
                        var result = JSON.parse(response);
                        if (result.code !== 200) {
                            alert('停止失败: ' + result.msg);
                        }
                    }
                );
            };
        }
        
        // 添加设备到列表
        function addDeviceToList(device) {
            var li = document.createElement('li');
            li.textContent = device.name + ' (' + device.address + ') RSSI: ' + device.rssi;
            document.getElementById('deviceList').appendChild(li);
        }
    </script>
</body>
</html>
```

---

## 注意事项

1. **权限申请**: 蓝牙扫描需要定位权限和蓝牙权限，请确保在调用扫描接口前已完成权限申请。

2. **蓝牙状态**: 扫描前请确保蓝牙已开启，否则会返回错误。

3. **回调注册时机**: `onBluetoothDeviceFound` 和 `onBluetoothScanComplete` 回调必须在调用 `startBluetoothScan` 之前注册。

4. **设备去重**: Android端已实现基于MAC地址的去重，同一设备只会回调一次。

5. **线程安全**: 所有回调均在主线程执行，可直接更新UI。

6. **资源释放**: 页面销毁时无需手动释放资源，Android端会自动管理。

---

## 错误码说明

| 错误码 | 说明 |
|-------|------|
| 200 | 成功 |
| -1 | 失败，具体原因见 msg 字段 |

---

## 版本历史

| 版本 | 日期 | 说明 |
|-----|------|------|
| 1.0 | 2026-03-16 | 初始版本 |
