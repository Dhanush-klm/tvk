'use client'

import { useState } from 'react'
import { MapPin, Loader2, AlertTriangle } from 'lucide-react'
import { useTranslations } from 'next-intl'

const MADURAVOYAL_CENTER = { lat: 13.0675, lng: 80.1632 }
const MADURAVOYAL_RADIUS_KM = 6

function haversineKm(lat1: number, lng1: number, lat2: number, lng2: number): number {
  const R = 6371
  const dLat = ((lat2 - lat1) * Math.PI) / 180
  const dLng = ((lng2 - lng1) * Math.PI) / 180
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos((lat1 * Math.PI) / 180) * Math.cos((lat2 * Math.PI) / 180) * Math.sin(dLng / 2) ** 2
  return R * 2 * Math.asin(Math.sqrt(a))
}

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
  const [outsideConstituency, setOutsideConstituency] = useState(false)
  const t = useTranslations('gps')

  async function captureGPS() {
    setError('')
    setOutsideConstituency(false)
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
      const { latitude, longitude } = pos.coords
      const distKm = haversineKm(latitude, longitude, MADURAVOYAL_CENTER.lat, MADURAVOYAL_CENTER.lng)
      if (distKm > MADURAVOYAL_RADIUS_KM) setOutsideConstituency(true)
      onGpsCapture(latitude, longitude)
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

      {outsideConstituency && (
        <div className="text-xs text-yellow-800 bg-yellow-50 border border-yellow-300 rounded px-3 py-2 flex items-start gap-2">
          <AlertTriangle className="w-3.5 h-3.5 mt-0.5 shrink-0" />
          <span>{t('warnOutsideBoundary')}</span>
        </div>
      )}

      {error && (
        <div className="text-xs text-red-600 bg-red-50 border border-red-200 rounded px-3 py-2">
          {error}
        </div>
      )}
    </div>
  )
}
