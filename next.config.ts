import type { NextConfig } from 'next'
import createNextIntlPlugin from 'next-intl/plugin'
import { initOpenNextCloudflareForDev } from '@opennextjs/cloudflare'

const withNextIntl = createNextIntlPlugin('./i18n/request.ts')

const nextConfig: NextConfig = {}

// Populates Cloudflare bindings/env into `next dev` (no-op in production build).
initOpenNextCloudflareForDev()

export default withNextIntl(nextConfig)
