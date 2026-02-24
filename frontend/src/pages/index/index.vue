<template>
  <view class="page-container">
    <!-- 顶部导航 -->
    <view class="nav-header">
      <view class="nav-content">
        <text class="nav-title">台风分析系统</text>
        <view class="nav-actions">
          <view class="action-btn" @click="refreshData">
            <text class="icon">🔄</text>
          </view>
          <view class="action-btn" @click="goToUserCenter">
            <text class="icon">👤</text>
          </view>
        </view>
      </view>
    </view>

    <!-- 主内容区 -->
    <view class="main-content">
      <!-- 台风列表面板 -->
      <view class="typhoon-panel" :class="{ collapsed: isPanelCollapsed }">
        <view class="panel-header">
          <text v-if="!isPanelCollapsed" class="panel-title">台风列表</text>
          <view class="panel-toggle" @click="togglePanel">
            <text class="toggle-icon">{{ isPanelCollapsed ? "▶" : "◀" }}</text>
          </view>
        </view>

        <!-- 筛选区域 -->
        <view v-if="!isPanelCollapsed" class="filter-section">
          <view class="filter-row">
            <view class="filter-item">
              <picker
                mode="selector"
                :range="yearOptions"
                :value="yearIndex"
                @change="onYearChange"
              >
                <view class="picker-content">
                  <text class="picker-label">年份</text>
                  <text class="picker-value">{{ selectedYear || "全部" }}</text>
                </view>
              </picker>
            </view>
            <view class="filter-item">
              <picker
                mode="selector"
                :range="monthOptions"
                :value="monthIndex"
                @change="onMonthChange"
              >
                <view class="picker-content">
                  <text class="picker-label">月份</text>
                  <text class="picker-value">{{
                    selectedMonth || "全部"
                  }}</text>
                </view>
              </picker>
            </view>
          </view>
          <view class="search-box">
            <text class="search-icon">🔍</text>
            <input
              v-model="searchKeyword"
              class="search-input"
              placeholder="搜索台风名称/编号"
              confirm-type="search"
              @confirm="onSearch"
            />
          </view>
        </view>

        <!-- 活跃台风提示 -->
        <view
          v-if="!isPanelCollapsed && activeTyphoons.length > 0"
          class="active-alert"
        >
          <text class="alert-icon">⚠️</text>
          <text class="alert-text"
            >当前有 {{ activeTyphoons.length }} 个活跃台风</text
          >
        </view>

        <!-- 台风列表 -->
        <scroll-view
          v-if="!isPanelCollapsed"
          class="typhoon-list"
          scroll-y
          refresher-enabled
          :refresher-triggered="isRefreshing"
          @refresherrefresh="onRefresh"
          @scrolltolower="onLoadMore"
        >
          <view
            v-for="typhoon in filteredTyphoons"
            :key="typhoon.typhoon_id"
            class="typhoon-item"
            :class="{
              active: selectedTyphoon?.typhoon_id === typhoon.typhoon_id,
              'is-active': typhoon.is_active,
            }"
            @click="selectTyphoon(typhoon)"
          >
            <view class="item-header">
              <view class="name-section">
                <text class="typhoon-name">{{ typhoon.name || "未命名" }}</text>
                <text class="typhoon-id">{{ typhoon.typhoon_id }}</text>
              </view>
              <view class="status-badge" :class="{ active: typhoon.is_active }">
                <text>{{ typhoon.is_active ? "活跃" : "已结束" }}</text>
              </view>
            </view>
            <view class="item-info">
              <text class="info-text"
                >{{ formatDate(typhoon.start_time) }} -
                {{ formatDate(typhoon.end_time) || "进行中" }}</text
              >
            </view>
            <view class="item-stats">
              <view class="stat-item">
                <text class="stat-label">强度</text>
                <text
                  class="stat-value"
                  :style="{ color: getStatusColor(typhoon.is_active) }"
                  >{{ typhoon.max_intensity || "-" }}</text
                >
              </view>
              <view class="stat-item">
                <text class="stat-label">路径点</text>
                <text class="stat-value">{{ typhoon.path_count || 0 }}</text>
              </view>
            </view>
          </view>

          <!-- 加载更多 -->
          <view v-if="isLoadingMore" class="loading-more">
            <view class="loading-spinner"></view>
            <text>加载中...</text>
          </view>

          <!-- 空状态 -->
          <view
            v-if="filteredTyphoons.length === 0 && !isLoading"
            class="empty-state"
          >
            <text class="empty-icon">🌀</text>
            <text class="empty-text">暂无台风数据</text>
          </view>
        </scroll-view>

        <!-- 选中统计 -->
        <view
          v-if="!isPanelCollapsed && selectedTyphoons.length > 0"
          class="selection-bar"
        >
          <text class="selection-text"
            >已选择 {{ selectedTyphoons.length }} 个台风</text
          >
          <view class="selection-actions">
            <text class="action-text" @click="clearSelection">清空</text>
            <text class="action-text primary" @click="compareTyphoons"
              >对比</text
            >
          </view>
        </view>
      </view>

      <!-- 地图区域 -->
      <view class="map-container">
        <map
          id="typhoonMap"
          class="typhoon-map"
          :latitude="mapCenter.latitude"
          :longitude="mapCenter.longitude"
          :scale="mapScale"
          :markers="mapMarkers"
          :polyline="mapPolylines"
          :circles="mapCircles"
          show-location
          @markertap="onMarkerTap"
        />

        <!-- 地图控制按钮 -->
        <view class="map-controls">
          <view class="control-btn" @click="zoomIn">
            <text class="control-icon">+</text>
          </view>
          <view class="control-btn" @click="zoomOut">
            <text class="control-icon">-</text>
          </view>
          <view class="control-btn" @click="resetMap">
            <text class="control-icon">⌖</text>
          </view>
        </view>

        <!-- 图例 -->
        <view class="map-legend">
          <view class="legend-title">图例</view>
          <view class="legend-item">
            <view class="legend-line historical"></view>
            <text class="legend-text">历史路径</text>
          </view>
          <view class="legend-item">
            <view class="legend-line forecast"></view>
            <text class="legend-text">预测路径</text>
          </view>
          <view class="legend-item">
            <view class="legend-marker current"></view>
            <text class="legend-text">当前位置</text>
          </view>
        </view>
      </view>
    </view>

    <!-- 底部导航栏 -->
    <view class="tab-bar">
      <view class="tab-item active">
        <text class="tab-icon">🗺️</text>
        <text class="tab-text">地图</text>
      </view>
      <view class="tab-item" @click="goToTyphoonList">
        <text class="tab-icon">🌀</text>
        <text class="tab-text">台风</text>
      </view>
      <view class="tab-item" @click="goToPrediction">
        <text class="tab-icon">📊</text>
        <text class="tab-text">预测</text>
      </view>
      <view class="tab-item" @click="goToAnalysis">
        <text class="tab-icon">🖼️</text>
        <text class="tab-text">分析</text>
      </view>
      <view class="tab-item" @click="goToAIAgent">
        <text class="tab-icon">🤖</text>
        <text class="tab-text">AI助手</text>
      </view>
    </view>

    <!-- 加载状态 -->
    <view v-if="isLoading" class="loading-overlay">
      <view class="loading-spinner"></view>
      <text class="loading-text">加载中...</text>
    </view>
  </view>
