<template>
  <text class="icon-font" :class="iconClass" :style="iconStyle">{{ iconContent }}</text>
</template>

<script setup>
import { computed } from 'vue'

const props = defineProps({
  type: {
    type: String,
    required: true
  },
  size: {
    type: [Number, String],
    default: 32
  },
  color: {
    type: String,
    default: ''
  }
})

// 图标映射表 - 使用emoji作为跨平台兼容方案
const iconMap = {
  // 导航图标
  'home': '🏠',
  'search': '🔍',
  'prediction': '📊',
  'analysis': '🖼️',
  'ai': '🤖',
  'user': '👤',
  
  // 功能图标
  'typhoon': '🌪️',
  'map': '🗺️',
  'location': '📍',
  'path': '🛤️',
  'wind': '💨',
  'rain': '🌧️',
  'warning': '⚠️',
  'alert': '🚨',
  'info': 'ℹ️',
  'success': '✅',
  'error': '❌',
  'loading': '⏳',
  
  // 操作图标
  'add': '➕',
  'remove': '➖',
  'delete': '🗑️',
  'edit': '✏️',
  'save': '💾',
  'share': '📤',
  'download': '⬇️',
  'upload': '⬆️',
  'refresh': '🔄',
  'close': '✕',
  'back': '←',
  'forward': '→',
  'menu': '☰',
  'more': '⋯',
  
  // 状态图标
  'active': '●',
  'inactive': '○',
  'star': '⭐',
  'heart': '❤️',
  'like': '👍',
  'collect': '🔖',
  'collected': '🔴',
  
  // 文件图标
  'file': '📄',
  'image': '🖼️',
  'video': '🎬',
  'audio': '🎵',
  'folder': '📁',
  
  // 设置图标
  'settings': '⚙️',
  'config': '🔧',
  'theme': '🎨',
  'language': '🌐',
  'notification': '🔔',
  'security': '🔒',
  'help': '❓',
  'about': 'ℹ️',
  
  // 天气图标
  'sunny': '☀️',
  'cloudy': '☁️',
  'rainy': '🌧️',
  'stormy': '⛈️',
  'snowy': '❄️',
  'foggy': '🌫️',
  
  // 数据图标
  'chart': '📈',
  'statistics': '📊',
  'database': '🗄️',
  'history': '📜',
  'calendar': '📅',
  'clock': '🕐',
  
  // 通讯图标
  'message': '💬',
  'chat': '💭',
  'phone': '📞',
  'email': '📧',
  'send': '📤',
  'receive': '📥'
}

const iconContent = computed(() => {
  return iconMap[props.type] || props.type
})

const iconClass = computed(() => {
  return `icon-${props.type}`
})

const iconStyle = computed(() => {
  const size = typeof props.size === 'number' ? `${props.size}rpx` : props.size
  return {
    fontSize: size,
    color: props.color || 'inherit'
  }
})
</script>

<style scoped>
.icon-font {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  line-height: 1;
}
</style>
