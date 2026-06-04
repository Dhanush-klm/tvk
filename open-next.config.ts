import { defineCloudflareConfig } from '@opennextjs/cloudflare'

// Minimal config for the migration spike — no R2 incremental cache yet.
// Add `incrementalCache: r2IncrementalCache` once an R2 bucket is bound.
export default defineCloudflareConfig()
