<template>
  <view class="page-container">
    <!-- 页面标题 -->
    <view class="page-header">
      <text class="page-title">图像分析</text>
      <text class="page-subtitle">AI驱动的台风卫星云图智能分析</text>
    </view>

    <!-- 上传区域 -->
    <view class="upload-section glass-card" v-if="!hasImage">
      <view class="upload-area" @click="chooseImage">
        <view class="upload-icon">
          <text class="icon-text">📤</text>
        </view>
        <text class="upload-title">点击上传卫星云图</text>
        <text class="upload-desc">支持 JPG、PNG 格式，建议分辨率 1024x1024 以上</text>
        <view class="upload-btn">
          <text class="btn-text">选择图片</text>
        </view>
      </view>
    </view>

    <!-- 图片预览和分析 -->
    <view v-if="hasImage" class="analysis-section">
      <!-- 图片预览卡片 -->
      <view class="preview-card glass-card">
        <view class="section-header">
          <text class="section-title">卫星云图</text>
          <text class="action-link" @click="resetImage">重新上传</text>
        </view>
        <image :src="imageUrl" mode="aspectFit" class="preview-image" @click="previewImage" />
        <view class="image-info">
          <text class="info-item">{{ imageInfo.name }}</text>
          <text class="info-item">{{ imageInfo.size }}</text>
          <text class="info-item">{{ imageInfo.dimensions }}</text>
        </view>
      </view>

      <!-- 分析类型选择 -->
      <view class="analysis-types glass-card">
        <view class="section-title">分析类型</view>
        <view class="type-grid">
          <view
            v-for="type in analysisTypes"
            :key="type.value"
            class="type-item"
            :class="{ active: selectedType === type.value, disabled: analyzing }"
            @click="selectAnalysisType(type.value)"
          >
            <text class="type-icon">{{ type.icon }}</text>
            <text class="type-name">{{ type.label }}</text>
            <text class="type-desc">{{ type.desc }}</text>
          </view>
        </view>
      </view>

      <!-- 执行分析按钮 -->
      <view class="action-section">
        <button
          class="analyze-btn"
          :class="{ loading: analyzing }"
          :disabled="analyzing"
          @click="startAnalysis"
        >
          <text v-if="!analyzing" class="btn-text">开始分析</text>
          <view v-else class="loading-spinner">
            <view class="spinner"></view>
            <text class="loading-text">分析中...</text>
          </view>
        </button>
      </view>

      <!-- 分析结果 -->
      <view v-if="hasResult" class="result-card glass-card">
        <view class="section-header">
          <text class="section-title">分析结果</text>
          <view class="confidence-badge" :style="{ background: confidenceBg }">
            <text class="badge-text">置信度 {{ result.confidence }}%</text>
          </view>
        </view>

        <!-- 台风识别结果 -->
        <view v-if="result.type === 'detection'" class="result-content">
          <view class="detection-summary">
            <text class="summary-title">检测到 {{ result.detections?.length || 0 }} 个台风系统</text>
          </view>
          <view class="detection-list">
            <view
              v-for="(item, index) in result.detections"
              :key="index"
              class="detection-item"
            >
              <view class="item-header">
                <text class="item-index">#{{ index + 1 }}</text>
                <text class="item-confidence">{{ (item.confidence * 100).toFixed(1) }}%</text>
              </view>
              <view class="item-details">
                <view class="detail-row">
                  <text class="detail-label">位置</text>
                  <text class="detail-value">{{ item.latitude?.toFixed(2) }}°N, {{ item.longitude?.toFixed(2) }}°E</text>
                </view>
                <view class="detail-row">
                  <text class="detail-label">中心气压</text>
                  <text class="detail-value">{{ item.pressure || '--' }} hPa</text>
                </view>
                <view class="detail-row">
                  <text class="detail-label">最大风速</text>
                  <text class="detail-value">{{ item.wind_speed || '--' }} m/s</text>
                </view>
                <view class="detail-row">
                  <text class="detail-label">台风等级</text>
                  <text :class="['level-tag', item.level]">{{ item.level_text || '未知' }}</text>
                </view>
              </view>
            </view>
          </view>
        </view>

        <!-- 强度估计结果 -->
        <view v-else-if="result.type === 'intensity'" class="result-content">
          <view class="intensity-overview">
            <view class="intensity-main">
              <text class="intensity-value">{{ result.intensity?.category || '--' }}</text>
              <text class="intensity-label">台风等级</text>
            </view>
            <view class="intensity-stats">
              <view class="stat-item">
                <text class="stat-value">{{ result.intensity?.pressure || '--' }}</text>
                <text class="stat-label">中心气压(hPa)</text>
              </view>
              <view class="stat-item">
                <text class="stat-value">{{ result.intensity?.wind_speed || '--' }}</text>
                <text class="stat-label">最大风速(m/s)</text>
              </view>
              <view class="stat-item">
                <text class="stat-value">{{ result.intensity?.wind_radius || '--' }}</text>
                <text class="stat-label">风圈半径(km)</text>
              </view>
            </view>
          </view>
          <view class="intensity-chart">
            <text class="chart-title">强度变化趋势</text>
            <view class="chart-placeholder">
              <text class="placeholder-text">📊 强度趋势图表</text>
            </view>
          </view>
        </view>

        <!-- 路径预测结果 -->
        <view v-else-if="result.type === 'path'" class="result-content">
          <view class="path-summary">
            <text class="summary-text">预测未来 {{ result.forecast_hours || 48 }} 小时路径</text>
          </view>
          <view class="path-timeline">
            <view
              v-for="(point, index) in result.path_points"
              :key="index"
              class="timeline-item"
            >
              <view class="timeline-marker" :style="{ background: getTimelineColor(index) }">
                <text class="marker-text">{{ index + 1 }}</text>
              </view>
              <view class="timeline-content">
                <view class="timeline-header">
                  <text class="timeline-time">+{{ point.hours }}h</text>
                  <text class="timeline-confidence">{{ (point.confidence * 100).toFixed(0) }}%</text>
                </view>
                <view class="timeline-details">
                  <text class="detail-text">{{ point.latitude?.toFixed(2) }}°N, {{ point.longitude?.toFixed(2) }}°E</text>
                  <text v-if="point.pressure" class="detail-text">{{ point.pressure }} hPa</text>
                </view>
              </view>
            </view>
          </view>
        </view>

        <!-- 云图分割结果 -->
        <view v-else-if="result.type === 'segmentation'" class="result-content">
          <view class="segmentation-preview">
            <text class="preview-label">分割结果预览</text>
            <view class="segmentation-image">
              <image v-if="result.segmentation_url" :src="result.segmentation_url" mode="aspectFit" class="result-image" />
              <view v-else class="segmentation-placeholder">
                <text class="placeholder-text">🎨 分割可视化</text>
              </view>
            </view>
          </view>
          <view class="segmentation-legend">
            <text class="legend-title">图例说明</text>
            <view class="legend-items">
              <view class="legend-item">
                <view class="legend-color" style="background: #EF4444;"></view>
                <text class="legend-text">台风眼</text>
              </view>
              <view class="legend-item">
                <view class="legend-color" style="background: #F59E0B;"></view>
                <text class="legend-text"> eyewall (眼壁)</text>
              </view>
              <view class="legend-item">
                <view class="legend-color" style="background: #3B82F6;"></view>
                <text class="legend-text">螺旋云带</text>
              </view>
              <view class="legend-item">
                <view class="legend-color" style="background: #10B981;"></view>
                <text class="legend-text">外围云系</text>
              </view>
            </view>
          </view>
        </view>

        <!-- 分析建议 -->
        <view class="analysis-advice">
          <text class="advice-title">💡 分析建议</text>
          <text class="advice-content">{{ result.advice || '根据当前云图分析，建议密切关注台风发展动态，及时采取防范措施。' }}</text>
        </view>

        <!-- 结果操作 -->
        <view class="result-actions">
          <view class="action-btn" @click="saveResult">
            <text class="btn-icon">💾</text>
            <text class="btn-label">保存结果</text>
          </view>
          <view class="action-btn" @click="shareResult">
            <text class="btn-icon">📤</text>
            <text class="btn-label">分享</text>
          </view>
          <view class="action-btn" @click="exportReport">
            <text class="btn-icon">📄</text>
            <text class="btn-label">导出报告</text>
          </view>
        </view>
      </view>
    </view>

    <!-- 历史分析记录 -->
    <view v-if="analysisHistory.length > 0" class="history-section glass-card">
      <view class="section-header">
        <text class="section-title">历史分析</text>
        <text class="clear-btn" @click="clearHistory">清空</text>
      </view>
      <view class="history-list">
        <view
          v-for="item in analysisHistory.slice(0, 5)"
          :key="item.id"
          class="history-item"
          @click="loadHistory(item)"
        >
          <image :src="item.thumbnail" mode="aspectFill" class="history-thumb" />
          <view class="history-info">
            <text class="history-type">{{ getTypeLabel(item.type) }}</text>
            <text class="history-time">{{ formatTime(item.timestamp) }}</text>
          </view>
          <view class="history-confidence">
            <text class="confidence-text">{{ item.confidence }}%</text>
          </view>
        </view>
      </view>
    </view>

    <!-- 功能说明 -->
    <view v-if="!hasImage" class="info-section glass-card">
      <view class="section-title">功能说明</view>
      <view class="info-list">
        <view class="info-item">
          <text class="info-icon">🔍</text>
          <view class="info-content">
            <text class="info-title">台风检测</text>
            <text class="info-desc">自动识别卫星云图中的台风系统，标注位置和边界</text>
          </view>
        </view>
        <view class="info-item">
          <text class="info-icon">📊</text>
          <view class="info-content">
            <text class="info-title">强度估计</text>
            <text class="info-desc">基于云图特征分析台风强度等级和中心气压</text>
          </view>
        </view>
        <view class="info-item">
          <text class="info-icon">🛤️</text>
          <view class="info-content">
            <text class="info-title">路径预测</text>
            <text class="info-desc">结合历史数据和云图特征预测台风移动路径</text>
          </view>
        </view>
        <view class="info-item">
          <text class="info-icon">🎨</text>
          <view class="info-content">
            <text class="info-title">云图分割</text>
            <text class="info-desc">对云图进行像素级分割，识别不同云系结构</text>
          </view>
        </view>
      </view>
    </view>
  </view>
