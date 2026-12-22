import { type MouseEvent, type ReactNode, type SyntheticEvent, useEffect, useId, useRef, useState } from 'react'
import { Icon } from './Icon'

interface OverlayProps {
  open: boolean
  onClose: () => void
  title: string
  footer?: ReactNode
  children: ReactNode
}

const placements = {
  center: 'm-auto w-[min(480px,calc(100vw-2rem))] rounded-panel border',
  right: 'my-0 mr-0 ml-auto h-dvh max-h-none w-[min(380px,100vw)] border-l',
}

function Overlay({ open, onClose, title, footer, children, placement }: OverlayProps & { placement: keyof typeof placements }) {
  const ref = useRef<HTMLDialogElement>(null)
  const pressStartedOnBackdrop = useRef(false)
  const titleId = useId()
  const [nativeCloses, setNativeCloses] = useState(0)

  useEffect(() => {
    const dialog = ref.current
    if (!dialog) return
    if (open && !dialog.open) dialog.showModal()
    if (!open && dialog.open) dialog.close()
  }, [open, nativeCloses])

  // File pickers and nested dialogs send their own cancel and close events through here too.
  function handleCancel(event: SyntheticEvent<HTMLDialogElement>) {
    if (event.target !== event.currentTarget) return
    event.preventDefault()
    onClose()
  }

  // The browser can close the dialog on its own (a second Escape, a form with method="dialog").
  // Counting those closes re-runs the effect so the element follows `open` again.
  function handleNativeClose(event: SyntheticEvent<HTMLDialogElement>) {
    if (!open || event.target !== event.currentTarget) return
    onClose()
    setNativeCloses((count) => count + 1)
  }

  function handleMouseDown(event: MouseEvent<HTMLDialogElement>) {
    pressStartedOnBackdrop.current = event.target === event.currentTarget
  }

  // A drag that starts inside the panel and ends on the backdrop still fires click on the dialog.
  function handleBackdropClick(event: MouseEvent<HTMLDialogElement>) {
    if (event.target === event.currentTarget && pressStartedOnBackdrop.current) onClose()
  }

  return (
    <dialog
      ref={ref}
      aria-labelledby={titleId}
      onCancel={handleCancel}
      onClose={handleNativeClose}
      onMouseDown={handleMouseDown}
      onClick={handleBackdropClick}
      className={`flex-col border-line bg-surface p-0 text-fg shadow-overlay backdrop:bg-scrim open:flex ${placements[placement]}`}
    >
      <div className="flex min-h-0 flex-1 flex-col">
        <header className="flex items-center gap-3 border-b border-line py-3 pr-3 pl-5">
          <h2 id={titleId} className="flex-1 text-lg leading-tight font-medium tracking-[-0.01em]">
            {title}
          </h2>
          <button
            type="button"
            aria-label="Cerrar"
            onClick={onClose}
            className="flex size-11 flex-none cursor-pointer items-center justify-center rounded-control text-fg-muted hover:bg-raised"
          >
            <Icon name="close" />
          </button>
        </header>
        <div className="flex flex-1 flex-col gap-4 overflow-y-auto p-5">{children}</div>
        {footer && <footer className="flex justify-end gap-2.5 border-t border-line px-5 py-4">{footer}</footer>}
      </div>
    </dialog>
  )
}

export function Modal(props: OverlayProps) {
  return <Overlay {...props} placement="center" />
}

export function Drawer(props: OverlayProps) {
  return <Overlay {...props} placement="right" />
}
