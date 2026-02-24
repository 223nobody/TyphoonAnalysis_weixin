<template>
  <view class="page-container">
    <!-- 页面标题 -->
    <view class="page-header">
      <text class="page-title">智能预测</text>
      <text class="page-subtitle">基于AI模型的台风路径智能预测</text>
    </view>

    <!-- 预测模式选择 -->
    <view class="mode-section glass-card">
      <view class="section-title">预测模式</view>
      <view class="mode-tabs">
        <view
          v-for="mode in predictionModes"
          :key="mode.value"
          class="mode-tab"
          :class="{ active: currentMode === mode.value }"
          @click="switchMode(mode.value)"
        >
          <text class="tab-icon">{{ mode.icon }}</text>
          <text class="tab-text">{{ mode.label }}</text>
        </view>
      </view>
    </view>

    <!-- 台风选择 -->
    <view class="typhoon-section glass-card">
      <view class="section-title">选择台风</view>
      <view class="typhoon-selector">
        <picker mode="selector" :range="typhoonOptions" :value="selectedTyphoonIndex" @change="onTyphoonChange">
          <view class="picker-value">
            <text class="picker-text">{{ selectedTyphoon ? selectedTyphoon.name : '请选择台风' }}</text>
            <text class="picker-arrow">▼</text>
          </view>
        </picker>
      </view>
      <view v-if="selectedTyphoon" class="typhoon-info-mini">
        <text class="info-item">编号: {{ selectedTyphoon.typhoon_id }}</text>
        <text class="info-item">强度: {{ selectedTyphoon.intensity }}</text>
        <text :class="['status-badge', selectedTyphoon.status]">{{ selectedTyphoon.status_text }}</text>
      </view>
    </view>

    <!-- 预测参数设置 -->
    <view class="params-section glass-card">
      <view class="section-title">预测参数</view>
      
      <!-- 预测时长 -->
      <view class="param-item">
        <text class="param-label">预测时长</text>
        <view class="param-control">
          <slider
            :value="forecastHours"
            :min="12"
            :max="120"
            :step="12"
            show-value
            @change="onHoursChange"
            class="param-slider"
          />
          <text class="param-unit">小时</text>
        </view>
      </view>

      <!-- 模型选择 -->
      <view class="param-item">
        <text class="param-label">预测模型</text>
        <view class="model-options">
          <view
            v-for="model in modelOptions"
            :key="model.value"
            class="model-option"
            :class="{ active: selectedModel === model.value }"
            @click="selectModel(model.value)"
          >
            <text class="model-name">{{ model.label }}</text>
            <text class="model-desc">{{ model.desc }}</text>
          </view>
        </view>
      </view>

      <!-- 高级选项 -->
      <view class="advanced-toggle" @click="showAdvanced = !showAdvanced">
        <text class="toggle-text">高级选项</text>
        <text class="toggle-icon" :class="{ rotated: showAdvanced }">▼</text>
      </view>

      <!-- 高级设置 -->
      <view v-if="showAdvanced" class="advanced-options">
        <view class="param-item">
          <text class="param-label">集成预测</text>
          <switch :checked="useEnsemble" @change="onEnsembleChange" color="#3B82F6" />
        </view>
        <view class="param-item">
          <text class="param-label">置信度阈值</text>
          <slider :value="confidenceThreshold" :min="0.3" :max="0.9" :step="0.1" show-value @change="onConfidenceChange" class="param-slider" />
        </view>
      </view>
    </view>

    <!-- 任意起点预测参数 -->
    <view v-if="currentMode === 'arbitrary'" class="arbitrary-section glass-card">
      <view class="section-title">起点设置</view>
      <view class="input-grid">
        <view class="input-item">
          <text class="input-label">起始时间</text>
          <picker mode="date" :value="startDate" @change="onStartDateChange">
            <view class="date-picker">{{ startDate || '选择日期' }}</view>
          </picker>
        </view>
        <view class="input-item">
          <text class="input-label">起始纬度</text>
          <input type="digit" v-model="startLatitude" placeholder="20.0" class="param-input" />
        </view>
        <view class="input-item">
          <text class="input-label">起始经度</text>
          <input type="digit" v-model="startLongitude" placeholder="125.0" class="param-input" />
        </view>
        <view class="input-item">
          <text class="input-label">气压(hPa)</text>
          <input type="number" v-model="startPressure" placeholder="可选" class="param-input" />
        </view>
        <view class="input-item">
          <text class="input-label">风速(m/s)</text>
          <input type="digit" v-model="startWindSpeed" placeholder="可选" class="param-input" />
        </view>
      </view>
    </view>

    <!-- 执行预测按钮 -->
    <view class="action-section">
      <button
        class="predict-btn"
        :class="{ loading: loading }"
        :disabled="!canPredict || loading"
        @click="executePrediction"
      >
        <text v-if="!loading" class="btn-text">开始预测</text>
        <view v-else class="loading-spinner">
          <view class="spinner"></view>
          <text class="loading-text">预测中...</text>
        </view>
      </button>
    </view>

    <!-- 预测结果 -->
    <view v-if="hasResult" class="result-section glass-card">
      <view class="section-title">预测结果</view>
      
      <!-- 置信度指示器 -->
      <view class="confidence-indicator">
        <text class="indicator-label">预测置信度</text>
        <view class="confidence-bar">
          <view class="confidence-fill" :style="{ width: confidenceLevel + '%', background: confidenceColor }"></view>
        </view>
        <text class="confidence-value" :style="{ color: confidenceColor }">{{ confidenceLevel }}%</text>
      </view>

      <!-- 预测路径概览 -->
      <view class="path-overview">
        <text class="overview-title">预测路径概览</text>
        <view class="path-stats">
          <view class="path-stat">
            <text class="stat-value">{{ predictionPoints.length }}</text>
            <text class="stat-label">预测点</text>
          </view>
          <view class="path-stat">
            <text class="stat-value">{{ totalDistance }}</text>
            <text class="stat-label">总距离(km)</text>
          </view>
          <view class="path-stat">
            <text class="stat-value">{{ avgSpeed }}</text>
            <text class="stat-label">平均速度</text>
          </view>
        </view>
      </view>

      <!-- 预测路径列表 -->
      <view class="path-list">
        <view
          v-for="(point, index) in predictionPoints"
          :key="index"
          class="path-point"
        >
          <view class="point-marker" :style="{ background: getPointColor(index) }">
            <text class="point-index">{{ index + 1 }}</text>
          </view>
          <view class="point-info">
            <view class="point-header">
              <text class="point-time">{{ formatTime(point.timestamp) }}</text>
              <text class="point-hours">+{{ point.hours_from_now }}h</text>
            </view>
            <view class="point-details">
              <text class="detail-item">{{ point.latitude.toFixed(2) }}°N, {{ point.longitude.toFixed(2) }}°E</text>
              <text v-if="point.pressure" class="detail-item">{{ point.pressure }}hPa</text>
              <text v-if="point.wind_speed" class="detail-item">{{ point.wind_speed }}m/s</text>
            </view>
          </view>
          <view class="point-confidence">
            <text class="confidence-text">{{ (point.confidence * 100).toFixed(0) }}%</text>
          </view>
        </view>
      </view>

      <!-- 结果操作 -->
      <view class="result-actions">
        <view class="action-btn secondary" @click="viewOnMap">
          <text class="btn-icon">🗺️</text>
          <text class="btn-label">地图查看</text>
        </view>
        <view class="action-btn secondary" @click="shareResult">
          <text class="btn-icon">📤</text>
          <text class="btn-label">分享结果</text>
        </view>
        <view class="action-btn secondary" @click="saveResult">
          <text class="btn-icon">💾</text>
          <text class="btn-label">保存报告</text>
        </view>
      </view>
    </view>

    <!-- 预测历史 -->
    <view v-if="predictionHistory.length > 0" class="history-section glass-card">
      <view class="section-header">
        <text class="section-title">预测历史</text>
        <text class="clear-btn" @click="clearHistory">清空</text>
      </view>
      <view class="history-list">
        <view
          v-for="item in predictionHistory.slice(0, 5)"
          :key="item.id"
          class="history-item"
          @click="loadHistory(item)"
        >
          <view class="history-info">
            <text class="history-typhoon">{{ item.typhoonName || item.typhoonId }}</text>
            <text class="history-time">{{ formatDateTime(item.timestamp) }}</text>
          </view>
          <view class="history-meta">
            <text class="history-mode">{{ getModeLabel(item.type) }}</text>
            <text class="history-confidence">{{ (item.result.confidence_level || 0).toFixed(0) }}%</text>
          </view>
        </view>
      </view>
    </view>

    <!-- 错误提示 -->
    <view v-if="error" class="error-toast">
      <text class="error-text">{{ error }}</text>
      <text class="error-close" @click="clearError">✕</text>
    </view>
  </view>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { usePredictionStore } from '@/stores/prediction.js'
