import { describe, it, expect } from 'vitest';
import { runLawciteCheckV2 } from '../src/v2-compliance-v2.js';

describe('dsh-lawcite-adapter v2 compliance', () => {
  it('blocks repealed statute citation and enforces offlineOnly', () => {
    const res = runLawciteCheckV2(
      { docId: 'LC-1', text: 'Contract Law Art. 52', fields: { citedStatuteStatus: 'repealed' } },
      undefined,
      { asOfDate: '2026-06-01' },
    );
    expect(res.offlineOnlyEnforced).toBe(true);
    expect(res.passedDeterministicGate).toBe(false);
  });
});
