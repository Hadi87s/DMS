import SidebarLayout from '@/core/layouts/SidebarLayout'
import navigation from '@/navigation/sidebarRoutes'
import { fetchDynamicRoutes } from '@/navigation/dynamicRoutes'

export default async function HomeLayout({ children }: { children: React.ReactNode }) {
  let dynamicNavItems: Awaited<ReturnType<typeof fetchDynamicRoutes>> = []
  try {
    dynamicNavItems = await fetchDynamicRoutes()
  } catch (error) {
    console.error('Failed to fetch dynamic nav routes:', error)
  }

  return (
    <SidebarLayout navItems={navigation()} dynamicNavItems={dynamicNavItems} appName='Starship'>
      {children}
    </SidebarLayout>
  )
}
