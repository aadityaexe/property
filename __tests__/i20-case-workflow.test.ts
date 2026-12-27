const mockDb: any = {
  case: { updateMany: jest.fn(), findUnique: jest.fn(), findMany: jest.fn(), count: jest.fn() },
  caseActivityLog: { create: jest.fn() },
  $transaction: jest.fn(async (fn: any) => fn(mockDb)),
};

jest.mock('@/lib/db', () => ({ __esModule: true, default: mockDb, db: mockDb }));
jest.mock('@/lib/notifications/dispatch', () => ({ notifyUser: jest.fn().mockResolvedValue(undefined) }));

import { CaseTransferService } from '@/lib/services/case-transfer.service';

beforeEach(() => jest.clearAllMocks());

describe('I20: Case intake claim and CASE_TYPE_FLOWS', () => {
  test('enforces per-type transitions for GOVERNMENT_SERVICES and PROPERTY_VERIFICATION', () => {
    expect(CaseTransferService.validateTransfer('LEAD_EXECUTIVE', 'VERIFICATION_EXECUTIVE', 'GOVERNMENT_SERVICES')).toBe(true);
    expect(CaseTransferService.validateTransfer('LEAD_EXECUTIVE', 'TEAM_LEADER', 'GOVERNMENT_SERVICES')).toBe(false);
    expect(CaseTransferService.validateTransfer('LEAD_EXECUTIVE', 'TEAM_LEADER', 'PROPERTY_VERIFICATION')).toBe(true);
    expect(CaseTransferService.validateTransfer('LEAD_EXECUTIVE', 'ADMIN', 'PROPERTY_VERIFICATION')).toBe(false);
    expect(CaseTransferService.validateTransfer('ADMIN', 'SURVEYOR', 'PROPERTY_VERIFICATION')).toBe(true);
  });

  test('claimCase claims unassigned intake atomically and blocks second claimant', async () => {
    mockDb.case.updateMany.mockResolvedValueOnce({ count: 1 }).mockResolvedValueOnce({ count: 0 });
    mockDb.case.findUnique.mockResolvedValue({ id: 'c-1', currentAssignee: 'lead-1' });

    const ok = await CaseTransferService.claimCase('c-1', 'lead-1', 'LEAD_EXECUTIVE');
    expect(ok?.currentAssignee).toBe('lead-1');
    expect(mockDb.caseActivityLog.create).toHaveBeenCalledTimes(1);

    await expect(CaseTransferService.claimCase('c-1', 'lead-2', 'LEAD_EXECUTIVE')).rejects.toThrow(/already assigned/);
  });
});
