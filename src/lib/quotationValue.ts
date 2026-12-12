import { supabase } from '@/integrations/supabase/client';

/** Sum every saved quotation, including drafts and alternative tiers, like the overview count. */
export async function loadTotalQuotationValue(): Promise<number> {
  let lastId: string | undefined;
  let totalPaise = 0;

  // Cursor pagination also works when the API's configured row limit is below our page size.
  for (;;) {
    let query = supabase.from('quotations').select('id, grand_total').order('id').limit(500);
    if (lastId) query = query.gt('id', lastId);
    const { data, error } = await query;
    if (error) throw error;
    if (!data?.length) return totalPaise / 100;
    for (const quotation of data) {
      const amount = Number(quotation.grand_total ?? 0);
      if (!Number.isFinite(amount)) throw new Error('Invalid quotation total');
      totalPaise += Math.round(amount * 100);
    }
    lastId = data[data.length - 1].id;
  }
}
