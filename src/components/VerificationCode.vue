<template>
  <div class="verification-container">
    <input v-for="(code, index) in verificationCodes" :key="index" v-model="verificationCodes[index]"
      @input="handleInput(index, $event)" @keydown="handleKeyDown(index, $event)" maxlength="1" class="verification-input" />
  </div>
</template>
<script setup>
import { ref, defineEmits, nextTick } from 'vue';
const emits = defineEmits(['emailCode', 'emailCodeDelete']);
const verificationCodes = ref(['', '', '', '', '', '']);

const handleInput = (index, event) => {
  const value = event.target.value;
  verificationCodes.value[index] = value;

  // 判断是否输入完成
  if (verificationCodes.value.join('').length === 6) {
    emits('emailCode', verificationCodes.value.join(''));
  } else {
    emits('emailCodeDelete');
  }

  // 自动跳到下一个输入框
  if (value && index < verificationCodes.value.length - 1) {
    const nextInput = event.target.nextElementSibling;
    if (nextInput) {
      nextTick(() => {
        nextInput.focus();
      });
    }
  }
};
const handleKeyDown = (index, event) => {
  // 处理删除操作
  if (event.key === 'Backspace' && !event.target.value && index > 0) {
    const prevInput = event.target.previousElementSibling;
    if (prevInput) {
      nextTick(() => {
        prevInput.focus();
      });
    }
  }
};
</script>
<style lang="scss" scoped>
.verification-container {
  display: flex;
}

.verification-input {
  width: 43px;
  height: 48px;
  margin-right: 15px;
  text-align: center;
  font-weight: 400;
  font-size: 27px;
  color: #000000;
  border: 1px solid #aaaaaa;
  border-radius: 7px;
  background: #eaeefa;
  &:last-child {
    margin-right: 0;
  }
}

.verification-input:focus {
  outline: none;
  // border-color: #007bff;
  // box-shadow: 0 0 5px #007bff;
}
</style>