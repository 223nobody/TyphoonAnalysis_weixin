<template>
  <view class="page-container">
    <!-- 页面标题 -->
    <view class="page-header">
      <text class="page-title">AI助手</text>
      <text class="page-subtitle">智能台风咨询与问答</text>
    </view>

    <!-- 会话列表侧边栏触发按钮 -->
    <view class="sidebar-trigger" @click="showSidebar = true">
      <text class="trigger-icon">☰</text>
    </view>

    <!-- 会话列表侧边栏 -->
    <view class="sidebar-mask" v-if="showSidebar" @click="showSidebar = false"></view>
    <view class="sidebar" :class="{ show: showSidebar }">
      <view class="sidebar-header">
        <text class="sidebar-title">会话列表</text>
        <text class="close-btn" @click="showSidebar = false">✕</text>
      </view>
      <scroll-view class="session-list" scroll-y>
        <view class="new-session-btn" @click="createNewSession">
          <text class="btn-icon">+</text>
          <text class="btn-text">新建会话</text>
        </view>
        <view
          v-for="session in sessions"
          :key="session.session_id"
          class="session-item"
          :class="{ active: currentSessionId === session.session_id }"
          @click="switchSession(session.session_id)"
        >
          <text class="session-name">{{ session.first_question || '新对话' }}</text>
          <text class="session-time">{{ formatTime(session.created_at) }}</text>
          <view class="delete-btn" @click.stop="deleteSession(session.session_id)">
            <text class="delete-icon">🗑️</text>
          </view>
        </view>
      </scroll-view>
    </view>

    <!-- 消息列表 -->
    <scroll-view
      class="message-list"
      scroll-y
      :scroll-top="scrollTop"
      @scrolltolower="onScrollToLower"
    >
      <!-- 欢迎消息 -->
      <view v-if="!hasMessages" class="welcome-section">
        <view class="welcome-card glass-card">
          <text class="welcome-icon">🌪️</text>
          <text class="welcome-title">我是您的台风AI助手</text>
          <text class="welcome-desc">我可以帮您解答关于台风的各种问题，包括台风知识、历史数据查询、预警信息等。</text>
        </view>

        <!-- 热门问题 -->
        <view class="hot-questions glass-card">
          <text class="section-title">热门问题</text>
          <view class="question-list">
            <view
              v-for="(question, index) in popularQuestions"
              :key="index"
              class="question-item"
              @click="sendQuickQuestion(question)"
            >
              <text class="question-icon">💬</text>
              <text class="question-text">{{ question }}</text>
            </view>
          </view>
        </view>

        <!-- 功能介绍 -->
        <view class="features-section glass-card">
          <text class="section-title">我可以帮您</text>
          <view class="feature-grid">
            <view class="feature-item">
              <text class="feature-icon">📚</text>
              <text class="feature-name">台风知识</text>
            </view>
            <view class="feature-item">
              <text class="feature-icon">📊</text>
              <text class="feature-name">数据分析</text>
            </view>
            <view class="feature-item">
              <text class="feature-icon">⚠️</text>
              <text class="feature-name">预警解读</text>
            </view>
            <view class="feature-item">
              <text class="feature-icon">🛡️</text>
              <text class="feature-name">防御建议</text>
            </view>
          </view>
        </view>
      </view>

      <!-- 消息气泡 -->
      <view v-else class="messages-container">
        <view
          v-for="message in messages"
          :key="message.key"
          class="message-item"
          :class="message.role"
        >
          <view class="message-avatar">
            <text class="avatar-icon">{{ message.role === 'user' ? '👤' : '🤖' }}</text>
          </view>
          <view class="message-content">
            <view class="message-bubble">
              <text v-if="message.role === 'user'" class="message-text">{{ message.content }}</text>
              <rich-text v-else class="message-text" :nodes="formatMessage(message.content)"></rich-text>
            </view>
            <text class="message-time">{{ formatTime(message.timestamp) }}</text>
          </view>
        </view>

        <!-- 输入中提示 -->
        <view v-if="isTyping" class="message-item assistant typing">
          <view class="message-avatar">
            <text class="avatar-icon">🤖</text>
          </view>
          <view class="message-content">
            <view class="message-bubble typing-bubble">
              <view class="typing-indicator">
                <view class="dot"></view>
                <view class="dot"></view>
                <view class="dot"></view>
              </view>
            </view>
          </view>
        </view>
      </view>
    </scroll-view>

    <!-- 输入区域 -->
    <view class="input-section">
      <view class="input-toolbar">
        <view class="tool-btn" @click="showModelSelector = true">
          <text class="tool-icon">⚙️</text>
          <text class="tool-text">{{ currentModelLabel }}</text>
        </view>
        <view class="tool-btn" @click="deepThinking = !deepThinking">
          <text class="tool-icon">🧠</text>
          <text class="tool-text" :class="{ active: deepThinking }">深度思考</text>
        </view>
        <view class="tool-btn" @click="clearChat">
          <text class="tool-icon">🗑️</text>
          <text class="tool-text">清空</text>
        </view>
      </view>

      <view class="input-box">
        <textarea
          v-model="inputMessage"
          class="message-input"
          placeholder="请输入您的问题..."
          :maxlength="500"
          auto-height
          @confirm="sendMessage"
        />
        <view
          class="send-btn"
          :class="{ disabled: !inputMessage.trim() || loading }"
          @click="sendMessage"
        >
          <text class="send-icon">➤</text>
        </view>
      </view>
    </view>

    <!-- 模型选择弹窗 -->
    <view class="model-popup" v-if="showModelSelector">
      <view class="popup-mask" @click="showModelSelector = false"></view>
      <view class="popup-content">
        <view class="popup-header">
          <text class="popup-title">选择模型</text>
          <text class="close-btn" @click="showModelSelector = false">✕</text>
        </view>
        <view class="model-list">
          <view
            v-for="model in modelOptions"
            :key="model.value"
            class="model-item"
            :class="{ active: selectedModel === model.value }"
            @click="selectModel(model.value)"
          >
            <view class="model-info">
              <text class="model-name">{{ model.label }}</text>
              <text class="model-desc">{{ model.desc }}</text>
            </view>
            <text v-if="selectedModel === model.value" class="check-icon">✓</text>
          </view>
        </view>
      </view>
    </view>
  </view>
