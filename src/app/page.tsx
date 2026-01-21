'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { getNavigationPath } from '@/lib/navigation'
import { apiFetch } from '@/lib/api-path'
import { isClientExtensionMode } from '@/lib/client-extension-mode'

/**
 * Root page - redirects to appropriate destination
 *
 * Extension mode (unconfigured): → /setup
 * Extension mode (configured): → /dashboard
 * Standalone mode: → /dashboard
 */
export default function Home() {
  const router = useRouter()
  const [isChecking, setIsChecking] = useState(true)

  useEffect(() => {
    async function checkSetupStatus() {
      // Check if we're in extension mode based on URL
      const inExtensionMode = isClientExtensionMode()

      if (!inExtensionMode) {
        // Not in extension mode, go to dashboard (standalone)
        router.push(getNavigationPath('/dashboard'))
        return
      }

      // We're in extension mode, check if API is configured with timeout
      try {
        // Add 10-second timeout to prevent infinite hang
        const controller = new AbortController()
        const timeoutId = setTimeout(() => controller.abort(), 10000)

        const response = await apiFetch('/api/ipfabric/snapshots', {
          signal: controller.signal
        })

        clearTimeout(timeoutId)

        if (response.status === 401) {
          // Unauthorized - token not configured, go to setup
          console.error('Root - API returned 401, redirecting to setup')
          router.push(getNavigationPath('/setup'))
          return
        }

        if (response.ok) {
          // API works - go to dashboard
          router.push(getNavigationPath('/dashboard'))
        } else {
          // Other error - go to setup to allow reconfiguration
          console.error('Root - API returned error:', response.status)
          router.push(getNavigationPath('/setup'))
        }
      } catch (error) {
        console.error('Root - Error checking API (timeout or network error):', error)
        // On timeout or network error, redirect to setup
        router.push(getNavigationPath('/setup'))
      } finally {
        setIsChecking(false)
      }
    }

    checkSetupStatus()
  }, [router])

  return (
    <div className="flex items-center justify-center min-h-screen">
      <div className="text-center">
        <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mb-4"></div>
        <p className="text-gray-600">
          {isChecking ? 'Checking configuration...' : 'Redirecting...'}
        </p>
      </div>
    </div>
  )
}