<template>
  <view class="page-container">
    <!-- 页面标题 -->
    <view class="page-header">
      <text class="page-title">个人中心</text>
      <text class="page-subtitle">管理您的账户和偏好设置</text>
    </view>

    <!-- 用户信息卡片 -->
    <view class="user-card glass-card">
      <view class="user-avatar">
        <text class="avatar-text">👤</text>
      </view>
      <view class="user-info">
        <text class="user-name">{{ userInfo.username || '游客用户' }}</text>
        <text class="user-role">{{ userInfo.role || '普通用户' }}</text>
      </view>
      <view class="edit-btn" @click="editProfile">
        <text class="edit-icon">✏️</text>
      </view>
    </view>

    <!-- 统计信息 -->
    <view class="stats-section">
      <view class="stat-item glass-card" @click="goToCollections">
        <text class="stat-num">{{ stats.collections || 0 }}</text>
        <text class="stat-label">收藏</text>
      </view>
      <view class="stat-item glass-card" @click="goToHistory">
        <text class="stat-num">{{ stats.history || 0 }}</text>
        <text class="stat-label">历史</text>
      </view>
      <view class="stat-item glass-card">
        <text class="stat-num">{{ stats.predictions || 0 }}</text>
        <text class="stat-label">预测</text>
      </view>
    </view>

    <!-- 功能菜单 -->
    <view class="menu-section glass-card">
      <view class="menu-title">功能设置</view>
      <view class="menu-list">
        <view class="menu-item" @click="goToCollections">
          <view class="item-left">
            <text class="item-icon">🔖</text>
            <text class="item-text">我的收藏</text>
          </view>
          <text class="item-arrow">›</text>
        </view>
        <view class="menu-item" @click="goToHistory">
          <view class="item-left">
            <text class="item-icon">📜</text>
            <text class="item-text">浏览历史</text>
          </view>
          <text class="item-arrow">›</text>
        </view>
        <view class="menu-item" @click="goToPredictions">
          <view class="item-left">
            <text class="item-icon">📊</text>
            <text class="item-text">预测记录</text>
          </view>
          <text class="item-arrow">›</text>
        </view>
        <view class="menu-item" @click="goToAnalysisHistory">
          <view class="item-left">
            <text class="item-icon">🖼️</text>
            <text class="item-text">分析记录</text>
          </view>
          <text class="item-arrow">›</text>
        </view>
      </view>
    </view>

    <!-- 系统设置 -->
    <view class="menu-section glass-card">
      <view class="menu-title">系统设置</view>
      <view class="menu-list">
        <view class="menu-item">
          <view class="item-left">
            <text class="item-icon">🔔</text>
            <text class="item-text">消息通知</text>
          </view>
          <switch :checked="settings.notifications" @change="toggleNotifications" color="#3B82F6" />
        </view>
        <view class="menu-item">
          <view class="item-left">
            <text class="item-icon">🌙</text>
            <text class="item-text">深色模式</text>
          </view>
          <switch :checked="settings.darkMode" @change="toggleDarkMode" color="#3B82F6" />
        </view>
        <view class="menu-item" @click="clearCache">
          <view class="item-left">
            <text class="item-icon">🗑️</text>
            <text class="item-text">清除缓存</text>
          </view>
          <text class="item-arrow">›</text>
        </view>
        <view class="menu-item" @click="goToAbout">
          <view class="item-left">
            <text class="item-icon">ℹ️</text>
            <text class="item-text">关于我们</text>
          </view>
          <text class="item-arrow">›</text>
        </view>
      </view>
    </view>

    <!-- 退出登录 -->
    <view class="logout-section">
      <button class="logout-btn" @click="logout">退出登录</button>
    </view>
  </view>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useUserStore } from '@/stores/user.js'

const userStore = useUserStore()

// 用户信息
const userInfo = computed(() => userStore.userInfo || {})

// 统计数据
const stats = ref({
  collections: 0,
  history: 0,
  predictions: 0
})

// 设置
const settings = ref({
  notifications: true,
  darkMode: false
})

// 编辑资料
const editProfile = () => {
  uni.showToast({ title: '编辑功能开发中', icon: 'none' })
}

// 跳转到收藏
const goToCollections = () => {
  uni.navigateTo({ url: '/pages/collections/collections' })
}

// 跳转到历史
const goToHistory = () => {
  uni.navigateTo({ url: '/pages/history/history' })
}

// 跳转到预测记录
const goToPredictions = () => {
  uni.navigateTo({ url: '/pages/prediction/prediction' })
}

// 跳转到分析记录
const goToAnalysisHistory = () => {
  uni.navigateTo({ url: '/pages/analysis/analysis' })
}

// 切换通知
const toggleNotifications = (e) => {
  settings.value.notifications = e.detail.value
  uni.showToast({ title: e.detail.value ? '通知已开启' : '通知已关闭', icon: 'none' })
}

