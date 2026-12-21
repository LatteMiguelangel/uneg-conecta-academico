import { BADGE_STATUSES, Badge, type BadgeStatus } from '../../components/Badge'
import { Button } from '../../components/Button'
import { Input, Select, Textarea } from '../../components/Field'
import { Board, Card, Group, Specimen } from './Section'

const badgeNotes: Record<BadgeStatus, string> = {
  presente: 'Marcó en la sesión',
  ausente: 'No marcó',
  justificado: 'Inasistencia con soporte',
  pendiente: 'Falta una acción',
  atendido: 'Observación respondida',
  calificada: 'Nota cargada',
  riesgo: 'Bajo el mínimo',
  confirmado: 'Aceptado por el estudiante',
  'solo-lectura': 'Sin permiso de edición',
}

export function Controls() {
  return (
    <Board id="controles" eyebrow="01_Kit_Base · 02 Controles" title="Controles y" accent="estados">
      <Card
        title="Button"
        description="Una sola acción primaria por vista. Alto mínimo táctil: 44 px en escritorio y 48 px en móvil."
      >
        <Group label="Variantes">
          <div className="flex flex-wrap gap-6">
            <Specimen note="Primario · océano">
              <Button>Guardar cambios</Button>
            </Specimen>
            <Specimen note="Secundario">
              <Button variant="secondary">Ver detalle</Button>
            </Specimen>
            <Specimen note="Crítico · Prusia">
              <Button variant="critical">Publicar notas</Button>
            </Specimen>
            <Specimen note="Peligro / bloqueo">
              <Button variant="danger">Bloquear cuenta</Button>
            </Specimen>
            <Specimen note="Deshabilitado">
              <Button disabled>Confirmar plan</Button>
            </Specimen>
            <Specimen note="Con icono">
              <Button icon="play">Iniciar asistencia</Button>
            </Specimen>
          </div>
        </Group>
        <Group label="Móvil">
          <div className="flex flex-wrap items-end gap-6">
            <Specimen note="Primario a ancho completo · 48 px" className="w-full max-w-85.5 items-stretch">
              <Button size="lg" fullWidth>
                Confirmar nota
              </Button>
            </Specimen>
            <Specimen note="Táctil de marcaje · Azul Francia · 56 px" className="w-full max-w-85.5 items-stretch">
              <Button variant="touch" icon="check-circle" fullWidth>
                Marcar asistencia
              </Button>
            </Specimen>
          </div>
        </Group>
      </Card>

      <Card
        title="Input / Select"
        description="Etiqueta siempre visible arriba. El mensaje de error va debajo del campo y dice cómo corregirlo."
      >
        <div className="grid grid-cols-[repeat(auto-fit,minmax(15rem,1fr))] gap-5">
          <Input label="Correo institucional" type="email" placeholder="nombre@uneg.edu.ve" hint="Normal" />
          <Input label="Nombre de la sección" defaultValue="Sección 01" hint="Editable" />
          <Input label="Lapso académico" defaultValue="2026-II" readOnly hint="Solo lectura (deshabilitado)" />
          <Input label="Ponderación (%)" defaultValue="120" inputMode="numeric" error="El plan no puede superar 100 %." />
          <Select label="Sección" hint="Normal">
            <option>Sección 01</option>
            <option>Sección 02</option>
          </Select>
          <Select label="Asignatura" hint="Editable">
            <option>Programación II</option>
            <option>Base de datos I</option>
          </Select>
          <Select label="Rol" disabled hint="Solo lectura (deshabilitado)">
            <option>Docente</option>
          </Select>
          <Select label="Motivo de la inasistencia" defaultValue="" error="Elige un motivo para justificar.">
            <option value="">Selecciona un motivo</option>
            <option>Salud</option>
            <option>Transporte</option>
          </Select>
          <Textarea label="Observación del docente" placeholder="Describe el soporte entregado" hint="Texto de varias líneas" />
        </div>
      </Card>

      <Card title="Badge de estado" description="Nueve estados fijos. El texto no se abrevia ni se cambia por sinónimos.">
        <ul aria-label="Badges de estado" className="grid grid-cols-[repeat(auto-fit,minmax(7.5rem,1fr))] gap-3">
          {BADGE_STATUSES.map((status) => (
            <li key={status}>
              <Specimen note={badgeNotes[status]}>
                <Badge status={status} />
              </Specimen>
            </li>
          ))}
        </ul>
      </Card>
    </Board>
  )
}
