'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { useTranslations } from 'next-intl'
import { createClient } from '@/lib/supabase/client'
import { TVKLogo } from '@/components/layout/TVKLogo'
import { LocaleSwitcher } from '@/components/shared/LocaleSwitcher'

export default function LoginPage() {
  const router = useRouter()
  const t = useTranslations('login')
  const [email, setEmail]       = useState('')
  const [password, setPassword] = useState('')
  const [error, setError]       = useState('')
  const [loading, setLoading]   = useState(false)

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError('')
    setLoading(true)

    const supabase = createClient()
    const { data, error: signInError } = await supabase.auth.signInWithPassword({ email, password })

    if (signInError || !data.user) {
      setError(t('invalidCredentials'))
      setLoading(false)
      return
    }

    const role = data.user.user_metadata?.role as string | undefined
    if (role === 'officer')        router.push('/portal/my-tickets')
    else if (role === 'volunteer') router.push('/portal/submit-behalf')
    else                           router.push('/portal/dashboard')
  }

  return (
    <div className="flex flex-col items-center gap-6 w-full max-w-sm">
      <div className="text-center">
        <div className="flex justify-center mb-4">
          <TVKLogo size="md" variant="on-light" />
        </div>
        <div className="inline-block bg-[#B71C1C] text-white text-xs font-semibold px-3 py-1 rounded-full uppercase tracking-wide mb-3">
          {t('staffOnly')}
        </div>
        <h1 className="text-2xl font-bold text-gray-800">{t('appName')}</h1>
        <p className="text-sm text-gray-500 mt-1">{t('subtitle')}</p>
      </div>

      <form onSubmit={handleSubmit} className="w-full bg-white rounded-2xl shadow-sm border border-gray-200 p-6 space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1.5">{t('email')}</label>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            autoComplete="email"
            placeholder={t('emailPlaceholder')}
            disabled={loading}
            className="w-full border border-gray-300 rounded-lg px-3 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-[#B71C1C]/30 focus:border-[#B71C1C] transition"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1.5">{t('password')}</label>
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            autoComplete="current-password"
            placeholder="••••••••"
            disabled={loading}
            className="w-full border border-gray-300 rounded-lg px-3 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-[#B71C1C]/30 focus:border-[#B71C1C] transition"
          />
        </div>

        {error && (
          <p className="text-sm text-red-600 bg-red-50 px-3 py-2 rounded-lg">{error}</p>
        )}

        <button
          type="submit"
          disabled={loading}
          className="w-full bg-[#B71C1C] text-white py-3 rounded-lg text-sm font-semibold hover:bg-[#7F1212] transition-colors disabled:opacity-50"
        >
          {loading ? t('signingIn') : t('signIn')}
        </button>
      </form>

      <div className="flex items-center gap-3">
        <LocaleSwitcher variant="dark" />
      </div>

      <p className="text-xs text-gray-400 text-center">
        {t('invitationOnly')}
      </p>
    </div>
  )
}
