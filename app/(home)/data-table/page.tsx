'use client'

import { useMemo } from 'react'
import {
  DataTable,
  type DataTableColumn,
  Chip,
  UserCell,
  Button,
  Dropdown,
  Label,
  Container,
  Stack
} from '@/components/ui'
import Icon from '@/components/icon/Icon'

interface Member {
  id: number
  name: string
  email: string
  role: 'admin' | 'manager' | 'agent' | 'viewer'
  status: 'active' | 'paused' | 'vacation'
  team: string
  avatar: string
}

const STATUS_COLOR = {
  active: 'success',
  paused: 'danger',
  vacation: 'warning'
} as const

const ROLE_COLOR = {
  admin: 'accent',
  manager: 'accent',
  agent: 'default',
  viewer: 'default'
} as const

const MEMBERS: Member[] = [
  { id: 1, name: 'Tony Reichert', email: 'tony@example.com', role: 'admin', status: 'active', team: 'Management', avatar: 'https://i.pravatar.cc/150?u=1' },
  { id: 2, name: 'Zoey Lang', email: 'zoey@example.com', role: 'manager', status: 'paused', team: 'Development', avatar: 'https://i.pravatar.cc/150?u=2' },
  { id: 3, name: 'Jane Fisher', email: 'jane@example.com', role: 'agent', status: 'active', team: 'Support', avatar: 'https://i.pravatar.cc/150?u=3' },
  { id: 4, name: 'William Howard', email: 'william@example.com', role: 'viewer', status: 'vacation', team: 'Marketing', avatar: 'https://i.pravatar.cc/150?u=4' },
  { id: 5, name: 'Kristen Copper', email: 'kristen@example.com', role: 'agent', status: 'active', team: 'Support', avatar: 'https://i.pravatar.cc/150?u=5' },
  { id: 6, name: 'Brian Kim', email: 'brian@example.com', role: 'manager', status: 'active', team: 'Development', avatar: 'https://i.pravatar.cc/150?u=6' },
  { id: 7, name: 'Michael Hunt', email: 'michael@example.com', role: 'viewer', status: 'paused', team: 'Design', avatar: 'https://i.pravatar.cc/150?u=7' },
  { id: 8, name: 'Samantha Brooks', email: 'samantha@example.com', role: 'agent', status: 'active', team: 'Support', avatar: 'https://i.pravatar.cc/150?u=8' },
  { id: 9, name: 'Frank Harrison', email: 'frank@example.com', role: 'viewer', status: 'vacation', team: 'Finance', avatar: 'https://i.pravatar.cc/150?u=9' },
  { id: 10, name: 'Emma Adams', email: 'emma@example.com', role: 'manager', status: 'active', team: 'Product', avatar: 'https://i.pravatar.cc/150?u=10' },
  { id: 11, name: 'Diego Martinez', email: 'diego@example.com', role: 'agent', status: 'active', team: 'Support', avatar: 'https://i.pravatar.cc/150?u=11' },
  { id: 12, name: 'Olivia Chen', email: 'olivia@example.com', role: 'admin', status: 'active', team: 'Management', avatar: 'https://i.pravatar.cc/150?u=12' }
]

export default function DataTablePage() {
  const columns = useMemo<DataTableColumn<Member>[]>(
    () => [
      {
        key: 'name',
        label: 'Member',
        sortable: true,
        getValue: (m) => m.name,
        render: (m) => <UserCell name={m.name} description={m.email} avatarSrc={m.avatar} />
      },
      {
        key: 'team',
        label: 'Team',
        sortable: true
      },
      {
        key: 'role',
        label: 'Role',
        sortable: true,
        render: (m) => (
          <Chip size="sm" variant="soft" color={ROLE_COLOR[m.role]} className="capitalize">
            {m.role}
          </Chip>
        )
      },
      {
        key: 'status',
        label: 'Status',
        sortable: true,
        render: (m) => (
          <Chip size="sm" variant="soft" color={STATUS_COLOR[m.status]} className="capitalize">
            {m.status}
          </Chip>
        )
      },
      {
        key: 'actions',
        label: 'Actions',
        align: 'center',
        pinned: 'end',
        hideable: false,
        render: (m) => (
          <Dropdown>
            <Button isIconOnly size="sm" variant="tertiary" aria-label={`Actions for ${m.name}`}>
              <Icon icon="lucide:more-vertical" fontSize={18} />
            </Button>
            <Dropdown.Popover placement="bottom end">
              <Dropdown.Menu aria-label={`Actions for ${m.name}`}>
                <Dropdown.Item id="view" textValue="View">
                  <Icon icon="lucide:eye" fontSize={16} />
                  <Label>View</Label>
                </Dropdown.Item>
                <Dropdown.Item id="edit" textValue="Edit">
                  <Icon icon="lucide:pencil" fontSize={16} />
                  <Label>Edit</Label>
                </Dropdown.Item>
                <Dropdown.Item id="delete" textValue="Delete" variant="danger">
                  <Icon icon="lucide:trash-2" fontSize={16} />
                  <Label>Delete</Label>
                </Dropdown.Item>
              </Dropdown.Menu>
            </Dropdown.Popover>
          </Dropdown>
        )
      }
    ],
    []
  )

  return (
    <Container maxWidth="2xl" className="py-8">
      <Stack gap={6}>
        <div>
          <h1 className="text-2xl font-bold">Data Table</h1>
          <p className="text-muted mt-1">
            A polished data grid built from free HeroUI v3 components — search, sort, paginate, select rows, and toggle
            columns.
          </p>
        </div>

        <DataTable
          aria-label="Team members"
          title="Team Members"
          rows={MEMBERS}
          getRowKey={(m) => m.id}
          columns={columns}
          selectionMode="multiple"
          pageSize={8}
          searchPlaceholder="Search members…"
          toolbarEnd={
            <Button variant="primary" className="gap-2">
              <Icon icon="lucide:plus" fontSize={16} />
              Add Member
            </Button>
          }
        />
      </Stack>
    </Container>
  )
}