</template>

<script setup>
import { ref, computed } from 'vue'

// 本地状态
const imageUrl = ref('')
const imageInfo = ref({ name: '', size: '', dimensions: '' })
const selectedType = ref('detection')
const analyzing = ref(false)
const result = ref(null)
const analysisHistory = ref([])

// 分析类型选项
const analysisTypes = [
  { value: 'detection', label: '台风检测', icon: '🔍', desc: '识别台风位置和边界' },
  { value: 'intensity', label: '强度估计', icon: '📊', desc: '分析台风强度等级' },
  { value: 'path', label: '路径预测', icon: '🛤️', desc: '预测台风移动路径' },
  { value: 'segmentation', label: '云图分割', icon: '🎨', desc: '像素级云系分割' }
]

// 计算属性
const hasImage = computed(() => !!imageUrl.value)
const hasResult = computed(() => !!result.value)

const confidenceBg = computed(() => {
  const c = result.value?.confidence || 0
  if (c >= 80) return 'rgba(16, 185, 129, 0.3)'
  if (c >= 60) return 'rgba(59, 130, 246, 0.3)'
  if (c >= 40) return 'rgba(245, 158, 11, 0.3)'
  return 'rgba(239, 68, 68, 0.3)'
})

// 选择图片
const chooseImage = () => {
  uni.chooseImage({
    count: 1,
    sizeType: ['compressed'],
    sourceType: ['album', 'camera'],
    success: (res) => {
      const tempFilePath = res.tempFilePaths[0]
      imageUrl.value = tempFilePath
      
      // 获取图片信息
      uni.getImageInfo({
        src: tempFilePath,
        success: (info) => {
          imageInfo.value = {
            name: tempFilePath.split('/').pop() || 'image.jpg',
            size: '待计算',
            dimensions: `${info.width} x ${info.height}`
          }
        }
      })
      
      // 获取文件大小
      uni.getFileInfo({
        filePath: tempFilePath,
        success: (fileInfo) => {
          const size = fileInfo.size / 1024
          imageInfo.value.size = size > 1024 
            ? (size / 1024).toFixed(2) + ' MB'
            : size.toFixed(2) + ' KB'
        }
      })
    }
  })
}

