import { ArrowDownLeftIcon, ArrowUpRightIcon } from './Icons.jsx';
import { formatRupiah, MASKED_AMOUNT } from '../lib/format.js';

export function CashflowCards({ income30, expense30, hidden }) {
  return (
    <section aria-label="Arus kas 30 hari terakhir" className="grid grid-cols-2 gap-3">
      <div className="rounded-2xl bg-surface border border-line p-4">
        <div className="flex items-center gap-1.5 text-income">
          <ArrowDownLeftIcon className="w-4 h-4 shrink-0" strokeWidth={2} />
          <span className="text-xs font-semibold text-muted">Pemasukan</span>
        </div>
        <p className="mt-2 text-base font-bold text-ink tabular-nums truncate">
          {hidden ? MASKED_AMOUNT : formatRupiah(income30)}
        </p>
        <p className="mt-1 text-[11px] text-muted">30 hari terakhir</p>
      </div>

      <div className="rounded-2xl bg-surface border border-line p-4">
        <div className="flex items-center gap-1.5 text-expense">
          <ArrowUpRightIcon className="w-4 h-4 shrink-0" strokeWidth={2} />
          <span className="text-xs font-semibold text-muted">Pengeluaran</span>
        </div>
        <p className="mt-2 text-base font-bold text-ink tabular-nums truncate">
          {hidden ? MASKED_AMOUNT : formatRupiah(expense30)}
        </p>
        <p className="mt-1 text-[11px] text-muted">30 hari terakhir</p>
      </div>
    </section>
  );
}
