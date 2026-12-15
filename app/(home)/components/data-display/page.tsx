'use client'

import {
  Card,
  Avatar,
  UserCell,
  Chip,
  Table,
  Skeleton,
  Separator,
  CodeBlock,
  Button,
  Container,
  Stack,
  Grid,
  KPI,
  KPIGroup
} from '@/components/ui'
import Icon from '@/components/icon/Icon'

const INVOICES = [
  { key: '1', name: 'Tony Reichert', amount: '$1,200', status: 'Paid', color: 'success' as const },
  { key: '2', name: 'Zoey Lang', amount: '$850', status: 'Pending', color: 'warning' as const },
  { key: '3', name: 'Jane Fisher', amount: '$430', status: 'Overdue', color: 'danger' as const }
]

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <Card>
      <Card.Header>
        <Card.Title>{title}</Card.Title>
      </Card.Header>
      <Card.Content>
        <Stack gap={4}>{children}</Stack>
      </Card.Content>
    </Card>
  )
}

export default function DataDisplayPage() {
  return (
    <Container maxWidth="2xl" className="py-8">
      <Stack gap={6}>
        <div>
          <h1 className="text-2xl font-bold">Data Display</h1>
          <p className="text-muted mt-1">
            Cards, avatars, user cells, chips, tables, skeletons, code, and media from HeroUI v3.
          </p>
        </div>

        <Section title="KPIs">
          {/* Divided: one card, KPIs split by hairline dividers (stacks on mobile). */}
          <KPIGroup>
            <KPI label="Total Subscribers" value="71,897" change={12} />
            <KPI label="Avg. Open Rate" value="58.16%" change={2.02} />
            <KPI label="Avg. Click Rate" value="24.57%" change={-4.05} />
          </KPIGroup>

          {/* Divided 2-column grid — dividers on both axes. */}
          <KPIGroup columns={2}>
            <KPI label="Total Revenue" value="$228,451" change={33} />
            <KPI label="Total Expenses" value="$71,887" change={-13} />
            <KPI label="Total Profit" value="$156,540" change={0} />
            <KPI label="New Customers" value="1,234" change={1} />
          </KPIGroup>

          {/* Separated: each KPI in its own card. */}
          <KPIGroup variant="separated" columns={3}>
            <KPI label="Sessions" value="12,480" change={8.1} icon={<Icon icon="lucide:activity" fontSize={15} />} />
            <KPI label="Bounce Rate" value="42.3%" change={-3.2} icon={<Icon icon="lucide:log-out" fontSize={15} />} />
            <KPI label="Avg. Duration" value="3m 12s" change={0} icon={<Icon icon="lucide:clock" fontSize={15} />} />
          </KPIGroup>
        </Section>

        <Section title="Cards">
          <Grid cols={1} mdCols={2} gap={4}>
            <Card variant="secondary">
              <Card.Header>
                <Stack direction="row" gap={3} align="center">
                  <Avatar>
                    <Avatar.Image src="https://i.pravatar.cc/150?u=card1" alt="HeroUI" />
                    <Avatar.Fallback>HU</Avatar.Fallback>
                  </Avatar>
                  <div>
                    <Card.Title>HeroUI</Card.Title>
                    <Card.Description>heroui.com</Card.Description>
                  </div>
                </Stack>
              </Card.Header>
              <Separator />
              <Card.Content>
                <p className="text-sm">Make beautiful websites regardless of your design experience.</p>
              </Card.Content>
              <Card.Footer>
                <Button size="sm" variant="secondary">
                  Follow
                </Button>
              </Card.Footer>
            </Card>
            <Card>
              <Card.Content>
                <Stack gap={2}>
                  <Icon icon="lucide:sparkles" fontSize={28} className="text-accent" />
                  <p className="font-semibold">Pro plan</p>
                  <p className="text-sm text-muted">Everything you need to scale your team.</p>
                </Stack>
              </Card.Content>
              <Card.Footer>
                <Button size="sm" variant="primary" fullWidth>
                  Upgrade
                </Button>
              </Card.Footer>
            </Card>
          </Grid>
        </Section>

        <Section title="Avatars &amp; User cells">
          <Stack direction="row" gap={8} align="center" wrap="wrap">
            <Avatar>
              <Avatar.Fallback>JG</Avatar.Fallback>
            </Avatar>
            <Avatar>
              <Avatar.Image src="https://i.pravatar.cc/150?u=av1" alt="User" />
              <Avatar.Fallback>AV</Avatar.Fallback>
            </Avatar>
            <Avatar variant="soft" color="accent">
              <Avatar.Fallback>SA</Avatar.Fallback>
            </Avatar>
            <UserCell
              name="Junior Garcia"
              description="Product Designer"
              avatarSrc="https://i.pravatar.cc/150?u=user1"
            />
            <UserCell name="Jane Fisher" description="Support Agent" />
          </Stack>
        </Section>

        <Section title="Status chips">
          <Stack direction="row" gap={2} wrap="wrap">
            <Chip variant="soft" color="success">
              Active
            </Chip>
            <Chip variant="soft" color="warning">
              Pending
            </Chip>
            <Chip variant="soft" color="danger">
              Failed
            </Chip>
            <Chip variant="tertiary" color="default">
              Draft
            </Chip>
          </Stack>
        </Section>

        <Section title="Table">
          <Table>
            <Table.ScrollContainer>
              <Table.Content aria-label="Invoices">
                <Table.Header>
                  <Table.Column id="name" isRowHeader>
                    Name
                  </Table.Column>
                  <Table.Column id="amount">Amount</Table.Column>
                  <Table.Column id="status">Status</Table.Column>
                </Table.Header>
                <Table.Body>
                  {INVOICES.map((row) => (
                    <Table.Row key={row.key} id={row.key}>
                      <Table.Cell>{row.name}</Table.Cell>
                      <Table.Cell>{row.amount}</Table.Cell>
                      <Table.Cell>
                        <Chip size="sm" variant="soft" color={row.color}>
                          {row.status}
                        </Chip>
                      </Table.Cell>
                    </Table.Row>
                  ))}
                </Table.Body>
              </Table.Content>
            </Table.ScrollContainer>
          </Table>
        </Section>

        <Section title="Skeleton">
          <Stack direction="row" gap={4} align="center">
            <Skeleton className="h-12 w-12 shrink-0 rounded-full" />
            <Stack gap={2} className="flex-1">
              <Skeleton className="h-3 w-3/5 rounded-lg" />
              <Skeleton className="h-3 w-4/5 rounded-lg" />
            </Stack>
          </Stack>
        </Section>

        <Section title="Code &amp; Image">
          <Stack gap={4}>
            <CodeBlock>npm run dev</CodeBlock>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              alt="Placeholder"
              src="https://picsum.photos/600/240"
              width={600}
              height={240}
              className="w-full rounded-lg object-cover"
            />
          </Stack>
        </Section>
      </Stack>
    </Container>
  )
}
