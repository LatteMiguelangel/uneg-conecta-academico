import { Icon } from '../../components/Icon'
import { DesktopShell, MobileShell, type NavGroup, type NavItem } from '../../components/Shell'
import { Board, Card, Placeholder } from './Section'

const groups: NavGroup[] = [
  { label: 'Resumen', items: [{ label: 'Panel', href: '#shell-escritorio', icon: 'panel', current: true }] },
  {
    label: 'Docencia',
    items: [
      { label: 'Asistencia', href: '#asistencia', icon: 'attendance' },
      { label: 'Evaluaciones', href: '#evaluaciones', icon: 'evaluations', badge: 2 },
      { label: 'Calificaciones', href: '#calificaciones', icon: 'grades' },
    ],
  },
  {
    label: 'Comunicación',
    items: [
      { label: 'Avisos', href: '#avisos', icon: 'bell' },
      { label: 'Observaciones', href: '#observaciones', icon: 'message' },
    ],
  },
  { label: 'Cuenta', items: [{ label: 'Configuración', href: '#configuracion', icon: 'settings' }] },
]

const items: NavItem[] = [
  { label: 'Inicio', href: '#shell-movil', icon: 'home', current: true },
  { label: 'Asistencia', href: '#m-asistencia', icon: 'attendance' },
  { label: 'Notas', href: '#m-notas', icon: 'grades' },
  { label: 'Avisos', href: '#m-avisos', icon: 'bell' },
  { label: 'Perfil', href: '#m-perfil', icon: 'user' },
]

export function Shells() {
  return (
    <Board id="shells" eyebrow="01_Kit_Base · 04 Navegación" title="Shells de" accent="navegación">
      <Card title="Shell de escritorio" description="Sidebar de 288 px que se contrae a iconos. Referencia de diseño: 1440 × 900.">
        <div id="shell-escritorio" className="overflow-x-auto rounded-panel border border-line">
          <div className="h-225 min-w-240">
            <DesktopShell
              embedded
              navLabel="Principal (muestra de escritorio)"
              groups={groups}
              user={{ initials: 'CR', name: 'Carmen Rondón', role: 'Docente · Informática' }}
              greeting={
                <div className="flex flex-col gap-1.5">
                  <p className="text-h2">
                    Hola de nuevo,
                    <br />
                    Carmen
                  </p>
                  <p className="text-caption text-shell-muted">Último acceso: 20 dic 2026</p>
                </div>
              }
            >
              <Placeholder icon={<Icon name="sidebar" />}>
                Cada módulo diseña aquí su pantalla. El shell solo aporta la navegación lateral.
              </Placeholder>
            </DesktopShell>
          </div>
        </div>
      </Card>

      <Card title="Shell móvil" description="Barra superior y navegación inferior de 4 a 5 destinos. Referencia de diseño: 390 × 844.">
        <div id="shell-movil" className="h-211 w-full max-w-97.5 overflow-hidden rounded-panel border border-line">
          <MobileShell
            embedded
            navLabel="Principal (muestra móvil)"
            title="Inicio"
            subtitle="Lapso 2026-II · Semana 9 de 16"
            items={items}
            userInitials="DM"
            unreadCount={2}
          >
            <Placeholder icon={<Icon name="phone" />}>
              Cada módulo diseña aquí su pantalla. El shell aporta la barra superior y la navegación inferior.
            </Placeholder>
          </MobileShell>
        </div>
      </Card>
    </Board>
  )
}
