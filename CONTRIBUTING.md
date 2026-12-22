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

## 7. Pruebas

Para diseñar los casos de prueba usamos técnicas de caja negra y caja blanca. La idea con ambas es elegir pocos casos que detecten los fallos que importan. Empieza siempre por la caja negra y complétala después con caja blanca para cubrir lo que la especificación no muestra.

La cobertura sirve para ubicar partes del código que quedaron sin probar, pero no es una meta. Que una línea se ejecute en una prueba no significa que el código esté bien.

### 7.1 Caja negra: qué debe hacer

Los casos salen de la especificación (la historia de usuario y sus criterios de aceptación), sin mirar el código. Por eso siguen sirviendo aunque después se reescriba el componente.

Toda vista y todo componente debe tener al menos una prueba de su camino ideal, es decir, lo que el usuario ve y completa cuando todo sale bien. El resto de los casos se elige con la técnica que corresponda:

| Técnica                        | Cuándo usarla                               | Ejemplo en el proyecto                                            | Casos que bastan                                                                |
| ------------------------------ | ------------------------------------------- | ----------------------------------------------------------------- | ------------------------------------------------------------------------------- |
| **Partición de equivalencia**  | Hay grupos de valores que se tratan igual   | Nota `/20` (HU-DOC-05): menor que 0, entre 0 y 20, mayor que 20   | Uno por grupo, incluidos los inválidos                                          |
| **Análisis de valores límite** | El grupo es un rango ordenado               | Plan ≤ 100 % (HU-DOC-04): 100 se guarda, 101 se bloquea           | El límite y el valor contiguo del otro lado                                     |
| **Tabla de decisión**          | El resultado depende de varias condiciones  | Acceso por rol y sección (HU-DOC-01)                              | Uno por cada regla posible                                                      |
| **Transición de estados**      | Lo que se permite depende del estado previo | Marcaje de asistencia (HU-EST-02): cerrada → abierta → ya marcado | Las transiciones válidas y las inválidas que dañan datos, como marcar dos veces |

- Si ya pruebas los valores límite, no repitas otro valor del mismo grupo, porque el límite ya lo representa.
- Ese valor contiguo depende de la precisión. Por ejemplo, si las notas admiten un decimal, los casos son −0,1, 0, 20 y 20,1.
- En una tabla de decisión, agrupa las reglas donde una condición ya no cambia el resultado:

| Credenciales válidas | Cuenta activa | Sección asignada | Resultado                                       |
| :------------------: | :-----------: | :--------------: | ----------------------------------------------- |
|          No          |       –       |        –         | Error genérico, sin revelar si la cuenta existe |
|          Sí          |      No       |        –         | Acceso bloqueado                                |
|          Sí          |      Sí       |        No        | 403 Sin permisos                                |
|          Sí          |      Sí       |        Sí        | Ve la sección                                   |

### 7.2 Caja blanca: cómo lo hace

En caja blanca los casos se diseñan revisando la estructura del código (decisiones, ramas y bucles). Así aparecen caminos que la especificación no menciona, aunque no sirve para detectar requisitos que faltaron por programar; por eso nunca reemplaza a la caja negra.

Úsala cuando haya lógica con reglas propias (cálculos, permisos, validaciones) y al corregir un bug:

| Técnica                  | Qué se recorre                         | Ejemplo en el proyecto                                                                  |
| ------------------------ | -------------------------------------- | --------------------------------------------------------------------------------------- |
| **Prueba de sentencias** | Cada instrucción, al menos una vez     | Detecta código que ningún caso ejecuta (falta un caso o sobra ese código)               |
| **Prueba de ramas**      | Cada decisión, en verdadero y en falso | `error \|\| hint` en `Field`: si el error está vacío, la ayuda debe seguir anunciándose |
| **Prueba de bucles**     | Cero, una y varias vueltas             | Nota acumulada sin evaluaciones, con una y con varias                                   |

- Al cubrir todas las ramas ya cubres también todas las sentencias, así que en la lógica con reglas propias enfócate en las ramas.
- Mira el código para elegir qué caso probar, pero verifica siempre el resultado visible (lo que se muestra, se anuncia o se guarda), sin comprobar estado interno ni nombres de funciones.
- Si una rama es inalcanzable desde cualquier uso real, elimínala en vez de probarla.
- Cuando una función necesita demasiados casos para recorrer sus ramas, divídela.

### 7.3 Pruebas de regresión

Cada bug importante debe quedar cubierto por una prueba por causa, que falle sin el arreglo y pase con él. Un bug cuenta como importante si bloquea una tarea, pierde o muestra mal los datos, da acceso indebido o impide usar la app con teclado o lector de pantalla.

Por ejemplo, un drawer se cerraba al cancelar el selector de archivos. El caso apareció al revisar cómo `Overlay` maneja sus eventos (caja blanca), y la prueba verifica que el drawer siga abierto.

### 7.4 Qué pruebas se quedan

Antes del commit, revisa cada prueba y pregúntate: ¿qué problema real dejaríamos pasar si la borramos? Si no hay una respuesta concreta, bórrala.

Descarta las pruebas que comprueben:

- Clases CSS, colores, medidas u orden del DOM. Lo visual se revisa en el navegador, en claro y en oscuro.
- Lo que ya garantizan TypeScript, React o una librería.
- Un grupo, una regla o una rama que ya cubre otra prueba. Si varios componentes comparten el código, se prueba una sola vez.

Al escribirlas:

- Busca los elementos como lo haría un usuario, por rol, etiqueta o texto.
- Describe el comportamiento en el nombre de la prueba («sigue abierto al cancelar el selector de archivos», no «handleCancel funciona»).
- Usa `it.each` cuando solo cambien los datos, como pasa con los valores límite.
- Si cambia el comportamiento, actualiza la prueba existente antes de agregar otra.

### 7.5 Pruebas temporales

Para investigar un bug o revisar un componente puedes escribir todas las pruebas que necesites. Ponlas en archivos `*.tmp.test.ts` o `*.tmp.test.tsx`, que no se suben al repo. Antes del commit:

1. Pasa a la suite permanente solo las que cumplan con 7.4.
2. Borra los archivos temporales y cualquier página, captura o script de apoyo que hayas creado.
3. Verifica con `git status` que no quede ninguno y ejecuta `npm test` y `npm run lint` en `frontend/`.
