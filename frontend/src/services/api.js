/**
 * API服务层 - 封装所有后端API调用
 * 从React项目api.js迁移适配
 */

import { get, post, put, del, upload } from '@/utils/request.js'

// ========== 台风数据API ==========

/**
 * 获取台风列表
 * @param {Object} params - 查询参数
 */
export const getTyphoonList = (params = {}) => {
    return get('/api/typhoons', params)
}

/**
 * 根据ID获取台风详情
 */
export const getTyphoonById = (typhoonId) => {
    return get(`/api/typhoons/${typhoonId}`)
}

/**
 * 获取台风路径数据
 */
export const getTyphoonPath = (typhoonId) => {
    return get(`/api/typhoons/${typhoonId}/path`)
}

/**
 * 搜索台风
 */
export const searchTyphoons = (params) => {
    return get('/api/typhoons/search', params)
}

/**
 * 获取台风预报路径
 */
export const getTyphoonForecast = (typhoonId) => {
    return get(`/api/typhoons/${typhoonId}/forecast`)
}

// ========== 统计分析API ==========

/**
 * 获取年度统计
 */
export const getYearlyStatistics = (startYear, endYear) => {
    return get('/api/statistics/yearly', { start_year: startYear, end_year: endYear })
}

/**
 * 获取强度分布统计
 */
export const getIntensityStatistics = (year, typhoonId) => {
    const params = {}
    if (year) params.year = year
    if (typhoonId) params.typhoon_id = typhoonId
    return get('/api/statistics/intensity', params)
}

/**
 * 台风对比分析
 */
export const compareTyphoons = (typhoonIds) => {
    return post('/api/statistics/comparison', { typhoon_ids: typhoonIds })
}

// ========== 预警中心API ==========

/**
 * 获取活跃预警
 */
export const getActiveAlerts = () => {
    return get('/api/alert/active')
}

/**
 * 获取历史预警
 */
export const getAlertHistory = (typhoonId, level, limit = 50) => {
    const params = { limit }
    if (typhoonId) params.typhoon_id = typhoonId
    if (level) params.alert_level = level
    return get('/api/alert/history', params)
}

// ========== 智能预测API ==========

/**
 * 路径预测
 */
export const predictPath = (typhoonId, forecastHours, useEnsemble = false) => {
    return post('/api/predictions/path', {
        typhoon_id: typhoonId,
        forecast_hours: forecastHours,
        use_ensemble: useEnsemble
    })
}

/**
 * 任意起点预测
 */
export const predictFromArbitraryStart = (typhoonId, startTime, startLatitude, startLongitude, 
    startPressure = null, startWindSpeed = null, forecastHours = 48) => {
    return post('/api/predictions/arbitrary-start', {
        typhoon_id: typhoonId,
        start_time: startTime,
        start_latitude: startLatitude,
        start_longitude: startLongitude,
        start_pressure: startPressure,
        start_wind_speed: startWindSpeed,
        forecast_hours: forecastHours
    })
}

/**
 * 滚动预测
 */
export const rollingPrediction = (typhoonId, initialForecastHours = 48, 
    updateIntervalHours = 6, maxIterations = 5, confidenceThreshold = 0.5) => {
    return post('/api/predictions/rolling', {
        typhoon_id: typhoonId,
        initial_forecast_hours: initialForecastHours,
        update_interval_hours: updateIntervalHours,
        max_iterations: maxIterations,
        confidence_threshold: confidenceThreshold
    })
}

/**
 * 虚拟观测点预测
 */
export const predictWithVirtualObservations = (typhoonId, virtualObservations, forecastHours = 48) => {
    return post('/api/predictions/virtual-observations', {
        typhoon_id: typhoonId,
        virtual_observations: virtualObservations,
        forecast_hours: forecastHours
    })
}

// ========== 图像分析API ==========

/**
 * 上传图像文件
 */
