/**
 * API服务单元测试
 */

import { describe, it, expect, vi, beforeEach } from 'vitest'
import {
  getTyphoonList,
  getTyphoonById,
  login,
  register,
  predictPath
} from '../services/api.js'

// 模拟uni.request
vi.mock('uni', () => ({
  request: vi.fn(),
  getStorageSync: vi.fn(() => 'mock-token'),
  setStorageSync: vi.fn(),
  removeStorageSync: vi.fn()
}))

describe('API Services', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  describe('Typhoon API', () => {
    it('should fetch typhoon list', async () => {
      const mockData = {
        items: [
          { typhoon_id: '202501', typhoon_name: 'Test1' },
          { typhoon_id: '202502', typhoon_name: 'Test2' }
        ]
      }

      uni.request.mockImplementation(({ success }) => {
        success({ statusCode: 200, data: mockData })
      })

      const result = await getTyphoonList({ year: 2026 })
      expect(result).toEqual(mockData)
    })

    it('should fetch typhoon by id', async () => {
      const mockData = {
        typhoon_id: '202501',
        typhoon_name: 'Test Typhoon'
      }

      uni.request.mockImplementation(({ success }) => {
        success({ statusCode: 200, data: mockData })
      })

      const result = await getTyphoonById('202501')
      expect(result).toEqual(mockData)
    })
  })

  describe('Auth API', () => {
    it('should login successfully', async () => {
      const mockData = {
        access_token: 'mock-access-token',
        token_type: 'bearer'
      }

      uni.request.mockImplementation(({ success }) => {
        success({ statusCode: 200, data: mockData })
      })

      const result = await login('testuser', 'password123')
      expect(result.access_token).toBe('mock-access-token')
    })

    it('should register successfully', async () => {
      const mockData = {
        id: 1,
        username: 'newuser',
        email: 'new@example.com'
      }

      uni.request.mockImplementation(({ success }) => {
        success({ statusCode: 200, data: mockData })
      })

      const result = await register({
        username: 'newuser',
        email: 'new@example.com',
        password: 'password123'
      })
      expect(result.username).toBe('newuser')
    })
  })

  describe('Prediction API', () => {
    it('should predict typhoon path', async () => {
      const mockData = {
        typhoon_id: '202501',
        predicted_path: [
          { latitude: 20.0, longitude: 120.0, time: '2026-01-01T00:00:00' }
        ],
        confidence_level: 0.85
      }

      uni.request.mockImplementation(({ success }) => {
        success({ statusCode: 200, data: mockData })
      })

      const result = await predictPath('202501', 48, false)
      expect(result.typhoon_id).toBe('202501')
      expect(result.predicted_path).toHaveLength(1)
    })
  })
})