// 预览图片
const previewImage = () => {
  uni.previewImage({
    urls: [imageUrl.value],
    current: imageUrl.value
  })
}

// 重置图片
const resetImage = () => {
  uni.showModal({
    title: '确认重新上传',
    content: '重新上传将清除当前分析结果',
    success: (res) => {
      if (res.confirm) {
        imageUrl.value = ''
        imageInfo.value = { name: '', size: '', dimensions: '' }
        result.value = null
      }
    }
  })
}

// 选择分析类型
const selectAnalysisType = (type) => {
  if (analyzing.value) return
  selectedType.value = type
}

// 开始分析
const startAnalysis = async () => {
  if (!imageUrl.value) {
    uni.showToast({ title: '请先上传图片', icon: 'none' })
    return
  }
  
  analyzing.value = true
  
  // 模拟分析过程
  setTimeout(() => {
    // 生成模拟结果
    result.value = generateMockResult(selectedType.value)
    analyzing.value = false
    
    // 添加到历史记录
    analysisHistory.value.unshift({
      id: Date.now(),
      type: selectedType.value,
      thumbnail: imageUrl.value,
      confidence: result.value.confidence,
      timestamp: new Date().toISOString(),
      result: result.value
    })
    
    uni.showToast({ title: '分析完成', icon: 'success' })
  }, 2000)
}