export const uploadImage = (filePath, typhoonId = null) => {
    const formData = {}
    if (typhoonId) formData.typhoon_id = typhoonId
    formData.image_type = 'satellite'
    return upload('/api/images/upload', filePath, formData)
}

/**
 * 分析图像
 */
export const analyzeImage = (imageId, analysisType = 'fusion', imageType = 'infrared') => {
    return post(`/api/images/analyze/${imageId}?analysis_type=${analysisType}&image_type=${imageType}`)
}

/**
 * 获取台风的图像列表
 */
export const getTyphoonImages = (typhoonId, imageType = null, limit = 20) => {
    const params = { limit }
    if (imageType) params.image_type = imageType
    return get(`/api/images/typhoon/${typhoonId}`, params)
}

// ========== 视频分析API ==========

/**
 * 上传视频并分析
 */
export const uploadAndAnalyzeVideo = (filePath, analysisType = 'comprehensive', 
    extractFrames = true, frameInterval = 5) => {
    const formData = {
        analysis_type: analysisType,
        extract_frames: extractFrames,
        frame_interval: frameInterval
    }
    return upload('/api/video-analysis/analyze', filePath, formData)
}

/**
 * 获取视频分析状态
 */
export const getVideoAnalysisStatus = (analysisId) => {
    return get(`/api/video-analysis/status/${analysisId}`)
}

/**
 * 获取视频分析列表
 */
export const getVideoAnalysisList = (limit = 20, offset = 0) => {
    return get('/api/video-analysis/', { limit, offset })
}

// ========== 报告生成API ==========

/**
 * 生成台风报告
 */
export const generateReport = (typhoonId, reportType, aiProvider = 'glm') => {
    return post('/api/report/generate', {
        typhoon_id: typhoonId,
        report_type: reportType,
        ai_provider: aiProvider
    })
}

// ========== AI客服API ==========

/**
 * 创建新会话
 */
export const createAISession = () => {
    return post('/api/ai-agent/sessions')
}

/**
 * 获取会话列表
 */
export const getAISessions = () => {
    return get('/api/ai-agent/sessions')
}

/**
 * 获取会话历史记录
 */
export const getAISessionHistory = (sessionId) => {
    return get(`/api/ai-agent/sessions/${sessionId}`)
}

/**
 * 删除会话
 */
export const deleteAISession = (sessionId) => {
    return del(`/api/ai-agent/sessions/${sessionId}`)
}

/**
 * 重命名会话
 */
export const renameAISession = (sessionId, title) => {
    return put(`/api/ai-agent/sessions/${sessionId}`, { title })
}

/**
 * 获取热门问题列表
 */
export const getAIQuestions = () => {
    return get('/api/ai-agent/questions')
}

/**
 * 发送问题并获取回答
 */
export const askAIQuestion = (sessionId, question, model = 'deepseek', deepThinking = false) => {
    return post('/api/ai-agent/ask', {
        session_id: sessionId,
        question: question,
        model: model,
        deep_thinking: deepThinking
    })
}

/**
 * 流式发送问题并获取回答
 * @param {string} sessionId - 会话ID
 * @param {string} question - 问题内容
 * @param {string} model - AI模型
 * @param {boolean} deepThinking - 是否启用深度思考
 * @param {Function} onData - 接收数据的回调函数
 * @param {Function} onComplete - 完成回调函数
 * @param {Function} onError - 错误回调函数
 */
