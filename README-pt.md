# dsh-lawcite-adapter

[![License](https://img.shields.io/badge/license-Apache%202.0-blue.svg)](LICENSE) [![DSH plugin](https://img.shields.io/badge/dsh--plugin-✅-green)](https://github.com/topics/dsh-plugin)

[中文](README.md) · [English](README-en.md) · [Español](README-es.md) · [हिन्दी](README-hi.md)

<!-- automd:compat -->
DeepSeek Harness `>=0.4.0-alpha.1 <0.5.0-0` · Node `>=24.9.0 <25` · Plugin local offline somente leitura
<!-- automd:compat -->

<!-- automd:npm-downloads -->
> Downloads acumulados no npm: **6,178** (2026-10-07 a 2026-12-21, [API oficial](https://api.npmjs.org/downloads/point/2026-10-07:2026-12-21/dsh-lawcite-adapter); contagem bruta do npm incl. CI/espelhos/bots)
<!-- /automd:npm-downloads -->

## Visão geral

`dsh-lawcite-adapter` é um plugin offline e somente leitura para DeepSeek Harness (DSH) voltado a advogados, departamentos jurídicos e redatores legais. Ele lê um registro de citações normativas em JSON ou YAML (cabeçalho do documento mais uma linha por citação) e avalia `rules/lawcite-adapter.yaml` (`LC-001`–`LC-008`) quanto a nomes de leis e números de artigo, formato canônico chinês de artigos, presença de texto citado, valores de vigência configurados pela organização, anotações de uso/finalidade, campos do cabeçalho, unicidade de números de citação e marcadores de posição de modelo.

![dsh-lawcite-adapter tool card screenshot](docs/assets/dsh-lawcite-adapter-tool-card-2026-12-13.png)

## Início rápido

1. Instale o plugin:

```sh
dsh plugin --profile <name> add dsh-lawcite-adapter
```

2. Ative-o no patch do seu perfil (funciona imediatamente com `rules/lawcite-adapter.yaml`):

```yaml
- insert:
    - id: dsh-lawcite-adapter
      name: dsh-lawcite-adapter
```

3. Verifique o registro e execute o exemplo incluído (execute `pnpm run build` primeiro para gerar `lib/`):

```sh
dsh --profile <name> --dump-config | grep 'dsh-lawcite-adapter'
node samples/quickstart/run.mjs --check
```

As entradas de exemplo estão em `samples/quickstart/input/` e a saída esperada em `samples/quickstart/expected/result.json`. Desinstale com `dsh plugin --profile <name> remove dsh-lawcite-adapter`.

## Principais recursos

- **Oito regras para verificabilidade de citações**: Verifica nome da norma e número do artigo (`LC-001`), padrão canônico chinês de artigo (`LC-002`), presença de citação literal (`LC-003`), vocabulário de vigência (`LC-004`), campos de uso/finalidade (`LC-005`), título e tipo do documento (`LC-006`), números de citação únicos (`LC-007`) e marcadores de posição (`LC-008`).
- **Severidade honesta e omissões explícitas**: Todas as oito regras são classificadas como `institutional-configuration` (`info`); `LC-004` vem com `values` vazio e se registra em `skipped` até ser configurada.
- **Varredura segura para reticências**: `LC-008` exclui intencionalmente o caractere `略` para não sinalizar citações abreviadas legítimas (`……（略）`).
- **Execução offline somente leitura**: Zero chamadas de rede ou modelos, suporta modos `native` e `ptc`, e retorna `warnings` não fatais de análise.

## Como funciona

O plugin inspeciona sete campos de cabeçalho e linha frente ao conjunto de regras YAML versionado (`LC-001`–`LC-008`), direcionando achados para `issues[]` e verificações não executadas para `skipped[]` com limites estritos não adjudicativos.

![dsh-lawcite-adapter field and rule flow](docs/assets/dsh-lawcite-adapter-flow-v5-light.svg)

## Comandos, ferramentas e UI

- **Ferramenta**: `lawcite_adapter` (aceita `file` ou `material` JSON/YAML inline; funciona nos modos `native` e `ptc`; esquema completo e referência de regras em [docs/configuration.md](docs/configuration.md)).
- **UI**: Renderiza diretamente pelo cartão de ferramenta do host DSH sem slots de cliente ou comandos slash extras.

## Configuração

As chaves de plugin incluem `rulesFile`, `disabledRules`, `onlyRules`, `skipNotes` e `timeoutMs`; as opções por regra configuram `pattern` de `LC-002`, `values` de `LC-004` e `terms` de `LC-008`. Consulte [docs/configuration.md](docs/configuration.md).

```yaml
- insert:
    - id: dsh-lawcite-adapter
      name: dsh-lawcite-adapter
      config:
        onlyRules: [LC-001, LC-002, LC-008]
        skipNotes: Firm style guide 2026
```

## Limites de segurança, permissões e limitações conhecidas

- **Permissões**: Plugin ESM puramente local e somente leitura (`network: false`, `writes: []`) sem tráfego de saída, chamadas a modelos ou alterações em arquivos.
- **Sem consulta a bases legislativas**: Não empacota nem consulta nenhum banco de leis — não consegue verificar se uma norma ou artigo existe, permanece vigente, foi alterado/revogado ou se aplica ao caso.
- **Granularidade de artigos**: A regex padrão de `LC-002` casa `第X条` (mais `之X` opcional); coloque parágrafos/incisos em uma coluna separada ou personalize `pattern`.

## Compatibilidade

- **Host e runtime**: DeepSeek Harness `>=0.4.0-alpha.1 <0.5.0-0`, Node.js `>=24.9.0 <25` e `pnpm@11.7.0`.
- **Histórico**: Consulte [CHANGELOG.md](CHANGELOG.md).

## Extensões e uso avançado

- **Políticas de citação do escritório**: Copie `rules/lawcite-adapter.yaml` para preencher `values` de `LC-004` (ex.: `[现行有效, 已修订, 已废止, 尚未生效]`) ou adaptar `pattern` de `LC-002`, e carregue via `rulesFile`.
- **Auditorias em escala de diretório**: Use o modo `ptc` ao auditar grandes lotes de peças jurídicas para diluir o custo do esquema da ferramenta.

## Perguntas frequentes

**Ele verifica se uma norma citada está vigente atualmente?**
Não. O plugin é totalmente offline e verifica apenas se cada citação registra os elementos necessários para revisão humana; consulte bases legislativas oficiais para validade jurídica.

**Por que `LC-004` aparece em `skipped`?**
A lista `values` vem vazia para que vocabulários de vigência não configurados sejam reportados como omitidos em vez de passar silenciosamente.

**`……（略）` em uma citação longa acionará `LC-008`?**
Não. `略` é excluído intencionalmente de `terms` de `LC-008` para preservar reticências jurídicas padrão.

## Ecossistema e interoperabilidade

Parte da família de plugins DeepSeek Harness de [PerryLink](https://github.com/PerryLink), combinando com `dsh-evidence-check`, `dsh-pleading-draft` e `dsh-contract-stance`. Veja todos os 99 plugins em [docs/family.md](docs/family.md).

## Desenvolvimento e licença

```sh
pnpm install
pnpm run build
pnpm run check
```

`pnpm run check` executa checagem de tipos, testes Vitest, guardas de citação (`check:citations`), sincronização de README, verificação autocontida e checagem de lockfile. Licenciado sob [Apache-2.0](LICENSE).

<!-- automd:footer -->
