<template>
  <view class="page-container">
    <!-- 页面标题 -->
    <view class="page-header">
      <text class="page-title">台风查询</text>
      <text class="page-subtitle">历史台风数据检索与分析</text>
    </view>

    <!-- 搜索区域 -->
    <view class="search-section glass-card">
      <view class="search-box">
        <text class="search-icon">🔍</text>
        <input
          v-model="searchKeyword"
          class="search-input"
          placeholder="搜索台风名称/编号"
          confirm-type="search"
          @confirm="onSearch"
        />
        <view class="search-btn" @click="onSearch">
          <text>搜索</text>
        </view>
      </view>

      <!-- 筛选条件 -->
      <view class="filter-bar">
        <view class="filter-item">
          <picker mode="selector" :range="yearOptions" :value="yearIndex" @change="onYearChange">
            <view class="picker-content">
              <text class="picker-label">年份</text>
              <text class="picker-value">{{ selectedYear || '全部' }}</text>
            </view>
          </picker>
        </view>
        <view class="filter-item">
          <picker mode="selector" :range="monthOptions" :value="monthIndex" @change="onMonthChange">
            <view class="picker-content">
              <text class="picker-label">月份</text>
              <text class="picker-value">{{ selectedMonth || '全部' }}</text>
            </view>
          </picker>
        </view>
        <view class="filter-item">
          <picker mode="selector" :range="statusOptions" :value="statusIndex" @change="onStatusChange">
            <view class="picker-content">
              <text class="picker-label">状态</text>
              <text class="picker-value">{{ selectedStatus || '全部' }}</text>
            </view>
          </picker>
        </view>
      </view>
    </view>

    <!-- 统计卡片 -->
    <view class="stats-section">
      <view class="stat-card glass-card">
        <text class="stat-icon">🌀</text>
        <text class="stat-value">{{ totalCount }}</text>
        <text class="stat-label">台风总数</text>
      </view>
      <view class="stat-card glass-card">
        <text class="stat-icon">⚡</text>
        <text class="stat-value">{{ activeCount }}</text>
        <text class="stat-label">活跃台风</text>
      </view>
      <view class="stat-card glass-card">
        <text class="stat-icon">📊</text>
        <text class="stat-value">{{ yearCount }}</text>
        <text class="stat-label">本年台风</text>
      </view>
    </view>

    <!-- 台风列表 -->
    <scroll-view
      class="typhoon-list"
      scroll-y
      refresher-enabled
      :refresher-triggered="isRefreshing"
      @refresherrefresh="onRefresh"
      @scrolltolower="onLoadMore"
    >
      <view
        v-for="typhoon in typhoonList"
        :key="typhoon.typhoon_id"
        class="typhoon-card glass-card"
        @click="viewTyphoonDetail(typhoon)"
      >
        <view class="card-header">
          <view class="header-left">
            <text class="typhoon-name">{{ typhoon.name || '未命名' }}</text>
            <text class="typhoon-id">{{ typhoon.typhoon_id }}</text>
          </view>
          <view :class="['status-tag', typhoon.is_active ? 'active' : 'inactive']">
            <text>{{ typhoon.is_active ? '活跃中' : '已结束' }}</text>
          </view>
        </view>

        <view class="card-body">
          <view class="info-row">
            <view class="info-item">
              <text class="info-label">起止时间</text>
              <text class="info-value">{{ formatDate(typhoon.start_time) }} - {{ formatDate(typhoon.end_time) || '进行中' }}</text>
            </view>
            <view class="info-item">
              <text class="info-label">最大强度</text>
              <text class="info-value intensity" :style="{ color: getIntensityColor(typhoon.max_intensity) }">{{ typhoon.max_intensity || '-' }}</text>
            </view>
          </view>
          <view class="info-row">
            <view class="info-item">
              <text class="info-label">最大风速</text>
              <text class="info-value">{{ typhoon.max_wind_speed ? typhoon.max_wind_speed + ' m/s' : '-' }}</text>
            </view>
            <view class="info-item">
              <text class="info-label">最低气压</text>
              <text class="info-value">{{ typhoon.min_pressure ? typhoon.min_pressure + ' hPa' : '-' }}</text>
            </view>
          </view>
        </view>

        <view class="card-footer">
          <view class="footer-left">
            <text class="path-count">路径点: {{ typhoon.path_count || 0 }}</text>
          </view>
          <view class="footer-right">
            <view class="action-btn" @click.stop="viewOnMap(typhoon)">
              <text class="btn-icon">🗺️</text>
              <text class="btn-text">地图</text>
            </view>
            <view class="action-btn" @click.stop="toggleCollect(typhoon)">
              <text class="btn-icon">{{ isCollected(typhoon.typhoon_id) ? '🔴' : '🔖' }}</text>
              <text class="btn-text">{{ isCollected(typhoon.typhoon_id) ? '已收藏' : '收藏' }}</text>
            </view>
          </view>
        </view>
      </view>

      <!-- 加载更多 -->
      <view v-if="isLoadingMore" class="loading-more">
        <view class="loading-spinner"></view>
        <text>加载中...</text>
      </view>

      <!-- 空状态 -->
      <view v-if="typhoonList.length === 0 && !isLoading" class="empty-state">
        <text class="empty-icon">🌀</text>
        <text class="empty-text">暂无台风数据</text>
        <text class="empty-tip">试试调整筛选条件</text>
      </view>
    </scroll-view>
  </view>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useTyphoonStore } from '@/stores/typhoon.js'