import { useTyphoonStore } from '@/stores/typhoon.js'

const predictionStore = usePredictionStore()
const typhoonStore = useTyphoonStore()

// 本地状态
const currentMode = ref('path')
const selectedTyphoonIndex = ref(0)
const selectedTyphoon = ref(null)
const showAdvanced = ref(false)
const useEnsemble = ref(false)
const confidenceThreshold = ref(0.5)
const startDate = ref('')
const startLatitude = ref('20.0')
const startLongitude = ref('125.0')
const startPressure = ref('')
const startWindSpeed = ref('')

// 预测模式选项
const predictionModes = [
  { value: 'path', label: '路径预测', icon: '📍' },
  { value: 'arbitrary', label: '任意起点', icon: '🎯' },
  { value: 'rolling', label: '滚动预测', icon: '🔄' },
  { value: 'virtual', label: '虚拟观测', icon: '🔮' }
]

// 模型选项
const modelOptions = [
  { value: 'lstm', label: 'LSTM', desc: '长短期记忆网络' },
  { value: 'transformer', label: 'Transformer', desc: '注意力机制模型' },
  { value: 'ensemble', label: '集成模型', desc: '多模型融合' }
]

// Store状态
const loading = computed(() => predictionStore.loading)
const error = computed(() => predictionStore.error)
const hasResult = computed(() => predictionStore.hasResult)
const predictionResult = computed(() => predictionStore.predictionResult)
const predictionHistory = computed(() => predictionStore.predictionHistory)
const forecastHours = computed(() => predictionStore.forecastHours)
const selectedModel = computed(() => predictionStore.selectedModel)

