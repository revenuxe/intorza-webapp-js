import { loadTotalQuotationValue } from './quotationValue';
import { supabase } from '@/integrations/supabase/client';

jest.mock('@/integrations/supabase/client', () => ({ supabase: { from: jest.fn() } }));

function mockPages(...pages: Array<{ data: Array<{ id: string; grand_total: number | null }> | null; error: Error | null }>) {
  const gt = jest.fn().mockReturnThis();
  const from = jest.mocked(supabase.from);
  from.mockReset();
  for (const page of pages) {
    const query = {
      select: jest.fn().mockReturnThis(), order: jest.fn().mockReturnThis(),
      limit: jest.fn().mockReturnThis(), gt,
      then: (resolve: (value: typeof page) => unknown) => Promise.resolve(page).then(resolve),
    };
    from.mockReturnValueOnce(query as unknown as ReturnType<typeof supabase.from>);
  }
  return { from, gt };
}

it('sums every page, even short pages, and keeps currency precision', async () => {
  const { from, gt } = mockPages(
    { data: [{ id: 'a', grand_total: 100000.1 }, { id: 'b', grand_total: null }], error: null },
    { data: [{ id: 'c', grand_total: 0.2 }, { id: 'd', grand_total: 250000 }], error: null },
    { data: [], error: null },
  );
  await expect(loadTotalQuotationValue()).resolves.toBe(350000.3);
  expect(from).toHaveBeenCalledTimes(3);
  expect(gt.mock.calls).toEqual([['id', 'b'], ['id', 'd']]);
});

it('returns zero for no quotations', async () => {
  mockPages({ data: [], error: null });
  await expect(loadTotalQuotationValue()).resolves.toBe(0);
});

it('rejects a later page failure instead of displaying a partial total', async () => {
  mockPages(
    { data: [{ id: 'a', grand_total: 500 }], error: null },
    { data: null, error: new Error('Connection failed') },
  );
  await expect(loadTotalQuotationValue()).rejects.toThrow('Connection failed');
});
