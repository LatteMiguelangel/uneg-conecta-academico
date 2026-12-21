import { ICON_NAMES, Icon } from '../../components/Icon'
import { Board, Card, Group } from './Section'

function tokenValue(name: string) {
  const value = getComputedStyle(document.documentElement).getPropertyValue(name).trim().toUpperCase()
  return /^#[0-9A-F]{3}$/.test(value) ? `#${[...value.slice(1)].map((digit) => digit + digit).join('')}` : value
}

const brand = [
  { token: '--prusia', name: 'Azul de Prusia', use: 'Sidebar de escritorio, barra superior móvil, encabezados de tabla y botones críticos.' },
  { token: '--oceano', name: 'Azul océano', use: 'Botones primarios institucionales, subtítulos, iconos activos y énfasis.' },
  { token: '--francia', name: 'Azul Francia', use: 'Pestañas activas, botón táctil de marcaje móvil, barras de progreso e indicadores.' },
  { token: '--aciano', name: 'Azul aciano', use: 'Series secundarias, bordes de enfoque (focus) y complementarios.' },
  { token: '--pervinca', name: 'Azul pervinca', use: 'Fondos suaves de badges y pills confirmados, avisos y filas seleccionadas.' },
]

const neutrals = ['0', '50', '100', '200', '300', '400', '500', '600', '700', '800', '900', '950']

const roles = [
  { token: '--ground', name: 'Fondo de página' },
  { token: '--surface', name: 'Superficie' },
  { token: '--raised', name: 'Relieve y campos inactivos' },
  { token: '--line', name: 'Borde' },
  { token: '--line-control', name: 'Borde de control' },
  { token: '--fg', name: 'Texto principal' },
  { token: '--fg-muted', name: 'Texto secundario' },
]

const states = [
  { key: 'success', name: 'Éxito', use: 'Presente, guardado' },
  { key: 'warning', name: 'Advertencia', use: 'Pendiente, por vencer' },
  { key: 'danger', name: 'Peligro', use: 'Ausente, error, bloqueo' },
  { key: 'info', name: 'Información', use: 'Justificado, avisos' },
  { key: 'risk', name: 'Riesgo', use: 'Alertas académicas' },
  { key: 'attended', name: 'Atendido', use: 'Observación resuelta' },
]

const type = [
  { name: 'Display', spec: '56 / 1 · 500 · −0,03 em', className: 'text-display', sample: '14,6 /20' },
  { name: 'H1', spec: '40 / 1,05 · 500 · −0,025 em', className: 'text-h1', sample: 'Tu jornada académica' },
  { name: 'H2', spec: '26 / 1,12 · 500 · −0,02 em', className: 'text-h2', sample: 'Sesión de asistencia en vivo' },
  { name: 'H3', spec: '20 / 1,2 · 500 · −0,01 em', className: 'text-h3', sample: 'Plan de evaluación' },
  { name: 'Cuerpo', spec: '14 / 1,45 · 400', className: 'text-body', sample: 'El docente abre la sesión y cada estudiante marca su asistencia desde el teléfono.' },
  { name: 'Cuerpo fuerte', spec: '14 / 1,45 · 600', className: 'text-body font-semibold', sample: 'Programación II · Sección 01' },
  { name: 'Nota al pie', spec: '13 / 1,45 · 400', className: 'text-caption text-fg-muted', sample: 'Última actualización: hace 2 min' },
  { name: 'Etiqueta', spec: '12 / 1,3 · 600', className: 'text-label font-semibold', sample: 'Encabezado de tabla · Badge' },
]

const radii = [
  { className: 'rounded-tab', note: '10 · pestaña' },
  { className: 'rounded-control', note: '12 · control' },
  { className: 'rounded-panel', note: '16 · panel' },
  { className: 'rounded-card', note: '22 · tarjeta' },
  { className: 'rounded-full', note: '99 · pill' },
]

const spacing = [4, 8, 12, 16, 20, 24, 32, 40, 56]

