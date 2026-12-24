# dsh-lawcite-adapter

[![License](https://img.shields.io/badge/license-Apache%202.0-blue.svg)](LICENSE) [![DSH plugin](https://img.shields.io/badge/dsh--plugin-✅-green)](https://github.com/topics/dsh-plugin)

[中文](README.md) · [English](README-en.md) · [Português](README-pt.md) · [हिन्दी](README-hi.md)

<!-- automd:compat -->
DeepSeek Harness `>=0.4.0-alpha.1 <0.5.0-0` · Node `>=24.9.0 <25` · Complemento local sin conexión de solo lectura
<!-- automd:compat -->

<!-- automd:npm-downloads -->
> Descargas acumuladas en npm: **6,178** (2026-10-07 a 2026-12-21, [API oficial](https://api.npmjs.org/downloads/point/2026-10-07:2026-12-21/dsh-lawcite-adapter); conteo bruto de npm incl. CI/espejos/bots)
<!-- /automd:npm-downloads -->

## Descripción general

`dsh-lawcite-adapter` es un complemento de solo lectura y sin conexión para DeepSeek Harness (DSH) dirigido a abogados, asesorías jurídicas internas y redactores legales. Lee un registro de citas normativas en JSON o YAML (encabezado documental más una fila por cita) y evalúa `rules/lawcite-adapter.yaml` (`LC-001`–`LC-008`) para comprobar nombres de normas y números de artículo, formato canónico chino de artículos, presencia de texto citado, valores de vigencia configurados por la organización, anotaciones de uso/finalidad, campos del encabezado documental, unicidad de números de cita y marcadores de posición residuales.

![dsh-lawcite-adapter tool card screenshot](docs/assets/dsh-lawcite-adapter-tool-card-2026-12-13.png)

## Inicio rápido

1. Instala el complemento:

```sh
dsh plugin --profile <name> add dsh-lawcite-adapter
```

2. Habilítalo en tu parche de perfil (funciona directamente con `rules/lawcite-adapter.yaml`):

```yaml
- insert:
    - id: dsh-lawcite-adapter
      name: dsh-lawcite-adapter
```

3. Verifica el registro y ejecuta el ejemplo incluido (ejecuta primero `pnpm run build` para generar `lib/`):

```sh
dsh --profile <name> --dump-config | grep 'dsh-lawcite-adapter'
node samples/quickstart/run.mjs --check
```

Las entradas de ejemplo están en `samples/quickstart/input/` y la salida esperada en `samples/quickstart/expected/result.json`. Para desinstalar, usa `dsh plugin --profile <name> remove dsh-lawcite-adapter`.

## Capacidades principales

- **Ocho reglas para verificabilidad de citas**: Comprueba nombre de norma y número de artículo (`LC-001`), patrón canónico chino de artículo (`LC-002`), presencia de cita literal (`LC-003`), vocabulario de vigencia (`LC-004`), campos de uso/finalidad (`LC-005`), título y tipo documental (`LC-006`), unicidad de números de cita (`LC-007`) y marcadores de posición de plantilla (`LC-008`).
- **Severidad honesta y omisiones explícitas**: Las ocho reglas se clasifican como `institutional-configuration` (`info`); `LC-004` se entrega con una lista `values` vacía y se registra en `skipped` hasta configurarse.
- **Escaneo de marcadores seguro para elipsis**: `LC-008` excluye intencionadamente el carácter `略` para no señalar citas abreviadas legítimas (`……（略）`).
- **Ejecución local de solo lectura**: Sin llamadas a red ni modelos, admite los modos `native` y `ptc`, y devuelve `warnings` no fatales de análisis.

## Cómo funciona

El complemento inspecciona siete campos de encabezado y fila frente al conjunto de reglas YAML versionado (`LC-001`–`LC-008`), enrutando los hallazgos hacia `issues[]` y las comprobaciones no ejecutadas hacia `skipped[]` manteniendo límites estrictos no adjudicativos.

![dsh-lawcite-adapter field and rule flow](docs/assets/dsh-lawcite-adapter-flow-v5-light.svg)

## Comandos, herramientas e interfaz

- **Herramienta**: `lawcite_adapter` (acepta `file` o `material` JSON/YAML en línea; funciona en modos `native` y `ptc`; esquema completo y referencia de reglas en [docs/configuration.md](docs/configuration.md)).
- **Interfaz**: Se renderiza directamente mediante la tarjeta de herramienta del host DSH sin ranuras de cliente ni comandos de barra adicionales.

## Configuración

Las claves de complemento incluyen `rulesFile`, `disabledRules`, `onlyRules`, `skipNotes` y `timeoutMs`; las opciones de regla configuran `pattern` de `LC-002`, `values` de `LC-004` y `terms` de `LC-008`. Consulta [docs/configuration.md](docs/configuration.md).

```yaml
- insert:
    - id: dsh-lawcite-adapter
      name: dsh-lawcite-adapter
      config:
        onlyRules: [LC-001, LC-002, LC-008]
        skipNotes: Firm style guide 2026
```

## Límites de seguridad, permisos y limitaciones conocidas

- **Permisos**: Complemento ESM puramente local y de solo lectura (`network: false`, `writes: []`) sin tráfico saliente, llamadas a modelos ni modificación de archivos.
- **Sin consulta a bases legislativas**: No incluye ni consulta ninguna base de datos legal; no puede verificar si una norma o artículo existe, sigue vigente, ha sido enmendado/derogado o aplica al caso.
- **Granularidad de artículos**: La expresión regular predeterminada de `LC-002` coincide con `第X条` (más `之X` opcional); coloca párrafos/incisos en una columna separada o personaliza `pattern`.

## Compatibilidad

- **Host y entorno de ejecución**: DeepSeek Harness `>=0.4.0-alpha.1 <0.5.0-0`, Node.js `>=24.9.0 <25` y `pnpm@11.7.0`.
- **Historial**: Consulta [CHANGELOG.md](CHANGELOG.md).

## Extensiones y uso avanzado

- **Políticas de citación del despacho**: Copia `rules/lawcite-adapter.yaml` para rellenar `values` de `LC-004` (por ejemplo, `[现行有效, 已修订, 已废止, 尚未生效]`) o adaptar `pattern` de `LC-002`, luego cárgalo mediante `rulesFile`.
- **Auditorías a escala de directorio**: Usa el modo `ptc` al auditar grandes lotes de escritos jurídicos para amortizar la sobrecarga del esquema de herramienta.

## Preguntas frecuentes

**¿Puede verificar si una norma citada sigue vigente actualmente?**
No. El complemento es completamente sin conexión y solo comprueba si cada cita registra los elementos necesarios para la verificación humana; consulta bases legislativas oficiales para validar la vigencia legal.

**¿Por qué `LC-004` aparece en `skipped`?**
Su lista `values` viene vacía para que los vocabularios de vigencia no configurados se notifiquen como omitidos en lugar de aprobarse en silencio.

**¿`……（略）` en una cita larga activará `LC-008`?**
No. `略` se excluye intencionadamente de `terms` de `LC-008` para preservar las elipsis habituales en citas jurídicas.

## Ecosistema e interoperabilidad

Forma parte de la familia de complementos DeepSeek Harness de [PerryLink](https://github.com/PerryLink) y se combina con `dsh-evidence-check`, `dsh-pleading-draft` y `dsh-contract-stance`. Explora los 99 complementos en [docs/family.md](docs/family.md).

## Desarrollo y licencia

```sh
pnpm install
pnpm run build
pnpm run check
```

`pnpm run check` ejecuta verificación de tipos, pruebas Vitest, controles de citas (`check:citations`), sincronización de README, verificación autocontenida y control del archivo lock. Licencia [Apache-2.0](LICENSE).

<!-- automd:footer -->
