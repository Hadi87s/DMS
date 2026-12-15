'use client'

import {
  Button,
  ButtonGroup,
  Chip,
  Kbd,
  Link,
  Spinner,
  CopySnippet,
  Card,
  Container,
  Stack
} from '@/components/ui'
import Icon from '@/components/icon/Icon'

const BUTTON_VARIANTS = ['primary', 'secondary', 'tertiary', 'outline', 'ghost', 'danger', 'danger-soft'] as const
const CHIP_COLORS = ['default', 'accent', 'success', 'warning', 'danger'] as const
const CHIP_VARIANTS = ['primary', 'secondary', 'tertiary', 'soft'] as const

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

export default function ButtonsPage() {
  return (
    <Container maxWidth="2xl" className="py-8">
      <Stack gap={6}>
        <div>
          <h1 className="text-2xl font-bold">Buttons &amp; Actions</h1>
          <p className="text-muted mt-1">
            Buttons, button groups, chips, keyboard keys, copyable snippets, and links from HeroUI v3.
          </p>
        </div>

        <Section title="Variants">
          <Stack direction="row" gap={3} wrap="wrap">
            {BUTTON_VARIANTS.map((variant) => (
              <Button key={variant} variant={variant} className="capitalize">
                {variant}
              </Button>
            ))}
          </Stack>
        </Section>

        <Section title="Sizes">
          <Stack direction="row" gap={3} align="center" wrap="wrap">
            <Button variant="primary" size="sm">
              Small
            </Button>
            <Button variant="primary" size="md">
              Medium
            </Button>
            <Button variant="primary" size="lg">
              Large
            </Button>
          </Stack>
        </Section>

        <Section title="States &amp; content">
          <Stack direction="row" gap={3} align="center" wrap="wrap">
            <Button variant="primary" isPending>
              {({ isPending }) => (
                <>
                  {isPending && <Spinner color="current" size="sm" />}
                  Loading
                </>
              )}
            </Button>
            <Button isIconOnly variant="secondary" aria-label="Rocket">
              <Icon icon="lucide:rocket" fontSize={18} />
            </Button>
            <Button variant="primary" className="gap-2">
              <Icon icon="lucide:check" fontSize={18} />
              Confirm
            </Button>
            <Button variant="danger-soft" className="gap-2">
              Delete
              <Icon icon="lucide:trash-2" fontSize={18} />
            </Button>
            <Button variant="primary" isDisabled>
              Disabled
            </Button>
          </Stack>
        </Section>

        <Section title="Button group">
          <ButtonGroup variant="secondary">
            <Button className="gap-2">
              <Icon icon="lucide:align-left" fontSize={16} />
              Left
            </Button>
            <Button className="gap-2">
              <Icon icon="lucide:align-center" fontSize={16} />
              Center
            </Button>
            <Button className="gap-2">
              <Icon icon="lucide:align-right" fontSize={16} />
              Right
            </Button>
          </ButtonGroup>
        </Section>

        <Section title="Chips">
          <Stack gap={4}>
            <Stack direction="row" gap={2} wrap="wrap">
              {CHIP_COLORS.map((color) => (
                <Chip key={color} color={color} className="capitalize">
                  {color}
                </Chip>
              ))}
            </Stack>
            <Stack direction="row" gap={2} align="center" wrap="wrap">
              {CHIP_VARIANTS.map((variant) => (
                <Chip key={variant} variant={variant} color="accent" className="capitalize">
                  {variant}
                </Chip>
              ))}
              <Chip variant="soft" color="success">
                <Icon icon="lucide:check" fontSize={12} />
                Done
              </Chip>
            </Stack>
          </Stack>
        </Section>

        <Section title="Copyable snippet &amp; Kbd">
          <Stack gap={4}>
            <CopySnippet text="npm install @heroui/react" />
            <Stack direction="row" gap={2} align="center">
              <span className="text-muted text-sm">Open command menu:</span>
              <Kbd>
                <Kbd.Abbr keyValue="command" />
                <Kbd.Content>K</Kbd.Content>
              </Kbd>
            </Stack>
          </Stack>
        </Section>

        <Section title="Links">
          <Stack direction="row" gap={4} align="center" wrap="wrap">
            <Link href="#">Default link</Link>
            <Link href="#" className="text-muted">
              Muted
            </Link>
            <Link href="https://heroui.com" target="_blank" rel="noopener noreferrer">
              External link
              <Link.Icon />
            </Link>
          </Stack>
        </Section>
      </Stack>
    </Container>
  )
}