export function Foundations() {
  return (
    <Board id="fundamentos" eyebrow="01_Kit_Base · 01 Fundamentos" title="Fundamentos del" accent="sistema">
      <Card title="Paleta institucional" description="Los cinco azules oficiales y el uso de cada uno. Los valores no se modifican.">
        <ul className="grid grid-cols-[repeat(auto-fit,minmax(11rem,1fr))] gap-3">
          {brand.map((color) => (
            <li key={color.token} className="flex flex-col gap-1">
              <span className="mb-2 h-21 rounded-control border border-line" style={{ background: `var(${color.token})` }} />
              <span className="text-caption font-semibold">{color.name}</span>
              <span className="text-label text-fg-muted tabular-nums">{tokenValue(color.token)}</span>
              <span className="text-label text-fg-muted">{color.use}</span>
            </li>
          ))}
        </ul>
      </Card>

      <Card
        title="Neutros"
        description="Escala neutra para fondos, superficies, bordes y texto. El azul se reserva para navegación, acciones y estados."
      >
        <ul className="grid grid-cols-[repeat(auto-fit,minmax(4.5rem,1fr))] gap-2.5">
          {neutrals.map((step) => (
            <li key={step} className="flex flex-col gap-0.5">
              <span className="mb-2 h-16 rounded-control border border-line-control" style={{ background: `var(--n-${step})` }} />
              <span className="text-caption font-semibold">N{step}</span>
              <span className="text-label text-fg-muted tabular-nums">{tokenValue(`--n-${step}`)}</span>
            </li>
          ))}
        </ul>
        <Group label="Roles en este tema">
          <ul className="grid grid-cols-[repeat(auto-fit,minmax(14rem,1fr))] gap-3">
            {roles.map((role) => (
              <li key={role.token} className="flex items-center gap-2.5 rounded-control border border-line px-3 py-2.5">
                <span className="size-5 flex-none rounded-md border border-line-control" style={{ background: `var(${role.token})` }} />
                <span className="text-caption">{role.name}</span>
                <span className="ml-auto text-label text-fg-muted tabular-nums">{tokenValue(role.token)}</span>
              </li>
            ))}
          </ul>
        </Group>
      </Card>

      <Card
        title="Estados semánticos"
        description="Cada estado combina color de texto, fondo tenue y borde. Nunca se distinguen solo por el color: llevan texto, punto o icono."
      >
        <ul className="grid grid-cols-[repeat(auto-fit,minmax(10rem,1fr))] gap-3">
          {states.map((state) => (
            <li
              key={state.key}
              className="flex flex-col gap-1 rounded-control border px-4 py-3.5"
              style={{
                color: `var(--${state.key})`,
                background: `var(--${state.key}-soft)`,
                borderColor: `var(--${state.key}-line)`,
              }}
            >
              <span className="text-caption font-semibold">{state.name}</span>
              <span className="text-label">{state.use}</span>
              <span className="text-label tabular-nums">{tokenValue(`--${state.key}`)}</span>
            </li>
          ))}
        </ul>
      </Card>

      <Card
        title="Tipografía"
        description="Inter en toda la interfaz, con Segoe UI como respaldo. Las cifras usan números tabulares."
      >
        <dl className="flex flex-col">
          {type.map((style) => (
            <div key={style.name} className="flex flex-wrap items-center gap-x-6 gap-y-2 border-t border-line py-4">
              <dt className="flex w-52 flex-none flex-col">
                <span className="text-label font-semibold">{style.name}</span>
                <span className="text-label text-fg-muted">{style.spec}</span>
              </dt>
              <dd className={`min-w-0 flex-1 basis-64 tabular-nums ${style.className}`}>{style.sample}</dd>
            </div>
          ))}
        </dl>
      </Card>

      <Card title="Geometría" description="Radios, espaciado, alturas táctiles e iconos.">
        <div className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,18rem),1fr))] gap-8">
          <Group label="Radios">
            <ul className="flex flex-wrap gap-3">
              {radii.map((radius) => (
                <li key={radius.note} className="flex flex-col gap-2">
                  <span className={`h-12 w-16 border border-info-line bg-info-soft ${radius.className}`} />
                  <span className="text-label text-fg-muted">{radius.note}</span>
                </li>
              ))}
            </ul>
          </Group>
          <Group label="Espaciado (px)">
            <ul className="flex flex-wrap items-end gap-2">
              {spacing.map((value) => (
                <li key={value} className="flex flex-col gap-2">
                  <span className="h-12 rounded-xs bg-francia" style={{ width: value }} />
                  <span className="text-label text-fg-muted tabular-nums">{value}</span>
                </li>
              ))}
            </ul>
          </Group>
          <Group label="Altura táctil e iconos">
            <div className="flex flex-wrap items-end gap-3">
              <span className="flex h-11 w-28 items-center justify-center rounded-control border border-line-control text-label">44 px · escritorio</span>
              <span className="flex h-12 w-28 items-center justify-center rounded-control border border-line-control text-label">48 px · móvil</span>
              <span className="flex h-12 items-center gap-3 text-fg-muted">
                <Icon name="attendance" />
                <Icon name="grades" />
                <Icon name="bell" />
                <Icon name="search" />
              </span>
            </div>
            <p className="text-label text-fg-muted">Iconos de trazo 1,6 · 20 px</p>
          </Group>
        </div>
      </Card>

      <Card title="Iconos" description="Trazo de 1,6 px sobre una retícula de 24. Heredan el color del texto y son decorativos por defecto.">
        <ul aria-label="Iconos" className="grid grid-cols-[repeat(auto-fit,minmax(8.5rem,1fr))] gap-3">
          {ICON_NAMES.map((name) => (
            <li key={name} className="flex items-center gap-2.5 rounded-control border border-line px-3 py-2.5">
              <Icon name={name} />
              <code className="text-label text-fg-muted">{name}</code>
            </li>
          ))}
        </ul>
      </Card>
    </Board>
  )
}
