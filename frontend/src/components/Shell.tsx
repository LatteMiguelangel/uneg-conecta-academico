import { type ReactNode, useState } from 'react'
import { Icon, type IconName } from './Icon'

export interface NavItem {
  label: string
  href: string
  icon: IconName
  current?: boolean
  badge?: number
}

export interface NavGroup {
  label: string
  items: NavItem[]
}

interface ShellUser {
  initials: string
  name: string
  role: string
}

interface ShellFrameProps {
  /** Fills its container instead of the screen and leaves the main landmark to the host page. */
  embedded?: boolean
  navLabel?: string
}

function hasPending({ badge = 0 }: NavItem) {
  return badge > 0
}

function shellSurface(glowHeight: string) {
  return { background: `radial-gradient(120% ${glowHeight} at 0% 0%, var(--shell-glow), transparent 62%), var(--shell)` }
}

function Avatar({ initials }: { initials: string }) {
  return (
    <span className="flex size-9 flex-none items-center justify-center rounded-full bg-oceano text-caption font-semibold text-white">
      {initials}
    </span>
  )
}

interface DesktopShellProps extends ShellFrameProps {
  brand?: string
  tagline?: string
  greeting?: ReactNode
  groups: NavGroup[]
  user: ShellUser
  children: ReactNode
}

export function DesktopShell({
  brand = 'UNEG Conecta',
  tagline = 'Académico',
  greeting,
  groups,
  user,
  embedded = false,
  navLabel = 'Principal',
  children,
}: DesktopShellProps) {
  const Content = embedded ? 'div' : 'main'
  const [expanded, setExpanded] = useState(true)
  const hiddenWhenCollapsed = expanded ? '' : 'sr-only'

  return (
    <div className={`flex bg-ground text-fg ${embedded ? 'min-h-full' : 'min-h-dvh'}`}>
      <aside
        style={shellSurface('55%')}
        className={`flex flex-none flex-col gap-5 border-r border-shell-line py-6 text-shell-fg ${expanded ? 'w-72 px-5' : 'w-21 px-4'}`}
      >
        <div className={`flex items-center gap-3 ${expanded ? '' : 'flex-col'}`}>
          <span className="flex size-10 flex-none items-center justify-center rounded-control border border-shell-active-line bg-shell-active text-pervinca">
            <Icon name="logo" />
          </span>
          <span className={`flex min-w-0 flex-1 flex-col ${hiddenWhenCollapsed}`}>
            <span className="text-[0.9375rem] font-semibold tracking-[-0.01em]">{brand}</span>
            <span className="text-label text-shell-muted">{tagline}</span>
          </span>
          <button
            type="button"
            aria-label={expanded ? 'Contraer menú' : 'Expandir menú'}
            aria-expanded={expanded}
            onClick={() => setExpanded((value) => !value)}
            className="flex size-11 flex-none cursor-pointer items-center justify-center rounded-control border border-shell-well-line bg-shell-well"
          >
            <Icon name={expanded ? 'chevron-left' : 'chevron-right'} />
          </button>
        </div>

        {greeting && expanded && <div className="border-y border-shell-line py-4.5">{greeting}</div>}

        <nav aria-label={navLabel} className="flex flex-col gap-0.5">
          {groups.map((group) => (
            <div key={group.label} className="flex flex-col gap-0.5 not-first:mt-3.5">
              <span className={`px-3 pb-1.5 text-label text-shell-muted ${hiddenWhenCollapsed}`}>{group.label}</span>
              {group.items.map((item) => (
                <a
                  key={`${item.label}|${item.href}`}
                  href={item.href}
                  aria-current={item.current ? 'page' : undefined}
                  title={expanded ? undefined : item.label}
                  className={`flex h-11 items-center gap-3 rounded-control border px-3 ${expanded ? '' : 'justify-center'} ${
                    item.current
                      ? 'border-shell-active-line bg-shell-active font-medium text-shell-fg'
                      : 'border-transparent text-shell-item hover:bg-shell-active'
                  }`}
                >
                  <Icon name={item.icon} />
                  <span className={`flex-1 ${hiddenWhenCollapsed}`}>{item.label}</span>
                  {hasPending(item) && (
                    <span
                      className={`flex h-5.5 items-center rounded-[7px] bg-pervinca px-2 text-label font-semibold text-prusia ${hiddenWhenCollapsed}`}
                    >
                      {item.badge}
                    </span>
                  )}
                  {item.current && expanded && <span aria-hidden="true" className="h-4 w-0.75 rounded-full bg-pervinca" />}
                </a>
              ))}
            </div>
          ))}
        </nav>

        <div
          className={`mt-auto flex items-center gap-3 rounded-panel border border-shell-line bg-shell-well ${expanded ? 'p-3' : 'justify-center p-1.5'}`}
        >
          <Avatar initials={user.initials} />
          <span className={`flex min-w-0 flex-1 flex-col ${hiddenWhenCollapsed}`}>
            <span className="font-medium">{user.name}</span>
            <span className="text-label text-shell-muted">{user.role}</span>
          </span>
        </div>
      </aside>
      <Content className="flex min-w-0 flex-1 flex-col p-6">{children}</Content>
    </div>
  )
}

