import { useMemo } from 'react';
import { formatRupiah } from '../lib/format.js';

const percentFormatter = new Intl.NumberFormat('id-ID', {
  style: 'percent',
  maximumFractionDigits: 1,
});

export function ReportScreen({
  income30,
  expense30,
  expenseByCategory,
  onResetTransactions,
  onResetBalances,
  onResetAssets,
  onReset,
}) {
  const categoryRows = useMemo(() => {
    return Object.entries(expenseByCategory)
      .map(([category, amount]) => ({
        category,
        amount,
        share: expense30 > 0 ? amount / expense30 : 0,
      }))
      .sort((a, b) => b.amount - a.amount);
  }, [expenseByCategory, expense30]);

  const maxCashflow = Math.max(income30, expense30, 1);
  const net = income30 - expense30;

  const handleResetTransactions = () => {
    if (
      window.confirm(
        'Hapus semua riwayat transaksi sehingga Pemasukan dan Pengeluaran menjadi Rp 0? Saldo dompet dan aset tidak berubah.'
      )
    ) {
      onResetTransactions();
    }
  };

  const handleResetBalances = () => {
    if (
      window.confirm(
        'Ubah saldo semua dompet menjadi Rp 0? Riwayat transaksi dan aset tidak dihapus.'
      )
    ) {
      onResetBalances();
    }
  };

  const handleResetAssets = () => {
    if (
      window.confirm(
        'Ubah nilai dan modal semua aset menjadi Rp 0? Daftar aset tetap tersimpan.'
      )
    ) {
      onResetAssets();
    }
  };

  const handleReset = () => {
    if (
      window.confirm(
        'Reset semua data ke data contoh awal? Transaksi dan pengaturan yang kamu catat akan diganti data contoh.'
      )
    ) {
      onReset();
    }
  };

  return (
    <div className="space-y-5">
      <section aria-labelledby="cat-report-heading" className="rounded-2xl bg-surface border border-line p-4">
        <h2 id="cat-report-heading" className="text-sm font-bold text-ink">
          Pengeluaran per kategori, 30 hari terakhir
        </h2>

        {categoryRows.length === 0 ? (
          <p className="mt-3 text-sm text-muted">
            Belum ada pengeluaran dalam 30 hari terakhir.
          </p>
        ) : (
          <ul className="mt-4 space-y-3.5">
            {categoryRows.map((row) => (
              <li key={row.category}>
                <div className="flex items-baseline justify-between gap-2 text-xs">
                  <span className="font-semibold text-ink">{row.category}</span>
                  <span className="text-muted tabular-nums">
                    {formatRupiah(row.amount)} · {percentFormatter.format(row.share)}
                  </span>
                </div>
                <div className="mt-1.5 h-2 rounded-full bg-bg overflow-hidden">
                  <div
                    className="h-full rounded-full bg-expense"
                    style={{ width: `${Math.max(row.share * 100, 2)}%` }}
                  />
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section aria-labelledby="cashflow-report-heading" className="rounded-2xl bg-surface border border-line p-4">
        <h2 id="cashflow-report-heading" className="text-sm font-bold text-ink">
          Pemasukan vs pengeluaran, 30 hari terakhir
        </h2>

        <div className="mt-4 space-y-3.5">
          <div>
            <div className="flex items-baseline justify-between text-xs">
              <span className="font-semibold text-ink">Pemasukan</span>
              <span className="font-semibold text-income tabular-nums">
                {formatRupiah(income30)}
              </span>
            </div>
            <div className="mt-1.5 h-2.5 rounded-full bg-bg overflow-hidden">
              <div
                className="h-full rounded-full bg-income"
                style={{ width: `${income30 > 0 ? Math.max((income30 / maxCashflow) * 100, 2) : 0}%` }}
              />
            </div>
          </div>

          <div>
            <div className="flex items-baseline justify-between text-xs">
              <span className="font-semibold text-ink">Pengeluaran</span>
              <span className="font-semibold text-expense tabular-nums">
                {formatRupiah(expense30)}
              </span>
            </div>
            <div className="mt-1.5 h-2.5 rounded-full bg-bg overflow-hidden">
              <div
                className="h-full rounded-full bg-expense"
                style={{ width: `${expense30 > 0 ? Math.max((expense30 / maxCashflow) * 100, 2) : 0}%` }}
              />
            </div>
          </div>
        </div>

        <div className="mt-4 pt-3.5 border-t border-line flex items-baseline justify-between">
          <span className="text-xs font-medium text-muted">Selisih bersih</span>
          <span
            className={`text-sm font-bold tabular-nums ${
              net >= 0 ? 'text-income' : 'text-expense'
            }`}
          >
            {net >= 0 ? '+' : '−'}
            {formatRupiah(Math.abs(net))}
          </span>
        </div>
      </section>

      <section aria-label="Pengaturan data lokal" className="rounded-2xl bg-surface border border-line divide-y divide-line overflow-hidden">
        <div className="p-4 flex items-center justify-between gap-3">
          <div>
            <p className="text-sm font-semibold text-ink">
              Nolkan pemasukan, pengeluaran &amp; riwayat
            </p>
            <p className="text-xs text-muted mt-0.5">
              Hapus semua riwayat transaksi jadi Rp 0. Saldo dompet tetap.
            </p>
          </div>
          <button
            type="button"
            onClick={handleResetTransactions}
            className="shrink-0 min-h-10 px-3.5 rounded-full glass-btn-danger text-xs font-semibold"
          >
            Nolkan riwayat
          </button>
        </div>

        <div className="p-4 flex items-center justify-between gap-3">
          <div>
            <p className="text-sm font-semibold text-ink">Nolkan semua saldo dompet</p>
            <p className="text-xs text-muted mt-0.5">
              Saldo semua dompet jadi Rp 0. Riwayat tetap.
            </p>
          </div>
          <button
            type="button"
            onClick={handleResetBalances}
            className="shrink-0 min-h-10 px-3.5 rounded-full glass-btn-danger text-xs font-semibold"
          >
            Nolkan saldo
          </button>
        </div>

        <div className="p-4 flex items-center justify-between gap-3">
          <div>
            <p className="text-sm font-semibold text-ink">Nolkan nilai semua aset</p>
            <p className="text-xs text-muted mt-0.5">
              Saldo dan modal seluruh aset jadi Rp 0.
            </p>
          </div>
          <button
            type="button"
            onClick={handleResetAssets}
            className="shrink-0 min-h-10 px-3.5 rounded-full glass-btn-danger text-xs font-semibold"
          >
            Nolkan aset
          </button>
        </div>

        <div className="p-4 flex items-center justify-between gap-3">
          <div>
            <p className="text-sm font-semibold text-ink">Data contoh</p>
            <p className="text-xs text-muted mt-0.5">Kembalikan ke data contoh awal</p>
          </div>
          <button
            type="button"
            onClick={handleReset}
            className="shrink-0 min-h-10 px-3.5 rounded-full glass-btn text-xs font-semibold"
          >
            Reset data contoh
          </button>
        </div>
      </section>
    </div>
  );
}
