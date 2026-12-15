'use client'

import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useTranslation } from 'react-i18next'
import { Icon } from '@iconify/react'
import { Button } from '@/components/ui'
import BrandLogo from '@/components/landing/BrandLogo'
import LoginForm from '@/components/auth/LoginForm'
import SignupForm from '@/components/auth/SignupForm'
import LanguageDropdown from '@/components/common/LanguageDropdown'
import useLanguage from '@/core/hooks/useLanguage'


const HeroCard = ({ icon, title, desc, delay = 0 }: { icon: string; title: string; desc: string; delay?: number }) => (
  <motion.div
    initial={{ opacity: 0, x: -30 }}
    animate={{ opacity: 1, x: 0 }}
    transition={{ delay, duration: 0.6 }}
    className="p-6 rounded-xl border border-border bg-card/50 backdrop-blur-xl w-full max-w-[380px] flex gap-4 items-start hover:border-primary hover:-translate-y-1 transition-all duration-300"
  >
    <div className="w-10 h-10 rounded-lg bg-primary flex items-center justify-center flex-shrink-0">
      <Icon icon={icon} color="white" fontSize={24} />
    </div>
    <div>
      <h3 className="text-base font-extrabold text-foreground mb-1">{title}</h3>
      <p className="text-sm text-muted-foreground leading-relaxed">{desc}</p>
    </div>
  </motion.div>
)

const HeroBefore = () => {
  const { t } = useTranslation()
  return (
    <div className="flex flex-col gap-8 p-12 h-full justify-center">
      <div>
        <span className="text-xs font-black uppercase tracking-[2px] text-primary block mb-2">
          {t('login.heroBefore.overline', 'Welcome Back')}
        </span>
        <h2 className="text-5xl font-black tracking-tight mb-3">
          {t('login.heroBefore.title', 'Sign in to your account')}
        </h2>
        <p className="text-lg text-muted-foreground max-w-[450px]">
          {t('login.heroBefore.subtitle', 'Access your dashboard and manage your business')}
        </p>
      </div>
      <div className="flex flex-col gap-4">
        <HeroCard icon="lucide:trending-up" title={t('login.heroBefore.card1.title', 'Analytics Dashboard')} desc={t('login.heroBefore.card1.desc', 'Track your performance with real-time insights')} delay={0.2} />
        <HeroCard icon="lucide:shield-check" title={t('login.heroBefore.card2.title', 'Secure Access')} desc={t('login.heroBefore.card2.desc', 'Your data is protected with enterprise-grade security')} delay={0.3} />
      </div>
    </div>
  )
}

const HeroAfter = () => {
  const { t } = useTranslation()
  return (
    <div className="flex flex-col gap-8 p-12 h-full justify-center">
      <div>
        <span className="text-xs font-black uppercase tracking-[2px] text-primary block mb-2">
          {t('login.heroAfter.overline', 'Get Started')}
        </span>
        <h2 className="text-5xl font-black tracking-tight mb-3">
          {t('login.heroAfter.title', 'Create your account')}
        </h2>
        <p className="text-lg text-muted-foreground max-w-[450px]">
          {t('login.heroAfter.subtitle', 'Join thousands of businesses already using our platform')}
        </p>
      </div>
      <div className="flex flex-col gap-4">
        <HeroCard icon="lucide:zap" title={t('login.heroAfter.card1.title', 'Quick Setup')} desc={t('login.heroAfter.card1.desc', 'Get started in minutes with our simple onboarding')} delay={0.2} />
        <HeroCard icon="lucide:users" title={t('login.heroAfter.card2.title', 'Team Collaboration')} desc={t('login.heroAfter.card2.desc', 'Invite your team and work together seamlessly')} delay={0.3} />
      </div>
    </div>
  )
}

