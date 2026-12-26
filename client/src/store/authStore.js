import { create } from 'zustand'
import { api } from '../lib/api'

export const useAuthStore = create((set) => ({
  user: null,
  checking: true,

  fetchMe: async () => {
    try {
      const { user } = await api('/auth/me')
      set({ user, checking: false })
    } catch {
      set({ user: null, checking: false })
    }
  },

  login: async (email, password) => {
    const { user } = await api('/auth/login', { method: 'POST', body: { email, password } })
    set({ user })
    return user
  },

  logout: async () => {
    await api('/auth/logout', { method: 'POST' })
    set({ user: null })
  },
}))