</template>

<script setup>
import { ref, computed, onMounted } from "vue";
import { useTyphoonStore } from "@/stores/typhoon.js";

// Store
const typhoonStore = useTyphoonStore();

// 状态
const isPanelCollapsed = ref(false);
const isRefreshing = ref(false);
const isLoadingMore = ref(false);
const isLoading = ref(false);
const searchKeyword = ref("");
const selectedYear = ref("");
const selectedMonth = ref("");
const yearIndex = ref(0);
const monthIndex = ref(0);
const mapScale = ref(5);
const mapCenter = ref({ latitude: 25.0, longitude: 125.0 });
const selectedTyphoons = ref([]);

// 选项数据
const yearOptions = ["全部", "2024", "2023", "2022", "2021", "2020"];
const monthOptions = [
  "全部",
  "1月",
  "2月",
  "3月",
  "4月",
  "5月",
  "6月",
  "7月",
  "8月",
  "9月",
  "10月",
  "11月",
  "12月",
];

// 计算属性
const filteredTyphoons = computed(() => {
  return typhoonStore.typhoonList;
});

const activeTyphoons = computed(() => {
  return typhoonStore.typhoonList.filter((t) => t.is_active);
});

const selectedTyphoon = computed(() => {
  return typhoonStore.currentTyphoon;
});

