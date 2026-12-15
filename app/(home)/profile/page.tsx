'use client'

import { Calendar, CheckSquare, GitCommit, MapPin, MessageSquare, Eye } from 'lucide-react'
import { Icon } from '@iconify/react'
import { Card, Chip, Avatar, Separator, Switch, Tabs, Button, Tooltip } from '@/components/ui'
import { FadeIn, StaggerGroup, StaggerItem, TextReveal, SpotlightCard } from '@/components/animation'
import { profileDummyData, type ActivityType } from '@/lib/profileDummyData'

const getInitials = (name: string): string =>
  name
    .split(' ')
    .map(n => n[0])
    .join('')
    .toUpperCase()
    .slice(0, 2)

const activityColors: Record<ActivityType, string> = {
  task: '#11C28B',
  review: '#55ADFF',
  comment: '#FFB703',
  commit: '#0FB79A'
}

const activityIcons: Record<ActivityType, React.ReactNode> = {
  task: <CheckSquare size={15} />,
  review: <Eye size={15} />,
  comment: <MessageSquare size={15} />,
  commit: <GitCommit size={15} />
}

export default function ProfilePage() {
  const data = profileDummyData

  return (
    <div className="max-w-3xl mx-auto px-4 py-8">
      {/* ── Hero Card ── */}
      <FadeIn direction="up" distance={16} transition={{ duration: 0.3 }}>
        <Card className="mb-4 overflow-hidden relative">
          {/* Cover gradient */}
          <div className="h-36 bg-gradient-to-br from-accent/20 to-accent/5" />

          {/* Avatar + info */}
          <div className="px-6 pb-6">
            <FadeIn direction="up" distance={14} transition={{ delay: 0.08, duration: 0.22 }}>
              <Avatar className="w-24 h-24 text-2xl font-bold border-4 border-background -mt-12 mb-3 bg-primary">
                <Avatar.Fallback className="text-primary-foreground text-2xl font-bold">
                  {getInitials(data.name)}
                </Avatar.Fallback>
              </Avatar>
            </FadeIn>

            <TextReveal
              text={data.name}
              as="h2"
              splitBy="word"
              staggerDelay={0.06}
              delayChildren={0.18}
              duration={0.28}
              style={{ fontWeight: 700, fontSize: '1.5rem', margin: '0 0 2px' }}
            />

            <FadeIn direction="up" distance={8} transition={{ delay: 0.28, duration: 0.18 }}>
              <p className="text-sm text-muted-foreground mb-1">{data.title}</p>
            </FadeIn>

            <TextReveal
              text="Passionate about building great user experiences that are both beautiful and functional.\nI focus on simplicity, usability, and accessibility in everything I create."
              as="p"
              splitBy="word"
              staggerDelay={0.02}
              delayChildren={0.25}
              duration={0.42}
              style={{ fontSize: '0.875rem', lineHeight: 1.75, color: 'var(--muted)', maxWidth: 540, margin: '6px 0 0' }}
            />

            <FadeIn direction="up" distance={8} transition={{ delay: 0.54, duration: 0.18 }}>
              <div className="flex flex-wrap gap-5 mt-4">
                <div className="flex items-center gap-1.5 text-muted-foreground">
                  <MapPin size={14} />
                  <span className="text-xs">{data.location}</span>
                </div>
                <div className="flex items-center gap-1.5 text-muted-foreground">
                  <Calendar size={14} />
                  <span className="text-xs">Joined {data.joinedDate}</span>
                </div>
              </div>
            </FadeIn>

            <StaggerGroup staggerDelay={0.06} delayChildren={0.32} direction="up" distance={10} duration={0.28} style={{ display: 'flex', gap: '4px', marginTop: '12px' }}>
              {[
                { icon: 'mdi:github', title: `github.com/${data.social.github}` },
                { icon: 'mdi:linkedin', title: `linkedin.com/in/${data.social.linkedin}` },
                { icon: 'mdi:twitter', title: `@${data.social.twitter}` },
                { icon: 'mdi:web', title: data.social.website }
              ].map(({ icon, title }) => (
                <StaggerItem key={icon} style={{ display: 'inline-flex' }}>
                  <Tooltip>
                    <Tooltip.Trigger>
                      <Button isIconOnly variant="tertiary" className="h-8 w-8 min-w-8">
                        <Icon icon={icon} width={16} />
                      </Button>
                    </Tooltip.Trigger>
                    <Tooltip.Content>{title}</Tooltip.Content>
                  </Tooltip>
                </StaggerItem>
              ))}
            </StaggerGroup>
          </div>
        </Card>
      </FadeIn>

      {/* ── Tabs ── */}
      <FadeIn direction="up" distance={12} transition={{ delay: 0.15, duration: 0.22 }}>
        <Tabs defaultSelectedKey="overview" className="w-full">
          <Tabs.ListContainer>
            <Tabs.List aria-label="Profile sections" className="w-full">
              <Tabs.Tab id="overview">
                Overview
                <Tabs.Indicator />
              </Tabs.Tab>
              <Tabs.Tab id="activity">
                Activity
                <Tabs.Indicator />
              </Tabs.Tab>
              <Tabs.Tab id="preferences">
                Preferences
                <Tabs.Indicator />
              </Tabs.Tab>
            </Tabs.List>
          </Tabs.ListContainer>

          {/* ── Overview ── */}
          <Tabs.Panel id="overview" className="pt-6">
            <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
              {/* Skills */}
              <div className="md:col-span-7">
                <SpotlightCard spotlightSize={280} style={{ border: '1px solid var(--border)', borderRadius: 12 }}>
                  <div className="p-5">
                    <p className="text-sm font-bold mb-3">Skills</p>
                    <StaggerGroup staggerDelay={0.04} delayChildren={0.08} direction="up" distance={8} duration={0.2} style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', marginTop: '8px' }}>
                      {data.skills.map((skill: string) => (
                        <StaggerItem key={skill} style={{ display: 'inline-flex' }}>
                          <Chip variant="secondary">{skill}</Chip>
                        </StaggerItem>
                      ))}
                    </StaggerGroup>
                  </div>
                </SpotlightCard>
              </div>

              {/* Contact */}
              <div className="md:col-span-5">
                <SpotlightCard spotlightSize={220} style={{ border: '1px solid var(--border)', borderRadius: 12, height: '100%' }}>
                  <div className="p-5">
                    <p className="text-sm font-bold mb-3">Contact & Links</p>
                    <StaggerGroup staggerDelay={0.06} delayChildren={0.08} duration={0.3} direction="left" distance={12}>
                      {[
                        { label: 'Email', value: data.email },
                        { label: 'Location', value: data.location },
                        { label: 'Website', value: data.social.website },
                        { label: 'GitHub', value: `github.com/${data.social.github}` }
                      ].map(({ label, value }) => (
                        <StaggerItem key={label}>
                          <div className="mt-3">
                            <span className="text-xs text-muted-foreground/60 block">{label}</span>
                            <span className="text-sm text-muted-foreground">{value}</span>
                          </div>
                        </StaggerItem>
                      ))}
                    </StaggerGroup>
                  </div>
                </SpotlightCard>
              </div>
            </div>
          </Tabs.Panel>

          {/* ── Activity ── */}
          <Tabs.Panel id="activity" className="pt-6">
            <Card>
              <Card.Content className="p-0">
                <StaggerGroup staggerDelay={0.05} delayChildren={0.04} direction="left" distance={16}>
                  {data.recentActivity.map((item: { id: string; type: ActivityType; title: string; time: string; description: string }, index: number) => {
                    const color = activityColors[item.type]
                    const icon = activityIcons[item.type]
                    return (
                      <StaggerItem key={item.id}>
                        <div className="flex gap-4 px-5 py-4">
                          <div
                            className="w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5"
                            style={{ backgroundColor: `${color}18`, color }}
                          >
                            {icon}
                          </div>
                          <div className="min-w-0 flex-1">
                            <div className="flex items-center justify-between gap-2">
                              <span className="text-sm font-semibold truncate">{item.title}</span>
                              <span className="text-xs text-muted-foreground/60 flex-shrink-0">{item.time}</span>
                            </div>
                            <span className="text-xs text-muted-foreground mt-0.5 block">{item.description}</span>
                          </div>
                        </div>
                        {index < data.recentActivity.length - 1 && <Separator />}
                      </StaggerItem>
                    )
                  })}
                </StaggerGroup>
              </Card.Content>
            </Card>
          </Tabs.Panel>

          {/* ── Preferences ── */}
          <Tabs.Panel id="preferences" className="pt-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <FadeIn direction="up" distance={12}>
                <Card>
                  <Card.Content className="pt-5">
                    <p className="text-sm font-bold mb-3">Localization</p>
                    <StaggerGroup staggerDelay={0.07} delayChildren={0.08} direction="up" distance={8}>
                      {[
                        { label: 'Language', value: data.preferences.language },
                        { label: 'Timezone', value: data.preferences.timezone }
                      ].map(({ label, value }, index) => (
                        <StaggerItem key={label}>
                          <div className="flex justify-between items-center py-3">
                            <span className="text-sm text-muted-foreground">{label}</span>
                            <span className="text-sm font-medium">{value}</span>
                          </div>
                          {index === 0 && <Separator />}
                        </StaggerItem>
                      ))}
                    </StaggerGroup>
                  </Card.Content>
                </Card>
              </FadeIn>

              <FadeIn direction="up" distance={12} transition={{ delay: 0.07 }}>
                <Card>
                  <Card.Content className="pt-5">
                    <p className="text-sm font-bold mb-3">Notifications</p>
                    <StaggerGroup staggerDelay={0.07} delayChildren={0.08} direction="up" distance={8}>
                      {[
                        { label: 'Email Notifications', sub: 'Receive updates via email', key: 'emailNotifications' as const },
                        { label: 'Push Notifications', sub: 'Browser push alerts', key: 'pushNotifications' as const }
                      ].map(({ label, sub, key }, index) => (
                        <StaggerItem key={key}>
                          <div className="flex justify-between items-center py-3">
                            <div>
                              <p className="text-sm">{label}</p>
                              <p className="text-xs text-muted-foreground">{sub}</p>
                            </div>
                            <Switch defaultSelected={data.preferences[key]} aria-label={label}>
                              <Switch.Content>
                                <Switch.Control>
                                  <Switch.Thumb />
                                </Switch.Control>
                              </Switch.Content>
                            </Switch>
                          </div>
                          {index === 0 && <Separator />}
                        </StaggerItem>
                      ))}
                    </StaggerGroup>
                  </Card.Content>
                </Card>
              </FadeIn>
            </div>
          </Tabs.Panel>
        </Tabs>
      </FadeIn>
    </div>
  )
}