export const askAIQuestionStream = (sessionId, question, model = 'deepseek', deepThinking = false, onData, onComplete, onError) => {
    return new Promise((resolve, reject) => {
        const token = uni.getStorageSync('token')

        const requestTask = uni.request({
            url: `${process.env.VUE_APP_API_URL || 'http://localhost:5000'}/api/ai-agent/ask/stream`,
            method: 'POST',
            header: {
                'Content-Type': 'application/json',
                'Authorization': token ? `Bearer ${token}` : ''
            },
            data: {
                session_id: sessionId,
                question: question,
                model: model,
                deep_thinking: deepThinking
            },
            enableChunked: true,
            success: (res) => {
                if (res.statusCode === 200) {
                    onComplete && onComplete()
                    resolve(res)
                } else {
                    const error = new Error(res.data?.error || '请求失败')
                    onError && onError(error)
                    reject(error)
                }
            },
            fail: (err) => {
                onError && onError(err)
                reject(err)
            }
        })

        // 监听流式数据
        requestTask.onHeadersReceived((res) => {
            console.log('收到响应头', res)
        })

        // 处理流式响应
        let buffer = ''
        requestTask.onChunkReceived((res) => {
            const chunk = new TextDecoder('utf-8').decode(new Uint8Array(res.data))
            buffer += chunk

            // 处理SSE格式的数据
            const lines = buffer.split('\n')
            buffer = lines.pop() || ''

            lines.forEach(line => {
                if (line.startsWith('data: ')) {
                    try {
                        const data = JSON.parse(line.slice(6))
                        onData && onData(data)
                    } catch (e) {
                        console.error('解析流式数据失败:', e)
                    }
                }
            })
        })
    })
}

// ========== 认证API ==========

/**
 * 用户登录
 */
export const login = (username, password) => {
    return post('/api/auth/login', { username, password })
}

/**
 * 用户注册
 */
export const register = (userData) => {
    return post('/api/auth/register', userData)
}

/**
 * 获取当前用户信息
 */
export const getCurrentUser = () => {
    return get('/api/auth/me')
}

/**
 * 更新用户信息
 */
export const updateUser = (userData) => {
    return put('/api/auth/me', userData)
}

/**
 * 上传用户头像
 */
export const uploadAvatar = (filePath) => {
    return upload('/api/auth/upload-avatar', filePath)
}

// ========== 用户统计API ==========

/**
 * 获取用户统计概览
 */
export const getUserStats = () => {
    return get('/api/user-stats/overview')
}

/**
 * 记录查询历史
 */
export const addQueryHistory = (typhoonId, typhoonName) => {
    return post('/api/user-stats/query-history', {
        typhoon_id: typhoonId,
        typhoon_name: typhoonName
    })
}

/**
 * 获取查询历史列表
 */
export const getQueryHistoryByCount = (limit = 10) => {
    return get('/api/user-stats/query-history/by-count', { limit })
}

/**
 * 获取收藏台风列表
 */
export const getCollectTyphoons = () => {
    return get('/api/user-stats/collect-typhoons')
}

/**
 * 收藏台风
 */
export const addCollectTyphoon = (typhoonId, typhoonName) => {
    return post('/api/user-stats/collect-typhoons', {
        typhoon_id: typhoonId,
        typhoon_name: typhoonName
    })
}

/**
 * 取消收藏台风
 */
export const removeCollectTyphoon = (typhoonId) => {
    return del(`/api/user-stats/collect-typhoons/${typhoonId}`)
}

/**
 * 获取用户报告列表
 */
export const getUserReports = (skip = 0, limit = 50) => {
    return get('/api/user-stats/reports', { skip, limit })
}

// ========== ASR 语音识别 API ==========

/**
 * 语音识别
 */
export const transcribeAudio = (filePath, language = 'auto') => {
    const formData = { language }
    return upload('/api/asr/transcribe', filePath, formData)
}

/**
 * ASR 服务健康检查
 */
export const checkASRHealth = () => {
    return get('/api/asr/health')
}

/**
 * 获取 ASR 支持的语言列表
 */
export const getASRLanguages = () => {
    return get('/api/asr/languages')
}

// ========== 爬虫管理API ==========

/**
 * 获取爬虫状态
 */
export const getCrawlerStatus = () => {
    return get('/api/crawler/status')
}

/**
 * 获取爬虫日志
 */
export const getCrawlerLogs = (limit = 100) => {
    return get('/api/crawler/logs', { limit })
}

/**
 * 手动触发爬虫
 */
export const triggerCrawler = () => {
    return post('/api/crawler/trigger')
}
