/**
 * API Path Helper for IP Fabric Extension
 *
 * When running as extension without basePath in next.config.js,
 * we need to manually prefix API calls with the extension path.
 */

/**
 * Get the API base path for the current environment
 *
 * Detects if running in IP Fabric extension by checking URL path
 */
export function getApiBasePath(): string {
  if (typeof window === 'undefined') {
    // Server-side: API routes are at root
    return ''
  }

  // Client-side: Check if we're in an extension path
  const pathname = window.location.pathname

  // Match pattern: /extensions-apps/SLUG/...
  const extensionMatch = pathname.match(/^(\/extensions-apps\/[^\/]+)/)

  if (extensionMatch) {
    // Running in extension mode
    return extensionMatch[1]
  }

  // Standalone mode
  return ''
}

/**
 * Create a properly prefixed API URL
 *
 * @param path - API path (e.g., '/api/ipfabric/snapshots')
 * @returns Full path with extension prefix if needed
 *
 * @example
 * // In extension: /extensions-apps/netcompliance4/api/ipfabric/snapshots
 * // Standalone: /api/ipfabric/snapshots
 * getApiPath('/api/ipfabric/snapshots')
 */
export function getApiPath(path: string): string {
  const basePath = getApiBasePath()

  // Ensure path starts with /
  const normalizedPath = path.startsWith('/') ? path : `/${path}`

  return `${basePath}${normalizedPath}`
}

/**
 * Wrapper for fetch that automatically prefixes API calls
 *
 * @param path - API path
 * @param options - Fetch options
 * @returns Fetch promise
 *
 * @example
 * const data = await apiFetch('/api/ipfabric/snapshots')
 */
export async function apiFetch(path: string, options?: RequestInit): Promise<Response> {
  const fullPath = getApiPath(path)
  return fetch(fullPath, options)
}