const typhoonStore = useTyphoonStore()

// 搜索和筛选状态
const searchKeyword = ref('')
const selectedYear = ref('')
const selectedMonth = ref('')
const selectedStatus = ref('')
const yearIndex = ref(0)
const monthIndex = ref(0)
const statusIndex = ref(0)
const isRefreshing = ref(false)
const isLoadingMore = ref(false)
const isLoading = ref(false)

// 选项数据
const yearOptions = ['全部', '2024', '2023', '2022', '2021', '2020', '2019', '2018', '2017', '2016']
const monthOptions = ['全部', '1月', '2月', '3月', '4月', '5月', '6月', '7月', '8月', '9月', '10月', '11月', '12月']
const statusOptions = ['全部', '活跃中', '已结束']

// 计算属性
const typhoonList = computed(() => typhoonStore.typhoonList)
const totalCount = computed(() => typhoonStore.typhoonList.length)
const activeCount = computed(() => typhoonStore.typhoonList.filter(t => t.is_active).length)
const yearCount = computed(() => typhoonStore.typhoonList.filter(t => {
  if (!t.start_time) return false
  const year = new Date(t.start_time).getFullYear()
  return year === new Date().getFullYear()
}).length)

// 方法
const onSearch = () => {
  loadTyphoonList()
}

const onYearChange = (e) => {
  yearIndex.value = e.detail.value
  selectedYear.value = yearOptions[e.detail.value] === '全部' ? '' : yearOptions[e.detail.value]
  loadTyphoonList()
}

const onMonthChange = (e) => {
  monthIndex.value = e.detail.value
  selectedMonth.value = monthOptions[e.detail.value] === '全部' ? '' : monthOptions[e.detail.value].replace('月', '')
  loadTyphoonList()
}

const onStatusChange = (e) => {
  statusIndex.value = e.detail.value
  selectedStatus.value = statusOptions[e.detail.value] === '全部' ? '' : statusOptions[e.detail.value]
  loadTyphoonList()
}

const onRefresh = async () => {
  isRefreshing.value = true
  await loadTyphoonList()
  isRefreshing.value = false
}

const onLoadMore = () => {
  // 加载更多逻辑
}

const loadTyphoonList = async () => {
  isLoading.value = true
  try {
    await typhoonStore.fetchTyphoonList({
      year: selectedYear.value,
      month: selectedMonth.value,
      keyword: searchKeyword.value
    })
  } catch (error) {
    console.error('加载台风列表失败:', error)
  } finally {
    isLoading.value = false
  }
}

const viewTyphoonDetail = (typhoon) => {
  uni.navigateTo({
    url: `/pages/typhoon-detail/typhoon-detail?id=${typhoon.typhoon_id}`
  })
}

const viewOnMap = (typhoon) => {
  typhoonStore.setCurrentTyphoon(typhoon)
  uni.switchTab({ url: '/pages/index/index' })
}

const toggleCollect = (typhoon) => {
  // 收藏/取消收藏逻辑
  uni.showToast({ title: '收藏功能开发中', icon: 'none' })
}

const isCollected = (typhoonId) => {
  // 检查是否已收藏
  return false
}

const formatDate = (dateStr) => {
  if (!dateStr) return ''
  const date = new Date(dateStr)
  return `${date.getMonth() + 1}/${date.getDate()}`
}

const getIntensityColor = (intensity) => {
  if (!intensity) return '#64748B'
  if (intensity.includes('超强')) return '#DC2626'
  if (intensity.includes('强')) return '#EA580C'
  if (intensity.includes('台风')) return '#3B82F6'
  return '#64748B'
}