// 台风选项
const typhoonOptions = computed(() => {
  return typhoonStore.activeTyphoons.map(t => `${t.name} (${t.typhoon_id})`)
})

// 预测点数据
const predictionPoints = computed(() => {
  if (!predictionResult.value) return []
  return predictionResult.value.predicted_path || []
})

// 置信度
const confidenceLevel = computed(() => {
  return Math.round((predictionResult.value?.confidence_level || 0) * 100)
})

// 置信度颜色
const confidenceColor = computed(() => {
  const level = confidenceLevel.value
  if (level >= 80) return '#10B981'
  if (level >= 60) return '#3B82F6'
  if (level >= 40) return '#F59E0B'
  return '#EF4444'
})

// 总距离
const totalDistance = computed(() => {
  const points = predictionPoints.value
  if (points.length < 2) return 0
  let distance = 0
  for (let i = 1; i < points.length; i++) {
    distance += calculateDistance(points[i-1], points[i])
  }
  return Math.round(distance)
})

// 平均速度
const avgSpeed = computed(() => {
  const points = predictionPoints.value
  if (points.length < 2) return 0
  const speeds = points.filter(p => p.wind_speed).map(p => p.wind_speed)
  if (speeds.length === 0) return 0
  return (speeds.reduce((a, b) => a + b, 0) / speeds.length).toFixed(1)
})

