/**
 * Navigation Helper for IP Fabric Extension
 *
 * Handles path prefixing for internal navigation when running as extension
 */

import { getApiBasePath } from './api-path'

/**
 * Get the full path for navigation with extension prefix if needed
 *
 * @param path - Relative path (e.g., '/dashboard', '/dashboard/devices')
 * @returns Full path with extension prefix
 *
 * @example
 * // In extension: /extensions-apps/netcompliance10/dashboard
 * // Standalone: /dashboard
 * getNavigationPath('/dashboard')
 */
export function getNavigationPath(path: string): string {
  const basePath = getApiBasePath()

  // Ensure path starts with /
  const normalizedPath = path.startsWith('/') ? path : `/${path}`

  return `${basePath}${normalizedPath}`
}

/**
 * Hook-compatible navigation helper
 * Use this with router.push()
 */
export function useNavigationPath() {
  return {
    push: (path: string) => getNavigationPath(path),
    getPath: getNavigationPath,
  }
}