onMounted(() => {
  loadTyphoonList()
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

// 搜索区域
.search-section {
  .search-box {
    display: flex;
    align-items: center;
    background: rgba(255, 255, 255, 0.05);
    border-radius: 16rpx;
    padding: 0 20rpx;
    margin-bottom: 20rpx;

    .search-icon {
      font-size: 32rpx;
      margin-right: 16rpx;
    }

    .search-input {
      flex: 1;
      height: 80rpx;
      font-size: 28rpx;
      color: $text-primary;
      background: transparent;
    }

    .search-btn {
      background: $gradient-primary;
      padding: 16rpx 32rpx;
      border-radius: 12rpx;

      text {
        font-size: 26rpx;
        color: white;
        font-weight: 600;
      }
    }
  }

  .filter-bar {
    display: flex;
    gap: 16rpx;

    .filter-item {
      flex: 1;
      background: rgba(255, 255, 255, 0.05);
      border-radius: 12rpx;
      padding: 16rpx;

      .picker-content {
        display: flex;
        flex-direction: column;
        align-items: center;

        .picker-label {
          font-size: 22rpx;
          color: $text-secondary;
          margin-bottom: 4rpx;
        }

        .picker-value {
          font-size: 26rpx;
          color: $text-primary;
          font-weight: 500;
        }
      }
    }
  }
}

// 统计区域
.stats-section {
  display: flex;
  gap: 16rpx;
  margin-bottom: 20rpx;

  .stat-card {
    flex: 1;
    text-align: center;
    padding: 30rpx 20rpx;

    .stat-icon {
      font-size: 48rpx;
      display: block;
      margin-bottom: 12rpx;
    }

    .stat-value {
      font-size: 40rpx;
      font-weight: 700;
      color: $primary;
      display: block;
      margin-bottom: 8rpx;
    }

    .stat-label {
      font-size: 24rpx;
      color: $text-secondary;
    }
  }
}

// 台风列表
.typhoon-list {
  height: calc(100vh - 600rpx);

  .typhoon-card {
    margin-bottom: 20rpx;

    .card-header {
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      margin-bottom: 20rpx;
      padding-bottom: 20rpx;
      border-bottom: 1rpx solid rgba(255, 255, 255, 0.1);

      .header-left {
        .typhoon-name {
          font-size: 32rpx;
          font-weight: 600;
          color: $text-primary;
          display: block;
          margin-bottom: 8rpx;
        }

        .typhoon-id {
          font-size: 24rpx;
          color: $text-secondary;
        }
      }

      .status-tag {
        padding: 8rpx 20rpx;
        border-radius: 20rpx;

        &.active {
          background: rgba(59, 130, 246, 0.2);

          text {
            color: $primary;
          }
        }

        &.inactive {
          background: rgba(100, 116, 139, 0.2);

          text {
            color: $text-secondary;
          }
        }

        text {
          font-size: 22rpx;
        }
      }
    }

    .card-body {
      margin-bottom: 20rpx;

      .info-row {
        display: flex;
        gap: 20rpx;
        margin-bottom: 16rpx;

        &:last-child {
          margin-bottom: 0;
        }

        .info-item {
          flex: 1;

          .info-label {
            font-size: 24rpx;
            color: $text-secondary;
            display: block;
            margin-bottom: 4rpx;
          }

          .info-value {
            font-size: 28rpx;
            color: $text-primary;
            font-weight: 500;

            &.intensity {
              font-weight: 600;
            }
          }
        }
      }
    }

    .card-footer {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding-top: 20rpx;
      border-top: 1rpx solid rgba(255, 255, 255, 0.1);

      .path-count {
        font-size: 24rpx;
        color: $text-secondary;
      }

      .footer-right {
        display: flex;
        gap: 20rpx;

        .action-btn {
          display: flex;
          align-items: center;
          gap: 8rpx;
          padding: 12rpx 20rpx;
          background: rgba(255, 255, 255, 0.05);
          border-radius: 10rpx;

          .btn-icon {
            font-size: 28rpx;
          }

          .btn-text {
            font-size: 24rpx;
            color: $text-secondary;
          }
        }
      }
    }
  }
}

// 加载更多
.loading-more {
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 40rpx;
  gap: 16rpx;

  text {
    font-size: 26rpx;
    color: $text-secondary;
  }

  .loading-spinner {
    width: 40rpx;
    height: 40rpx;
    border: 4rpx solid rgba(255, 255, 255, 0.1);
    border-top-color: $primary;
    border-radius: 50%;
    animation: spin 0.8s linear infinite;
  }
}

// 空状态
.empty-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 100rpx 40rpx;

  .empty-icon {
    font-size: 100rpx;
    margin-bottom: 24rpx;
  }

  .empty-text {
    font-size: 32rpx;
    color: $text-primary;
    margin-bottom: 12rpx;
  }

  .empty-tip {
    font-size: 26rpx;
    color: $text-secondary;
  }
}

@keyframes spin {
  to {
    transform: rotate(360deg);
  }
}
</style>
