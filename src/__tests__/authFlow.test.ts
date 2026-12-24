import { beforeEach, describe, expect, it, vi } from 'vitest'
import type { AxiosAdapter, InternalAxiosRequestConfig } from 'axios'

import { api } from '@/services/api'
import { tokenStorage } from '@/services/tokenStorage'
import { useAuthStore } from '@/store/authStore'

describe('Fluxo de Autenticação e Refresh Token', () => {
  const originalAdapter = api.defaults.adapter

  beforeEach(() => {
    localStorage.clear()
    useAuthStore.getState().clearSession()
    api.defaults.adapter = originalAdapter
    vi.restoreAllMocks()
  })

  it('setSession salva tokens no tokenStorage e autentica no authStore', () => {
    const user = { id: 'u1', name: 'Patric', email: 'patric@example.com' }
    useAuthStore.getState().setSession(user, 'access-123', 'refresh-456')

    expect(useAuthStore.getState().isAuthenticated).toBe(true)
    expect(useAuthStore.getState().user).toEqual(user)
    expect(tokenStorage.getAccess()).toBe('access-123')
    expect(tokenStorage.getRefresh()).toBe('refresh-456')
  })

  it('clearSession remove tokens do tokenStorage e limpa estado', () => {
    useAuthStore.getState().setSession({ id: 'u1', name: 'Patric', email: 'patric@example.com' }, 'access-123', 'refresh-456')
    useAuthStore.getState().clearSession()

    expect(useAuthStore.getState().isAuthenticated).toBe(false)
    expect(useAuthStore.getState().user).toBeNull()
    expect(tokenStorage.getAccess()).toBeNull()
    expect(tokenStorage.getRefresh()).toBeNull()
  })

  it('interceptor de request injeta Authorization Bearer quando há accessToken', async () => {
    tokenStorage.set('token-abc', 'refresh-xyz')

    let capturedAuth: unknown
    const mockAdapter: AxiosAdapter = async (config: InternalAxiosRequestConfig) => {
      capturedAuth = config.headers?.Authorization
      return {
        data: { ok: true },
        status: 200,
        statusText: 'OK',
        headers: {},
        config,
      }
    }
    api.defaults.adapter = mockAdapter

    const res = await api.get('/accounts')
    expect(res.data).toEqual({ ok: true })
    expect(capturedAuth).toBe('Bearer token-abc')
  })

  it('interceptor de response não tenta refresh em rotas de auth (/auth/login)', async () => {
    tokenStorage.set('expired-token', 'refresh-xyz')

    const mockAdapter: AxiosAdapter = async (config: InternalAxiosRequestConfig) => {
      throw {
        isAxiosError: true,
        config,
        response: { status: 401, data: { message: 'Invalid credentials' } },
      }
    }
    api.defaults.adapter = mockAdapter

    await expect(api.post('/auth/login', { email: 'a@b.com', password: '123' })).rejects.toMatchObject({
      response: { status: 401 },
    })
    expect(tokenStorage.getAccess()).toBe('expired-token')
  })

  it('interceptor de response limpa sessão quando 401 ocorre sem refreshToken', async () => {
    useAuthStore.getState().setSession({ id: 'u1', name: 'Patric', email: 'p@p.com' }, 'expired-token', '')
    localStorage.removeItem('refreshToken')

    const mockAdapter: AxiosAdapter = async (config: InternalAxiosRequestConfig) => {
      throw {
        isAxiosError: true,
        config,
        response: { status: 401, data: { message: 'Unauthorized' } },
      }
    }
    api.defaults.adapter = mockAdapter

    await expect(api.get('/transactions')).rejects.toMatchObject({
      response: { status: 401 },
    })

    expect(useAuthStore.getState().isAuthenticated).toBe(false)
    expect(tokenStorage.getAccess()).toBeNull()
  })
})