// 生成模拟结果
const generateMockResult = (type) => {
  const baseResult = {
    type,
    confidence: Math.floor(Math.random() * 30) + 70,
    advice: '根据云图分析结果，建议密切关注台风发展趋势，及时发布预警信息。'
  }
  
  switch (type) {
    case 'detection':
      return {
        ...baseResult,
        detections: [
          {
            confidence: 0.95,
            latitude: 22.5,
            longitude: 125.3,
            pressure: 965,
            wind_speed: 45,
            level: 'strong',
            level_text: '强台风'
          }
        ]
      }
    case 'intensity':
      return {
        ...baseResult,
        intensity: {
          category: '强台风',
          pressure: 965,
          wind_speed: 45,
          wind_radius: 180
        }
      }
    case 'path':
      return {
        ...baseResult,
        forecast_hours: 48,
        path_points: [
          { hours: 6, latitude: 22.8, longitude: 125.5, confidence: 0.95 },
          { hours: 12, latitude: 23.2, longitude: 125.8, confidence: 0.92 },
          { hours: 24, latitude: 24.0, longitude: 126.2, confidence: 0.85 },
          { hours: 36, latitude: 25.1, longitude: 126.8, confidence: 0.78 },
          { hours: 48, latitude: 26.3, longitude: 127.5, confidence: 0.70 }
        ]
      }
    case 'segmentation':
      return {
        ...baseResult,
        segmentation_url: ''
      }
    default:
      return baseResult
  }
}

// 获取时间线颜色
const getTimelineColor = (index) => {
  const colors = ['#3B82F6', '#60A5FA', '#93C5FD', '#BFDBFE', '#DBEAFE']
  return colors[index % colors.length]
}

// 获取类型标签
const getTypeLabel = (type) => {
  const labels = {
    detection: '台风检测',
    intensity: '强度估计',
    path: '路径预测',
    segmentation: '云图分割'
  }
  return labels[type] || type
}

// 格式化时间
const formatTime = (timestamp) => {
  if (!timestamp) return ''
  const date = new Date(timestamp)
  return `${date.getMonth() + 1}/${date.getDate()} ${date.getHours()}:${String(date.getMinutes()).padStart(2, '0')}`
}

// 保存结果
const saveResult = () => {
  uni.showToast({ title: '结果已保存', icon: 'success' })
}

