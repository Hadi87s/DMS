'use client'

import {
  Alert,
  ProgressBar,
  ProgressCircle,
  Spinner,
  Label,
  Modal,
  Drawer,
  Tooltip,
  Popover,
  Button,
  useOverlayState,
  toast,
  Card,
  Container,
  Stack,
  Grid
} from '@/components/ui'
import Icon from '@/components/icon/Icon'

const ALERT_STATUSES = ['default', 'accent', 'success', 'warning', 'danger'] as const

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

export default function FeedbackPage() {
  const modalState = useOverlayState()
  const drawerState = useOverlayState()

  return (
    <Container maxWidth="2xl" className="py-8">
      <Stack gap={6}>
        <div>
          <h1 className="text-2xl font-bold">Feedback &amp; Overlays</h1>
          <p className="text-muted mt-1">
            Alerts, progress, spinners, modals, drawers, tooltips, popovers, and toasts from HeroUI v3.
          </p>
        </div>

        <Section title="Alerts">
          <Stack gap={3}>
            {ALERT_STATUSES.map((status) => (
              <Alert key={status} status={status}>
                <Alert.Indicator />
                <Alert.Content>
                  <Alert.Title className="capitalize">{status} alert</Alert.Title>
                  <Alert.Description>This is a {status} alert message.</Alert.Description>
                </Alert.Content>
              </Alert>
            ))}
          </Stack>
        </Section>

        <Section title="Progress">
          <Stack gap={4}>
            <ProgressBar value={60} color="accent">
              <Label>Downloading</Label>
              <ProgressBar.Output />
              <ProgressBar.Track>
                <ProgressBar.Fill />
              </ProgressBar.Track>
            </ProgressBar>
            <ProgressBar isIndeterminate aria-label="Loading">
              <ProgressBar.Track>
                <ProgressBar.Fill />
              </ProgressBar.Track>
            </ProgressBar>
          </Stack>
        </Section>

        <Section title="Circular progress &amp; Spinners">
          <Stack direction="row" gap={8} align="center" wrap="wrap">
            <ProgressCircle aria-label="Loading" value={70} color="success">
              <ProgressCircle.Track>
                <ProgressCircle.TrackCircle />
                <ProgressCircle.FillCircle />
              </ProgressCircle.Track>
            </ProgressCircle>
            <Spinner size="sm" />
            <Spinner size="md" color="accent" />
            <Spinner size="lg" color="warning" />
            <Spinner size="xl" color="danger" />
          </Stack>
        </Section>

        <Section title="Modal &amp; Drawer">
          <Stack direction="row" gap={4} wrap="wrap">
            <Modal state={modalState}>
              <Button variant="primary" onPress={modalState.open}>
                Open modal
              </Button>
              <Modal.Backdrop>
                <Modal.Container placement="center">
                  <Modal.Dialog>
                    {({ close }) => (
                      <>
                        <Modal.CloseTrigger />
                        <Modal.Header>
                          <Modal.Heading>Confirm action</Modal.Heading>
                        </Modal.Header>
                        <Modal.Body>
                          <p>Are you sure you want to continue? This action cannot be undone.</p>
                        </Modal.Body>
                        <Modal.Footer>
                          <Button variant="tertiary" onPress={close}>
                            Cancel
                          </Button>
                          <Button variant="primary" onPress={close}>
                            Confirm
                          </Button>
                        </Modal.Footer>
                      </>
                    )}
                  </Modal.Dialog>
                </Modal.Container>
              </Modal.Backdrop>
            </Modal>

            <Drawer state={drawerState}>
              <Button variant="secondary" onPress={drawerState.open}>
                Open drawer
              </Button>
              <Drawer.Backdrop>
                <Drawer.Content placement="right">
                  <Drawer.Dialog>
                    <Drawer.CloseTrigger />
                    <Drawer.Header>
                      <Drawer.Heading>Details</Drawer.Heading>
                    </Drawer.Header>
                    <Drawer.Body>
                      <p>A drawer slides in from the edge of the screen for secondary content.</p>
                    </Drawer.Body>
                    <Drawer.Footer>
                      <Button variant="tertiary" slot="close">
                        Close
                      </Button>
                    </Drawer.Footer>
                  </Drawer.Dialog>
                </Drawer.Content>
              </Drawer.Backdrop>
            </Drawer>
          </Stack>
        </Section>

        <Section title="Tooltip &amp; Popover">
          <Grid cols={1} mdCols={2} gap={4}>
            <Stack direction="row" gap={3} wrap="wrap">
              {(['top', 'right', 'bottom'] as const).map((placement) => (
                <Tooltip key={placement} delay={0}>
                  <Tooltip.Trigger>
                    <Button variant="secondary" className="capitalize">
                      {placement}
                    </Button>
                  </Tooltip.Trigger>
                  <Tooltip.Content placement={placement}>{placement} tooltip</Tooltip.Content>
                </Tooltip>
              ))}
            </Stack>
            <Popover>
              <Button variant="primary">Open popover</Button>
              <Popover.Content>
                <Popover.Dialog>
                  <Popover.Heading>Popover content</Popover.Heading>
                  <p className="text-muted mt-2 text-sm">Anything can live inside.</p>
                </Popover.Dialog>
              </Popover.Content>
            </Popover>
          </Grid>
        </Section>

        <Section title="Toast">
          <Button
            variant="primary"
            className="gap-2"
            onPress={() =>
              toast.success('Saved successfully', {
                description: 'Your changes have been stored.'
              })
            }
          >
            <Icon icon="lucide:bell" fontSize={18} />
            Show toast
          </Button>
        </Section>
      </Stack>
    </Container>
  )
}
