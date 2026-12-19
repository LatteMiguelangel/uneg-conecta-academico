# Cómo trabajar en UNEG Conecta Académico

Este repositorio es público y su rama `main` está protegida. **Nadie escribe directamente en `main`**: cada persona trabaja desde su propio fork y todo entra por Pull Request.

## 1. Prepara tu fork (una sola vez)

1. En GitHub abre [LatteMiguelangel/uneg-conecta-academico](https://github.com/LatteMiguelangel/uneg-conecta-academico) y pulsa **Fork** en tu propia cuenta. No uses cuentas compartidas por pareja: cada persona usa su cuenta.
2. Clona tu fork y añade el repo oficial como `upstream`:

```bash
git clone https://github.com/TU-USUARIO/uneg-conecta-academico.git
cd uneg-conecta-academico
git remote add upstream https://github.com/LatteMiguelangel/uneg-conecta-academico.git
```

## 2. Trabaja siempre desde una rama nueva

- Una tarjeta = un issue = una rama = un PR.
- Antes de crear la rama, actualiza tu fork:

```bash
git fetch upstream
git switch -c feat/p4-rf04-registro upstream/main
```

Nombres de rama: `feat/...`, `fix/...`, `docs/...`, `chore/...`; si aplica, incluye pareja y RF (`feat/p4-rf04-registro`, `fix/p1-login-error`).
- No trabajes en `main`, ni siquiera en tu fork.
- Commits con **Conventional Commits**: `feat:`, `fix:`, `docs:`, `test:`, `chore:`.

## 3. Sube y abre el Pull Request

```bash
git add .
git commit -m "feat: registro de asistencia"
git push -u origin feat/p4-rf04-registro
```

En GitHub abre el PR **desde tu fork hacia `LatteMiguelangel/uneg-conecta-academico:main`**. Completa la plantilla, enlaza el issue con `Closes #N` y pon las etiquetas del issue.

- Un PR = una tarjeta; nada de mezclar cambios no relacionados.
- Si `main` avanzó mientras trabajabas:

```bash
git fetch upstream
git rebase upstream/main
git push --force-with-lease
```

## 4. Revisión, merge y tablero

- Necesitas **1 aprobación** de otra persona; nadie mergea su propio PR.
- El merge lo hacen **DevOps o PM** cuando el PR está aprobado, actualizado y con las conversaciones resueltas.
- Mueve tu tarjeta en el tablero: a **En review** al abrir el PR y a **Hecho** cuando se mergea.
- Los conflictos se resuelven haciendo rebase; si tocan archivos compartidos, se coordinan en `#🔗-integracion`.

## 5. Propiedad y archivos compartidos

- No toques código de otra pareja/módulo sin avisar en `#🔗-integracion`.
- Los cambios en archivos compartidos requieren aprobación de DevOps/PM:
  - `.github/workflows/` y `.github/`
  - `scripts/` y configuración raíz
  - lockfiles, migraciones y configuración global
- Los contratos entre módulos se acuerdan y documentan antes de implementarlos.
- Releases y tags: solo DevOps/PM.

## 6. Seguridad

- Nunca subas secretos, tokens, contraseñas, correos personales ni cédulas.
- No pegues tokens en issues, PRs, capturas ni mensajes.
- Si ves un secreto expuesto, avisa al PM de inmediato.
