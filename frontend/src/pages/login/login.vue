<template>
  <view class="login-container">
    <!-- 背景装饰 -->
    <view class="bg-decoration">
      <view class="circle circle-1"></view>
      <view class="circle circle-2"></view>
      <view class="circle circle-3"></view>
    </view>
    
    <!-- 登录卡片 -->
    <view class="login-card">
      <view class="logo-section">
        <image class="logo" src="/static/logo.png" mode="aspectFit" />
        <text class="app-name">台风分析系统</text>
        <text class="app-subtitle">Typhoon Analysis System</text>
      </view>
      
      <!-- 登录表单 -->
      <view class="form-section">
        <view class="input-group">
          <view class="input-wrapper">
            <text class="input-icon">👤</text>
            <input 
              v-model="form.username"
              class="glass-input"
              type="text"
              placeholder="请输入用户名"
              placeholder-class="placeholder"
            />
          </view>
          
          <view class="input-wrapper">
            <text class="input-icon">🔒</text>
            <input 
              v-model="form.password"
              class="glass-input"
              type="password"
              placeholder="请输入密码"
              placeholder-class="placeholder"
            />
          </view>
        </view>
        
        <!-- 记住我选项 -->
        <view class="remember-section">
          <checkbox-group @change="onRememberChange">
            <label class="remember-label">
              <checkbox :checked="rememberMe" color="#3B82F6" />
              <text class="remember-text">记住我</text>
            </label>
          </checkbox-group>
          <text class="forgot-link" @click="onForgotPassword">忘记密码?</text>
        </view>
        
        <!-- 登录按钮 -->
        <button 
          class="login-btn"
          :class="{ 'loading': loading }"
          :disabled="loading || !isFormValid"
          @click="onLogin"
        >
          <text v-if="!loading">登 录</text>
          <view v-else class="btn-loading">
            <view class="loading-spinner"></view>
            <text>登录中...</text>
          </view>
        </button>
        
        <!-- 注册链接 -->
        <view class="register-section">
          <text class="register-text">还没有账号?</text>
          <text class="register-link" @click="onRegister">立即注册</text>
        </view>
      </view>
      
      <!-- 底部信息 -->
      <view class="footer-section">
        <text class="version">v1.0.0</text>
      </view>
    </view>
    
    <!-- 错误提示 -->
    <view v-if="error" class="error-toast" @click="clearError">
      <text class="error-text">{{ error }}</text>
    </view>
  </view>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useUserStore } from '@/stores/user.js'

const userStore = useUserStore()

const form = ref({
  username: '',
  password: ''
})

const rememberMe = ref(false)
const loading = ref(false)
const error = ref('')

const isFormValid = computed(() => {
  return form.value.username.trim() && form.value.password.length >= 6
})

onMounted(() => {
  // 检查是否有保存的用户名
  const savedUsername = uni.getStorageSync('saved_username')
  if (savedUsername) {
    form.value.username = savedUsername
    rememberMe.value = true
  }
})

const onRememberChange = (e) => {
  rememberMe.value = e.detail.value.length > 0
}

const onLogin = async () => {
  if (!isFormValid.value) {
    error.value = '请输入用户名和密码（密码至少6位）'
    return
  }
  
  loading.value = true
  error.value = ''
  
  try {
    await userStore.userLogin(form.value.username, form.value.password)
    
    // 保存用户名（如果选择了记住我）
    if (rememberMe.value) {
      uni.setStorageSync('saved_username', form.value.username)
    } else {
      uni.removeStorageSync('saved_username')
    }
    
    uni.showToast({
      title: '登录成功',
      icon: 'success'
    })
    
    // 跳转到首页
    setTimeout(() => {
      uni.switchTab({ url: '/pages/index/index' })
    }, 1500)
  } catch (err) {
    error.value = err.message || '登录失败，请检查用户名和密码'
  } finally {
    loading.value = false
  }
}

const onRegister = () => {
  uni.navigateTo({ url: '/pages/register/register' })
}

const onForgotPassword = () => {
  uni.showToast({
    title: '请联系管理员重置密码',
    icon: 'none'
  })
}

const clearError = () => {
  error.value = ''
}
</script>

<style lang="scss">
@import '@/styles/glass-theme.scss';

.login-container {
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

// 登录卡片
.login-card {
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

// Logo区域
.logo-section {
  display: flex;
  flex-direction: column;
  align-items: center;
  margin-bottom: 60rpx;
}

.logo {
  width: 140rpx;
  height: 140rpx;
  margin-bottom: 24rpx;
  filter: drop-shadow(0 4rpx 20rpx rgba(59, 130, 246, 0.3));
}

.app-name {
  font-size: 44rpx;
  font-weight: 700;
  color: #1E3A5F;
  margin-bottom: 12rpx;
  letter-spacing: 4rpx;
}

.app-subtitle {
  font-size: 24rpx;
  color: rgba(30, 58, 95, 0.6);
  letter-spacing: 2rpx;
}

// 表单区域
.form-section {
  margin-bottom: 40rpx;
}

.input-group {
  margin-bottom: 32rpx;
}

.input-wrapper {
  display: flex;
  align-items: center;
  background: rgba(255, 255, 255, 0.7);
  border: 1rpx solid rgba(59, 130, 246, 0.3);
  border-radius: 48rpx;
  padding: 0 32rpx;
  margin-bottom: 24rpx;
  transition: all 0.3s ease;

  &:focus-within {
    border-color: rgba(59, 130, 246, 0.5);
    background: rgba(255, 255, 255, 0.9);
    box-shadow: 0 0 20rpx rgba(59, 130, 246, 0.2);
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

// 记住我区域
.remember-section {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 48rpx;
}

.remember-label {
  display: flex;
  align-items: center;
}

.remember-text {
  font-size: 26rpx;
  color: rgba(30, 58, 95, 0.7);
  margin-left: 12rpx;
}

.forgot-link {
  font-size: 26rpx;
  color: #3B82F6;

  &:active {
    opacity: 0.7;
  }
}

// 登录按钮
.login-btn {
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

// 注册链接
.register-section {
  display: flex;
  align-items: center;
  justify-content: center;
  margin-top: 40rpx;
}

.register-text {
  font-size: 26rpx;
  color: rgba(30, 58, 95, 0.6);
  margin-right: 12rpx;
}

.register-link {
  font-size: 26rpx;
  color: #3B82F6;
  font-weight: 600;

  &:active {
    opacity: 0.7;
  }
}

// 底部信息
.footer-section {
  display: flex;
  justify-content: center;
  margin-top: 60rpx;
}

.version {
  font-size: 22rpx;
  color: rgba(30, 58, 95, 0.4);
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
  .login-card {
    max-width: 480rpx;
  }
}
</style>
