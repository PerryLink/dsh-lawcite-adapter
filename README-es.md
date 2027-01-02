# dsh-lawcite-adapter

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

<!-- automd:compat -->
DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0` (compatible con el modo PTC predeterminado `0.4.1-alpha.1`) · Node `^24.22.3 || >=26.13.1` · Plugin local de solo lectura sin conexión
<!-- /automd:compat -->

## Descripción general

`dsh-lawcite-adapter` es un plugin local de solo lectura y sin conexión para DeepSeek Harness (DSH) orientado a abogados, asesorías jurídicas y redactores legales. Lee un registro de citas legales en JSON o YAML (encabezado del documento más una fila por cita) y evalúa `rules/lawcite-adapter.yaml` (`LC-001`–`LC-008`) comprobando nombres de leyes y artículos, formato canónico chino de artículos, transcripción de citas textuales, vocabulario de vigencia configurado por la organización, ubicación/función argumentativa, encabezados del documento, unicidad de IDs y marcadores de posición residuales.

![Captura de tarjeta de herramienta dsh-lawcite-adapter](docs/assets/dsh-lawcite-adapter-tool-card-2026-12-13.png)

## Inicio rápido

1. Instala el plugin:

```sh
dsh plugin --profile <name> add dsh-lawcite-adapter
```

2. Actívalo en tu profile patch (funciona de inmediato con `rules/lawcite-adapter.yaml`):

```yaml
- insert:
    - id: dsh-lawcite-adapter
      name: dsh-lawcite-adapter
```

3. Verifica el registro y ejecuta el ejemplo incluido (ejecuta primero `pnpm run build` para generar `lib/`):

```sh
# macOS / Linux
dsh --profile <name> --dump-config | grep 'dsh-lawcite-adapter'
# Windows PowerShell
dsh --profile <name> --dump-config | Select-String 'dsh-lawcite-adapter'
node samples/quickstart/run.mjs --check
```

Desinstalación: `dsh plugin --profile <name> remove dsh-lawcite-adapter`.

## Capacidades principales

- **Ocho reglas de verificabilidad de citas**: comprueba nombre de ley y artículo (`LC-001`), formato chino de artículo (`LC-002`), cita textual (`LC-003`), vocabulario de vigencia (`LC-004`), ubicación/propósito (`LC-005`), título y tipo documental (`LC-006`), unicidad de numeración (`LC-007`) y marcadores de posición (`LC-008`).
- **Severidad transparente y omisiones explícitas**: las 8 reglas son `institutional-configuration` (`info`); `LC-004` incluye `values` vacío y se informa en `skipped` hasta que se configure.
- **Seguro para elipsis legales**: `LC-008` excluye deliberadamente el carácter `略` para no marcar citas abreviadas válidas como `……（略）`.
- **Ejecución local de solo lectura**: sin red ni llamadas a modelos, compatible con `native` y `ptc`.

## Cómo funciona

El plugin evalúa 7 campos clave de encabezado y filas contra el paquete YAML versionado (`LC-001`–`LC-008`), separando los resultados en `issues[]` y `skipped[]` sin emitir dictámenes sobre la vigencia o aplicabilidad legal.

![Flujo de campos y reglas dsh-lawcite-adapter](docs/assets/dsh-lawcite-adapter-flow-v5-light.svg)

## Comandos, herramientas e interfaz

- **Herramienta**: `lawcite_adapter` (acepta `file` o `material` JSON/YAML en modos `native` y `ptc`; referencia completa en [docs/configuration.md](docs/configuration.md)).
- **Interfaz**: sin comandos slash ni paneles adicionales; se muestra en la tarjeta de herramienta del host DSH.

## Configuración

Las claves a nivel de plugin son `rulesFile`, `disabledRules`, `onlyRules`, `skipNotes` y `timeoutMs`; a nivel de regla se ajustan `LC-002` `pattern`, `LC-004` `values` y `LC-008` `terms`. Ver [docs/configuration.md](docs/configuration.md).

```yaml
- insert:
    - id: dsh-lawcite-adapter
      name: dsh-lawcite-adapter
      config:
        onlyRules: [LC-001, LC-002, LC-008]
        skipNotes: Firm style guide 2026
```

## Límites de seguridad, permisos y limitaciones conocidas

- **Permisos**: plugin ESM local de solo lectura (`network: false`, `writes: []`), sin tráfico saliente ni modificaciones de archivos.
- **Sin base de datos legislativa**: no verifica si una ley o artículo existe, sigue vigente o aplica al caso; contrasta siempre con bases oficiales.
- **Granularidad de artículos**: el regex predeterminado de `LC-002` coincide con `第X条` (y opcional `之X`).

## Compatibilidad

- **Host y entorno**: DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0` (compatible con `0.4.1-alpha.1` PTC predeterminado), Node.js `^24.22.3 || >=26.13.1` y `pnpm@11.28.5`.
- **Historial**: consulta [CHANGELOG.md](CHANGELOG.md).

## Extensiones y uso avanzado

- **Políticas propias del despacho**: copia `rules/lawcite-adapter.yaml` para completar `LC-004` `values` o adaptar `LC-002` `pattern` y cárgalo con `rulesFile`.
- **Auditorías por lotes**: usa el modo `ptc` al revisar grandes directorios de escritos.

## FAQ

**¿Puede confirmar si una norma citada sigue vigente?**  
No. Funciona sin conexión y sin base legislativa; solo verifica que consten los elementos necesarios para la revisión humana.

**¿Por qué aparece `LC-004` en `skipped`?**  
Porque `values` viene vacío por defecto y la regla se reporta explícitamente como omitida hasta que definas tu vocabulario de vigencia.

**¿Marcará `LC-008` una elipsis `……（略）` como marcador de posición?**  
No. `略` está excluido intencionadamente de `LC-008` `terms`.

## Ecosistema e interoperabilidad

Forma parte de la familia de plugins PerryLink DSH y se integra con `dsh-evidence-check`, `dsh-pleading-draft` y `dsh-contract-stance`. Catálogo completo en [docs/family.md](docs/family.md).

## Desarrollo y licencia

```sh
pnpm install
pnpm run build
pnpm run check
```

`pnpm run check` ejecuta typecheck, pruebas, `check:citations`, sincronización de READMEs, verificación autocontenida y lockfile. Licencia [Apache-2.0](LICENSE).
