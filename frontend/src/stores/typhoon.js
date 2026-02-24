/**
 * 台风状态管理
 * Pinia Store
 */

import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import {
    getTyphoonList,
    getTyphoonById,
    getTyphoonPath,
    getTyphoonForecast,
    searchTyphoons,
    getCollectTyphoons,
    addCollectTyphoon,
    removeCollectTyphoon
} from '@/services/api.js'

export const useTyphoonStore = defineStore('typhoon', () => {
    // ========== State ==========
    const typhoonList = ref([])
    const selectedTyphoons = ref(new Set())
    const currentTyphoon = ref(null)
    const pathData = ref(new Map())
    const forecastData = ref(new Map())
    const collectTyphoons = ref([])
    const loading = ref(false)
    const error = ref(null)
    const filters = ref({
        year: new Date().getFullYear(),
        status: '',
        search: ''
    })

    // ========== Getters ==========
    const selectedCount = computed(() => selectedTyphoons.value.size)
    
    const filteredTyphoonList = computed(() => {
        let result = typhoonList.value
        
        if (filters.value.year) {
            result = result.filter(t => t.year === filters.value.year)
        }
        
        if (filters.value.status !== '') {
            result = result.filter(t => t.status === parseInt(filters.value.status))
        }
        
        if (filters.value.search) {
            const searchLower = filters.value.search.toLowerCase()
            result = result.filter(t => 
                t.typhoon_id.toString().includes(searchLower) ||
                (t.typhoon_name && t.typhoon_name.toLowerCase().includes(searchLower)) ||
                (t.typhoon_name_cn && t.typhoon_name_cn.toLowerCase().includes(searchLower))
            )
        }
        
        return result
    })
    
    const activeTyphoons = computed(() => 
        typhoonList.value.filter(t => t.status === 1)
    )

    // ========== Actions ==========
    
    /**
     * 加载台风列表
     */
    const loadTyphoonList = async (params = {}) => {
        loading.value = true
        error.value = null
        
        try {
            const data = await getTyphoonList(params)
            typhoonList.value = data.items || data || []
            return typhoonList.value
        } catch (err) {
            error.value = err.message
            throw err
        } finally {
            loading.value = false
        }
    }
    
    /**
     * 获取台风详情
     */
    const loadTyphoonDetail = async (typhoonId) => {
        loading.value = true
        error.value = null
        
        try {
            const data = await getTyphoonById(typhoonId)
            currentTyphoon.value = data
            return data
        } catch (err) {
            error.value = err.message
            throw err
        } finally {
            loading.value = false
        }
    }
    
    /**
     * 加载台风路径
     */
    const loadTyphoonPath = async (typhoonId) => {
        try {
            const data = await getTyphoonPath(typhoonId)
            const pathPoints = data.items || data || []
            pathData.value.set(typhoonId, pathPoints)
            return pathPoints
        } catch (err) {
            console.error('加载路径失败:', err)
            throw err
        }
    }
    
    /**
     * 加载预报路径
     */
    const loadForecastPath = async (typhoonId) => {
        try {
            const data = await getTyphoonForecast(typhoonId)
            forecastData.value.set(typhoonId, data)
            return data
        } catch (err) {
            console.error('加载预报失败:', err)
            throw err
        }
    }
    
    /**
     * 选择/取消选择台风
     */
    const toggleTyphoonSelection = async (typhoonId) => {
        if (selectedTyphoons.value.has(typhoonId)) {
            selectedTyphoons.value.delete(typhoonId)
            pathData.value.delete(typhoonId)
            forecastData.value.delete(typhoonId)
        } else {
            selectedTyphoons.value.add(typhoonId)
            // 自动加载路径和预报
            await Promise.all([
                loadTyphoonPath(typhoonId),
                loadForecastPath(typhoonId)
            ])
        }
    }
    
    /**
     * 清空选择
     */
    const clearSelection = () => {
        selectedTyphoons.value.clear()
        pathData.value.clear()
        forecastData.value.clear()
    }
    
    /**
     * 搜索台风
     */
    const search = async (keyword) => {
        loading.value = true
        
        try {
            const data = await searchTyphoons({ keyword, limit: 100 })
            return data.items || data || []
        } catch (err) {
            error.value = err.message
            throw err
        } finally {
            loading.value = false
        }
    }
    
    /**
     * 加载收藏列表
     */
    const loadCollectTyphoons = async () => {
        try {
            const data = await getCollectTyphoons()
            collectTyphoons.value = data.map(t => t.typhoon_id)
            return collectTyphoons.value
        } catch (err) {
            console.error('加载收藏失败:', err)
        }
    }
    
    /**
     * 收藏/取消收藏
     */
    const toggleCollect = async (typhoonId, typhoonName) => {
        try {
            const isCollected = collectTyphoons.value.includes(typhoonId)
            
            if (isCollected) {
                await removeCollectTyphoon(typhoonId)
                collectTyphoons.value = collectTyphoons.value.filter(id => id !== typhoonId)
            } else {
                await addCollectTyphoon(typhoonId, typhoonName)
                collectTyphoons.value.push(typhoonId)
            }
            
            return !isCollected
        } catch (err) {
            console.error('收藏操作失败:', err)
            throw err
        }
    }
    
    /**
     * 设置筛选条件
     */
    const setFilters = (newFilters) => {
        filters.value = { ...filters.value, ...newFilters }
    }
    
    /**
     * 根据强度获取颜色
     */
    const getColorByIntensity = (intensity) => {
        const colorMap = {
            '热带低压': '#3498db',
            '热带风暴': '#2ecc71',
            '强热带风暴': '#f1c40f',
            '台风': '#e67e22',
            '强台风': '#e74c3c',
            '超强台风': '#c0392b'
        }
        return colorMap[intensity] || '#00D4AA'
    }
    
    /**
     * 根据风速获取半径
     */
    const getRadiusByWindSpeed = (windSpeed) => {
        if (!windSpeed) return 4
        if (windSpeed < 20) return 4
        if (windSpeed < 30) return 6
        if (windSpeed < 40) return 8
        if (windSpeed < 50) return 10
        return 12
    }

    return {
        // State
        typhoonList,
        selectedTyphoons,
        currentTyphoon,
        pathData,
        forecastData,
        collectTyphoons,
        loading,
        error,
        filters,
        // Getters
        selectedCount,
        filteredTyphoonList,
        activeTyphoons,
        // Actions
        loadTyphoonList,
        loadTyphoonDetail,
        loadTyphoonPath,
        loadForecastPath,
        toggleTyphoonSelection,
        clearSelection,
        search,
        loadCollectTyphoons,
        toggleCollect,
        setFilters,
        getColorByIntensity,
        getRadiusByWindSpeed
    }
})
