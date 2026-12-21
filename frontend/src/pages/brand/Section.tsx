import type { ReactNode } from 'react'

export function Board({ id, eyebrow, title, accent, children }: { id: string; eyebrow: string; title: string; accent: string; children: ReactNode }) {
  return (
    <section id={id} aria-labelledby={`${id}-title`} className="flex scroll-mt-24 flex-col gap-8">
      <header className="flex flex-col gap-2">
        <p className="text-caption text-fg-muted">{eyebrow}</p>
        <h2 id={`${id}-title`} className="text-h1">
          {title} <span className="text-accent">{accent}</span>
        </h2>
      </header>
      {children}
    </section>
  )
}

export function Card({ title, description, children }: { title: string; description: string; children: ReactNode }) {
  return (
    <section className="flex min-w-0 flex-col gap-5 rounded-card border border-line bg-surface p-7 shadow-card">
      <div className="flex flex-col gap-1">
        <h3 className="text-h3">{title}</h3>
        <p className="text-caption text-fg-muted">{description}</p>
      </div>
      {children}
    </section>
  )
}

export function Group({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="flex flex-col gap-2.5">
      <p className="text-label font-semibold text-fg-muted">{label}</p>
      {children}
    </div>
  )
}

export function Specimen({ note, className, children }: { note: string; className?: string; children: ReactNode }) {
  return (
    <div className={`flex flex-col items-start gap-2 ${className ?? ''}`}>
      {children}
      <span className="text-label text-fg-muted">{note}</span>
    </div>
  )
}

export function Placeholder({ icon, children }: { icon: ReactNode; children: ReactNode }) {
  return (
    <div className="flex min-h-48 flex-1 flex-col items-center justify-center gap-2 rounded-card border border-dashed border-line-control p-6 text-center text-fg-muted">
      {icon}
      <p className="text-h3 text-fg">Área de contenido</p>
      <p className="max-w-105 text-caption text-pretty">{children}</p>
    </div>
  )
}