// 是否可以预测
const canPredict = computed(() => {
  return selectedTyphoon.value !== null
})

// 计算两点间距离
const calculateDistance = (p1, p2) => {
  const R = 6371 // 地球半径(km)
  const dLat = (p2.latitude - p1.latitude) * Math.PI / 180
  const dLon = (p2.longitude - p1.longitude) * Math.PI / 180
  const a = Math.sin(dLat/2) * Math.sin(dLat/2) +
            Math.cos(p1.latitude * Math.PI / 180) * Math.cos(p2.latitude * Math.PI / 180) *
            Math.sin(dLon/2) * Math.sin(dLon/2)
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a))
  return R * c
}

// 切换模式
const switchMode = (mode) => {
  currentMode.value = mode
  predictionStore.clearResult()
}

// 选择台风
const onTyphoonChange = (e) => {
  selectedTyphoonIndex.value = e.detail.value
  selectedTyphoon.value = typhoonStore.activeTyphoons[e.detail.value]
}

// 选择模型
const selectModel = (model) => {
  predictionStore.setModel(model)
}

// 时长变化
const onHoursChange = (e) => {
  predictionStore.setForecastHours(e.detail.value)
}

// 集成预测切换
const onEnsembleChange = (e) => {
  useEnsemble.value = e.detail.value
}

// 置信度变化
const onConfidenceChange = (e) => {
  confidenceThreshold.value = e.detail.value
}

// 起始日期变化
const onStartDateChange = (e) => {
  startDate.value = e.detail.value
}

// 执行预测
const executePrediction = async () => {
  if (!selectedTyphoon.value) {
    uni.showToast({ title: '请先选择台风', icon: 'none' })
    return
  }

  try {
    const typhoonId = selectedTyphoon.value.typhoon_id
    
    switch (currentMode.value) {
      case 'path':
        await predictionStore.runPrediction(typhoonId, forecastHours.value, useEnsemble.value)
        break
      case 'arbitrary':
        await predictionStore.runArbitraryStartPrediction(typhoonId, {
          startTime: startDate.value,
          startLatitude: parseFloat(startLatitude.value) || 20.0,
          startLongitude: parseFloat(startLongitude.value) || 125.0,
          startPressure: startPressure.value ? parseInt(startPressure.value) : null,
          startWindSpeed: startWindSpeed.value ? parseFloat(startWindSpeed.value) : null
        })
        break
      case 'rolling':
        await predictionStore.runRollingPrediction(typhoonId, {
          initialForecastHours: forecastHours.value,
          confidenceThreshold: confidenceThreshold.value
        })
        break
      case 'virtual':
        await predictionStore.runVirtualObservationsPrediction(typhoonId)
        break
    }
    
    uni.showToast({ title: '预测完成', icon: 'success' })
  } catch (err) {
    uni.showToast({ title: '预测失败: ' + err.message, icon: 'none' })
  }
}

// 获取点颜色
const getPointColor = (index) => {
  const colors = ['#3B82F6', '#60A5FA', '#93C5FD', '#BFDBFE', '#DBEAFE']
  return colors[index % colors.length]
}

// 格式化时间
const formatTime = (timestamp) => {
  if (!timestamp) return ''
  const date = new Date(timestamp)
  return `${date.getMonth() + 1}/${date.getDate()} ${date.getHours()}:00`
}

// 格式化日期时间
const formatDateTime = (timestamp) => {
  if (!timestamp) return ''
  const date = new Date(timestamp)
  return `${date.getMonth() + 1}/${date.getDate()} ${date.getHours()}:${String(date.getMinutes()).padStart(2, '0')}`
}

// 获取模式标签
const getModeLabel = (mode) => {
  const labels = { path: '路径', arbitrary: '任意', rolling: '滚动', virtual: '虚拟' }
  return labels[mode] || mode
}

