/**
 * AI客服状态管理
 * Pinia Store
 */

import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import {
    createAISession,
    getAISessions,
    getAISessionHistory,
    deleteAISession,
    renameAISession,
    getAIQuestions,
    askAIQuestion
} from '@/services/api.js'

export const useAIStore = defineStore('ai', () => {
    // ========== State ==========
    const sessions = ref([])
    const currentSessionId = ref('')
    const messages = ref([])
    const loading = ref(false)
    const error = ref(null)
    const popularQuestions = ref([])
    const isTyping = ref(false)

    // ========== Getters ==========
    const currentSession = computed(() => 
        sessions.value.find(s => s.session_id === currentSessionId.value)
    )
    
    const hasMessages = computed(() => messages.value.length > 0)
    
    const lastMessage = computed(() => 
        messages.value[messages.value.length - 1]
    )

    // ========== Actions ==========
    
    /**
     * 加载会话列表
     */
    const loadSessions = async () => {
        try {
            const data = await getAISessions()
            sessions.value = data.sessions || []
            return sessions.value
        } catch (err) {
            console.error('加载会话列表失败:', err)
            throw err
        }
    }
    
    /**
     * 创建新会话
     */
    const createNewSession = async () => {
        try {
            const data = await createAISession()
            const newSession = {
                session_id: data.session_id,
                first_question: '新对话',
                created_at: new Date().toISOString()
            }
            sessions.value.unshift(newSession)
            currentSessionId.value = data.session_id
            messages.value = []
            return data.session_id
        } catch (err) {
            console.error('创建会话失败:', err)
            throw err
        }
    }
    
    /**
     * 切换会话
     */
    const switchSession = async (sessionId) => {
        if (sessionId === currentSessionId.value) return
        
        currentSessionId.value = sessionId
        
        try {
            const data = await getAISessionHistory(sessionId)
            messages.value = data.history || []
        } catch (err) {
            console.error('加载会话历史失败:', err)
            messages.value = []
        }
    }
    
    /**
     * 删除会话
     */
    const removeSession = async (sessionId) => {
        try {
            await deleteAISession(sessionId)
            sessions.value = sessions.value.filter(s => s.session_id !== sessionId)
            
            if (currentSessionId.value === sessionId) {
                currentSessionId.value = ''
                messages.value = []
            }
        } catch (err) {
            console.error('删除会话失败:', err)
            throw err
        }
    }
    
    /**
     * 重命名会话
     */
    const updateSessionTitle = async (sessionId, title) => {
        try {
            await renameAISession(sessionId, title)
            const session = sessions.value.find(s => s.session_id === sessionId)
            if (session) {
                session.first_question = title
            }
        } catch (err) {
            console.error('重命名会话失败:', err)
            throw err
        }
    }
    
    /**
     * 加载热门问题
     */
    const loadPopularQuestions = async () => {
        try {
            const data = await getAIQuestions()
            popularQuestions.value = data.questions || []
            return popularQuestions.value
        } catch (err) {
            console.error('加载热门问题失败:', err)
        }
    }
    
    /**
     * 发送消息
     */
    const sendMessage = async (question, model = 'deepseek', deepThinking = false) => {
        if (!currentSessionId.value) {
            await createNewSession()
        }
        
        // 添加用户消息
        const userMessage = {
            key: Date.now().toString(),
            role: 'user',
            content: question,
            timestamp: new Date().toISOString()
        }
        messages.value.push(userMessage)
        
        loading.value = true
        isTyping.value = true
        
        try {
            const data = await askAIQuestion(
                currentSessionId.value,
                question,
                model,
                deepThinking
            )
            
            // 添加AI回复
            const aiMessage = {
                key: (Date.now() + 1).toString(),
                role: 'assistant',
                content: data.answer,
                timestamp: new Date().toISOString(),
                model: model
            }
            messages.value.push(aiMessage)
            
            // 更新会话标题
            const session = sessions.value.find(s => s.session_id === currentSessionId.value)
            if (session && session.first_question === '新对话') {
                session.first_question = question.slice(0, 20) + (question.length > 20 ? '...' : '')
            }
            
            return data
        } catch (err) {
            error.value = err.message
            
            // 添加错误消息
            const errorMessage = {
                key: (Date.now() + 1).toString(),
                role: 'error',
                content: '抱歉，获取回答时出现错误，请稍后重试。',
                timestamp: new Date().toISOString()
            }
            messages.value.push(errorMessage)
            
            throw err
        } finally {
            loading.value = false
            isTyping.value = false
        }
    }
    
    /**
     * 清空当前会话消息
     */
    const clearMessages = () => {
        messages.value = []
    }
    
    /**
     * 格式化消息内容（处理Markdown等）
     */
    const formatMessage = (content) => {
        if (!content) return ''
        
        // 简单的Markdown转HTML处理
        let formatted = content
            .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
            .replace(/\*(.*?)\*/g, '<em>$1</em>')
            .replace(/`(.*?)`/g, '<code>$1</code>')
            .replace(/\n/g, '<br>')
        
        return formatted
    }

    return {
        // State
        sessions,
        currentSessionId,
        messages,
        loading,
        error,
        popularQuestions,
        isTyping,
        // Getters
        currentSession,
        hasMessages,
        lastMessage,
        // Actions
        loadSessions,
        createNewSession,
        switchSession,
        removeSession,
        updateSessionTitle,
        loadPopularQuestions,
        sendMessage,
        clearMessages,
        formatMessage
    }
})