const mapMarkers = computed(() => {
  const markers = [];
  if (selectedTyphoon.value?.path?.length > 0) {
    const lastPoint =
      selectedTyphoon.value.path[selectedTyphoon.value.path.length - 1];
    markers.push({
      id: 1,
      latitude: lastPoint.latitude,
      longitude: lastPoint.longitude,
      title: selectedTyphoon.value.name,
      iconPath: "/static/marker.png",
      width: 30,
      height: 30,
    });
  }
  return markers;
});

const mapPolylines = computed(() => {
  const polylines = [];
  if (selectedTyphoon.value?.path?.length > 1) {
    const points = selectedTyphoon.value.path.map((p) => ({
      latitude: p.latitude,
      longitude: p.longitude,
    }));
    polylines.push({
      points,
      color: "#3B82F6",
      width: 3,
      dottedLine: false,
      arrowLine: true,
    });
  }
  if (selectedTyphoon.value?.forecast?.length > 1) {
    const forecastPoints = selectedTyphoon.value.forecast.map((p) => ({
      latitude: p.latitude,
      longitude: p.longitude,
    }));
    polylines.push({
      points: forecastPoints,
      color: "#60A5FA",
      width: 2,
      dottedLine: true,
      arrowLine: false,
    });
  }
  return polylines;
});

const mapCircles = computed(() => {
  const circles = [];
  if (selectedTyphoon.value?.path?.length > 0) {
    const lastPoint =
      selectedTyphoon.value.path[selectedTyphoon.value.path.length - 1];
    if (lastPoint.wind_speed_7_level) {
      circles.push({
        latitude: lastPoint.latitude,
        longitude: lastPoint.longitude,
        radius: lastPoint.wind_speed_7_level * 1000,
        strokeWidth: 1,
        color: "rgba(59, 130, 246, 0.3)",
        fillColor: "rgba(59, 130, 246, 0.1)",
      });
    }
  }
  return circles;
});

// 方法
const togglePanel = () => {
  isPanelCollapsed.value = !isPanelCollapsed.value;
};

const selectTyphoon = (typhoon) => {
  typhoonStore.setCurrentTyphoon(typhoon);
  if (typhoon.path?.length > 0) {
    const lastPoint = typhoon.path[typhoon.path.length - 1];
    mapCenter.value = {
      latitude: lastPoint.latitude,
      longitude: lastPoint.longitude,
    };
  }
};

const onYearChange = (e) => {
  yearIndex.value = e.detail.value;
  selectedYear.value =
    yearOptions[e.detail.value] === "全部" ? "" : yearOptions[e.detail.value];
  loadTyphoonList();
};

const onMonthChange = (e) => {
  monthIndex.value = e.detail.value;
  selectedMonth.value =
    monthOptions[e.detail.value] === "全部"
      ? ""
      : monthOptions[e.detail.value].replace("月", "");
  loadTyphoonList();
};

const onSearch = () => {
  loadTyphoonList();
};

const onRefresh = async () => {
  isRefreshing.value = true;
  await loadTyphoonList();
  isRefreshing.value = false;
};

const onLoadMore = () => {
  // 加载更多逻辑
};

const loadTyphoonList = async () => {
  isLoading.value = true;
  try {
    await typhoonStore.fetchTyphoonList({
      year: selectedYear.value,
      month: selectedMonth.value,
      keyword: searchKeyword.value,
    });
  } catch (error) {
    console.error("加载台风列表失败:", error);
  } finally {
    isLoading.value = false;
  }
};

const refreshData = () => {
  loadTyphoonList();
};

const clearSelection = () => {
  selectedTyphoons.value = [];
};

