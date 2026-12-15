'use client'

// Form fields bound to react-hook-form. Each shows its label, an optional hint, and the
// translated validation message (validation messages are translation keys, see lib/validation.ts).
import type { ReactNode } from 'react'
import { Controller, type Control, type FieldPath, type FieldValues } from 'react-hook-form'
import { useTranslation } from 'react-i18next'
import { Description, FieldError, Input, InputGroup, Label, ListBox, Select, TextArea, TextField } from '@/components/ui'
import { useCurrency } from '@/lib/api/lookups'
import { cn } from '@/lib/utils'

type Base<T extends FieldValues> = {
  control: Control<T>
  name: FieldPath<T>
  label?: ReactNode
  description?: ReactNode
  isRequired?: boolean
  className?: string
  isDisabled?: boolean
}

const SYMBOL: Record<string, string> = { ILS: '₪', JOD: 'JD', USD: '$' }

export function TextInput<T extends FieldValues>({
  control,
  name,
  label,
  description,
  isRequired,
  className,
  isDisabled,
  placeholder,
  type = 'text',
  dir,
  autoFocus,
  inputMode,
  autoComplete
}: Base<T> & {
  placeholder?: string
  type?: 'text' | 'tel' | 'email' | 'password' | 'date' | 'time' | 'datetime-local' | 'number'
  dir?: 'ltr' | 'rtl' | 'auto'
  autoFocus?: boolean
  inputMode?: 'text' | 'tel' | 'numeric' | 'decimal' | 'email'
  autoComplete?: string
}) {
  const { t } = useTranslation()
  return (
    <Controller
      control={control}
      name={name}
      render={({ field, fieldState }) => (
        <TextField
          className={cn('w-full', className)}
          isInvalid={!!fieldState.error}
          isRequired={isRequired}
          isDisabled={isDisabled}
          name={field.name}
          value={field.value ?? ''}
          onChange={field.onChange}
          onBlur={field.onBlur}
          type={type}
        >
          {label && <Label>{label}</Label>}
          <Input
            ref={field.ref}
            placeholder={placeholder}
            dir={dir}
            autoFocus={autoFocus}
            inputMode={inputMode}
            autoComplete={autoComplete}
            className={cn(dir === 'ltr' && 'text-start', 'w-full')}
          />
          {description && !fieldState.error && <Description>{description}</Description>}
          <FieldError>{fieldState.error?.message ? t(fieldState.error.message) : null}</FieldError>
        </TextField>
      )}
    />
  )
}

export function TextAreaInput<T extends FieldValues>({
  control,
  name,
  label,
  description,
  isRequired,
  className,
  placeholder,
  rows = 3
}: Base<T> & { placeholder?: string; rows?: number }) {
  const { t } = useTranslation()
  return (
    <Controller
      control={control}
      name={name}
      render={({ field, fieldState }) => (
        <TextField
          className={cn('w-full', className)}
          isInvalid={!!fieldState.error}
          isRequired={isRequired}
          name={field.name}
          value={field.value ?? ''}
          onChange={field.onChange}
          onBlur={field.onBlur}
        >
          {label && <Label>{label}</Label>}
          <TextArea ref={field.ref} placeholder={placeholder} rows={rows} className='w-full' />
          {description && !fieldState.error && <Description>{description}</Description>}
          <FieldError>{fieldState.error?.message ? t(fieldState.error.message) : null}</FieldError>
        </TextField>
      )}
    />
  )
}

export type Option = { id: string | number; label: ReactNode; textValue?: string; description?: ReactNode }

export function SelectInput<T extends FieldValues>({
  control,
  name,
  label,
  description,
  isRequired,
  className,
  isDisabled,
  placeholder,
  options,
  nullable,
  numeric
}: Base<T> & { placeholder?: string; options: Option[]; nullable?: boolean; numeric?: boolean }) {
  const { t } = useTranslation()
  return (
    <Controller
      control={control}
      name={name}
      render={({ field, fieldState }) => (
        <Select
          className={cn('w-full', className)}
          isInvalid={!!fieldState.error}
          isRequired={isRequired}
          isDisabled={isDisabled}
          placeholder={placeholder ?? t('common.choose')}
          selectedKey={field.value == null || field.value === '' ? null : String(field.value)}
          onSelectionChange={key => {
            if (key == null || key === '__none') return field.onChange(nullable ? null : undefined)
            field.onChange(numeric ? Number(key) : String(key))
          }}
          onBlur={field.onBlur}
        >
          {label && <Label>{label}</Label>}
          <Select.Trigger ref={field.ref}>
            <Select.Value />
            <Select.Indicator />
          </Select.Trigger>
          <Select.Popover>
            <ListBox>
              {[
                ...(nullable ? [{ id: '__none', label: <span className='text-muted'>{t('common.none')}</span>, textValue: t('common.none') } as Option] : []),
                ...options
              ].map(o => (
                <ListBox.Item key={String(o.id)} id={String(o.id)} textValue={o.textValue ?? (typeof o.label === 'string' ? o.label : String(o.id))}>
                  <div className='flex flex-col'>
                    <Label>{o.label}</Label>
                    {o.description && <span className='text-xs text-muted'>{o.description}</span>}
                  </div>
                  <ListBox.ItemIndicator />
                </ListBox.Item>
              ))}
            </ListBox>
          </Select.Popover>
          {description && !fieldState.error && <Description>{description}</Description>}
          <FieldError>{fieldState.error?.message ? t(fieldState.error.message) : null}</FieldError>
        </Select>
      )}
    />
  )
}

/** Amount in the clinic currency. Stores a number (or undefined while empty). */
export function MoneyInput<T extends FieldValues>({ control, name, label, description, isRequired, className, autoFocus }: Base<T> & { autoFocus?: boolean }) {
  const { t } = useTranslation()
  const currency = useCurrency()
  return (
    <Controller
      control={control}
      name={name}
      render={({ field, fieldState }) => (
        <TextField
          className={cn('w-full', className)}
          isInvalid={!!fieldState.error}
          isRequired={isRequired}
          name={field.name}
          value={field.value == null || Number.isNaN(field.value) ? '' : String(field.value)}
          onChange={v => {
            const clean = v.replace(/[^\d.]/g, '')
            field.onChange(clean === '' ? undefined : Number(clean))
          }}
          onBlur={field.onBlur}
        >
          {label && <Label>{label}</Label>}
          <InputGroup dir='ltr'>
            <InputGroup.Prefix className='text-muted'>{SYMBOL[currency] ?? currency}</InputGroup.Prefix>
            <InputGroup.Input ref={field.ref} inputMode='decimal' placeholder='0' autoFocus={autoFocus} className='tabular' />
          </InputGroup>
          {description && !fieldState.error && <Description>{description}</Description>}
          <FieldError>{fieldState.error?.message ? t(fieldState.error.message) : null}</FieldError>
        </TextField>
      )}
    />
  )
}

/** Small layout helper: two fields side by side on wider screens. */
export function FieldRow({ children, cols = 2 }: { children: ReactNode; cols?: 2 | 3 }) {
  return <div className={cn('grid grid-cols-1 gap-4', cols === 2 ? 'sm:grid-cols-2' : 'sm:grid-cols-3')}>{children}</div>
}

/** Section title inside a long form. */
export function FormSection({ title, children, icon }: { title: ReactNode; children: ReactNode; icon?: ReactNode }) {
  return (
    <fieldset className='flex flex-col gap-4'>
      <legend className='mb-3 flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-muted'>
        {icon}
        {title}
      </legend>
      {children}
    </fieldset>
  )
}