</template>

<script setup>
import { ref, computed, nextTick, onMounted } from 'vue'
import { useAIStore } from '@/stores/ai.js'

const aiStore = useAIStore()

// 本地状态
const inputMessage = ref('')
const showSidebar = ref(false)
const showModelSelector = ref(false)
const deepThinking = ref(false)
const scrollTop = ref(0)

// 模型选项
const modelOptions = [
  { value: 'deepseek', label: 'DeepSeek', desc: '深度求索大模型，适合复杂问题' },
  { value: 'gpt4', label: 'GPT-4', desc: 'OpenAI大模型，通用能力强' },
  { value: 'claude', label: 'Claude', desc: 'Anthropic大模型，擅长长文本' },
  { value: 'local', label: '本地模型', desc: '轻量级本地部署模型' }
]

// Store状态
const sessions = computed(() => aiStore.sessions)
const currentSessionId = computed(() => aiStore.currentSessionId)
const messages = computed(() => aiStore.messages)
const loading = computed(() => aiStore.loading)
const isTyping = computed(() => aiStore.isTyping)
const hasMessages = computed(() => aiStore.hasMessages)
const popularQuestions = computed(() => aiStore.popularQuestions)
const selectedModel = computed(() => 'deepseek') // 默认模型

// 当前模型标签
const currentModelLabel = computed(() => {
  const model = modelOptions.find(m => m.value === selectedModel.value)
  return model?.label || 'DeepSeek'
})

// 格式化消息内容（处理Markdown样式）
const formatMessage = (content) => {
  if (!content) return ''
  
  // 简单的Markdown转HTML处理
  let formatted = content
    .replace(/\*\*(.*?)\*\*/g, '<strong style="color: #3B82F6;">$1</strong>')
    .replace(/\*(.*?)\*/g, '<em>$1</em>')
    .replace(/`(.*?)`/g, '<code style="background: rgba(59,130,246,0.2); padding: 2rpx 8rpx; border-radius: 4rpx; color: #60A5FA;">$1</code>')
    .replace(/\n/g, '<br>')
  
  return formatted
}

// 格式化时间
const formatTime = (timestamp) => {
  if (!timestamp) return ''
  const date = new Date(timestamp)
  const now = new Date()
  const diff = now - date
  
  // 小于1小时显示分钟
  if (diff < 3600000) {
    const minutes = Math.floor(diff / 60000)
    return minutes < 1 ? '刚刚' : `${minutes}分钟前`
  }
  // 小于24小时显示小时
  if (diff < 86400000) {
    return `${Math.floor(diff / 3600000)}小时前`
  }
  // 显示日期
  return `${date.getMonth() + 1}/${date.getDate()} ${date.getHours()}:${String(date.getMinutes()).padStart(2, '0')}`
}

