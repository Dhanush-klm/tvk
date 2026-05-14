'use client'

import { useState } from 'react'
import { MapPin, Loader2 } from 'lucide-react'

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

  async function captureGPS() {
    setError('')
    setLoading(true)

    if (!navigator.geolocation) {
      setError('Your browser does not support location. Please type your address below.')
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
        setError('Location permission denied. Please allow location access in your browser settings and try again.')
      } else if (e.code === 2) {
        setError('Location unavailable. Please type your address below.')
      } else if (e.code === 3) {
        setError('Location request timed out. Please try again or type your address.')
      } else {
        setError('Could not get location. Please type your address below.')
      }
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="space-y-3">
      <label className="block text-sm font-medium text-gray-700">Location</label>

      <button
        type="button"
        onClick={captureGPS}
        disabled={loading}
        className="flex items-center gap-2 px-4 py-2.5 border-2 border-[#B71C1C] text-[#B71C1C] rounded-md text-sm font-medium hover:bg-[#B71C1C] hover:text-white transition-colors disabled:opacity-50"
      >
        {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <MapPin className="w-4 h-4" />}
        {loading ? 'Getting location…' : 'Use My Location'}
      </button>

      {gpsLat && gpsLng && (
        <p className="text-xs text-green-700 font-medium flex items-center gap-1">
          <MapPin className="w-3 h-3" /> GPS captured ({gpsLat.toFixed(5)}, {gpsLng.toFixed(5)})
        </p>
      )}

      {error && (
        <div className="text-xs text-red-600 bg-red-50 border border-red-200 rounded px-3 py-2">
          {error}
        </div>
      )}

      <input
        type="text"
        value={locationText}
        onChange={(e) => onLocationTextChange(e.target.value)}
        placeholder="Or type your address / area name"
        className="w-full border border-gray-300 rounded-md px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#B71C1C]"
      />
    </div>
  )
}
