'use client'

import { useSearchParams, useRouter } from 'next/navigation'
import { ShieldX, ArrowLeft, Home } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { Suspense } from 'react'
import { Button } from '@/components/ui'

function UnauthorizedContent() {
  const searchParams = useSearchParams()
  const router = useRouter()
  const { t } = useTranslation()

  const resource = searchParams.get('resource')
  const action = searchParams.get('action')

  return (
    <div className="min-h-screen flex items-center justify-center px-4">
      <div className="max-w-sm w-full text-center p-8 border border-border rounded-xl bg-surface">
        <div className="w-20 h-20 rounded-full bg-danger/10 flex items-center justify-center mx-auto mb-6">
          <ShieldX size={40} className="text-danger" />
        </div>

        <h1 className="text-2xl font-bold mb-2">
          {t('errors.unauthorized.title', 'Access Denied')}
        </h1>

        <p className="text-muted-foreground mb-2">
          {t('errors.unauthorized.message', "You don't have permission to access this page.")}
        </p>

        {(resource || action) && (
          <p className="text-sm text-muted-foreground/70 mb-4">
            {resource && action
              ? t('errors.unauthorized.resourceAction', { resource, action, defaultValue: `Required: ${action} access to ${resource}` })
              : resource
                ? t('errors.unauthorized.resource', { resource, defaultValue: `Required access to: ${resource}` })
                : null}
          </p>
        )}

        <div className="flex gap-3 justify-center mt-6">
          <Button variant="secondary" className="gap-2" onPress={() => router.back()}>
            <ArrowLeft size={18} />
            {t('common.goBack', 'Go Back')}
          </Button>
          <Button variant="primary" className="gap-2" onPress={() => router.push('/dashboard')}>
            <Home size={18} />
            {t('common.goHome', 'Go to Dashboard')}
          </Button>
        </div>
      </div>
    </div>
  )
}

export default function UnauthorizedPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-muted-foreground">Loading...</p>
      </div>
    }>
      <UnauthorizedContent />
    </Suspense>
  )
}