// 创建新会话
const createNewSession = async () => {
  try {
    await aiStore.createNewSession()
    showSidebar.value = false
    uni.showToast({ title: '新会话已创建', icon: 'success' })
  } catch (err) {
    uni.showToast({ title: '创建失败', icon: 'none' })
  }
}

// 切换会话
const switchSession = async (sessionId) => {
  try {
    await aiStore.switchSession(sessionId)
    showSidebar.value = false
    scrollToBottom()
  } catch (err) {
    uni.showToast({ title: '切换失败', icon: 'none' })
  }
}

// 删除会话
const deleteSession = async (sessionId) => {
  uni.showModal({
    title: '确认删除',
    content: '确定要删除这个会话吗？',
    success: async (res) => {
      if (res.confirm) {
        try {
          await aiStore.removeSession(sessionId)
          uni.showToast({ title: '已删除', icon: 'success' })
        } catch (err) {
          uni.showToast({ title: '删除失败', icon: 'none' })
        }
      }
    }
  })
}

// 发送消息
const sendMessage = async () => {
  const message = inputMessage.value.trim()
  if (!message || loading.value) return

  inputMessage.value = ''
  
  try {
    await aiStore.sendMessage(message, selectedModel.value, deepThinking.value)
    scrollToBottom()
  } catch (err) {
    uni.showToast({ title: '发送失败', icon: 'none' })
  }
}

// 发送快捷问题
const sendQuickQuestion = (question) => {
  inputMessage.value = question
  sendMessage()
}

// 选择模型
const selectModel = (model) => {
  selectedModel.value = model
  showModelSelector.value = false
  uni.showToast({ title: `已切换到${modelOptions.find(m => m.value === model)?.label}`, icon: 'none' })
}

// 清空对话
const clearChat = () => {
  if (!hasMessages.value) return
  
  uni.showModal({
    title: '确认清空',
    content: '确定要清空当前对话吗？',
    success: (res) => {
      if (res.confirm) {
        aiStore.clearMessages()
        uni.showToast({ title: '已清空', icon: 'success' })
      }
    }
  })
}

// 滚动到底部
const scrollToBottom = () => {
  nextTick(() => {
    scrollTop.value = messages.value.length * 1000
  })
}

// 滚动到底部事件
const onScrollToLower = () => {
  // 可以在这里实现加载更多历史消息
}

onMounted(() => {
  // 加载会话列表和热门问题
  aiStore.loadSessions()
  aiStore.loadPopularQuestions()
})
</script>

<style lang="scss">
@import '@/styles/glass-theme.scss';

.page-container {
  height: 100vh;
  display: flex;
  flex-direction: column;
  background: $gradient-dark;
}

.page-header {
  text-align: center;
  padding: 30rpx 20rpx 20rpx;
  flex-shrink: 0;
  
  .page-title {
    font-size: 40rpx;
    font-weight: 700;
    color: $text-primary;
    display: block;
    margin-bottom: 8rpx;
  }
  
  .page-subtitle {
    font-size: 24rpx;
    color: $text-secondary;
  }
}

// 侧边栏触发按钮
.sidebar-trigger {
  position: absolute;
  top: 30rpx;
  left: 30rpx;
  width: 70rpx;
  height: 70rpx;
  background: $glass-bg;
  backdrop-filter: blur(20rpx);
  border-radius: 16rpx;
  border: 1rpx solid $glass-border;
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 10;
  
  .trigger-icon {
    font-size: 36rpx;
    color: $text-primary;
  }
}

// 侧边栏遮罩
.sidebar-mask {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.5);
  z-index: 100;
}

