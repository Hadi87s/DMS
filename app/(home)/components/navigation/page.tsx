'use client'

import { useState } from 'react'
import {
  Tabs,
  Accordion,
  Breadcrumbs,
  Pagination,
  Dropdown,
  ListBox,
  Label,
  Button,
  Card,
  Container,
  Stack
} from '@/components/ui'
import Icon from '@/components/icon/Icon'

const TABS = [
  { id: 'photos', title: 'Photos', body: 'Your photo library lives here.' },
  { id: 'music', title: 'Music', body: 'Browse your favorite tracks.' },
  { id: 'videos', title: 'Videos', body: 'Watch your recorded videos.' }
]

const ACCORDION_ITEMS = [
  { id: 'account', title: 'Account', body: 'Manage your account settings and preferences here.' },
  { id: 'billing', title: 'Billing', body: 'Review invoices and update your payment method.' },
  { id: 'security', title: 'Security', body: 'Configure two-factor authentication and active sessions.' }
]

const TOTAL_PAGES = 5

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

export default function NavigationPage() {
  const [page, setPage] = useState(1)

  return (
    <Container maxWidth="2xl" className="py-8">
      <Stack gap={6}>
        <div>
          <h1 className="text-2xl font-bold">Navigation</h1>
          <p className="text-muted mt-1">
            Tabs, accordions, breadcrumbs, pagination, dropdowns, and list boxes from HeroUI v3.
          </p>
        </div>

        <Section title="Tabs">
          <Tabs>
            <Tabs.ListContainer>
              <Tabs.List aria-label="Media options">
                {TABS.map((tab) => (
                  <Tabs.Tab key={tab.id} id={tab.id}>
                    {tab.title}
                    <Tabs.Indicator />
                  </Tabs.Tab>
                ))}
              </Tabs.List>
            </Tabs.ListContainer>
            {TABS.map((tab) => (
              <Tabs.Panel key={tab.id} id={tab.id} className="pt-4">
                <p className="text-sm text-muted">{tab.body}</p>
              </Tabs.Panel>
            ))}
          </Tabs>
        </Section>

        <Section title="Accordion">
          <Accordion defaultExpandedKeys={['account']}>
            {ACCORDION_ITEMS.map((item) => (
              <Accordion.Item key={item.id} id={item.id}>
                <Accordion.Heading>
                  <Accordion.Trigger>
                    {item.title}
                    <Accordion.Indicator />
                  </Accordion.Trigger>
                </Accordion.Heading>
                <Accordion.Panel>
                  <Accordion.Body>{item.body}</Accordion.Body>
                </Accordion.Panel>
              </Accordion.Item>
            ))}
          </Accordion>
        </Section>

        <Section title="Breadcrumbs">
          <Breadcrumbs>
            <Breadcrumbs.Item href="#">Home</Breadcrumbs.Item>
            <Breadcrumbs.Item href="#">Components</Breadcrumbs.Item>
            <Breadcrumbs.Item>Navigation</Breadcrumbs.Item>
          </Breadcrumbs>
        </Section>

        <Section title="Pagination">
          <Pagination>
            <Pagination.Content>
              <Pagination.Item>
                <Pagination.Previous isDisabled={page === 1} onPress={() => setPage((p) => Math.max(1, p - 1))}>
                  <Pagination.PreviousIcon />
                </Pagination.Previous>
              </Pagination.Item>
              {Array.from({ length: TOTAL_PAGES }, (_, i) => i + 1).map((p) => (
                <Pagination.Item key={p}>
                  <Pagination.Link isActive={page === p} onPress={() => setPage(p)}>
                    {p}
                  </Pagination.Link>
                </Pagination.Item>
              ))}
              <Pagination.Item>
                <Pagination.Next
                  isDisabled={page === TOTAL_PAGES}
                  onPress={() => setPage((p) => Math.min(TOTAL_PAGES, p + 1))}
                >
                  <Pagination.NextIcon />
                </Pagination.Next>
              </Pagination.Item>
            </Pagination.Content>
          </Pagination>
        </Section>

        <Section title="Dropdown">
          <Dropdown>
            <Button variant="secondary" className="gap-2">
              Actions
              <Icon icon="lucide:chevron-down" fontSize={16} />
            </Button>
            <Dropdown.Popover>
              <Dropdown.Menu aria-label="Actions">
                <Dropdown.Item id="new" textValue="New file">
                  <Icon icon="lucide:plus" fontSize={16} />
                  <Label>New file</Label>
                </Dropdown.Item>
                <Dropdown.Item id="copy" textValue="Copy link">
                  <Icon icon="lucide:copy" fontSize={16} />
                  <Label>Copy link</Label>
                </Dropdown.Item>
                <Dropdown.Item id="edit" textValue="Edit file">
                  <Icon icon="lucide:pencil" fontSize={16} />
                  <Label>Edit file</Label>
                </Dropdown.Item>
                <Dropdown.Item id="delete" textValue="Delete file" variant="danger">
                  <Icon icon="lucide:trash-2" fontSize={16} />
                  <Label>Delete file</Label>
                </Dropdown.Item>
              </Dropdown.Menu>
            </Dropdown.Popover>
          </Dropdown>
        </Section>

        <Section title="ListBox">
          <ListBox aria-label="Account actions" className="max-w-xs rounded-lg border border-border">
            <ListBox.Item id="profile" textValue="Profile">
              <Icon icon="lucide:user" fontSize={18} />
              <Label>Profile</Label>
            </ListBox.Item>
            <ListBox.Item id="settings" textValue="Settings">
              <Icon icon="lucide:settings" fontSize={18} />
              <Label>Settings</Label>
            </ListBox.Item>
            <ListBox.Item id="team" textValue="Team">
              <Icon icon="lucide:users" fontSize={18} />
              <Label>Team</Label>
            </ListBox.Item>
            <ListBox.Item id="logout" textValue="Log out" variant="danger">
              <Icon icon="lucide:log-out" fontSize={18} />
              <Label>Log out</Label>
            </ListBox.Item>
          </ListBox>
        </Section>
      </Stack>
    </Container>
  )
}
