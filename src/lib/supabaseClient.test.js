import { describe, it, expect, vi } from 'vitest'

describe('supabaseClient', () => {
  it('throws a descriptive error when VITE_SUPABASE_URL is missing', async () => {
    vi.resetModules()
    vi.stubEnv('VITE_SUPABASE_URL', '')
    vi.stubEnv('VITE_SUPABASE_ANON_KEY', 'some-key')

    await expect(() => import('./supabaseClient.js')).rejects.toThrow(
      'Supabase environment variables are missing. Set VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY in your .env file.'
    )

    vi.unstubAllEnvs()
  })

  it('throws a descriptive error when VITE_SUPABASE_ANON_KEY is missing', async () => {
    vi.resetModules()
    vi.stubEnv('VITE_SUPABASE_URL', 'https://example.supabase.co')
    vi.stubEnv('VITE_SUPABASE_ANON_KEY', '')

    await expect(() => import('./supabaseClient.js')).rejects.toThrow(
      'Supabase environment variables are missing. Set VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY in your .env file.'
    )

    vi.unstubAllEnvs()
  })

  it('throws a descriptive error when both env vars are missing', async () => {
    vi.resetModules()
    vi.stubEnv('VITE_SUPABASE_URL', '')
    vi.stubEnv('VITE_SUPABASE_ANON_KEY', '')

    await expect(() => import('./supabaseClient.js')).rejects.toThrow(
      'Supabase environment variables are missing. Set VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY in your .env file.'
    )

    vi.unstubAllEnvs()
  })

  it('exports a supabase client when both env vars are present', async () => {
    vi.resetModules()
    vi.stubEnv('VITE_SUPABASE_URL', 'https://example.supabase.co')
    vi.stubEnv('VITE_SUPABASE_ANON_KEY', 'test-anon-key')

    const { supabase } = await import('./supabaseClient.js')
    expect(supabase).toBeDefined()
    expect(typeof supabase).toBe('object')

    vi.unstubAllEnvs()
  })
})