const compareTyphoons = () => {
  // 对比逻辑
};

const zoomIn = () => {
  if (mapScale.value < 20) {
    mapScale.value++;
  }
};

const zoomOut = () => {
  if (mapScale.value > 3) {
    mapScale.value--;
  }
};

const resetMap = () => {
  mapScale.value = 5;
  mapCenter.value = { latitude: 25.0, longitude: 125.0 };
};

const onMarkerTap = (e) => {
  console.log("Marker tapped:", e);
};

const formatDate = (dateStr) => {
  if (!dateStr) return "";
  const date = new Date(dateStr);
  return `${date.getMonth() + 1}/${date.getDate()}`;
};

const getStatusColor = (status) => {
  return status === 1 ? "#3B82F6" : "#64748B";
};

// 导航方法
const goToUserCenter = () => {
  uni.navigateTo({ url: "/pages/user-center/user-center" });
};

const goToTyphoonList = () => {
  uni.navigateTo({ url: "/pages/typhoon/typhoon" });
};

const goToPrediction = () => {
  uni.navigateTo({ url: "/pages/prediction/prediction" });
};

const goToAnalysis = () => {
  uni.navigateTo({ url: "/pages/analysis/analysis" });
};

const goToAIAgent = () => {
  uni.navigateTo({ url: "/pages/ai-agent/ai-agent" });
};

// 生命周期
onMounted(() => {
  loadTyphoonList();
});
</script>

<style lang="scss">
@import "@/styles/glass-theme.scss";

.page-container {
  min-height: 100vh;
  background: linear-gradient(180deg, #f0f9ff 0%, #e0f2fe 100%);
  display: flex;
  flex-direction: column;
}

// 顶部导航
.nav-header {
  background: rgba(255, 255, 255, 0.95);
  backdrop-filter: blur(20rpx);
  border-bottom: 1rpx solid rgba(59, 130, 246, 0.2);
  padding-top: var(--status-bar-height);
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  z-index: 100;
}

.nav-content {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 20rpx 32rpx;
}

.nav-title {
  font-size: 34rpx;
  font-weight: 600;
  color: #1e3a5f;
}

.nav-actions {
  display: flex;
  align-items: center;
  gap: 24rpx;
}

.action-btn {
  width: 64rpx;
  height: 64rpx;
  background: rgba(59, 130, 246, 0.1);
  border: 1rpx solid rgba(59, 130, 246, 0.2);
  border-radius: 32rpx;
  display: flex;
  align-items: center;
  justify-content: center;

  &:active {
    background: rgba(59, 130, 246, 0.2);
  }

  .icon {
    font-size: 32rpx;
  }
}

// 主内容区
.main-content {
  flex: 1;
  display: flex;
  margin-top: calc(var(--status-bar-height) + 88rpx);
  margin-bottom: 100rpx;
  overflow: hidden;
}

// 台风列表面板
.typhoon-panel {
  width: 45%;
  max-width: 420rpx;
  background: rgba(255, 255, 255, 0.7);
  backdrop-filter: blur(20rpx);
  border-right: 1rpx solid rgba(59, 130, 246, 0.2);
  display: flex;
  flex-direction: column;
  transition: width 0.3s ease;

  &.collapsed {
    width: 80rpx;

    .panel-header {
      justify-content: center;
    }

    .panel-title,
    .filter-section,
    .typhoon-list,
    .selection-bar {
      display: none;
    }
  }
}

.panel-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 24rpx;
  border-bottom: 1rpx solid rgba(59, 130, 246, 0.2);
}

.panel-title {
  font-size: 30rpx;
  font-weight: 600;
  color: #1e3a5f;
}

.panel-toggle {
  width: 48rpx;
  height: 48rpx;
  background: rgba(59, 130, 246, 0.1);
  border: 1rpx solid rgba(59, 130, 246, 0.2);
  border-radius: 24rpx;
  display: flex;
  align-items: center;
  justify-content: center;

  &:active {
    background: rgba(59, 130, 246, 0.2);
  }

  .toggle-icon {
    font-size: 20rpx;
    color: rgba(30, 58, 95, 0.7);
  }
}