interface MobileShellProps extends ShellFrameProps {
  brand?: string
  title: string
  subtitle?: string
  items: NavItem[]
  userInitials: string
  unreadCount?: number
  onNotificationsClick?: () => void
  children: ReactNode
}

export function MobileShell({
  brand = 'UNEG Conecta',
  title,
  subtitle,
  items,
  userInitials,
  unreadCount = 0,
  onNotificationsClick,
  embedded = false,
  navLabel = 'Principal',
  children,
}: MobileShellProps) {
  const Content = embedded ? 'div' : 'main'

  return (
    <div className={`flex min-h-0 flex-col bg-ground text-fg ${embedded ? 'h-full' : 'h-dvh'}`}>
      <header
        style={shellSurface('140%')}
        className="flex flex-col gap-3.5 border-b border-shell-line px-4 pt-3 pb-4.5 text-shell-fg"
      >
        <div className="flex items-center gap-2.5">
          <span className="flex size-9 flex-none items-center justify-center rounded-[11px] border border-shell-active-line bg-shell-active text-pervinca">
            <Icon name="logo" />
          </span>
          <span className="min-w-0 flex-1 text-[0.9375rem] font-semibold tracking-[-0.01em]">{brand}</span>
          <button
            type="button"
            aria-label={unreadCount > 0 ? `Avisos, ${unreadCount} sin leer` : 'Avisos'}
            onClick={onNotificationsClick}
            className="relative flex size-11 flex-none cursor-pointer items-center justify-center rounded-control border border-shell-well-line bg-shell-well"
          >
            <Icon name="bell" />
            {unreadCount > 0 && (
              <span aria-hidden="true" className="absolute top-2.25 right-2.5 size-2 rounded-full bg-pervinca" />
            )}
          </button>
          <Avatar initials={userInitials} />
        </div>
        <div className="flex flex-col gap-0.5">
          <h1 className="text-h2">{title}</h1>
          {subtitle && <p className="text-caption text-shell-muted">{subtitle}</p>}
        </div>
      </header>

      <Content className="flex min-h-0 flex-1 flex-col overflow-y-auto p-4">{children}</Content>

      <nav aria-label={navLabel} className="flex gap-0.5 border-t border-line bg-surface px-2 pt-1.5 pb-2.5">
        {items.map((item) => (
          <a
            key={`${item.label}|${item.href}`}
            href={item.href}
            aria-current={item.current ? 'page' : undefined}
            className={`relative flex h-14 min-w-0 flex-1 flex-col items-center justify-center gap-0.5 text-[0.6875rem] ${
              item.current ? 'font-semibold text-nav-active' : 'font-medium text-fg-muted'
            }`}
          >
            <span
              className={`flex h-7.5 w-14 items-center justify-center rounded-full ${item.current ? 'bg-nav-active-soft' : ''}`}
            >
              <Icon name={item.icon} />
            </span>
            {item.label}
            {hasPending(item) && (
              <span className="absolute top-0.5 left-1/2 ml-1 flex h-4.5 min-w-4.5 items-center justify-center rounded-full bg-pervinca px-1 text-[0.6875rem] font-semibold text-prusia">
                {item.badge}
              </span>
            )}
          </a>
        ))}
      </nav>
    </div>
  )
}