// 分享结果
const shareResult = () => {
  uni.showShareMenu({
    withShareTicket: true,
    menus: ['shareAppMessage', 'shareTimeline']
  })
}

// 导出报告
const exportReport = () => {
  uni.showToast({ title: '报告导出中...', icon: 'loading' })
  setTimeout(() => {
    uni.showToast({ title: '报告已导出', icon: 'success' })
  }, 1500)
}

// 加载历史
const loadHistory = (item) => {
  result.value = item.result
  uni.showToast({ title: '已加载历史分析', icon: 'none' })
}

// 清空历史
const clearHistory = () => {
  uni.showModal({
    title: '确认清空',
    content: '确定要清空所有历史分析记录吗？',
    success: (res) => {
      if (res.confirm) {
        analysisHistory.value = []
      }
    }
  })
}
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

.section-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 24rpx;
  
  .section-title {
    font-size: 30rpx;
    font-weight: 600;
    color: $text-primary;
    padding-left: 20rpx;
    border-left: 6rpx solid $primary;
  }
  
  .action-link {
    font-size: 26rpx;
    color: $primary;
  }
  
  .clear-btn {
    font-size: 24rpx;
    color: $danger;
  }
  
  .confidence-badge {
    padding: 8rpx 20rpx;
    border-radius: 20rpx;
    
    .badge-text {
      font-size: 24rpx;
      font-weight: 600;
      color: $text-primary;
    }
  }
}

// 上传区域
.upload-area {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 80rpx 40rpx;
  border: 2rpx dashed rgba(59, 130, 246, 0.5);
  border-radius: 20rpx;
  background: rgba(59, 130, 246, 0.05);
  
  .upload-icon {
    width: 120rpx;
    height: 120rpx;
    background: rgba(59, 130, 246, 0.2);
    border-radius: 50%;
    display: flex;
    align-items: center;
    justify-content: center;
    margin-bottom: 30rpx;
    
    .icon-text {
      font-size: 60rpx;
    }
  }
  
  .upload-title {
    font-size: 32rpx;
    font-weight: 600;
    color: $text-primary;
    margin-bottom: 16rpx;
  }
  
  .upload-desc {
    font-size: 24rpx;
    color: $text-secondary;
    margin-bottom: 40rpx;
    text-align: center;
  }
  
  .upload-btn {
    background: $gradient-primary;
    padding: 24rpx 60rpx;
    border-radius: 40rpx;
    
    .btn-text {
      font-size: 30rpx;
      font-weight: 600;
      color: white;
    }
  }
}

// 图片预览
.preview-image {
  width: 100%;
  height: 400rpx;
  border-radius: 16rpx;
  margin-bottom: 20rpx;
}

.image-info {
  display: flex;
  flex-wrap: wrap;
  gap: 16rpx;
  
  .info-item {
    font-size: 24rpx;
    color: $text-secondary;
    background: rgba(255, 255, 255, 0.05);
    padding: 8rpx 16rpx;
    border-radius: 8rpx;
  }
}

// 分析类型选择
.type-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 20rpx;
  
  .type-item {
    background: rgba(255, 255, 255, 0.05);
    border-radius: 16rpx;
    padding: 30rpx;
    text-align: center;
    border: 2rpx solid transparent;
    transition: all 0.3s;
    
    &.active {
      background: rgba(59, 130, 246, 0.15);
      border-color: $primary;
    }
    
    &.disabled {
      opacity: 0.5;
    }
    
    .type-icon {
      font-size: 48rpx;
      display: block;
      margin-bottom: 12rpx;
    }
    
    .type-name {
      font-size: 28rpx;
      font-weight: 600;
      color: $text-primary;
      display: block;
      margin-bottom: 8rpx;
    }
    
    .type-desc {
      font-size: 22rpx;
      color: $text-secondary;
    }
  }
}

