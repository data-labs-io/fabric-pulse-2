/**
 * Extension Mode Detection & Credential Management
 *
 * Handles IP Fabric Extension detection and credential retrieval
 * with support for auto-detection and stored tokens
 */

import { getStoredToken, hasStoredToken } from './token-storage'

/**
 * Check if running as IP Fabric Extension (server-side)
 */
export function isExtensionMode(): boolean {
  // If explicitly disabled via environment, never return true
  if (process.env.IS_IPF_EXTENSION === 'false') {
    return false
  }

  // Check if we're in extension mode via environment flag or stored token
  const envFlag = process.env.IS_IPF_EXTENSION === 'true'
  const storedToken = hasStoredToken()

  return !!(envFlag || storedToken)
}

/**
 * Auto-detect IP Fabric URL from request headers
 */
export function autoDetectApiUrl(request?: Request): string | null {
  if (!request) return null

  try {
    // Try multiple header strategies
    const host =
      request.headers.get('host') ||
      request.headers.get('x-forwarded-host') ||
      request.headers.get('x-original-host')

    if (!host) return null

    // Determine protocol
    const proto =
      request.headers.get('x-forwarded-proto') ||
      request.headers.get('x-forwarded-protocol') ||
      'https'

    // Construct URL
    const url = `${proto}://${host}`

    // Validate it looks like a proper URL
    try {
      new URL(url)
      return url
    } catch {
      return null
    }
  } catch (error) {
    console.error('Error auto-detecting API URL:', error)
    return null
  }
}

/**
 * Get IP Fabric credentials with auto-detection and stored token support
 *
 * Priority order:
 * 1. Stored token (from setup page)
 * 2. Environment variables
 * 3. Auto-detected URL (if request provided)
 */
export function getExtensionCredentials(request?: Request) {
  // Get stored token (from setup page)
  const storedToken = getStoredToken()

  // Auto-detect URL from request if available
  const autoDetectedUrl = request ? autoDetectApiUrl(request) : null

  // Priority: auto-detected → env var → empty
  const apiUrl = autoDetectedUrl || process.env.IPF_API_URL || ''

  // Priority: stored token → env var → empty
  const apiToken = storedToken || process.env.IPF_API_TOKEN || ''

  // Log credentials status for production debugging
  if (!apiUrl || !apiToken) {
    console.error('[extension-mode] Missing credentials:', {
      hasApiUrl: !!apiUrl,
      hasApiToken: !!apiToken,
      isAutoDetected: !!autoDetectedUrl,
      isStored: !!storedToken,
      hasEnvUrl: !!process.env.IPF_API_URL,
      hasEnvToken: !!process.env.IPF_API_TOKEN
    })
  }

  return {
    apiUrl,
    apiToken,
    isAutoDetected: !!autoDetectedUrl,
    isStored: !!storedToken,
  }
}

/**
 * Check if extension is configured (has token)
 */
export function isExtensionConfigured(): boolean {
  return !!(getStoredToken() || process.env.IPF_API_TOKEN)
}
