/**
 * HTTP请求封装
 * 适配uni-app网络请求API
 */

const BASE_URL = 'http://127.0.0.1:8000'
const TIMEOUT = 120000

/**
 * 统一请求方法
 * @param {Object} options - 请求配置
 * @returns {Promise}
 */
const request = (options) => {
    return new Promise((resolve, reject) => {
        const token = uni.getStorageSync('token')
        
        uni.request({
            url: `${BASE_URL}${options.url}`,
            method: options.method || 'GET',
            data: options.data,
            header: {
                'Content-Type': 'application/json',
                'Authorization': token ? `Bearer ${token}` : '',
                ...options.header
            },
            timeout: TIMEOUT,
            success: (res) => {
                if (res.statusCode >= 200 && res.statusCode < 300) {
                    resolve(res.data)
                } else if (res.statusCode === 401) {
                    uni.removeStorageSync('token')
                    uni.removeStorageSync('user')
                    uni.showToast({
                        title: '登录已过期',
                        icon: 'none'
                    })
                    setTimeout(() => {
                        uni.navigateTo({ url: '/pages/login/login' })
                    }, 1500)
                    reject(new Error('未登录'))
                } else {
                    const errorMsg = res.data?.detail || res.data?.message || `请求失败: ${res.statusCode}`
                    reject(new Error(errorMsg))
                }
            },
            fail: (err) => {
                console.error('请求失败:', err)
                reject(new Error('网络请求失败，请检查网络连接'))
            }
        })
    })
}

/**
 * GET请求
 */
export const get = (url, params = {}) => {
    return request({
        url,
        method: 'GET',
        data: params
    })
}

/**
 * POST请求
 */
export const post = (url, data = {}) => {
    return request({
        url,
        method: 'POST',
        data
    })
}

/**
 * PUT请求
 */
export const put = (url, data = {}) => {
    return request({
        url,
        method: 'PUT',
        data
    })
}

/**
 * DELETE请求
 */
export const del = (url, data = {}) => {
    return request({
        url,
        method: 'DELETE',
        data
    })
}

/**
 * 上传文件
 */
export const upload = (url, filePath, formData = {}) => {
    return new Promise((resolve, reject) => {
        const token = uni.getStorageSync('token')
        
        uni.uploadFile({
            url: `${BASE_URL}${url}`,
            filePath,
            name: 'file',
            formData,
            header: {
                'Authorization': token ? `Bearer ${token}` : ''
            },
            success: (res) => {
                if (res.statusCode >= 200 && res.statusCode < 300) {
                    try {
                        const data = JSON.parse(res.data)
                        resolve(data)
                    } catch {
                        resolve(res.data)
                    }
                } else {
                    reject(new Error('上传失败'))
                }
            },
            fail: reject
        })
    })
}

export default request