// 侧边栏
.sidebar {
  position: fixed;
  top: 0;
  left: 0;
  bottom: 0;
  width: 600rpx;
  background: $gradient-dark;
  border-right: 1rpx solid $glass-border;
  z-index: 101;
  transform: translateX(-100%);
  transition: transform 0.3s ease;
  
  &.show {
    transform: translateX(0);
  }
  
  .sidebar-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 40rpx 30rpx 30rpx;
    border-bottom: 1rpx solid rgba(255, 255, 255, 0.1);
    
    .sidebar-title {
      font-size: 32rpx;
      font-weight: 600;
      color: $text-primary;
    }
    
    .close-btn {
      font-size: 36rpx;
      color: $text-secondary;
      padding: 10rpx;
    }
  }
  
  .session-list {
    height: calc(100% - 120rpx);
    padding: 20rpx;
    
    .new-session-btn {
      display: flex;
      align-items: center;
      gap: 16rpx;
      background: $gradient-primary;
      border-radius: 16rpx;
      padding: 24rpx 30rpx;
      margin-bottom: 20rpx;
      
      .btn-icon {
        font-size: 32rpx;
        color: white;
        font-weight: 600;
      }
      
      .btn-text {
        font-size: 28rpx;
        color: white;
        font-weight: 600;
      }
    }
    
    .session-item {
      background: rgba(255, 255, 255, 0.05);
      border-radius: 16rpx;
      padding: 24rpx 30rpx;
      margin-bottom: 16rpx;
      position: relative;
      border: 2rpx solid transparent;
      
      &.active {
        background: rgba(59, 130, 246, 0.15);
        border-color: $primary;
      }
      
      .session-name {
        font-size: 28rpx;
        color: $text-primary;
        display: block;
        margin-bottom: 8rpx;
        padding-right: 50rpx;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
      }
      
      .session-time {
        font-size: 22rpx;
        color: $text-secondary;
      }
      
      .delete-btn {
        position: absolute;
        right: 20rpx;
        top: 50%;
        transform: translateY(-50%);
        padding: 10rpx;
        
        .delete-icon {
          font-size: 28rpx;
        }
      }
    }
  }
}

// 消息列表
.message-list {
  flex: 1;
  padding: 20rpx;
  overflow-y: auto;
}

.glass-card {
  background: $glass-bg;
  backdrop-filter: blur(20rpx);
  border-radius: 24rpx;
  border: 1rpx solid $glass-border;
  padding: 30rpx;
  margin-bottom: 20rpx;
}

// 欢迎区域
.welcome-section {
  .welcome-card {
    text-align: center;
    padding: 50rpx 40rpx;
    
    .welcome-icon {
      font-size: 80rpx;
      display: block;
      margin-bottom: 24rpx;
    }
    
    .welcome-title {
      font-size: 36rpx;
      font-weight: 700;
      color: $text-primary;
      display: block;
      margin-bottom: 16rpx;
    }
    
    .welcome-desc {
      font-size: 26rpx;
      color: $text-secondary;
      line-height: 1.6;
    }
  }
}

.section-title {
  font-size: 30rpx;
  font-weight: 600;
  color: $text-primary;
  margin-bottom: 24rpx;
  padding-left: 20rpx;
  border-left: 6rpx solid $primary;
}

// 热门问题
.hot-questions {
  .question-list {
    .question-item {
      display: flex;
      align-items: center;
      gap: 16rpx;
      background: rgba(255, 255, 255, 0.05);
      border-radius: 16rpx;
      padding: 24rpx;
      margin-bottom: 16rpx;
      
      &:last-child {
        margin-bottom: 0;
      }
      
      .question-icon {
        font-size: 32rpx;
      }
      
      .question-text {
        flex: 1;
        font-size: 28rpx;
        color: $text-primary;
      }
    }
  }
}

// 功能介绍
.features-section {
  .feature-grid {
    display: grid;
    grid-template-columns: repeat(4, 1fr);
    gap: 20rpx;
    
    .feature-item {
      text-align: center;
      padding: 20rpx 10rpx;
      background: rgba(255, 255, 255, 0.05);
      border-radius: 16rpx;
      
      .feature-icon {
        font-size: 48rpx;
        display: block;
        margin-bottom: 12rpx;
      }
      
      .feature-name {
        font-size: 24rpx;
        color: $text-secondary;
      }
    }
  }
}

