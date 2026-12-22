# UNEG Conecta Académico · Frontend

Implementación del sistema de diseño `01_Kit_Base`, con tokens para tema claro y oscuro, los siete componentes del kit y una página de muestra.

## Requisitos

Node.js 22.22+, 24 o 26+.

## Comandos

```bash
npm install
npm run dev      # página de muestra del kit
npm test         # pruebas unitarias
npm run lint     # ESLint
npm run build
```

Para saber qué probar y qué no, revisa la sección 7 de [CONTRIBUTING.md](../CONTRIBUTING.md#7-pruebas).

## Estructura

- `src/styles/tokens.css`: colores, neutros y roles por tema. El tema oscuro se activa con `data-theme="dark"` en `<html>`.
- `src/index.css`: mapea los tokens a utilidades de Tailwind (`bg-surface`, `text-fg-muted`, `rounded-control`, `text-h2`…).
- `src/components/`: `Button`, `Input`, `Select`, `Textarea`, `Badge`, `Table`, `EmptyState`, `Modal`, `Drawer`, `DesktopShell`, `MobileShell`, `Icon`.
- `src/theme/useTheme.ts`: lee y cambia el tema, y guarda la elección en `localStorage`.
- `src/pages/brand/`: página `/brand` con la muestra de todos los componentes.
- `src/App.tsx`: rutas (React Router). `/` redirige a `/brand` mientras no haya otras pantallas.

## Uso

```tsx
import { Badge } from './components/Badge'
import { Button } from './components/Button'
import { Input } from './components/Field'

<Input label="Ponderación (%)" error="El plan no puede superar 100 %." />
<Badge status="pendiente" />
<Button variant="critical">Publicar notas</Button>
```

Usa siempre los tokens semánticos (`bg-surface`, `border-line`, `text-fg`) en lugar de colores fijos. Así cada pantalla funciona en claro y oscuro sin variantes `dark:`.