// 执行按钮
.action-section {
  padding: 20rpx 0;
  
  .analyze-btn {
    width: 100%;
    height: 100rpx;
    background: $gradient-primary;
    border-radius: 50rpx;
    display: flex;
    align-items: center;
    justify-content: center;
    border: none;
    
    &[disabled] {
      opacity: 0.7;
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

// 分析结果
.result-content {
  margin-top: 20rpx;
}

// 台风检测结果
.detection-summary {
  background: rgba(59, 130, 246, 0.1);
  border-radius: 16rpx;
  padding: 24rpx;
  margin-bottom: 24rpx;
  
  .summary-title {
    font-size: 28rpx;
    font-weight: 600;
    color: $primary;
  }
}

.detection-list {
  .detection-item {
    background: rgba(255, 255, 255, 0.05);
    border-radius: 16rpx;
    padding: 24rpx;
    margin-bottom: 16rpx;
    
    .item-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 20rpx;
      
      .item-index {
        font-size: 28rpx;
        font-weight: 700;
        color: $primary;
      }
      
      .item-confidence {
        font-size: 26rpx;
        font-weight: 600;
        color: $success;
      }
    }
    
    .item-details {
      .detail-row {
        display: flex;
        justify-content: space-between;
        align-items: center;
        padding: 12rpx 0;
        border-bottom: 1rpx solid rgba(255, 255, 255, 0.1);
        
        &:last-child {
          border-bottom: none;
        }
        
        .detail-label {
          font-size: 26rpx;
          color: $text-secondary;
        }
        
        .detail-value {
          font-size: 26rpx;
          color: $text-primary;
        }
        
        .level-tag {
          font-size: 24rpx;
          padding: 6rpx 16rpx;
          border-radius: 8rpx;
          
          &.strong {
            background: rgba(239, 68, 68, 0.2);
            color: #EF4444;
          }
          
          &.medium {
            background: rgba(245, 158, 11, 0.2);
            color: #F59E0B;
          }
          
          &.weak {
            background: rgba(16, 185, 129, 0.2);
            color: #10B981;
          }
        }
      }
    }
  }
}

// 强度估计结果
.intensity-overview {
  display: flex;
  gap: 20rpx;
  margin-bottom: 30rpx;
  
  .intensity-main {
    background: rgba(59, 130, 246, 0.15);
    border-radius: 16rpx;
    padding: 30rpx;
    text-align: center;
    min-width: 180rpx;
    
    .intensity-value {
      font-size: 40rpx;
      font-weight: 700;
      color: $primary;
      display: block;
      margin-bottom: 8rpx;
    }
    
    .intensity-label {
      font-size: 24rpx;
      color: $text-secondary;
    }
  }
  
  .intensity-stats {
    flex: 1;
    display: flex;
    flex-direction: column;
    gap: 12rpx;
    
    .stat-item {
      background: rgba(255, 255, 255, 0.05);
      border-radius: 12rpx;
      padding: 16rpx 20rpx;
      display: flex;
      justify-content: space-between;
      align-items: center;
      
      .stat-value {
        font-size: 30rpx;
        font-weight: 600;
        color: $text-primary;
      }
      
      .stat-label {
        font-size: 24rpx;
        color: $text-secondary;
      }
    }
  }
}

.intensity-chart {
  background: rgba(255, 255, 255, 0.05);
  border-radius: 16rpx;
  padding: 24rpx;
  
  .chart-title {
    font-size: 26rpx;
    color: $text-secondary;
    display: block;
    margin-bottom: 20rpx;
  }
  
  .chart-placeholder {
    height: 200rpx;
    background: rgba(59, 130, 246, 0.1);
    border-radius: 12rpx;
    display: flex;
    align-items: center;
    justify-content: center;
    
    .placeholder-text {
      font-size: 28rpx;
      color: $primary;
    }
  }
}

// 路径预测结果
.path-summary {
  background: rgba(59, 130, 246, 0.1);
  border-radius: 16rpx;
  padding: 20rpx 24rpx;
  margin-bottom: 24rpx;
  
  .summary-text {
    font-size: 26rpx;
    color: $primary;
  }
}

.path-timeline {
  .timeline-item {
    display: flex;
    gap: 20rpx;
    padding: 20rpx 0;
    border-bottom: 1rpx solid rgba(255, 255, 255, 0.1);
    
    &:last-child {
      border-bottom: none;
    }
    
    .timeline-marker {
      width: 48rpx;
      height: 48rpx;
      border-radius: 50%;
      display: flex;
      align-items: center;
      justify-content: center;
      flex-shrink: 0;
      
      .marker-text {
        font-size: 24rpx;
        font-weight: 600;
        color: white;
      }
    }
    
    .timeline-content {
      flex: 1;
      
      .timeline-header {
        display: flex;
        justify-content: space-between;
        margin-bottom: 8rpx;
        
        .timeline-time {
          font-size: 28rpx;
          font-weight: 600;
          color: $text-primary;
        }
        
        .timeline-confidence {
          font-size: 24rpx;
          color: $success;
        }
      }
      
      .timeline-details {
        display: flex;
        gap: 20rpx;
        
        .detail-text {
          font-size: 24rpx;
          color: $text-secondary;
        }
      }
    }
  }
}

// 云图分割结果
.segmentation-preview {
  margin-bottom: 24rpx;
  
  .preview-label {
    font-size: 26rpx;
    color: $text-secondary;
    display: block;
    margin-bottom: 16rpx;
  }
  
  .segmentation-image,
  .segmentation-placeholder {
    height: 400rpx;
    background: rgba(255, 255, 255, 0.05);
    border-radius: 16rpx;
    display: flex;
    align-items: center;
    justify-content: center;
    overflow: hidden;
    
    .result-image {
      width: 100%;
      height: 100%;
    }
    
    .placeholder-text {
      font-size: 32rpx;
      color: $primary;
    }
  }
}

.segmentation-legend {
  background: rgba(255, 255, 255, 0.05);
  border-radius: 16rpx;
  padding: 24rpx;
  
  .legend-title {
    font-size: 26rpx;
    color: $text-secondary;
    display: block;
    margin-bottom: 20rpx;
  }
  
  .legend-items {
    display: grid;
    grid-template-columns: repeat(2, 1fr);
    gap: 16rpx;
    
    .legend-item {
      display: flex;
      align-items: center;
      gap: 12rpx;
      
      .legend-color {
        width: 24rpx;
        height: 24rpx;
        border-radius: 4rpx;
      }
      
      .legend-text {
        font-size: 24rpx;
        color: $text-secondary;
      }
    }
  }
}

// 分析建议
.analysis-advice {
  background: rgba(245, 158, 11, 0.1);
  border-radius: 16rpx;
  padding: 24rpx;
  margin-top: 30rpx;
  
  .advice-title {
    font-size: 28rpx;
    font-weight: 600;
    color: #F59E0B;
    display: block;
    margin-bottom: 12rpx;
  }
  
  .advice-content {
    font-size: 26rpx;
    color: $text-secondary;
    line-height: 1.6;
  }
}

// 结果操作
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
    border: 1rpx solid rgba(59, 130, 246, 0.3);
    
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
    align-items: center;
    gap: 20rpx;
    padding: 20rpx 0;
    border-bottom: 1rpx solid rgba(255, 255, 255, 0.1);
    
    &:last-child {
      border-bottom: none;
    }
    
    .history-thumb {
      width: 100rpx;
      height: 100rpx;
      border-radius: 12rpx;
      background: rgba(255, 255, 255, 0.1);
    }
    
    .history-info {
      flex: 1;
      
      .history-type {
        font-size: 28rpx;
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
    
    .history-confidence {
      .confidence-text {
        font-size: 28rpx;
        font-weight: 600;
        color: $success;
      }
    }
  }
}

// 功能说明
.info-list {
  .info-item {
    display: flex;
    gap: 20rpx;
    padding: 24rpx 0;
    border-bottom: 1rpx solid rgba(255, 255, 255, 0.1);
    
    &:last-child {
      border-bottom: none;
    }
    
    .info-icon {
      font-size: 40rpx;
      width: 60rpx;
      text-align: center;
    }
    
    .info-content {
      flex: 1;
      
      .info-title {
        font-size: 28rpx;
        font-weight: 600;
        color: $text-primary;
        display: block;
        margin-bottom: 8rpx;
      }
      
      .info-desc {
        font-size: 24rpx;
        color: $text-secondary;
        line-height: 1.5;
      }
    }
  }
}
</style>
