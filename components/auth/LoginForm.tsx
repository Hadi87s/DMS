'use client'

import { useState, useEffect } from 'react'
import { useForm, Controller } from 'react-hook-form'
import { yupResolver } from '@hookform/resolvers/yup'
import * as yup from 'yup'
import { motion } from 'framer-motion'
import { useTranslation } from 'react-i18next'
import { Eye, EyeOff, ArrowLeft, Mail } from 'lucide-react'
import { Icon } from '@iconify/react'
import { Button, TextField, Input, InputGroup, FieldError, Separator, Spinner, FormFieldWrapper, ErrorMessage } from '@/components/ui'
import { useAuth } from '@/core/context/AuthContext'
import useLanguage from '@/core/hooks/useLanguage'

interface LoginFormData {
  email: string
  password: string
  [key: string]: unknown
}

interface LoginFormProps {
  showEmailForm: boolean
  setShowEmailForm: (show: boolean) => void
  onSwitchToSignup: () => void
  onSocialLogin: (provider: 'google' | 'microsoft') => void
  fillTrigger?: number
}

const staggerContainer = {
  hidden: {},
  show: { transition: { staggerChildren: 0.08, delayChildren: 0.08 } }
}

const fadeInUp = {
  hidden: { opacity: 0, y: 12 },
  show: { opacity: 1, y: 0, transition: { duration: 0.25, ease: 'easeOut' as const } }
}

