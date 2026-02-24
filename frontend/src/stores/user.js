/**
 * 用户状态管理
 * Pinia Store
 */

import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import {
    login,
    register,
    getCurrentUser,
    updateUser,
    getUserStats,
    getQueryHistoryByCount,
    getUserReports
} from '@/services/api.js'

export const useUserStore = defineStore('user', () => {
    // ========== State ==========
    const token = ref(uni.getStorageSync('token') || '')
    const userInfo = ref(null)
    const userStats = ref(null)
    const queryHistory = ref([])
    const userReports = ref([])
    const loading = ref(false)
    const error = ref(null)

    // ========== Getters ==========
    const isLoggedIn = computed(() => !!token.value)
    const username = computed(() => userInfo.value?.username || '')
    const avatar = computed(() => userInfo.value?.avatar_url || '')

    // ========== Actions ==========
    
    /**
     * 用户登录
     */
    const userLogin = async (username, password) => {
        loading.value = true
        error.value = null
        
        try {
            const data = await login(username, password)
            token.value = data.access_token
            uni.setStorageSync('token', data.access_token)
            
            // 获取用户信息
            await loadUserInfo()
            
            return true
        } catch (err) {
            error.value = err.message
            throw err
        } finally {
            loading.value = false
        }
    }
    
    /**
     * 用户注册
     */
    const userRegister = async (userData) => {
        loading.value = true
        error.value = null
        
        try {
            const data = await register(userData)
            return data
        } catch (err) {
            error.value = err.message
            throw err
        } finally {
            loading.value = false
        }
    }
    
    /**
     * 加载用户信息
     */
    const loadUserInfo = async () => {
        try {
            const data = await getCurrentUser()
            userInfo.value = data
            uni.setStorageSync('user', JSON.stringify(data))
            return data
        } catch (err) {
            console.error('加载用户信息失败:', err)
            throw err
        }
    }
    
    /**
     * 更新用户信息
     */
    const updateUserInfo = async (data) => {
        loading.value = true
        
        try {
            const result = await updateUser(data)
            userInfo.value = { ...userInfo.value, ...data }
            uni.setStorageSync('user', JSON.stringify(userInfo.value))
            return result
        } catch (err) {
            error.value = err.message
            throw err
        } finally {
            loading.value = false
        }
    }
    
    /**
     * 加载用户统计
     */
    const loadUserStats = async () => {
        try {
            const data = await getUserStats()
            userStats.value = data
            return data
        } catch (err) {
            console.error('加载用户统计失败:', err)
        }
    }
    
    /**
     * 加载查询历史
     */
    const loadQueryHistory = async (limit = 10) => {
        try {
            const data = await getQueryHistoryByCount(limit)
            queryHistory.value = data
            return data
        } catch (err) {
            console.error('加载查询历史失败:', err)
        }
    }
    
    /**
     * 加载用户报告
     */
    const loadUserReports = async (skip = 0, limit = 50) => {
        try {
            const data = await getUserReports(skip, limit)
            userReports.value = data
            return data
        } catch (err) {
            console.error('加载用户报告失败:', err)
        }
    }
    
    /**
     * 退出登录
     */
    const logout = () => {
        token.value = ''
        userInfo.value = null
        userStats.value = null
        queryHistory.value = []
        userReports.value = []
        uni.removeStorageSync('token')
        uni.removeStorageSync('user')
    }
    
    /**
     * 初始化用户信息（从本地存储）
     */
    const initUserFromStorage = () => {
        const storedToken = uni.getStorageSync('token')
        const storedUser = uni.getStorageSync('user')
        
        if (storedToken) {
            token.value = storedToken
        }
        
        if (storedUser) {
            try {
                userInfo.value = JSON.parse(storedUser)
            } catch (e) {
                console.error('解析用户信息失败:', e)
            }
        }
    }

    return {
        // State
        token,
        userInfo,
        userStats,
        queryHistory,
        userReports,
        loading,
        error,
        // Getters
        isLoggedIn,
        username,
        avatar,
        // Actions
        userLogin,
        userRegister,
        loadUserInfo,
        updateUserInfo,
        loadUserStats,
        loadQueryHistory,
        loadUserReports,
        logout,
        initUserFromStorage
    }
})