// 筛选区域
.filter-section {
  padding: 20rpx;
  border-bottom: 1rpx solid rgba(59, 130, 246, 0.2);
}

.filter-row {
  display: flex;
  gap: 16rpx;
  margin-bottom: 16rpx;
}

.filter-item {
  flex: 1;
  background: rgba(15, 23, 42, 0.5);
  border: 1rpx solid rgba(59, 130, 246, 0.3);
  border-radius: 28rpx;
  padding: 16rpx 20rpx;
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.picker-content {
  display: flex;
  flex-direction: column;
}

.picker-label {
  font-size: 20rpx;
  color: rgba(30, 58, 95, 0.5);
}

.picker-value {
  font-size: 26rpx;
  color: #1e3a5f;
  font-weight: 500;
}

.search-box {
  display: flex;
  align-items: center;
  background: rgba(15, 23, 42, 0.5);
  border: 1rpx solid rgba(59, 130, 246, 0.3);
  border-radius: 28rpx;
  padding: 0 20rpx;
}

.search-icon {
  font-size: 28rpx;
  margin-right: 12rpx;
  opacity: 0.6;
}

.search-input {
  flex: 1;
  height: 72rpx;
  font-size: 26rpx;
  color: #1e3a5f;
  background: transparent;
  border: none;
}

// 活跃台风提示
.active-alert {
  display: flex;
  align-items: center;
  padding: 16rpx 20rpx;
  background: rgba(59, 130, 246, 0.15);
  border-bottom: 1rpx solid rgba(59, 130, 246, 0.2);
}

.alert-icon {
  font-size: 28rpx;
  margin-right: 12rpx;
}

.alert-text {
  font-size: 24rpx;
  color: #3b82f6;
}

// 台风列表
.typhoon-list {
  flex: 1;
  padding: 20rpx;
}

.typhoon-item {
  background: rgba(255, 255, 255, 0.05);
  border: 1rpx solid rgba(59, 130, 246, 0.15);
  border-radius: 16rpx;
  padding: 20rpx;
  margin-bottom: 12rpx;
  transition: all 0.2s ease;

  &:active {
    background: rgba(59, 130, 246, 0.1);
  }

  &.active {
    background: rgba(59, 130, 246, 0.2);
    border-color: rgba(59, 130, 246, 0.4);
  }

  &.is-active {
    border-left: 4rpx solid #3b82f6;
  }
}

.item-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: 12rpx;
}

.name-section {
  display: flex;
  flex-direction: column;
}

.typhoon-name {
  font-size: 30rpx;
  font-weight: 600;
  color: #1e3a5f;
  margin-bottom: 4rpx;
}

.typhoon-id {
  font-size: 22rpx;
  color: rgba(30, 58, 95, 0.6);
}

.status-badge {
  padding: 6rpx 16rpx;
  background: rgba(100, 116, 139, 0.2);
  border-radius: 20rpx;

  &.active {
    background: rgba(59, 130, 246, 0.2);
  }

  text {
    font-size: 22rpx;
    color: #64748b;
  }

  &.active text {
    color: #3b82f6;
  }
}

.item-info {
  margin-bottom: 12rpx;
}

.info-text {
  font-size: 24rpx;
  color: rgba(30, 58, 95, 0.6);
}

.item-stats {
  display: flex;
  gap: 24rpx;
}

.stat-item {
  display: flex;
  align-items: center;
  gap: 8rpx;
}

.stat-label {
  font-size: 22rpx;
  color: rgba(30, 58, 95, 0.5);
}

.stat-value {
  font-size: 24rpx;
  font-weight: 600;
}

// 加载更多
.loading-more {
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 32rpx;
  gap: 16rpx;

  text {
    font-size: 24rpx;
    color: rgba(30, 58, 95, 0.6);
  }
}

// 空状态
.empty-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 80rpx 40rpx;
}

.empty-icon {
  font-size: 80rpx;
  margin-bottom: 20rpx;
}

.empty-text {
  font-size: 28rpx;
  color: rgba(30, 58, 95, 0.5);
}

