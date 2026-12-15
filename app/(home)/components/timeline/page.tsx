'use client'

import { Timeline, Chip, Container, Stack, Card } from '@/components/ui'
import Icon from '@/components/icon/Icon'

function Section({ title, subtitle, children }: { title: string; subtitle?: string; children: React.ReactNode }) {
  return (
    <Card>
      <Card.Header>
        <Card.Title>{title}</Card.Title>
        {subtitle && <Card.Description>{subtitle}</Card.Description>}
      </Card.Header>
      <Card.Content>{children}</Card.Content>
    </Card>
  )
}

/** A colored gradient marker dot (like the feed avatars in the reference). */
function Dot({ from, to }: { from: string; to: string }) {
  return <span className="h-full w-full rounded-full" style={{ backgroundImage: `linear-gradient(135deg, ${from}, ${to})` }} />
}

export default function TimelinePage() {
  return (
    <Container maxWidth="2xl" className="py-8">
      <Stack gap={6}>
        <div>
          <h1 className="text-2xl font-bold">Timeline</h1>
          <p className="text-muted mt-1">
            A flexible timeline built from free HeroUI v3 components — default, compact, centered, split, feed, and
            grouped variants.
          </p>
        </div>

        {/* 1. Default rail --------------------------------------------------- */}
        <Section title="Default" subtitle="Rollout audit — icon markers, status chips, and timestamps.">
          <div className="mb-3">
            <p className="text-xs font-medium text-muted">Rollout audit</p>
            <p className="text-lg font-semibold">Checkout redesign</p>
          </div>
          <Timeline>
            <Timeline.Item
              color="default"
              icon={<Icon icon="lucide:flag" fontSize={13} />}
              title="Feature flag created"
              chip={<Chip size="sm" variant="soft">Owner assigned</Chip>}
              description="Created checkout-redesign for the billing workspace."
              opposite="09:12"
            />
            <Timeline.Item
              color="accent"
              icon={<Icon icon="lucide:git-branch" fontSize={13} />}
              title="Canary rollout started"
              chip={<Chip size="sm" variant="soft" color="accent">Canary</Chip>}
              description="Enabled for 5% of workspaces with session replay sampling on."
              opposite="09:34"
            />
            <Timeline.Item
              color="warning"
              icon={<Icon icon="lucide:shield-alert" fontSize={13} />}
              title="Regional guardrail tripped"
              chip={<Chip size="sm" variant="soft" color="warning">Paused</Chip>}
              description="Latency climbed in eu-central-1; rollout is holding while routing warms."
              opposite="09:51"
            />
            <Timeline.Item
              color="default"
              icon={<Icon icon="lucide:megaphone" fontSize={13} />}
              title="Customer messaging prepared"
              chip={<Chip size="sm" variant="soft">Docs</Chip>}
              description="Support macro and changelog draft are ready in Launch notes."
              opposite="10:05"
            />
            <Timeline.Item
              color="success"
              filled
              active
              icon={<Icon icon="lucide:check" fontSize={13} />}
              title="Release checklist verified"
              chip={<Chip size="sm" variant="soft" color="success">Ready</Chip>}
              description="Rollback owner and dashboard checks are recorded in the release audit."
              opposite="10:42"
            />
          </Timeline>
        </Section>

        {/* 2. Compact -------------------------------------------------------- */}
        <Section title="Compact" subtitle="Denser spacing and smaller markers for logs.">
          <Timeline compact>
            <Timeline.Item
              color="warning"
              active
              icon={<Icon icon="lucide:shield" fontSize={12} />}
              title="Chargeback case opened"
              description="The customer disputed a renewal charge; finance has seven days to submit evidence."
              opposite="Mar 6, 10:34 AM"
            />
            <Timeline.Item
              color="success"
              filled
              icon={<Icon icon="lucide:credit-card" fontSize={12} />}
              title="Payment captured"
              opposite="Mar 6, 10:21 AM"
            />
            <Timeline.Item
              icon={<Icon icon="lucide:badge-check" fontSize={12} />}
              title="Payment authorized"
              opposite="Mar 6, 10:21 AM"
            />
            <Timeline.Item icon={<Icon icon="lucide:file-text" fontSize={12} />} title="Invoice generated" opposite="Mar 6, 10:20 AM" />
          </Timeline>
        </Section>

        {/* 3. Feed with avatars + rich card --------------------------------- */}
        <Section title="Feed" subtitle="Avatar markers with rich content cards.">
          <Timeline>
            <Timeline.Item
              avatar={<Dot from="#6366f1" to="#22d3ee" />}
              title="Product asset uploaded"
              chip={<Chip size="sm" variant="soft" color="accent">Review</Chip>}
              opposite={<span className="text-muted">Mina Sol · 10:18 AM</span>}
            >
              <div className="rounded-[var(--app-radius)] border border-border bg-surface-secondary/50 p-3 text-sm">
                <p className="text-muted">
                  Final hero crop is ready for retouch review with the side profile, lace detail, and marketplace
                  thumbnail queued.
                </p>
                <div className="mt-3 flex flex-wrap items-center gap-2">
                  <Chip size="sm" variant="soft">PDP hero</Chip>
                  <Chip size="sm" variant="soft">4 crops</Chip>
                  <span className="inline-flex items-center gap-1 text-accent">
                    Open board <Icon icon="lucide:arrow-up-right" fontSize={13} />
                  </span>
                </div>
              </div>
            </Timeline.Item>
            <Timeline.Item
              avatar={<Dot from="#f59e0b" to="#ef4444" />}
              title="Lighting pass reviewed"
              description="The side profile reads clearly on the landing page. Keep the outsole shadow soft so the sole texture stays visible."
              opposite={<span className="text-muted">Orin Vale · 10:27 AM</span>}
            />
            <Timeline.Item
              avatar={<Dot from="#10b981" to="#22d3ee" />}
              title="Copy note resolved"
              description="Updated the launch tile copy and aligned the product badge with the approved campaign language."
              opposite={<span className="text-muted">Paz Kim · 10:43 AM</span>}
            />
          </Timeline>
        </Section>

        {/* 4. Centered / alternate ------------------------------------------ */}
        <Section title="Centered" subtitle="Milestones alternating around a centered rail.">
          <Timeline variant="alternate">
            <Timeline.Group label="2026 expansion" />
            <Timeline.Item
              color="accent"
              icon={<Icon icon="lucide:users" fontSize={13} />}
              overline={<span>Jan 2026 · <span className="text-accent">Research</span></span>}
              title="Private beta"
              description="Invited design partners to stress-test billing, permissions, and reporting workflows."
              opposite={<span className="text-muted">24 teams</span>}
            />
            <Timeline.Item
              color="accent"
              icon={<Icon icon="lucide:line-chart" fontSize={13} />}
              overline={<span><span className="text-accent">Billing</span> · Mar 2026</span>}
              title="Usage-based pricing"
              description="Metered plans went live for sandbox workspaces after invoice previews cleared review."
              opposite={<span className="text-muted">3 plans</span>}
            />
            <Timeline.Item
              color="success"
              filled
              icon={<Icon icon="lucide:globe" fontSize={13} />}
              overline={<span>May 2026 · <span className="text-success">Expansion</span></span>}
              title="Regional launch"
              description="Opened the EU data boundary with local support coverage and a launch brief."
              opposite={<span className="text-muted">2 regions</span>}
            />
          </Timeline>
        </Section>

        {/* 5. Split content ------------------------------------------------- */}
        <Section title="Split" subtitle="Metadata on the leading side, content trailing.">
          <Timeline variant="split">
            <Timeline.Item
              color="default"
              icon={<Icon icon="lucide:flag" fontSize={13} />}
              title="Checkout language approved"
              opposite={
                <div className="flex flex-col gap-1 sm:items-end">
                  <div className="flex items-center gap-2 sm:flex-row-reverse">
                    <span className="font-medium text-foreground">09:15</span>
                    <Chip size="sm" variant="soft">Design</Chip>
                  </div>
                  <span>Nina Park</span>
                </div>
              }
            >
              <Card variant="secondary">
                <Card.Content className="text-sm">
                  <p className="text-muted">Invoice copy, empty states, and seat-change messages passed the annotation review.</p>
                  <div className="mt-3 grid grid-cols-2 gap-3">
                    <div>
                      <p className="text-xs text-muted">Screens</p>
                      <p className="font-semibold">18</p>
                    </div>
                    <div>
                      <p className="text-xs text-muted">Open notes</p>
                      <p className="font-semibold">2</p>
                    </div>
                  </div>
                </Card.Content>
              </Card>
            </Timeline.Item>
            <Timeline.Item
              color="warning"
              icon={<Icon icon="lucide:shield-alert" fontSize={13} />}
              title="Upgrade holds confirmed"
              opposite={
                <div className="flex flex-col gap-1 sm:items-end">
                  <div className="flex items-center gap-2 sm:flex-row-reverse">
                    <span className="font-medium text-foreground">10:40</span>
                    <Chip size="sm" variant="soft" color="warning">Risk</Chip>
                  </div>
                  <span>Omar Lee</span>
                </div>
              }
            >
              <Card variant="secondary">
                <Card.Content className="text-sm">
                  <p className="text-muted">Fraud review added a manual hold rule for high-value upgrades during the first rollout window.</p>
                  <div className="mt-3 grid grid-cols-2 gap-3">
                    <div>
                      <p className="text-xs text-muted">Threshold</p>
                      <p className="font-semibold">$750</p>
                    </div>
                    <div>
                      <p className="text-xs text-muted">Review SLA</p>
                      <p className="font-semibold">4 h</p>
                    </div>
                  </div>
                </Card.Content>
              </Card>
            </Timeline.Item>
          </Timeline>
        </Section>

        {/* 6. Grouped ------------------------------------------------------- */}
        <Section title="Grouped" subtitle="Section headers separate ranges of activity.">
          <Timeline>
            <Timeline.Group label="May 2026" />
            <Timeline.Item
              color="success"
              icon={<Icon icon="lucide:git-commit" fontSize={13} />}
              title="Committed across 4 product workspaces"
              overline="Rina Sol"
              opposite="May 24"
            >
              <div className="mt-1 space-y-1 text-sm">
                {[
                  ['lumenforge/interface', '126 commits'],
                  ['mistral-bench/checkout', '32 commits'],
                  ['pixelwell/cli', '18 commits']
                ].map(([repo, stat]) => (
                  <div key={repo} className="flex items-center justify-between gap-4">
                    <span className="font-medium">{repo}</span>
                    <span className="text-muted">{stat}</span>
                  </div>
                ))}
              </div>
            </Timeline.Item>
            <Timeline.Item
              color="accent"
              icon={<Icon icon="lucide:git-pull-request" fontSize={13} />}
              title="Opened 31 issues across 3 workspaces"
              overline="Iris Moon"
              opposite="May 19"
            >
              <div className="mt-2 flex flex-wrap gap-2">
                <Chip size="sm" variant="soft" color="success">16 triaged</Chip>
                <Chip size="sm" variant="soft" color="accent">9 assigned</Chip>
                <Chip size="sm" variant="soft" color="danger">6 open</Chip>
              </div>
            </Timeline.Item>
            <Timeline.Item
              color="default"
              icon={<Icon icon="lucide:eye" fontSize={13} />}
              title="Reviewed 51 pull requests in 4 workspaces"
              overline="Mara Voss"
              opposite="May 28"
            />
          </Timeline>
        </Section>
      </Stack>
    </Container>
  )
}