// 查看地图
const viewOnMap = () => {
  if (!predictionResult.value) return
  uni.switchTab({ url: '/pages/index/index' })
}

// 分享结果
const shareResult = () => {
  uni.showShareMenu({
    withShareTicket: true,
    menus: ['shareAppMessage', 'shareTimeline']
  })
}

// 保存结果
const saveResult = () => {
  uni.showToast({ title: '报告已保存', icon: 'success' })
}

// 加载历史
const loadHistory = (item) => {
  predictionStore.predictionResult = item.result
}

// 清空历史
const clearHistory = () => {
  uni.showModal({
    title: '确认清空',
    content: '确定要清空所有预测历史吗？',
    success: (res) => {
      if (res.confirm) {
        predictionStore.clearHistory()
      }
    }
  })
}

// 清空错误
const clearError = () => {
  predictionStore.error = null
}

onMounted(() => {
  // 加载活跃台风列表
  typhoonStore.loadActiveTyphoons()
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

.section-title {
  font-size: 30rpx;
  font-weight: 600;
  color: $text-primary;
  margin-bottom: 24rpx;
  padding-left: 20rpx;
  border-left: 6rpx solid $primary;
}

.section-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 24rpx;
  
  .section-title {
    margin-bottom: 0;
  }
  
  .clear-btn {
    font-size: 24rpx;
    color: $danger;
  }
}

// 模式选择
.mode-tabs {
  display: flex;
  flex-wrap: wrap;
  gap: 16rpx;
  
  .mode-tab {
    flex: 1;
    min-width: 140rpx;
    background: rgba(255, 255, 255, 0.05);
    border-radius: 16rpx;
    padding: 24rpx 16rpx;
    text-align: center;
    border: 2rpx solid transparent;
    transition: all 0.3s;
    
    &.active {
      background: rgba(59, 130, 246, 0.2);
      border-color: $primary;
    }
    
    .tab-icon {
      font-size: 40rpx;
      display: block;
      margin-bottom: 8rpx;
    }
    
    .tab-text {
      font-size: 24rpx;
      color: $text-secondary;
    }
    
    &.active .tab-text {
      color: $text-primary;
      font-weight: 600;
    }
  }
}

// 台风选择
.typhoon-selector {
  background: rgba(255, 255, 255, 0.05);
  border-radius: 16rpx;
  padding: 24rpx;
  margin-bottom: 20rpx;
  
  .picker-value {
    display: flex;
    justify-content: space-between;
    align-items: center;
    
    .picker-text {
      font-size: 30rpx;
      color: $text-primary;
    }
    
    .picker-arrow {
      font-size: 24rpx;
      color: $text-secondary;
    }
  }
}

.typhoon-info-mini {
  display: flex;
  flex-wrap: wrap;
  gap: 16rpx;
  align-items: center;
  
  .info-item {
    font-size: 24rpx;
    color: $text-secondary;
    background: rgba(255, 255, 255, 0.05);
    padding: 8rpx 16rpx;
    border-radius: 8rpx;
  }
  
  .status-badge {
    font-size: 22rpx;
    padding: 6rpx 16rpx;
    border-radius: 20rpx;
    
    &.active {
      background: rgba(16, 185, 129, 0.2);
      color: #10B981;
    }
    
    &.inactive {
      background: rgba(156, 163, 175, 0.2);
      color: #9CA3AF;
    }
  }
}

// 参数设置
.param-item {
  margin-bottom: 30rpx;
  
  &:last-child {
    margin-bottom: 0;
  }
  
  .param-label {
    font-size: 28rpx;
    color: $text-secondary;
    display: block;
    margin-bottom: 16rpx;
  }
  
  .param-control {
    display: flex;
    align-items: center;
    gap: 20rpx;
  }
  
  .param-slider {
    flex: 1;
  }
  
  .param-unit {
    font-size: 26rpx;
    color: $text-secondary;
    min-width: 60rpx;
  }
}

.model-options {
  display: flex;
  flex-direction: column;
  gap: 16rpx;
  
  .model-option {
    background: rgba(255, 255, 255, 0.05);
    border-radius: 16rpx;
    padding: 24rpx;
    border: 2rpx solid transparent;
    
    &.active {
      background: rgba(59, 130, 246, 0.15);
      border-color: $primary;
    }
    
    .model-name {
      font-size: 30rpx;
      font-weight: 600;
      color: $text-primary;
      display: block;
      margin-bottom: 8rpx;
    }
    
    .model-desc {
      font-size: 24rpx;
      color: $text-secondary;
    }
  }
}

.advanced-toggle {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 20rpx 0;
  border-top: 1rpx solid rgba(255, 255, 255, 0.1);
  margin-top: 20rpx;
  
  .toggle-text {
    font-size: 28rpx;
    color: $text-secondary;
  }
  
  .toggle-icon {
    font-size: 24rpx;
    color: $text-secondary;
    transition: transform 0.3s;
    
    &.rotated {
      transform: rotate(180deg);
    }
  }
}

.advanced-options {
  padding-top: 20rpx;
}

// 任意起点设置
.input-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 20rpx;
  
  .input-item {
    .input-label {
      font-size: 24rpx;
      color: $text-secondary;
      display: block;
      margin-bottom: 12rpx;
    }
    
    .param-input,
    .date-picker {
      background: rgba(255, 255, 255, 0.05);
      border-radius: 12rpx;
      padding: 20rpx;
      font-size: 28rpx;
      color: $text-primary;
      height: 80rpx;
      line-height: 80rpx;
    }
  }
}

