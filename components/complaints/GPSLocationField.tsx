'use client'

import { useState } from 'react'
import { MapPin, Loader2 } from 'lucide-react'
import { useTranslations } from 'next-intl'

interface Props {
  locationText: string
  gpsLat: number | null
  gpsLng: number | null
  onLocationTextChange: (val: string) => void
  onGpsCapture: (lat: number, lng: number) => void
}

export function GPSLocationField({ locationText, gpsLat, gpsLng, onLocationTextChange, onGpsCapture }: Props) {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const t = useTranslations('gps')

  async function captureGPS() {
    setError('')
    setLoading(true)

    if (!navigator.geolocation) {
      setError(t('errorNoSupport'))
      setLoading(false)
      return
    }

    try {
      const pos = await new Promise<GeolocationPosition>((resolve, reject) =>
        navigator.geolocation.getCurrentPosition(resolve, reject, {
          timeout: 300000,
          enableHighAccuracy: false,
          maximumAge: 60000,
        }),
      )
      onGpsCapture(pos.coords.latitude, pos.coords.longitude)
    } catch (err) {
      const e = err as GeolocationPositionError
      if (e.code === 1) {
        setError(t('errorDenied'))
      } else if (e.code === 2) {
        setError(t('errorUnavailable'))
      } else if (e.code === 3) {
        setError(t('errorTimeout'))
      } else {
        setError(t('errorFallback'))
      }
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="space-y-3">
      {/* Text address input — primary */}
      <input
        type="text"
        value={locationText}
        onChange={(e) => onLocationTextChange(e.target.value)}
        placeholder={t('addressPlaceholder')}
        className="w-full border border-gray-300 rounded-md px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#B71C1C]"
      />

      {/* GPS — optional */}
      <div className="flex items-center gap-3">
        <div className="flex-1 border-t border-gray-200" />
        <span className="text-xs text-gray-400">or pin on map</span>
        <div className="flex-1 border-t border-gray-200" />
      </div>

      <button
        type="button"
        onClick={captureGPS}
        disabled={loading}
        className="flex items-center gap-2 px-4 py-2 border border-gray-300 text-gray-600 rounded-md text-sm hover:border-[#B71C1C] hover:text-[#B71C1C] transition-colors disabled:opacity-50"
      >
        {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <MapPin className="w-4 h-4" />}
        {loading ? t('gettingLocation') : t('useMyLocation')}
      </button>

      {gpsLat && gpsLng && (
        <p className="text-xs text-green-700 font-medium flex items-center gap-1">
          <MapPin className="w-3 h-3" /> {t('gpsCaptured')} ({gpsLat.toFixed(5)}, {gpsLng.toFixed(5)})
        </p>
      )}

      {error && (
        <div className="text-xs text-red-600 bg-red-50 border border-red-200 rounded px-3 py-2">
          {error}
        </div>
      )}
    </div>
  )
}