export default function LoginPage() {
  const [currentView, setCurrentView] = useState<'login' | 'signup'>('login')
  const [showEmailForm, setShowEmailForm] = useState(false)
  const [fillTrigger, setFillTrigger] = useState(0)
  const { language } = useLanguage()
  const isRTL = language === 'ar'

  const handleFillCredentials = () => {
    setShowEmailForm(true)
    setFillTrigger(t => t + 1)
  }

  // In LTR: slider sits on the right half (login=left:47%) or left half (signup=left:0%)
  // In RTL: slider sits on the left half  (login=right:47%) or right half (signup=right:0%)
  const sliderOffset = currentView === 'login' ? '47%' : '0%'

  // Border that visually separates the slider panel from the hero area
  // LTR login  → slider on right  → left border divides it from the left hero
  // LTR signup → slider on left   → right border divides it from the right hero
  // RTL login  → slider on left   → right border divides it from the right hero
  // RTL signup → slider on right  → left border divides it from the left hero
  const borderStyle = (() => {
    const b = '1px solid hsl(var(--border))'
    if (!isRTL) return { borderLeft: currentView === 'login' ? b : 'none', borderRight: currentView === 'signup' ? b : 'none' }
    return { borderRight: currentView === 'login' ? b : 'none', borderLeft: currentView === 'signup' ? b : 'none' }
  })()

  // Hero exit/enter direction flips in RTL
  const heroBeforeExitX = isRTL ? 80 : -80
  const heroAfterExitX = isRTL ? -80 : 80

  return (
    <div className="relative h-screen bg-background overflow-hidden">
      {/* Hero Areas */}
      <div className="relative w-full h-full hidden md:flex z-[1]">
        {/* HeroBefore: left side in LTR, right side in RTL */}
        <motion.div
          initial={false}
          animate={{ opacity: currentView === 'login' ? 1 : 0, x: currentView === 'login' ? 0 : heroBeforeExitX, scale: currentView === 'login' ? 1 : 0.95 }}
          transition={{ duration: 0.6, ease: 'easeInOut' }}
          className={`absolute top-0 w-[47%] h-full ${isRTL ? 'right-0' : 'left-0'}`}
        >
          <HeroBefore />
        </motion.div>
        {/* HeroAfter: right side in LTR, left side in RTL */}
        <motion.div
          initial={false}
          animate={{ opacity: currentView === 'signup' ? 1 : 0, x: currentView === 'signup' ? 0 : heroAfterExitX, scale: currentView === 'signup' ? 1 : 0.95 }}
          transition={{ duration: 0.6, ease: 'easeInOut' }}
          className={`absolute top-0 w-[47%] h-full ${isRTL ? 'left-0' : 'right-0'}`}
        >
          <HeroAfter />
        </motion.div>
      </div>

      {/* Slider Panel */}
      <motion.div
        initial={false}
        animate={{ [isRTL ? 'right' : 'left']: sliderOffset }}
        transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
        className="absolute top-0 w-full md:w-[53%] h-full bg-background/80 dark:bg-background/75 backdrop-blur-[40px] flex items-center justify-center px-6 md:px-12 z-10 border-border overflow-y-auto"
        style={{ ...borderStyle, boxShadow: '0 25px 50px -12px rgba(0,0,0,0.5)' }}
      >
        <div className="w-full max-w-[480px] py-12">
          {/* Header */}
          <div className="absolute top-6 left-6 right-6 flex items-center justify-between z-[11]">
            <BrandLogo size="lg" withText href="/" />
            <LanguageDropdown />
          </div>

          <AnimatePresence mode="wait">
            {currentView === 'login' ? (
              <motion.div
                key="login-panel"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.5 }}
              >
                <LoginForm
                  showEmailForm={showEmailForm}
                  setShowEmailForm={setShowEmailForm}
                  onSwitchToSignup={() => { setShowEmailForm(false); setCurrentView('signup') }}
                  onSocialLogin={provider => console.log(`Login with ${provider}`)}
                  fillTrigger={fillTrigger}
                />
              </motion.div>
            ) : (
              <motion.div
                key="signup-panel"
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 20 }}
                transition={{ duration: 0.5 }}
              >
                <SignupForm onSwitchToLogin={() => { setShowEmailForm(false); setCurrentView('login') }} />
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </motion.div>

      {/* Test credentials toast trigger */}
      {currentView === 'login' && (
        <div className="fixed bottom-4 left-1/2 -translate-x-1/2 z-20 flex items-center gap-3 bg-card border border-border rounded-lg px-4 py-2 shadow-lg text-sm">
          <span className="text-muted-foreground">Test credentials: admin@test.com / password123</span>
          <Button size="sm" variant="primary" onPress={handleFillCredentials}>Fill</Button>
        </div>
      )}
    </div>
  )
}
