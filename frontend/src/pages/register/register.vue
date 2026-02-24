<template>
  <view class="register-container">
    <!-- 背景装饰 -->
    <view class="bg-decoration">
      <view class="circle circle-1"></view>
      <view class="circle circle-2"></view>
      <view class="circle circle-3"></view>
    </view>

    <!-- 注册卡片 -->
    <view class="register-card">
      <view class="header-section">
        <text class="title">创建账号</text>
        <text class="subtitle">加入台风分析系统</text>
      </view>

      <!-- 注册表单 -->
      <view class="form-section">
        <view class="input-group">
          <view class="input-wrapper" :class="{ 'error': errors.username }">
            <text class="input-icon">👤</text>
            <input
              v-model="form.username"
              class="glass-input"
              type="text"
              placeholder="用户名 (3-20位字母数字)"
              placeholder-class="placeholder"
              @blur="validateUsername"
            />
          </view>
          <text v-if="errors.username" class="error-text">{{ errors.username }}</text>

          <view class="input-wrapper" :class="{ 'error': errors.email }">
            <text class="input-icon">📧</text>
            <input
              v-model="form.email"
              class="glass-input"
              type="text"
              placeholder="邮箱地址"
              placeholder-class="placeholder"
              @blur="validateEmail"
            />
          </view>
          <text v-if="errors.email" class="error-text">{{ errors.email }}</text>

          <view class="input-wrapper" :class="{ 'error': errors.password }">
            <text class="input-icon">🔒</text>
            <input
              v-model="form.password"
              class="glass-input"
              type="password"
              placeholder="密码 (至少6位)"
              placeholder-class="placeholder"
              @blur="validatePassword"
            />
          </view>
          <text v-if="errors.password" class="error-text">{{ errors.password }}</text>

          <view class="input-wrapper" :class="{ 'error': errors.confirmPassword }">
            <text class="input-icon">🔐</text>
            <input
              v-model="form.confirmPassword"
              class="glass-input"
              type="password"
              placeholder="确认密码"
              placeholder-class="placeholder"
              @blur="validateConfirmPassword"
            />
          </view>
          <text v-if="errors.confirmPassword" class="error-text">{{ errors.confirmPassword }}</text>
        </view>

        <!-- 用户协议 -->
        <view class="agreement-section">
          <checkbox-group @change="onAgreementChange">
            <label class="agreement-label">
              <checkbox :checked="agreed" color="#3B82F6" />
              <text class="agreement-text">
                我已阅读并同意
                <text class="agreement-link" @click="showAgreement">用户协议</text>
                和
                <text class="agreement-link" @click="showPrivacy">隐私政策</text>
              </text>
            </label>
          </checkbox-group>
        </view>

        <!-- 注册按钮 -->
        <button
          class="register-btn"
          :class="{ 'loading': loading }"
          :disabled="loading || !isFormValid"
          @click="onRegister"
        >
          <text v-if="!loading">注 册</text>
          <view v-else class="btn-loading">
            <view class="loading-spinner"></view>
            <text>注册中...</text>
          </view>
        </button>

        <!-- 登录链接 -->
        <view class="login-section">
          <text class="login-text">已有账号?</text>
          <text class="login-link" @click="onLogin">立即登录</text>
        </view>
      </view>
    </view>

    <!-- 错误提示 -->
    <view v-if="error" class="error-toast" @click="clearError">
      <text class="error-text">{{ error }}</text>
    </view>
  </view>
</template>

<script setup>
import { ref, computed } from 'vue'
import { useUserStore } from '@/stores/user.js'

const userStore = useUserStore()

const form = ref({
  username: '',
  email: '',
  password: '',
  confirmPassword: ''
})

const errors = ref({
  username: '',
  email: '',
  password: '',
  confirmPassword: ''
})

const agreed = ref(false)
const loading = ref(false)
const error = ref('')

const isFormValid = computed(() => {
  return form.value.username.trim() &&
         form.value.email.trim() &&
         form.value.password.length >= 6 &&
         form.value.password === form.value.confirmPassword &&
         agreed.value &&
         !errors.value.username &&
         !errors.value.email &&
         !errors.value.password &&
         !errors.value.confirmPassword
})

const validateUsername = () => {
  const username = form.value.username.trim()
  if (!username) {
    errors.value.username = '用户名不能为空'
  } else if (username.length < 3 || username.length > 20) {
    errors.value.username = '用户名长度应为3-20位'
  } else if (!/^[a-zA-Z0-9_]+$/.test(username)) {
    errors.value.username = '用户名只能包含字母、数字和下划线'
  } else {
    errors.value.username = ''
  }
}

