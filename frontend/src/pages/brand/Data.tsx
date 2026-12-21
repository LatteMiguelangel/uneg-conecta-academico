import { useState } from 'react'
import { Badge, type BadgeStatus } from '../../components/Badge'
import { Button } from '../../components/Button'
import { Input, Select, Textarea } from '../../components/Field'
import { Drawer, Modal } from '../../components/Overlay'
import { type Column, EmptyState, Table } from '../../components/Table'
import { Board, Card } from './Section'

interface Student {
  id: string
  name: string
  attendance: BadgeStatus
  total: string
  status: BadgeStatus
}

const students: Student[] = [
  { id: '01', name: 'María Fernanda Rojas', attendance: 'presente', total: '16,5', status: 'confirmado' },
  { id: '02', name: 'José Gregorio Salazar', attendance: 'ausente', total: '9,0', status: 'riesgo' },
  { id: '03', name: 'Daniela Marcano', attendance: 'justificado', total: '14,0', status: 'pendiente' },
  { id: '04', name: 'Luis Alfonzo Brito', attendance: 'presente', total: '18,0', status: 'calificada' },
  { id: '05', name: 'Andrea Guevara', attendance: 'presente', total: '12,5', status: 'pendiente' },
  { id: '06', name: 'Carlos Mata', attendance: 'ausente', total: '11,0', status: 'calificada' },
]

const studentColumns: Column<Student>[] = [
  { key: 'id', header: 'N.º', width: '8%', muted: true, cell: (row) => row.id },
  { key: 'name', header: 'Estudiante', width: '34%', rowHeader: true, cell: (row) => row.name },
  { key: 'attendance', header: 'Asistencia', width: '18%', cell: (row) => <Badge status={row.attendance} /> },
  { key: 'total', header: 'Acumulado /20', width: '16%', align: 'right', cell: (row) => row.total },
  { key: 'status', header: 'Estado', width: '24%', cell: (row) => <Badge status={row.status} /> },
]

interface Evaluation {
  name: string
  weight: string
  status: BadgeStatus
}

const evaluations: Evaluation[] = [
  { name: 'Parcial I', weight: '20 %', status: 'calificada' },
  { name: 'Proyecto', weight: '25 %', status: 'calificada' },
  { name: 'Parcial II', weight: '20 %', status: 'pendiente' },
]

const evaluationColumns: Column<Evaluation>[] = [
  { key: 'name', header: 'Evaluación', width: '40%', rowHeader: true, cell: (row) => row.name },
  { key: 'weight', header: 'Ponderación', width: '24%', align: 'right', cell: (row) => row.weight },
  { key: 'status', header: 'Estado', width: '36%', cell: (row) => <Badge status={row.status} /> },
]

export function Data() {
  const [overlay, setOverlay] = useState<'modal' | 'drawer' | null>(null)
  const close = () => setOverlay(null)

  return (
    <Board id="datos" eyebrow="01_Kit_Base · 03 Datos y superposiciones" title="Tablas, modal y" accent="drawer">
      <Card
        title="Table simple"
        description="Encabezado oscuro en Azul de Prusia, filas alternas, fila seleccionada en pervinca y zona de buscador y filtros. Datos de ejemplo."
      >
        <div className="flex flex-wrap items-center gap-3">
          <Input label="Buscar estudiante" hideLabel type="search" placeholder="Buscar estudiante" leadingIcon="search" className="w-full sm:w-75" />
          <Select label="Sección" hideLabel className="w-45">
            <option>Sección 01</option>
            <option>Sección 02</option>
          </Select>
          <Select label="Estado" hideLabel className="w-50">
            <option>Todos los estados</option>
            <option>Pendiente</option>
            <option>Riesgo</option>
          </Select>
          <Button variant="secondary" className="ml-auto">
            Exportar
          </Button>
        </div>
        <Table
          caption="Estudiantes de la sección 01"
          columns={studentColumns}
          rows={students}
          rowKey={(row) => row.id}
          selectedKey="03"
        />
      </Card>

      <div className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,22rem),1fr))] gap-8">
        <Card title="Encabezado suave" description="Para tablas secundarias dentro de una tarjeta o un drawer.">
          <Table
            caption="Plan de evaluación"
            header="soft"
            columns={evaluationColumns}
            rows={evaluations}
            rowKey={(row) => row.name}
          />
        </Card>
        <Card title="Estado vacío" description="La tabla conserva su encabezado y explica el siguiente paso.">
          <Table
            caption="Estudiantes sin asignar"
            header="soft"
            columns={studentColumns.filter((column) => column.key !== 'total')}
            rows={[]}
            rowKey={(row) => row.id}
            empty={
              <EmptyState
                icon="user-plus"
                title="Aún no hay estudiantes en esta sección"
                description="Asigna estudiantes para registrar asistencia y notas."
                action={<Button>Asignar estudiantes</Button>}
              />
            }
          />
        </Card>
      </div>

      <div className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,22rem),1fr))] gap-8">
        <Card title="Modal" description="Confirmaciones y decisiones que bloquean el flujo. Ancho máximo: 480 px.">
          <div>
            <Button variant="secondary" onClick={() => setOverlay('modal')}>
              Abrir modal
            </Button>
          </div>
        </Card>
        <Card title="Drawer" description="Formularios y detalle sin salir de la vista. Se ancla al borde derecho.">
          <div>
            <Button variant="secondary" onClick={() => setOverlay('drawer')}>
              Abrir drawer
            </Button>
          </div>
        </Card>
      </div>

      <Modal
        open={overlay === 'modal'}
        onClose={close}
        title="Publicar calificaciones"
        footer={
          <>
            <Button variant="secondary" onClick={close}>
              Cancelar
            </Button>
            <Button variant="critical" onClick={close}>
              Confirmar
            </Button>
          </>
        }
      >
        <p className="text-pretty text-fg-muted">
          Los estudiantes de la sección podrán ver y confirmar su nota. Después de publicar, cada cambio queda registrado.
        </p>
        <dl className="flex flex-col gap-2 rounded-control bg-raised px-3.5 py-3">
          <div className="flex justify-between gap-3">
            <dt className="text-fg-muted">Evaluación</dt>
            <dd className="font-medium">Parcial II · 20 %</dd>
          </div>
          <div className="flex justify-between gap-3">
            <dt className="text-fg-muted">Sección</dt>
            <dd className="font-medium">Programación II · 01</dd>
          </div>
        </dl>
      </Modal>

      <Drawer
        open={overlay === 'drawer'}
        onClose={close}
        title="Justificar inasistencia"
        footer={
          <>
            <Button variant="secondary" onClick={close}>
              Cancelar
            </Button>
            <Button onClick={close}>Confirmar</Button>
          </>
        }
      >
        <Select label="Motivo">
          <option>Salud</option>
          <option>Transporte</option>
          <option>Otro</option>
        </Select>
        <Textarea label="Observación" placeholder="Describe el soporte entregado" />
      </Drawer>
    </Board>
  )
}
