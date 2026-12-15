'use client'

import { useState } from 'react'
import {
  TextField,
  Label,
  Input,
  InputGroup,
  TextArea,
  Description,
  FieldError,
  Select,
  ComboBox,
  ListBox,
  Checkbox,
  CheckboxGroup,
  RadioGroup,
  Radio,
  Switch,
  Slider,
  NumberField,
  Card,
  Container,
  Stack,
  Grid
} from '@/components/ui'
import Icon from '@/components/icon/Icon'

const ANIMALS = [
  { id: 'cat', label: 'Cat' },
  { id: 'dog', label: 'Dog' },
  { id: 'elephant', label: 'Elephant' },
  { id: 'lion', label: 'Lion' },
  { id: 'tiger', label: 'Tiger' }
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

export default function InputsPage() {
  const [isVisible, setIsVisible] = useState(false)

  return (
    <Container maxWidth="2xl" className="py-8">
      <Stack gap={6}>
        <div>
          <h1 className="text-2xl font-bold">Form Controls</h1>
          <p className="text-muted mt-1">
            Text fields, selects, checkboxes, switches, sliders, and number fields from HeroUI v3.
          </p>
        </div>

        <Section title="Text fields">
          <Grid cols={1} mdCols={2} gap={4}>
            <TextField>
              <Label>Primary</Label>
              <Input variant="primary" placeholder="Enter text" />
            </TextField>
            <TextField>
              <Label>Secondary</Label>
              <Input variant="secondary" placeholder="Enter text" />
            </TextField>
            <TextField>
              <Label>Email</Label>
              <Input placeholder="you@example.com" />
              <Description>We never share your email.</Description>
            </TextField>
            <TextField isInvalid defaultValue="ab">
              <Label>Username</Label>
              <Input />
              <FieldError>Username is too short.</FieldError>
            </TextField>
          </Grid>
        </Section>

        <Section title="Password (InputGroup)">
          <TextField type={isVisible ? 'text' : 'password'} className="max-w-sm">
            <Label>Password</Label>
            <InputGroup>
              <InputGroup.Input placeholder="••••••••" />
              <InputGroup.Suffix>
                <button
                  type="button"
                  className="text-muted hover:text-foreground"
                  onClick={() => setIsVisible((v) => !v)}
                  onMouseDown={(e) => e.preventDefault()}
                  aria-label="Toggle password visibility"
                >
                  <Icon icon={isVisible ? 'lucide:eye-off' : 'lucide:eye'} fontSize={18} />
                </button>
              </InputGroup.Suffix>
            </InputGroup>
          </TextField>
        </Section>

        <Section title="Textarea">
          <TextField>
            <Label>Description</Label>
            <TextArea placeholder="Write something..." rows={3} />
          </TextField>
        </Section>

        <Section title="Select &amp; ComboBox">
          <Grid cols={1} mdCols={2} gap={4}>
            <Select placeholder="Select an animal">
              <Label>Favorite animal</Label>
              <Select.Trigger>
                <Select.Value />
                <Select.Indicator />
              </Select.Trigger>
              <Select.Popover>
                <ListBox>
                  {ANIMALS.map((animal) => (
                    <ListBox.Item key={animal.id} id={animal.id} textValue={animal.label}>
                      <Label>{animal.label}</Label>
                      <ListBox.ItemIndicator />
                    </ListBox.Item>
                  ))}
                </ListBox>
              </Select.Popover>
            </Select>

            <ComboBox>
              <Label>Search animal</Label>
              <ComboBox.InputGroup>
                <Input placeholder="Type to search" />
                <ComboBox.Trigger />
              </ComboBox.InputGroup>
              <ComboBox.Popover>
                <ListBox>
                  {ANIMALS.map((animal) => (
                    <ListBox.Item key={animal.id} id={animal.id} textValue={animal.label}>
                      <Label>{animal.label}</Label>
                      <ListBox.ItemIndicator />
                    </ListBox.Item>
                  ))}
                </ListBox>
              </ComboBox.Popover>
            </ComboBox>
          </Grid>
        </Section>

        <Section title="Checkbox &amp; Radio">
          <Grid cols={1} mdCols={2} gap={4}>
            <Stack gap={3}>
              <Checkbox defaultSelected>
                <Checkbox.Content>
                  <Checkbox.Control>
                    <Checkbox.Indicator />
                  </Checkbox.Control>
                  Single checkbox
                </Checkbox.Content>
              </Checkbox>
              <CheckboxGroup defaultValue={['buenos-aires']}>
                <Label>Select cities</Label>
                {[
                  { value: 'buenos-aires', label: 'Buenos Aires' },
                  { value: 'sydney', label: 'Sydney' },
                  { value: 'tokyo', label: 'Tokyo' }
                ].map((city) => (
                  <Checkbox key={city.value} value={city.value}>
                    <Checkbox.Content>
                      <Checkbox.Control>
                        <Checkbox.Indicator />
                      </Checkbox.Control>
                      {city.label}
                    </Checkbox.Content>
                  </Checkbox>
                ))}
              </CheckboxGroup>
            </Stack>
            <RadioGroup name="plan" defaultValue="pro">
              <Label>Plan</Label>
              {[
                { value: 'free', label: 'Free' },
                { value: 'pro', label: 'Pro' },
                { value: 'enterprise', label: 'Enterprise' }
              ].map((plan) => (
                <Radio key={plan.value} value={plan.value}>
                  <Radio.Content>
                    <Radio.Control>
                      <Radio.Indicator />
                    </Radio.Control>
                    {plan.label}
                  </Radio.Content>
                </Radio>
              ))}
            </RadioGroup>
          </Grid>
        </Section>

        <Section title="Switches">
          <Stack direction="row" gap={6} align="center" wrap="wrap">
            {(['sm', 'md', 'lg'] as const).map((size) => (
              <Switch key={size} size={size} defaultSelected>
                <Switch.Content>
                  <Switch.Control>
                    <Switch.Thumb />
                  </Switch.Control>
                  <span className="capitalize">{size}</span>
                </Switch.Content>
              </Switch>
            ))}
          </Stack>
        </Section>

        <Section title="Sliders">
          <Grid cols={1} mdCols={2} gap={6}>
            <Slider defaultValue={40} maxValue={100} minValue={0} step={1}>
              <Label>Volume</Label>
              <Slider.Output />
              <Slider.Track>
                <Slider.Fill />
                <Slider.Thumb />
              </Slider.Track>
            </Slider>
            <Slider
              defaultValue={[100, 400]}
              maxValue={500}
              minValue={0}
              step={10}
              formatOptions={{ style: 'currency', currency: 'USD' }}
            >
              <Label>Price range</Label>
              <Slider.Output />
              <Slider.Track>
                {({ state }) => (
                  <>
                    <Slider.Fill />
                    {state.values.map((_, i) => (
                      <Slider.Thumb key={i} index={i} />
                    ))}
                  </>
                )}
              </Slider.Track>
            </Slider>
          </Grid>
        </Section>

        <Section title="Number field">
          <NumberField defaultValue={1} minValue={0} maxValue={99} className="max-w-xs">
            <Label>Quantity</Label>
            <NumberField.Group>
              <NumberField.DecrementButton />
              <NumberField.Input />
              <NumberField.IncrementButton />
            </NumberField.Group>
          </NumberField>
        </Section>
      </Stack>
    </Container>
  )
}
