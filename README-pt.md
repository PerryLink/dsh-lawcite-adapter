# dsh-lawcite-adapter

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

<!-- automd:compat -->
DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0` (compatível com o modo PTC padrão `0.4.1-alpha.1`) · Node `^24.22.3 || >=26.13.1` · Plugin local somente leitura offline
<!-- /automd:compat -->

## Visão geral

`dsh-lawcite-adapter` é um plugin local, offline e somente leitura para DeepSeek Harness (DSH) voltado a advogados, departamentos jurídicos e redatores de peças. Ele lê um registro de citações legais em JSON ou YAML (cabeçalho do documento mais uma linha por citação) e aplica `rules/lawcite-adapter.yaml` (`LC-001`–`LC-008`) verificando nomes de leis e artigos, formato canônico chinês de artigos, transcrição literal, vocabulário de vigência configurado pela organização, localização/função argumentativa, cabeçalhos do documento, unicidade de IDs e placeholders residuais.

![Captura do cartão de ferramenta dsh-lawcite-adapter](docs/assets/dsh-lawcite-adapter-tool-card-2026-12-13.png)

## Início rápido

1. Instale o plugin:

```sh
dsh plugin --profile <name> add dsh-lawcite-adapter
```

2. Ative-o no profile patch (funciona de imediato com `rules/lawcite-adapter.yaml`):

```yaml
- insert:
    - id: dsh-lawcite-adapter
      name: dsh-lawcite-adapter
```

3. Confirme o registro e execute o exemplo incluso (rode `pnpm run build` antes para gerar `lib/`):

```sh
# macOS / Linux
dsh --profile <name> --dump-config | grep 'dsh-lawcite-adapter'
# Windows PowerShell
dsh --profile <name> --dump-config | Select-String 'dsh-lawcite-adapter'
node samples/quickstart/run.mjs --check
```

Desinstalação: `dsh plugin --profile <name> remove dsh-lawcite-adapter`.

## Capacidades principais

- **Oito regras de verificabilidade de citações**: verifica nome da lei e artigo (`LC-001`), padrão chinês de artigo (`LC-002`), transcrição literal (`LC-003`), vocabulário de vigência (`LC-004`), uso/finalidade (`LC-005`), título e tipo documental (`LC-006`), unicidade de numeração (`LC-007`) e placeholders (`LC-008`).
- **Severidade honesta e `skipped` explícito**: todas as 8 regras são `institutional-configuration` (`info`); `LC-004` vem com `values` vazio e se reporta em `skipped` até ser configurado.
- **Seguro para elipses jurídicas**: `LC-008` exclui intencionalmente `略` para preservar abreviações válidas como `……（略）`.
- **Execução local somente leitura**: sem rede nem chamadas a modelos, compatível com `native` e `ptc`.

## Como funciona

O plugin verifica 7 campos principais de cabeçalho e linhas contra o conjunto YAML versionado (`LC-001`–`LC-008`), separando `issues[]` e `skipped[]` sem julgar existência, vigência ou aplicabilidade da norma.

![Fluxo de campos e regras dsh-lawcite-adapter](docs/assets/dsh-lawcite-adapter-flow-v5-light.svg)

## Comandos, ferramentas e interface

- **Ferramenta**: `lawcite_adapter` (aceita `file` ou `material` JSON/YAML nos modos `native` e `ptc`; referência completa em [docs/configuration.md](docs/configuration.md)).
- **Interface**: sem comandos slash nem painéis extras; os resultados aparecem no cartão de ferramenta do host DSH.

## Configuração

As chaves de plugin incluem `rulesFile`, `disabledRules`, `onlyRules`, `skipNotes` e `timeoutMs`; as opções por regra ajustam `LC-002` `pattern`, `LC-004` `values` e `LC-008` `terms`. Veja [docs/configuration.md](docs/configuration.md).

```yaml
- insert:
    - id: dsh-lawcite-adapter
      name: dsh-lawcite-adapter
      config:
        onlyRules: [LC-001, LC-002, LC-008]
        skipNotes: Firm style guide 2026
```

## Limites de segurança, permissões e limitações conhecidas

- **Permissões**: plugin ESM local somente leitura (`network: false`, `writes: []`), sem rede nem escrita em disco.
- **Sem base legislativa**: não consulta bancos de leis e não confirma vigência ou aplicabilidade ao caso concreto.
- **Granularidade de artigos**: o regex padrão de `LC-002` casa `第X条` (com opcional `之X`).

## Compatibilidade

- **Host e runtime**: DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0` (compatível com `0.4.1-alpha.1` PTC padrão), Node.js `^24.22.3 || >=26.13.1` e `pnpm@11.28.5`.
- **Histórico**: consulte [CHANGELOG.md](CHANGELOG.md).

## Extensões e uso avançado

- **Padrões do escritório**: copie `rules/lawcite-adapter.yaml` para preencher `LC-004` `values` ou ajustar `LC-002` `pattern` e carregue via `rulesFile`.
- **Auditorias em lote**: prefira o modo `ptc` ao revisar grandes conjuntos de peças.

## FAQ

**Ele verifica se a norma citada está em vigor?**  
Não. Opera totalmente offline sem base legislativa; verifica apenas se constam os elementos para conferência humana.

**Por que `LC-004` aparece em `skipped`?**  
Porque `values` vem vazio de fábrica e a regra se declara explicitamente ignorada até a configuração do vocabulário de vigência.

**`……（略）` em uma citação longa dispara `LC-008`?**  
Não. `略` é excluído propositalmente de `LC-008` `terms`.

## Ecossistema e interoperabilidade

Parte da família PerryLink DSH, combinando-se com `dsh-evidence-check`, `dsh-pleading-draft` e `dsh-contract-stance`. Catálogo completo em [docs/family.md](docs/family.md).

## Desenvolvimento e licença

```sh
pnpm install
pnpm run build
pnpm run check
```

`pnpm run check` executa typecheck, testes, `check:citations`, sincronização de READMEs, verificação autocontida e lockfile. Licença [Apache-2.0](LICENSE).