const validateEmail = () => {
  const email = form.value.email.trim()
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
  if (!email) {
    errors.value.email = '邮箱不能为空'
  } else if (!emailRegex.test(email)) {
    errors.value.email = '请输入有效的邮箱地址'
  } else {
    errors.value.email = ''
  }
}

const validatePassword = () => {
  const password = form.value.password
  if (!password) {
    errors.value.password = '密码不能为空'
  } else if (password.length < 6) {
    errors.value.password = '密码长度至少为6位'
  } else {
    errors.value.password = ''
  }
  // 同时验证确认密码
  if (form.value.confirmPassword) {
    validateConfirmPassword()
  }
}

const validateConfirmPassword = () => {
  if (form.value.password !== form.value.confirmPassword) {
    errors.value.confirmPassword = '两次输入的密码不一致'
  } else {
    errors.value.confirmPassword = ''
  }
}

const onAgreementChange = (e) => {
  agreed.value = e.detail.value.length > 0
}

const onRegister = async () => {
  // 验证所有字段
  validateUsername()
  validateEmail()
  validatePassword()
  validateConfirmPassword()

  if (!isFormValid.value) {
    if (!agreed.value) {
      error.value = '请阅读并同意用户协议和隐私政策'
    }
    return
  }

  loading.value = true
  error.value = ''

  try {
    await userStore.userRegister({
      username: form.value.username,
      email: form.value.email,
      password: form.value.password
    })

    uni.showToast({
      title: '注册成功',
      icon: 'success'
    })

    // 跳转到登录页
    setTimeout(() => {
      uni.navigateBack()
    }, 1500)
  } catch (err) {
    error.value = err.message || '注册失败，请稍后重试'
  } finally {
    loading.value = false
  }
}

const onLogin = () => {
  uni.navigateBack()
}

const showAgreement = () => {
  uni.showModal({
    title: '用户协议',
    content: '这里是用户协议内容...',
    showCancel: false
  })
}

const showPrivacy = () => {
  uni.showModal({
    title: '隐私政策',
    content: '这里是隐私政策内容...',
    showCancel: false
  })
}

const clearError = () => {
  error.value = ''
}
</script>

<style lang="scss">
@import '@/styles/glass-theme.scss';

