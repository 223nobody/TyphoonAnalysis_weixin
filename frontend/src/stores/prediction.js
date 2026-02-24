/**
 * 预测功能状态管理
 * Pinia Store
 */

import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import {
    predictPath,
    predictFromArbitraryStart,
    rollingPrediction,
    predictWithVirtualObservations
} from '@/services/api.js'

export const usePredictionStore = defineStore('prediction', () => {
    // ========== State ==========
    const predictionResult = ref(null)
    const loading = ref(false)
    const error = ref(null)
    const predictionHistory = ref([])
    const selectedModel = ref('lstm')
    const forecastHours = ref(48)
    
    // 任意起点预测参数
    const arbitraryStartParams = ref({
        startTime: '',
        startLatitude: 20.0,
        startLongitude: 125.0,
        startPressure: null,
        startWindSpeed: null
    })
    
    // 虚拟观测点
    const virtualObservations = ref([])

    // ========== Getters ==========
    const hasResult = computed(() => !!predictionResult.value)
    
    const predictionPath = computed(() => {
        if (!predictionResult.value) return []
        return predictionResult.value.predicted_path || []
    })
    
    const confidenceLevel = computed(() => {
        if (!predictionResult.value) return 0
        return predictionResult.value.confidence_level || 0
    })

    // ========== Actions ==========
    
    /**
     * 执行路径预测
     */
    const runPrediction = async (typhoonId, hours = null, useEnsemble = false) => {
        loading.value = true
        error.value = null
        
        try {
            const h = hours || forecastHours.value
            const data = await predictPath(typhoonId, h, useEnsemble)
            predictionResult.value = data
            
            // 添加到历史
            predictionHistory.value.unshift({
                id: Date.now(),
                type: 'path',
                typhoonId,
                result: data,
                timestamp: new Date().toISOString()
            })
            
            return data
        } catch (err) {
            error.value = err.message
            throw err
        } finally {
            loading.value = false
        }
    }
    
    /**
     * 执行任意起点预测
     */
    const runArbitraryStartPrediction = async (typhoonId, params = {}) => {
        loading.value = true
        error.value = null
        
        const mergedParams = { ...arbitraryStartParams.value, ...params }
        
        try {
            const data = await predictFromArbitraryStart(
                typhoonId,
                mergedParams.startTime,
                mergedParams.startLatitude,
                mergedParams.startLongitude,
                mergedParams.startPressure,
                mergedParams.startWindSpeed,
                forecastHours.value
            )
            predictionResult.value = data
            return data
        } catch (err) {
            error.value = err.message
            throw err
        } finally {
            loading.value = false
        }
    }
    
    /**
     * 执行滚动预测
     */
    const runRollingPrediction = async (typhoonId, options = {}) => {
        loading.value = true
        error.value = null
        
        try {
            const data = await rollingPrediction(
                typhoonId,
                options.initialForecastHours || 48,
                options.updateIntervalHours || 6,
                options.maxIterations || 5,
                options.confidenceThreshold || 0.5
            )
            predictionResult.value = data
            return data
        } catch (err) {
            error.value = err.message
            throw err
        } finally {
            loading.value = false
        }
    }
    
    /**
     * 执行虚拟观测点预测
     */
    const runVirtualObservationsPrediction = async (typhoonId, observations = null) => {
        loading.value = true
        error.value = null
        
        const obs = observations || virtualObservations.value
        
        try {
            const data = await predictWithVirtualObservations(typhoonId, obs, forecastHours.value)
            predictionResult.value = data
            return data
        } catch (err) {
            error.value = err.message
            throw err
        } finally {
            loading.value = false
        }
    }
    
    /**
     * 添加虚拟观测点
     */
    const addVirtualObservation = (observation) => {
        virtualObservations.value.push({
            id: Date.now(),
            ...observation
        })
    }
    
    /**
     * 移除虚拟观测点
     */
    const removeVirtualObservation = (id) => {
        virtualObservations.value = virtualObservations.value.filter(o => o.id !== id)
    }
    
    /**
     * 清空虚拟观测点
     */
    const clearVirtualObservations = () => {
        virtualObservations.value = []
    }
    
    /**
     * 设置预测参数
     */
    const setForecastHours = (hours) => {
        forecastHours.value = hours
    }
    
    /**
     * 设置模型类型
     */
    const setModel = (model) => {
        selectedModel.value = model
    }
    
    /**
     * 清空预测结果
     */
    const clearResult = () => {
        predictionResult.value = null
        error.value = null
    }
    
    /**
     * 清空历史记录
     */
    const clearHistory = () => {
        predictionHistory.value = []
    }

    return {
        // State
        predictionResult,
        loading,
        error,
        predictionHistory,
        selectedModel,
        forecastHours,
        arbitraryStartParams,
        virtualObservations,
        // Getters
        hasResult,
        predictionPath,
        confidenceLevel,
        // Actions
        runPrediction,
        runArbitraryStartPrediction,
        runRollingPrediction,
        runVirtualObservationsPrediction,
        addVirtualObservation,
        removeVirtualObservation,
        clearVirtualObservations,
        setForecastHours,
        setModel,
        clearResult,
        clearHistory
    }
})
