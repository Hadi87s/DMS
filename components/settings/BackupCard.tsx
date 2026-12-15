'use client'

import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Button, Card, Spinner, toast } from '@/components/ui'
import Icon from '@/components/icon/Icon'
import { downloadExport, EXPORT_TYPES, type ExportType } from '@/lib/api/settings'
import { errorMessage } from '@/lib/api'

const wait = (ms: number) => new Promise(r => setTimeout(r, ms))

/** Data safety: download everything as CSV files that open in Excel (Arabic included). */
export default function BackupCard() {
  const { t } = useTranslation()
  const [busy, setBusy] = useState<ExportType | 'all' | null>(null)

  const run = async (types: readonly ExportType[], key: ExportType | 'all') => {
    setBusy(key)
    try {
      for (const type of types) {
        await downloadExport(type)
        if (types.length > 1) await wait(400) // let the browser save one file before the next
      }
      toast.success(t('settings.backup.done'))
    } catch (err) {
      toast.danger(errorMessage(err, t))
    } finally {
      setBusy(null)
    }
  }

  return (
    <Card className='border-accent/25 bg-accent/[0.03]'>
      <Card.Header>
        <div className='mb-2 flex h-10 w-10 items-center justify-center rounded-xl bg-accent/10 text-accent'>
          <Icon icon='lucide:database-backup' fontSize={20} />
        </div>
        <Card.Title className='text-base'>{t('settings.backup.title')}</Card.Title>
        <Card.Description>{t('settings.backup.body')}</Card.Description>
      </Card.Header>
      <Card.Content className='flex flex-col gap-3'>
        <Button variant='primary' className='w-full gap-1.5' onPress={() => run(EXPORT_TYPES, 'all')} isDisabled={busy !== null}>
          {busy === 'all' ? <Spinner size='sm' color='current' /> : <Icon icon='lucide:download' fontSize={16} />}
          {t('settings.backup.downloadAll')}
        </Button>
        <div className='flex flex-col gap-1'>
          <span className='text-xs text-muted'>{t('settings.backup.oneFile')}</span>
          <div className='flex flex-wrap gap-1.5'>
            {EXPORT_TYPES.map(type => (
              <Button key={type} size='sm' variant='tertiary' className='gap-1' onPress={() => run([type], type)} isDisabled={busy !== null}>
                {busy === type ? <Spinner size='sm' color='current' /> : <Icon icon='lucide:file-spreadsheet' fontSize={14} />}
                {t(`settings.backup.types.${type}`)}
              </Button>
            ))}
          </div>
        </div>
        <p className='flex items-start gap-1.5 text-xs text-muted'>
          <Icon icon='lucide:shield-check' fontSize={13} className='mt-px shrink-0 text-accent' />
          {t('settings.backup.tip')}
        </p>
      </Card.Content>
    </Card>
  )
}
