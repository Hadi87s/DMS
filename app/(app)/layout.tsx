import SidebarLayout from '@/core/layouts/SidebarLayout'
import navigation from '@/navigation/sidebarRoutes'
import QuickAdd from '@/components/shell/QuickAdd'
import { serverLang } from '@/lib/serverLang'
import { createI18n } from '@/core/configs/i18n'

export const dynamic = 'force-dynamic'

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const t = createI18n(await serverLang()).t
  return (
    <SidebarLayout navItems={navigation(t)} appName={process.env.CLINIC_NAME || t('common.appName')} appBarRight={<QuickAdd />}>
      <div className='pb-16'>{children}</div>
    </SidebarLayout>
  )
}