// 执行按钮
.action-section {
  padding: 20rpx 0;
  
  .predict-btn {
    width: 100%;
    height: 100rpx;
    background: $gradient-primary;
    border-radius: 50rpx;
    display: flex;
    align-items: center;
    justify-content: center;
    border: none;
    
    &[disabled] {
      opacity: 0.5;
    }
    
    .btn-text {
      font-size: 32rpx;
      font-weight: 600;
      color: white;
    }
    
    .loading-spinner {
      display: flex;
      align-items: center;
      gap: 16rpx;
      
      .spinner {
        width: 40rpx;
        height: 40rpx;
        border: 4rpx solid rgba(255, 255, 255, 0.3);
        border-top-color: white;
        border-radius: 50%;
        animation: spin 1s linear infinite;
      }
      
      .loading-text {
        font-size: 28rpx;
        color: white;
      }
    }
  }
}

@keyframes spin {
  to { transform: rotate(360deg); }
}

// 结果区域
.confidence-indicator {
  background: rgba(255, 255, 255, 0.05);
  border-radius: 16rpx;
  padding: 30rpx;
  margin-bottom: 30rpx;
  
  .indicator-label {
    font-size: 26rpx;
    color: $text-secondary;
    display: block;
    margin-bottom: 20rpx;
  }
  
  .confidence-bar {
    height: 16rpx;
    background: rgba(255, 255, 255, 0.1);
    border-radius: 8rpx;
    overflow: hidden;
    margin-bottom: 16rpx;
    
    .confidence-fill {
      height: 100%;
      border-radius: 8rpx;
      transition: width 0.5s ease;
    }
  }
  
  .confidence-value {
    font-size: 48rpx;
    font-weight: 700;
  }
}

.path-overview {
  background: rgba(255, 255, 255, 0.05);
  border-radius: 16rpx;
  padding: 30rpx;
  margin-bottom: 30rpx;
  
  .overview-title {
    font-size: 28rpx;
    color: $text-secondary;
    display: block;
    margin-bottom: 24rpx;
  }
  
  .path-stats {
    display: flex;
    justify-content: space-around;
    
    .path-stat {
      text-align: center;
      
      .stat-value {
        font-size: 40rpx;
        font-weight: 700;
        color: $primary;
        display: block;
      }
      
      .stat-label {
        font-size: 24rpx;
        color: $text-secondary;
        margin-top: 8rpx;
      }
    }
  }
}

