import { readFile } from 'node:fs/promises'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { describe, expect, it } from 'vitest'
import { loadRuleset } from '../src/shared/ruleset.ts'
import { parseMaterial, runCheck } from '../src/model.ts'
import type { TableCheckOptions } from '../src/shared/rows.ts'

const here = dirname(fileURLToPath(import.meta.url))
const rulesPath = join(here, '..', 'rules', 'lawcite-adapter.yaml')

function runOptions(overrides: Partial<TableCheckOptions> = {}): TableCheckOptions {
  return {
    plugin: 'dsh-lawcite-adapter',
    checkedAt: '2026-12-14T00:00:00.000Z',
    disabledRules: [],
    onlyRules: [],
    ...overrides,
  }
}

async function run(material: unknown, overrides: Partial<TableCheckOptions> = {}) {
  const pack = await loadRuleset(await readFile(rulesPath, 'utf8'))
  return runCheck(parseMaterial(JSON.stringify(material), 'inline'), pack, runOptions(overrides))
}

describe('regression: purpose alias', () => {
  it('does not treat the note column 说明 as purpose', async () => {
    const material = {
      rows: [{ 法律名称: 'X', 条号: '第一条', 引用原文: '原文', 论证作用: '', 说明: '普通备注' }],
    }
    const report = await run(material, { onlyRules: ['LC-005'] })
    expect(report.issues.filter((issue) => issue.ruleId === 'LC-005')).toHaveLength(1)
  })

  it('still accepts 论证作用 as purpose', async () => {
    const material = {
      rows: [{ 法律名称: 'X', 条号: '第一条', 引用原文: '原文', 论证作用: '证明责任成立' }],
    }
    const report = await run(material, { onlyRules: ['LC-005'] })
    expect(report.issues.filter((issue) => issue.ruleId === 'LC-005')).toHaveLength(0)
  })

  it('accepts either usage or purpose (title says 至少)', async () => {
    const material = {
      rows: [{ 法律名称: 'X', 条号: '第一条', 引用原文: '原文', 引用位置: '合同解除条款' }],
    }
    const report = await run(material, { onlyRules: ['LC-005'] })
    expect(report.issues.filter((issue) => issue.ruleId === 'LC-005')).toHaveLength(0)
    const pack = await loadRuleset(await readFile(rulesPath, 'utf8'))
    expect(pack.rules.find((rule) => rule.id === 'LC-005')?.title).toContain('至少')
  })
})