.register-container {
  min-height: 100vh;
  background: linear-gradient(135deg, #F0F9FF 0%, #E0F2FE 30%, #DBEAFE 70%, #BFDBFE 100%);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 40rpx;
  position: relative;
  overflow: hidden;
}

// 背景装饰
.bg-decoration {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  pointer-events: none;
  overflow: hidden;
}

.circle {
  position: absolute;
  border-radius: 50%;
  filter: blur(60rpx);
  opacity: 0.4;
}

.circle-1 {
  width: 400rpx;
  height: 400rpx;
  background: radial-gradient(circle, rgba(59, 130, 246, 0.25) 0%, transparent 70%);
  top: -100rpx;
  right: -100rpx;
}

.circle-2 {
  width: 300rpx;
  height: 300rpx;
  background: radial-gradient(circle, rgba(96, 165, 250, 0.2) 0%, transparent 70%);
  bottom: 100rpx;
  left: -80rpx;
}

.circle-3 {
  width: 200rpx;
  height: 200rpx;
  background: radial-gradient(circle, rgba(147, 197, 253, 0.25) 0%, transparent 70%);
  bottom: -50rpx;
  right: 100rpx;
}

// 注册卡片
.register-card {
  width: 100%;
  max-width: 640rpx;
  background: rgba(255, 255, 255, 0.85);
  backdrop-filter: blur(40rpx);
  -webkit-backdrop-filter: blur(40rpx);
  border: 1rpx solid rgba(255, 255, 255, 0.5);
  border-radius: 40rpx;
  padding: 60rpx 48rpx;
  box-shadow:
    0 20rpx 60rpx rgba(59, 130, 246, 0.15),
    inset 0 1rpx 0 rgba(255, 255, 255, 0.8);
  position: relative;
  z-index: 1;
}

// 头部区域
.header-section {
  text-align: center;
  margin-bottom: 48rpx;
}

.title {
  font-size: 44rpx;
  font-weight: 700;
  color: #1E3A5F;
  display: block;
  margin-bottom: 12rpx;
}

.subtitle {
  font-size: 26rpx;
  color: rgba(30, 58, 95, 0.6);
}

// 表单区域
.form-section {
  margin-bottom: 40rpx;
}

.input-group {
  margin-bottom: 24rpx;
}

.input-wrapper {
  display: flex;
  align-items: center;
  background: rgba(255, 255, 255, 0.7);
  border: 1rpx solid rgba(59, 130, 246, 0.3);
  border-radius: 48rpx;
  padding: 0 32rpx;
  margin-bottom: 12rpx;
  transition: all 0.3s ease;

  &:focus-within {
    border-color: rgba(59, 130, 246, 0.5);
    background: rgba(255, 255, 255, 0.9);
    box-shadow: 0 0 20rpx rgba(59, 130, 246, 0.2);
  }

  &.error {
    border-color: rgba(239, 68, 68, 0.5);
    background: rgba(239, 68, 68, 0.05);
  }
}

.input-icon {
  font-size: 32rpx;
  margin-right: 20rpx;
  opacity: 0.7;
}

.glass-input {
  flex: 1;
  height: 96rpx;
  font-size: 30rpx;
  color: #1E3A5F;
  background: transparent;
  border: none;

  &::placeholder {
    color: rgba(100, 116, 139, 0.6);
  }
}

.error-text {
  font-size: 24rpx;
  color: #FF6B6B;
  margin-left: 32rpx;
  margin-bottom: 16rpx;
  display: block;
}

// 协议区域
.agreement-section {
  margin-bottom: 40rpx;
}

.agreement-label {
  display: flex;
  align-items: flex-start;
}

.agreement-text {
  font-size: 24rpx;
  color: rgba(30, 58, 95, 0.7);
  margin-left: 12rpx;
  line-height: 1.6;
}

.agreement-link {
  color: #3B82F6;

  &:active {
    opacity: 0.7;
  }
}

// 注册按钮
.register-btn {
  width: 100%;
  height: 96rpx;
  background: linear-gradient(135deg, #3B82F6 0%, #2563EB 100%);
  border-radius: 48rpx;
  border: none;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 32rpx;
  font-weight: 600;
  color: #ffffff;
  box-shadow:
    0 8rpx 32rpx rgba(59, 130, 246, 0.3),
    inset 0 1rpx 0 rgba(255, 255, 255, 0.2);
  transition: all 0.3s ease;

  &:active {
    transform: scale(0.98);
    box-shadow: 0 4rpx 16rpx rgba(59, 130, 246, 0.2);
  }

  &[disabled] {
    opacity: 0.6;
    background: linear-gradient(135deg, #636E72 0%, #2D3436 100%);
    box-shadow: none;
  }

  &.loading {
    background: linear-gradient(135deg, #2563EB 0%, #1D4ED8 100%);
  }
}

.btn-loading {
  display: flex;
  align-items: center;
  justify-content: center;
}

.loading-spinner {
  width: 32rpx;
  height: 32rpx;
  border: 3rpx solid rgba(255, 255, 255, 0.3);
  border-top-color: #ffffff;
  border-radius: 50%;
  animation: spin 0.8s linear infinite;
  margin-right: 16rpx;
}

@keyframes spin {
  to {
    transform: rotate(360deg);
  }
}

// 登录链接
.login-section {
  display: flex;
  align-items: center;
  justify-content: center;
  margin-top: 40rpx;
}

.login-text {
  font-size: 26rpx;
  color: rgba(30, 58, 95, 0.6);
  margin-right: 12rpx;
}

.login-link {
  font-size: 26rpx;
  color: #3B82F6;
  font-weight: 600;

  &:active {
    opacity: 0.7;
  }
}

// 错误提示
.error-toast {
  position: fixed;
  top: 200rpx;
  left: 50%;
  transform: translateX(-50%);
  background: rgba(255, 107, 107, 0.9);
  backdrop-filter: blur(20rpx);
  padding: 24rpx 48rpx;
  border-radius: 16rpx;
  box-shadow: 0 8rpx 32rpx rgba(255, 107, 107, 0.3);
  z-index: 1000;
  animation: slideDown 0.3s ease;
}

@keyframes slideDown {
  from {
    opacity: 0;
    transform: translateX(-50%) translateY(-20rpx);
  }
  to {
    opacity: 1;
    transform: translateX(-50%) translateY(0);
  }
}

.error-text {
  font-size: 28rpx;
  color: #ffffff;
}

// 响应式适配
@media screen and (min-width: 768px) {
  .register-card {
    max-width: 480rpx;
  }
}
</style>
