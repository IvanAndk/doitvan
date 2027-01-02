import { ArrowDownLeftIcon, ArrowUpRightIcon } from './Icons.jsx';
import { formatRupiah, MASKED_AMOUNT } from '../lib/format.js';

export function CashflowCards({
  income30,
  expense30,
  todayExpense = 0,
  dailyAvgExpense30 = 0,
  hidden,
}) {
  return (
    <section aria-label="Arus kas 30 hari terakhir" className="space-y-2.5">
      <div className="grid grid-cols-2 gap-3">
        <div className="rounded-2xl bg-surface border border-line p-4">
          <div className="flex items-center gap-1.5 text-income">
            <span className="w-6 h-6 rounded-full bg-income/12 flex items-center justify-center">
              <ArrowDownLeftIcon className="w-3.5 h-3.5 shrink-0" strokeWidth={2.2} />
            </span>
            <span className="text-xs font-semibold text-muted">Pemasukan</span>
          </div>
          <p className="mt-2.5 text-base font-extrabold text-ink tabular-nums truncate">
            {hidden ? MASKED_AMOUNT : formatRupiah(income30)}
          </p>
          <p className="mt-0.5 text-[11px] text-muted">30 hari terakhir</p>
        </div>

        <div className="rounded-2xl bg-surface border border-line p-4">
          <div className="flex items-center gap-1.5 text-expense">
            <span className="w-6 h-6 rounded-full bg-expense/12 flex items-center justify-center">
              <ArrowUpRightIcon className="w-3.5 h-3.5 shrink-0" strokeWidth={2.2} />
            </span>
            <span className="text-xs font-semibold text-muted">Pengeluaran</span>
          </div>
          <p className="mt-2.5 text-base font-extrabold text-ink tabular-nums truncate">
            {hidden ? MASKED_AMOUNT : formatRupiah(expense30)}
          </p>
          <p className="mt-0.5 text-[11px] text-muted">30 hari terakhir</p>
        </div>
      </div>

      <div className="rounded-2xl bg-surface border border-line px-4 py-2.5 grid grid-cols-2 divide-x divide-line text-xs">
        <div className="pr-3 flex items-baseline justify-between gap-1">
          <span className="text-muted">Keluar hari ini</span>
          <span className="font-bold text-ink tabular-nums truncate">
            {hidden ? MASKED_AMOUNT : formatRupiah(todayExpense)}
          </span>
        </div>
        <div className="pl-3 flex items-baseline justify-between gap-1">
          <span className="text-muted">Rata-rata/hari</span>
          <span className="font-bold text-ink tabular-nums truncate">
            {hidden ? MASKED_AMOUNT : formatRupiah(dailyAvgExpense30)}
          </span>
        </div>
      </div>
    </section>
  );
}
