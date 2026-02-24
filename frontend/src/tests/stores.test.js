/**
 * Pinia Store单元测试
 */

import { describe, it, expect, beforeEach, vi } from 'vitest'
import { setActivePinia, createPinia } from 'pinia'
import { useTyphoonStore } from '../stores/typhoon.js'
import { useUserStore } from '../stores/user.js'

// 模拟API
vi.mock('../services/api.js', () => ({
  getTyphoonList: vi.fn(),
  getTyphoonById: vi.fn(),
  getTyphoonPath: vi.fn(),
  getTyphoonForecast: vi.fn(),
  getCollectTyphoons: vi.fn(),
  addCollectTyphoon: vi.fn(),
  removeCollectTyphoon: vi.fn(),
  login: vi.fn(),
  register: vi.fn(),
  getCurrentUser: vi.fn(),
  getUserStats: vi.fn(),
  getQueryHistoryByCount: vi.fn(),
  getUserReports: vi.fn()
}))

// 模拟uni
vi.mock('uni', () => ({
  getStorageSync: vi.fn(),
  setStorageSync: vi.fn(),
  removeStorageSync: vi.fn()
}))

describe('Stores', () => {
  beforeEach(() => {
    setActivePinia(createPinia())
  })

  describe('Typhoon Store', () => {
    it('should initialize with empty state', () => {
      const store = useTyphoonStore()
      expect(store.typhoonList).toEqual([])
      expect(store.selectedTyphoons.size).toBe(0)
      expect(store.selectedCount).toBe(0)
    })

    it('should select and deselect typhoon', async () => {
      const store = useTyphoonStore()
      const typhoonId = '202501'

      // 选择台风
      await store.toggleTyphoonSelection(typhoonId)
      expect(store.selectedTyphoons.has(typhoonId)).toBe(true)
      expect(store.selectedCount).toBe(1)

      // 取消选择
      await store.toggleTyphoonSelection(typhoonId)
      expect(store.selectedTyphoons.has(typhoonId)).toBe(false)
      expect(store.selectedCount).toBe(0)
    })

    it('should clear all selections', async () => {
      const store = useTyphoonStore()

      await store.toggleTyphoonSelection('202501')
      await store.toggleTyphoonSelection('202502')
      expect(store.selectedCount).toBe(2)

      store.clearSelection()
      expect(store.selectedCount).toBe(0)
    })

    it('should return correct color by intensity', () => {
      const store = useTyphoonStore()

      expect(store.getColorByIntensity('热带低压')).toBe('#3498db')
      expect(store.getColorByIntensity('超强台风')).toBe('#c0392b')
      expect(store.getColorByIntensity('未知')).toBe('#00D4AA')
    })

    it('should return correct radius by wind speed', () => {
      const store = useTyphoonStore()

      expect(store.getRadiusByWindSpeed(15)).toBe(4)
      expect(store.getRadiusByWindSpeed(25)).toBe(6)
      expect(store.getRadiusByWindSpeed(35)).toBe(8)
      expect(store.getRadiusByWindSpeed(45)).toBe(10)
      expect(store.getRadiusByWindSpeed(55)).toBe(12)
    })
  })

  describe('User Store', () => {
    it('should initialize with no user', () => {
      const store = useUserStore()
      expect(store.isLoggedIn).toBe(false)
      expect(store.username).toBe('')
    })

    it('should handle login state correctly', async () => {
      const store = useUserStore()
      const { login, getCurrentUser } = await import('../services/api.js')

      login.mockResolvedValue({ access_token: 'test-token' })
      getCurrentUser.mockResolvedValue({
        id: 1,
        username: 'testuser',
        email: 'test@example.com'
      })

      await store.userLogin('testuser', 'password')

      expect(store.isLoggedIn).toBe(true)
      expect(store.username).toBe('testuser')
      expect(store.token).toBe('test-token')
    })

    it('should clear state on logout', () => {
      const store = useUserStore()

      store.token = 'test-token'
      store.userInfo = { username: 'testuser' }

      store.logout()

      expect(store.isLoggedIn).toBe(false)
      expect(store.token).toBe('')
      expect(store.userInfo).toBeNull()
    })
  })
})