// 消息容器
.messages-container {
  padding-bottom: 20rpx;
  
  .message-item {
    display: flex;
    gap: 20rpx;
    margin-bottom: 30rpx;
    
    &.user {
      flex-direction: row-reverse;
      
      .message-content {
        align-items: flex-end;
      }
      
      .message-bubble {
        background: $gradient-primary;
        border-bottom-right-radius: 8rpx;
      }
    }
    
    &.assistant {
      .message-bubble {
        background: rgba(255, 255, 255, 0.1);
        border-bottom-left-radius: 8rpx;
      }
    }
    
    .message-avatar {
      width: 70rpx;
      height: 70rpx;
      background: rgba(255, 255, 255, 0.1);
      border-radius: 50%;
      display: flex;
      align-items: center;
      justify-content: center;
      flex-shrink: 0;
      
      .avatar-icon {
        font-size: 40rpx;
      }
    }
    
    .message-content {
      flex: 1;
      max-width: 70%;
      display: flex;
      flex-direction: column;
      
      .message-bubble {
        padding: 24rpx;
        border-radius: 24rpx;
        
        .message-text {
          font-size: 28rpx;
          color: $text-primary;
          line-height: 1.6;
        }
        
        &.typing-bubble {
          padding: 30rpx 40rpx;
        }
      }
      
      .message-time {
        font-size: 22rpx;
        color: $text-secondary;
        margin-top: 12rpx;
      }
    }
  }
}

// 输入中动画
.typing-indicator {
  display: flex;
  gap: 12rpx;
  
  .dot {
    width: 16rpx;
    height: 16rpx;
    background: $primary;
    border-radius: 50%;
    animation: bounce 1.4s infinite ease-in-out both;
    
    &:nth-child(1) {
      animation-delay: -0.32s;
    }
    
    &:nth-child(2) {
      animation-delay: -0.16s;
    }
  }
}

@keyframes bounce {
  0%, 80%, 100% {
    transform: scale(0);
  }
  40% {
    transform: scale(1);
  }
}

// 输入区域
.input-section {
  background: rgba(15, 23, 42, 0.95);
  border-top: 1rpx solid rgba(255, 255, 255, 0.1);
  padding: 20rpx 30rpx 40rpx;
  flex-shrink: 0;
  
  .input-toolbar {
    display: flex;
    gap: 30rpx;
    margin-bottom: 20rpx;
    
    .tool-btn {
      display: flex;
      align-items: center;
      gap: 8rpx;
      
      .tool-icon {
        font-size: 28rpx;
      }
      
      .tool-text {
        font-size: 24rpx;
        color: $text-secondary;
        
        &.active {
          color: $primary;
        }
      }
    }
  }
  
  .input-box {
    display: flex;
    align-items: flex-end;
    gap: 20rpx;
    background: rgba(255, 255, 255, 0.05);
    border-radius: 40rpx;
    padding: 16rpx 20rpx;
    border: 1rpx solid rgba(255, 255, 255, 0.1);
    
    .message-input {
      flex: 1;
      max-height: 200rpx;
      font-size: 28rpx;
      color: $text-primary;
      line-height: 1.5;
      padding: 10rpx 20rpx;
    }
    
    .send-btn {
      width: 70rpx;
      height: 70rpx;
      background: $gradient-primary;
      border-radius: 50%;
      display: flex;
      align-items: center;
      justify-content: center;
      flex-shrink: 0;
      
      &.disabled {
        opacity: 0.5;
      }
      
      .send-icon {
        font-size: 32rpx;
        color: white;
        margin-left: 4rpx;
      }
    }
  }
}

// 模型选择弹窗
.model-popup {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  z-index: 200;
  display: flex;
  align-items: flex-end;
  
  .popup-mask {
    position: absolute;
    top: 0;
    left: 0;
    right: 0;
    bottom: 0;
    background: rgba(0, 0, 0, 0.5);
  }
  
  .popup-content {
    width: 100%;
    background: $gradient-dark;
    border-radius: 40rpx 40rpx 0 0;
    padding: 30rpx;
    position: relative;
    z-index: 1;
    max-height: 70%;
    
    .popup-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 30rpx;
      
      .popup-title {
        font-size: 32rpx;
        font-weight: 600;
        color: $text-primary;
      }
      
      .close-btn {
        font-size: 36rpx;
        color: $text-secondary;
        padding: 10rpx;
      }
    }
    
    .model-list {
      .model-item {
        display: flex;
        justify-content: space-between;
        align-items: center;
        background: rgba(255, 255, 255, 0.05);
        border-radius: 16rpx;
        padding: 30rpx;
        margin-bottom: 16rpx;
        border: 2rpx solid transparent;
        
        &.active {
          background: rgba(59, 130, 246, 0.15);
          border-color: $primary;
        }
        
        .model-info {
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
        
        .check-icon {
          font-size: 32rpx;
          color: $primary;
          font-weight: 700;
        }
      }
    }
  }
}
</style>
