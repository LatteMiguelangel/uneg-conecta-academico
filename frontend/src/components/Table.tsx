import type { ReactNode } from 'react'
import { Icon, type IconName } from './Icon'

export interface Column<T> {
  key: string
  header: string
  width?: string
  align?: 'left' | 'right'
  rowHeader?: boolean
  muted?: boolean
  cell: (row: T) => ReactNode
}

interface TableProps<T> {
  caption: string
  columns: Column<T>[]
  rows: T[]
  rowKey: (row: T) => string
  header?: 'strong' | 'soft'
  selectedKey?: string
  empty?: ReactNode
}

const headers = {
  strong: 'bg-prusia text-pervinca',
  soft: 'border-b border-line bg-raised text-fg-muted',
}

export function Table<T>({ caption, columns, rows, rowKey, header = 'strong', selectedKey, empty }: TableProps<T>) {
  const selectionColumn = columns.find((column) => column.rowHeader) ?? columns[0]

  return (
    <div className="relative overflow-x-auto rounded-panel border border-line">
      <table aria-label={caption} className="w-full border-separate border-spacing-0 tabular-nums">
        <thead>
          <tr>
            {columns.map((column) => (
              <th
                key={column.key}
                scope="col"
                style={{ width: column.width }}
                className={`px-4 py-3 text-label font-semibold ${headers[header]} ${column.align === 'right' ? 'text-right' : 'text-left'}`}
              >
                {column.header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => {
            const key = rowKey(row)
            const selected = key === selectedKey
            return (
              <tr
                key={key}
                className={`group ${selected ? 'bg-row-selected' : header === 'strong' ? 'even:bg-row-alt' : ''}`}
              >
                {columns.map((column) => {
                  const Cell = column.rowHeader ? 'th' : 'td'
                  return (
                    <Cell
                      key={column.key}
                      scope={column.rowHeader ? 'row' : undefined}
                      className={`border-b border-line px-4 py-3 group-last:border-b-0 ${column.align === 'right' ? 'text-right' : 'text-left'} ${column.muted ? 'font-normal text-fg-muted' : 'font-medium'}`}
                    >
                      {column.cell(row)}
                      {selected && column === selectionColumn && <span className="sr-only"> (fila seleccionada)</span>}
                    </Cell>
                  )
                })}
              </tr>
            )
          })}
        </tbody>
      </table>
      {rows.length === 0 && empty}
    </div>
  )
}

interface EmptyStateProps {
  icon: IconName
  title: string
  description: string
  action?: ReactNode
}

export function EmptyState({ icon, title, description, action }: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center gap-1.5 p-6 text-center">
      <Icon name={icon} size={24} className="text-fg-muted" />
      <p className="text-[0.9375rem] font-semibold">{title}</p>
      <p className="text-caption text-fg-muted">{description}</p>
      {action && <div className="mt-2.5">{action}</div>}
    </div>
  )
}