const LoginForm: React.FC<LoginFormProps> = ({
  showEmailForm,
  setShowEmailForm,
  onSwitchToSignup,
  onSocialLogin,
  fillTrigger
}) => {
  const { t } = useTranslation()
  const { login, isLoading } = useAuth()
  const [showPassword, setShowPassword] = useState(false)
  const [errorMessage, setErrorMessage] = useState('')
  const { language } = useLanguage()

  const loginSchema = yup.object().shape({
    email: yup
      .string()
      .email(t('validation.invalidEmail', 'Invalid email address'))
      .required(t('validation.emailRequired', 'Email is required')),
    password: yup
      .string()
      .min(6, t('validation.passwordMin6', 'Password must be at least 6 characters'))
      .required(t('validation.passwordRequired', 'Password is required'))
  })

  const {
    control,
    handleSubmit,
    setValue,
    formState: { errors }
  } = useForm<LoginFormData>({
    defaultValues: { email: '', password: '' },
    resolver: yupResolver(loginSchema)
  })

  useEffect(() => {
    if (fillTrigger) {
      setValue('email', 'admin@test.com')
      setValue('password', 'password123')
    }
  }, [fillTrigger, setValue])

  const onSubmit = async (data: LoginFormData) => {
    setErrorMessage('')
    await login(data, error => {
      setErrorMessage(typeof error === 'string' ? error : 'Login failed')
    })
  }

  return (
    <motion.div
      className="flex flex-col gap-6"
      variants={staggerContainer}
      initial="hidden"
      animate="show"
      exit="hidden"
    >
      <motion.div variants={fadeInUp}>
        <h1 className="text-2xl font-bold text-center mb-1">{t('login.brand', 'Welcome Back')}</h1>
      </motion.div>

      <motion.div variants={fadeInUp}>
        <p className="text-sm text-muted-foreground text-center">
          {t('login.subtitle', 'Sign in to continue to your account')}
        </p>
      </motion.div>

      <motion.div variants={fadeInUp}>
        {!showEmailForm ? (
          <motion.div className="flex flex-col gap-4" variants={staggerContainer} initial="hidden" animate="show">
            <motion.div variants={fadeInUp}>
              <Button fullWidth variant="secondary" className="gap-2" onPress={() => onSocialLogin('google')}>
                <Icon icon="mdi:google" />
                {t('login.signInWithGoogle', 'Sign in with Google')}
              </Button>
            </motion.div>

            <motion.div variants={fadeInUp}>
              <Button fullWidth variant="secondary" className="gap-2" onPress={() => onSocialLogin('microsoft')}>
                <Icon icon="mdi:microsoft" />
                {t('login.signInWithMicrosoft', 'Sign in with Microsoft')}
              </Button>
            </motion.div>

            <motion.div variants={fadeInUp}>
              <div className="flex items-center gap-3 my-2">
                <Separator className="flex-1" />
                <span className="text-sm text-muted-foreground">{t('login.or', 'or')}</span>
                <Separator className="flex-1" />
              </div>
            </motion.div>

            <motion.div variants={fadeInUp}>
              <Button fullWidth variant="primary" className="gap-2" onPress={() => setShowEmailForm(true)}>
                <Mail size={18} />
                {t('login.signInWithEmail', 'Sign in with Email')}
              </Button>
            </motion.div>

            <motion.div variants={fadeInUp}>
              <p className="text-sm text-muted-foreground text-center mt-4">
                {t('login.dontHaveAccount', "Don't have an account?")}{' '}
                <Button
                  variant="ghost"
                  size="sm"
                  className="h-auto min-w-0 p-0 text-accent"
                  onPress={() => { setShowEmailForm(false); onSwitchToSignup() }}
                >
                  {t('login.signUp', 'Sign Up')}
                </Button>
              </p>
            </motion.div>
          </motion.div>
        ) : (
          <form onSubmit={handleSubmit(onSubmit)}>
            <motion.div className="flex flex-col gap-4" variants={staggerContainer} initial="hidden" animate="show">
              <ErrorMessage message={errorMessage} />

              <motion.div variants={fadeInUp}>
                <FormFieldWrapper title={t('login.email', 'Email')}>
                  <Controller
                    name="email"
                    control={control}
                    render={({ field }) => (
                      <TextField
                        value={field.value}
                        onChange={field.onChange}
                        onBlur={field.onBlur}
                        name={field.name}
                        isInvalid={!!errors.email}
                      >
                        <Input ref={field.ref} placeholder={t('login.emailPlaceholder', 'your@email.com')} />
                        <FieldError>{errors.email?.message}</FieldError>
                      </TextField>
                    )}
                  />
                </FormFieldWrapper>
              </motion.div>

              <motion.div variants={fadeInUp}>
                <FormFieldWrapper title={t('login.password', 'Password')}>
                  <Controller
                    name="password"
                    control={control}
                    render={({ field }) => (
                      <TextField
                        value={field.value}
                        onChange={field.onChange}
                        onBlur={field.onBlur}
                        name={field.name}
                        type={showPassword ? 'text' : 'password'}
                        isInvalid={!!errors.password}
                      >
                        <InputGroup>
                          <InputGroup.Input ref={field.ref} placeholder="••••••••" />
                          <InputGroup.Suffix>
                            <button
                              type="button"
                              className="text-muted-foreground hover:text-foreground"
                              onClick={() => setShowPassword(v => !v)}
                              onMouseDown={e => e.preventDefault()}
                            >
                              {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                            </button>
                          </InputGroup.Suffix>
                        </InputGroup>
                        <FieldError>{errors.password?.message}</FieldError>
                      </TextField>
                    )}
                  />
                </FormFieldWrapper>
              </motion.div>

              <motion.div variants={fadeInUp}>
                <Button type="submit" fullWidth variant="primary" className="mt-2 gap-2" isPending={isLoading}>
                  {({ isPending }) => (
                    <>
                      {isPending && <Spinner size="sm" color="current" />}
                      {t('login.signIn', 'Sign In')}
                    </>
                  )}
                </Button>
              </motion.div>

              <motion.div variants={fadeInUp}>
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  className="gap-2"
                  onPress={() => setShowEmailForm(false)}
                >
                  <ArrowLeft size={16} style={{ transform: language === 'ar' ? 'rotate(180deg)' : 'none' }} />
                  {t('login.backToSocial', 'Back to social login')}
                </Button>
              </motion.div>
            </motion.div>
          </form>
        )}
      </motion.div>
    </motion.div>
  )
}

export default LoginForm