// 切换深色模式
const toggleDarkMode = (e) => {
  settings.value.darkMode = e.detail.value
  uni.showToast({ title: e.detail.value ? '深色模式已开启' : '深色模式已关闭', icon: 'none' })
}

// 清除缓存
const clearCache = () => {
  uni.showModal({
    title: '清除缓存',
    content: '确定要清除所有缓存数据吗？',
    success: (res) => {
      if (res.confirm) {
        uni.clearStorage()
        uni.showToast({ title: '缓存已清除', icon: 'success' })
      }
    }
  })
}

// 关于我们
const goToAbout = () => {
  uni.showModal({
    title: '关于台风分析系统',
    content: '版本: 1.0.0\n基于AI的台风路径预测与分析平台',
    showCancel: false
  })
}

// 退出登录
const logout = () => {
  uni.showModal({
    title: '确认退出',
    content: '确定要退出登录吗？',
    success: (res) => {
      if (res.confirm) {
        userStore.logout()
        uni.reLaunch({ url: '/pages/login/login' })
      }
    }
  })
}

onMounted(() => {
  // 加载用户数据
  userStore.getUserInfo()
})
</script>

<style lang="scss">
@import '@/styles/glass-theme.scss';

.page-container {
  min-height: 100vh;
  background: $gradient-dark;
  padding: 20rpx;
  padding-bottom: 40rpx;
}

.page-header {
  text-align: center;
  padding: 40rpx 20rpx;

  .page-title {
    font-size: 48rpx;
    font-weight: 700;
    color: $text-primary;
    display: block;
    margin-bottom: 12rpx;
  }

  .page-subtitle {
    font-size: 26rpx;
    color: $text-secondary;
  }
}

.glass-card {
  background: $glass-bg;
  backdrop-filter: blur(20rpx);
  border-radius: 24rpx;
  border: 1rpx solid $glass-border;
  padding: 30rpx;
  margin-bottom: 20rpx;
}

// 用户卡片
.user-card {
  display: flex;
  align-items: center;
  gap: 24rpx;

  .user-avatar {
    width: 120rpx;
    height: 120rpx;
    background: $gradient-primary;
    border-radius: 60rpx;
    display: flex;
    align-items: center;
    justify-content: center;

    .avatar-text {
      font-size: 60rpx;
    }
  }

  .user-info {
    flex: 1;

    .user-name {
      font-size: 36rpx;
      font-weight: 600;
      color: $text-primary;
      display: block;
      margin-bottom: 8rpx;
    }

    .user-role {
      font-size: 26rpx;
      color: $text-secondary;
    }
  }

  .edit-btn {
    width: 64rpx;
    height: 64rpx;
    background: rgba(255, 255, 255, 0.1);
    border-radius: 32rpx;
    display: flex;
    align-items: center;
    justify-content: center;

    .edit-icon {
      font-size: 32rpx;
    }
  }
}

// 统计区域
.stats-section {
  display: flex;
  gap: 16rpx;
  margin-bottom: 20rpx;

  .stat-item {
    flex: 1;
    text-align: center;
    padding: 30rpx 20rpx;

    .stat-num {
      font-size: 40rpx;
      font-weight: 700;
      color: $primary;
      display: block;
      margin-bottom: 8rpx;
    }

    .stat-label {
      font-size: 26rpx;
      color: $text-secondary;
    }
  }
}

// 菜单区域
.menu-section {
  .menu-title {
    font-size: 30rpx;
    font-weight: 600;
    color: $text-primary;
    margin-bottom: 24rpx;
    padding-left: 20rpx;
    border-left: 6rpx solid $primary;
  }

  .menu-list {
    .menu-item {
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 24rpx 0;
      border-bottom: 1rpx solid rgba(255, 255, 255, 0.1);

      &:last-child {
        border-bottom: none;
      }

      .item-left {
        display: flex;
        align-items: center;
        gap: 20rpx;

        .item-icon {
          font-size: 36rpx;
          width: 48rpx;
          text-align: center;
        }

        .item-text {
          font-size: 28rpx;
          color: $text-primary;
        }
      }

      .item-arrow {
        font-size: 32rpx;
        color: $text-secondary;
      }
    }
  }
}

// 退出登录
.logout-section {
  margin-top: 40rpx;
  padding: 0 20rpx;

  .logout-btn {
    width: 100%;
    height: 90rpx;
    background: rgba(239, 68, 68, 0.1);
    border: 2rpx solid rgba(239, 68, 68, 0.3);
    border-radius: 45rpx;
    font-size: 30rpx;
    color: #EF4444;
    font-weight: 600;

    &:active {
      background: rgba(239, 68, 68, 0.2);
    }
  }
}
</style>