// 选择统计栏
.selection-bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 20rpx;
  background: rgba(59, 130, 246, 0.1);
  border-top: 1rpx solid rgba(59, 130, 246, 0.2);
}

.selection-text {
  font-size: 24rpx;
  color: #3b82f6;
}

.selection-actions {
  display: flex;
  gap: 24rpx;
}

.action-text {
  font-size: 24rpx;
  color: rgba(30, 58, 95, 0.6);

  &.primary {
    color: #3b82f6;
    font-weight: 600;
  }
}

// 地图区域
.map-container {
  flex: 1;
  position: relative;
}

.typhoon-map {
  width: 100%;
  height: 100%;
}

// 地图控制按钮
.map-controls {
  position: absolute;
  right: 20rpx;
  top: 20rpx;
  display: flex;
  flex-direction: column;
  gap: 12rpx;
}

.control-btn {
  width: 72rpx;
  height: 72rpx;
  background: rgba(15, 23, 42, 0.9);
  backdrop-filter: blur(10rpx);
  border: 1rpx solid rgba(59, 130, 246, 0.3);
  border-radius: 36rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: 0 4rpx 20rpx rgba(0, 0, 0, 0.3);

  &:active {
    background: rgba(59, 130, 246, 0.2);
  }

  .control-icon {
    font-size: 32rpx;
    color: #1e3a5f;
  }
}

// 图例
.map-legend {
  position: absolute;
  left: 20rpx;
  bottom: 20rpx;
  background: rgba(15, 23, 42, 0.9);
  backdrop-filter: blur(10rpx);
  border: 1rpx solid rgba(59, 130, 246, 0.3);
  border-radius: 16rpx;
  padding: 20rpx;
  max-width: 280rpx;
}

.legend-title {
  font-size: 26rpx;
  font-weight: 600;
  color: #1e3a5f;
  margin-bottom: 16rpx;
}

.legend-item {
  display: flex;
  align-items: center;
  gap: 12rpx;
  margin-bottom: 12rpx;

  &:last-child {
    margin-bottom: 0;
  }
}

.legend-line {
  width: 40rpx;
  height: 4rpx;
  border-radius: 2rpx;

  &.historical {
    background: #3b82f6;
  }

  &.forecast {
    background: #60a5fa;
    border: 2rpx dashed #60a5fa;
    height: 0;
  }
}

.legend-marker {
  width: 20rpx;
  height: 20rpx;
  border-radius: 50%;
  background: #ef4444;

  &.current {
    background: #ef4444;
  }
}

.legend-text {
  font-size: 24rpx;
  color: rgba(30, 58, 95, 0.8);
}

// 底部导航栏
.tab-bar {
  position: fixed;
  bottom: 0;
  left: 0;
  right: 0;
  height: 100rpx;
  background: rgba(15, 23, 42, 0.95);
  backdrop-filter: blur(20rpx);
  border-top: 1rpx solid rgba(59, 130, 246, 0.2);
  display: flex;
  align-items: center;
  justify-content: space-around;
  padding-bottom: constant(safe-area-inset-bottom);
  padding-bottom: env(safe-area-inset-bottom);
}

.tab-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  flex: 1;
  height: 100%;

  &.active {
    .tab-icon {
      color: #3b82f6;
    }

    .tab-text {
      color: #3b82f6;
    }
  }
}

.tab-icon {
  font-size: 40rpx;
  margin-bottom: 4rpx;
  color: rgba(30, 58, 95, 0.6);
}

.tab-text {
  font-size: 20rpx;
  color: rgba(30, 58, 95, 0.6);
}

// 加载状态
.loading-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.5);
  backdrop-filter: blur(10rpx);
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  z-index: 1000;
}

.loading-spinner {
  width: 60rpx;
  height: 60rpx;
  border: 4rpx solid rgba(255, 255, 255, 0.3);
  border-top-color: #3b82f6;
  border-radius: 50%;
  animation: spin 0.8s linear infinite;
  margin-bottom: 20rpx;
}

.loading-text {
  font-size: 28rpx;
  color: #1e3a5f;
}

@keyframes spin {
  to {
    transform: rotate(360deg);
  }
}
</style>
