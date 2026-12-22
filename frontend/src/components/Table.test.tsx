import { render, screen, within } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { type Column, Table } from './Table'

interface Student {
  id: string
  name: string
  total: string
}

const columns: Column<Student>[] = [
  { key: 'id', header: 'N.º', cell: (row) => row.id },
  { key: 'name', header: 'Estudiante', rowHeader: true, cell: (row) => row.name },
  { key: 'total', header: 'Acumulado /20', align: 'right', cell: (row) => row.total },
]

const rows: Student[] = [
  { id: '01', name: 'María Fernanda Rojas', total: '16,5' },
  { id: '02', name: 'José Gregorio Salazar', total: '9,0' },
]

describe('Table', () => {
  it('names the table and renders one column header per column', () => {
    render(<Table caption="Estudiantes de la sección" columns={columns} rows={rows} rowKey={(row) => row.id} />)
    const table = screen.getByRole('table', { name: 'Estudiantes de la sección' })
    expect(within(table).getAllByRole('columnheader').map((th) => th.textContent)).toEqual([
      'N.º',
      'Estudiante',
      'Acumulado /20',
    ])
  })

  it('renders one row per item with its row header', () => {
    render(<Table caption="Estudiantes" columns={columns} rows={rows} rowKey={(row) => row.id} />)
    expect(screen.getAllByRole('row')).toHaveLength(3)
    expect(screen.getByRole('rowheader', { name: 'María Fernanda Rojas' })).toBeInTheDocument()
    expect(screen.getByRole('cell', { name: '9,0' })).toBeInTheDocument()
  })

  it('marks only the selected row', () => {
    render(<Table caption="Estudiantes" columns={columns} rows={rows} rowKey={(row) => row.id} selectedKey="02" />)
    expect(screen.getByRole('rowheader', { name: 'María Fernanda Rojas' })).toBeInTheDocument()
    expect(screen.getByRole('rowheader', { name: 'José Gregorio Salazar (fila seleccionada)' })).toBeInTheDocument()
  })

  it('keeps the header and shows the empty state when there are no rows', () => {
    render(
      <Table
        caption="Estudiantes"
        columns={columns}
        rows={[]}
        rowKey={(row) => row.id}
        empty={<p>Aún no hay estudiantes en esta sección</p>}
      />,
    )
    expect(screen.getAllByRole('columnheader')).toHaveLength(3)
    expect(screen.getByText('Aún no hay estudiantes en esta sección')).toBeInTheDocument()
  })

  it('does not show the empty state when there are rows', () => {
    render(
      <Table caption="Estudiantes" columns={columns} rows={rows} rowKey={(row) => row.id} empty={<p>Sin datos</p>} />,
    )
    expect(screen.queryByText('Sin datos')).not.toBeInTheDocument()
  })
})
