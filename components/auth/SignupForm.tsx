'use client'

import { useState } from 'react'
import { useForm, Controller } from 'react-hook-form'
import { yupResolver } from '@hookform/resolvers/yup'
import * as yup from 'yup'
import { motion } from 'framer-motion'
import { useTranslation } from 'react-i18next'
import { Eye, EyeOff } from 'lucide-react'
import { Button, TextField, Input, InputGroup, FieldError, Spinner, FormFieldWrapper, ErrorMessage } from '@/components/ui'
import { useAuth } from '@/core/context/AuthContext'
import type { UserRole } from '@/lib/abilities'

interface SignupFormData {
  firstName: string
  lastName: string
  email: string
  password: string
  confirmPassword: string
  phone: string
  role: UserRole
  [key: string]: unknown
}

interface SignupFormProps {
  onSwitchToLogin: () => void
}

const staggerContainer = {
  hidden: {},
  show: { transition: { staggerChildren: 0.08, delayChildren: 0.08 } }
}

const fadeInUp = {
  hidden: { opacity: 0, y: 32 },
  show: { opacity: 1, y: 0, transition: { duration: 0.25, ease: 'easeOut' as const } }
}

const SignupForm: React.FC<SignupFormProps> = ({ onSwitchToLogin }) => {
  const { t } = useTranslation()
  const { signup, isLoading } = useAuth()
  const [showPassword, setShowPassword] = useState(false)
  const [errorMessage, setErrorMessage] = useState('')

  const signupSchema = yup.object().shape({
    firstName: yup.string().required(t('validation.firstNameRequired', 'First name is required')),
    lastName: yup.string().required(t('validation.lastNameRequired', 'Last name is required')),
    email: yup.string().email(t('validation.invalidEmail', 'Invalid email address')).required(t('validation.emailRequired', 'Email is required')),
    phone: yup.string().required(t('validation.phoneRequired', 'Phone is required')),
    role: yup.string().oneOf(['admin', 'manager', 'agent', 'viewer']).required(t('validation.roleRequired', 'Role is required')),
    password: yup.string().min(8, t('validation.passwordMin8', 'Password must be at least 8 characters')).required(t('validation.passwordRequired', 'Password is required')),
    confirmPassword: yup.string().oneOf([yup.ref('password')], t('validation.passwordsDoNotMatch', 'Passwords do not match')).required(t('validation.confirmPasswordRequired', 'Please confirm your password'))
  })

  const { control, handleSubmit, formState: { errors, isSubmitting } } = useForm<SignupFormData>({
    defaultValues: { firstName: '', lastName: '', email: '', phone: '', password: '', confirmPassword: '', role: 'viewer' },
    resolver: yupResolver(signupSchema)
  })

  const onSubmit = async (data: SignupFormData) => {
    setErrorMessage('')
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    const { confirmPassword, firstName, lastName, ...rest } = data
    await signup({ ...rest, name: `${firstName} ${lastName}` }, error => {
      setErrorMessage(typeof error === 'string' ? error : 'Signup failed')
    })
  }

  return (
    <motion.div className="flex flex-col gap-4" variants={staggerContainer} initial="hidden" animate="show" exit="hidden">
      <motion.div variants={fadeInUp}>
        <h1 className="text-2xl font-bold text-center mb-1">{t('signup.title', 'Create Account')}</h1>
      </motion.div>

      <motion.div variants={fadeInUp}>
        <p className="text-sm text-muted-foreground text-center">{t('signup.subtitle', 'Sign up to get started')}</p>
      </motion.div>

      <motion.div variants={fadeInUp}>
        <form onSubmit={handleSubmit(onSubmit)}>
          <div className="flex flex-col gap-4">
            <ErrorMessage message={errorMessage} />

            <div className="flex flex-col sm:flex-row gap-4">
              <FormFieldWrapper title={t('signup.firstName', 'First Name')} className="w-full">
                <Controller
                  name="firstName"
                  control={control}
                  render={({ field }) => (
                    <TextField
                      value={field.value}
                      onChange={field.onChange}
                      onBlur={field.onBlur}
                      name={field.name}
                      isInvalid={!!errors.firstName}
                    >
                      <Input ref={field.ref} placeholder={t('signup.firstNamePlaceholder', 'John')} />
                      <FieldError>{errors.firstName?.message}</FieldError>
                    </TextField>
                  )}
                />
              </FormFieldWrapper>

              <FormFieldWrapper title={t('signup.lastName', 'Last Name')} className="w-full">
                <Controller
                  name="lastName"
                  control={control}
                  render={({ field }) => (
                    <TextField
                      value={field.value}
                      onChange={field.onChange}
                      onBlur={field.onBlur}
                      name={field.name}
                      isInvalid={!!errors.lastName}
                    >
                      <Input ref={field.ref} placeholder={t('signup.lastNamePlaceholder', 'Doe')} />
                      <FieldError>{errors.lastName?.message}</FieldError>
                    </TextField>
                  )}
                />
              </FormFieldWrapper>
            </div>

            <FormFieldWrapper title={t('signup.email', 'Email')}>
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
                    <Input ref={field.ref} placeholder={t('signup.emailPlaceholder', 'your@email.com')} />
                    <FieldError>{errors.email?.message}</FieldError>
                  </TextField>
                )}
              />
            </FormFieldWrapper>

            <FormFieldWrapper title={t('signup.phone', 'Phone')}>
              <Controller
                name="phone"
                control={control}
                render={({ field }) => (
                  <TextField
                    value={field.value}
                    onChange={field.onChange}
                    onBlur={field.onBlur}
                    name={field.name}
                    isInvalid={!!errors.phone}
                  >
                    <Input ref={field.ref} placeholder={t('signup.phonePlaceholder', '+1 234 567 8900')} />
                    <FieldError>{errors.phone?.message}</FieldError>
                  </TextField>
                )}
              />
            </FormFieldWrapper>

            <FormFieldWrapper title={t('signup.password', 'Password')}>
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
                        <button type="button" className="text-muted-foreground hover:text-foreground" onClick={() => setShowPassword(v => !v)} onMouseDown={e => e.preventDefault()}>
                          {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                        </button>
                      </InputGroup.Suffix>
                    </InputGroup>
                    <FieldError>{errors.password?.message}</FieldError>
                  </TextField>
                )}
              />
            </FormFieldWrapper>

            <FormFieldWrapper title={t('signup.confirmPassword', 'Confirm Password')}>
              <Controller
                name="confirmPassword"
                control={control}
                render={({ field }) => (
                  <TextField
                    value={field.value}
                    onChange={field.onChange}
                    onBlur={field.onBlur}
                    name={field.name}
                    type={showPassword ? 'text' : 'password'}
                    isInvalid={!!errors.confirmPassword}
                  >
                    <Input ref={field.ref} placeholder="••••••••" />
                    <FieldError>{errors.confirmPassword?.message}</FieldError>
                  </TextField>
                )}
              />
            </FormFieldWrapper>

            <Button type="submit" fullWidth variant="primary" className="mt-2 gap-2" isPending={isLoading} isDisabled={isSubmitting}>
              {({ isPending }) => (
                <>
                  {isPending && <Spinner size="sm" color="current" />}
                  {t('signup.create', 'Create Account')}
                </>
              )}
            </Button>

            <p className="text-sm text-muted-foreground text-center mt-2">
              {t('signup.alreadyHaveAccount', 'Already have an account?')}{' '}
              <Button variant="ghost" size="sm" className="h-auto min-w-0 p-0 text-accent" onPress={onSwitchToLogin}>
                {t('signup.signIn', 'Sign In')}
              </Button>
            </p>
          </div>
        </form>
      </motion.div>
    </motion.div>
  )
}

export default SignupForm