.path-list {
  .path-point {
    display: flex;
    align-items: flex-start;
    gap: 20rpx;
    padding: 24rpx 0;
    border-bottom: 1rpx solid rgba(255, 255, 255, 0.1);
    
    &:last-child {
      border-bottom: none;
    }
    
    .point-marker {
      width: 48rpx;
      height: 48rpx;
      border-radius: 50%;
      display: flex;
      align-items: center;
      justify-content: center;
      flex-shrink: 0;
      
      .point-index {
        font-size: 24rpx;
        font-weight: 600;
        color: white;
      }
    }
    
    .point-info {
      flex: 1;
      
      .point-header {
        display: flex;
        justify-content: space-between;
        margin-bottom: 12rpx;
        
        .point-time {
          font-size: 28rpx;
          font-weight: 600;
          color: $text-primary;
        }
        
        .point-hours {
          font-size: 24rpx;
          color: $primary;
          background: rgba(59, 130, 246, 0.2);
          padding: 4rpx 12rpx;
          border-radius: 8rpx;
        }
      }
      
      .point-details {
        display: flex;
        flex-wrap: wrap;
        gap: 16rpx;
        
        .detail-item {
          font-size: 24rpx;
          color: $text-secondary;
          background: rgba(255, 255, 255, 0.05);
          padding: 6rpx 14rpx;
          border-radius: 6rpx;
        }
      }
    }
    
    .point-confidence {
      .confidence-text {
        font-size: 26rpx;
        font-weight: 600;
        color: $success;
      }
    }
  }
}

.result-actions {
  display: flex;
  gap: 20rpx;
  margin-top: 30rpx;
  padding-top: 30rpx;
  border-top: 1rpx solid rgba(255, 255, 255, 0.1);
  
  .action-btn {
    flex: 1;
    background: rgba(255, 255, 255, 0.05);
    border-radius: 16rpx;
    padding: 24rpx;
    text-align: center;
    
    &.secondary {
      border: 1rpx solid rgba(59, 130, 246, 0.3);
    }
    
    .btn-icon {
      font-size: 40rpx;
      display: block;
      margin-bottom: 8rpx;
    }
    
    .btn-label {
      font-size: 24rpx;
      color: $text-secondary;
    }
  }
}

// 历史记录
.history-list {
  .history-item {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 24rpx 0;
    border-bottom: 1rpx solid rgba(255, 255, 255, 0.1);
    
    &:last-child {
      border-bottom: none;
    }
    
    .history-info {
      .history-typhoon {
        font-size: 30rpx;
        font-weight: 600;
        color: $text-primary;
        display: block;
        margin-bottom: 8rpx;
      }
      
      .history-time {
        font-size: 24rpx;
        color: $text-secondary;
      }
    }
    
    .history-meta {
      text-align: right;
      
      .history-mode {
        font-size: 24rpx;
        color: $primary;
        background: rgba(59, 130, 246, 0.2);
        padding: 4rpx 12rpx;
        border-radius: 8rpx;
        display: block;
        margin-bottom: 8rpx;
      }
      
      .history-confidence {
        font-size: 26rpx;
        font-weight: 600;
        color: $success;
      }
    }
  }
}

// 错误提示
.error-toast {
  position: fixed;
  bottom: 200rpx;
  left: 40rpx;
  right: 40rpx;
  background: rgba(239, 68, 68, 0.95);
  border-radius: 16rpx;
  padding: 24rpx 30rpx;
  display: flex;
  justify-content: space-between;
  align-items: center;
  z-index: 1000;
  
  .error-text {
    font-size: 28rpx;
    color: white;
    flex: 1;
  }
  
  .error-close {
    font-size: 32rpx;
    color: white;
    padding: 0 10rpx;
  }
}
</style>
