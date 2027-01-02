import { useMemo, useState } from 'react';
import { TransactionRow } from '../components/TransactionRow.jsx';
import { formatDateHeading, formatRupiah } from '../lib/format.js';

const FILTERS = [
  { id: 'all', label: 'Semua' },
  { id: 'income', label: 'Pemasukan' },
  { id: 'expense', label: 'Pengeluaran' },
  { id: 'transfer', label: 'Transfer' },
];

export function HistoryScreen({ transactions, wallets, onResetTransactions }) {
  const [filter, setFilter] = useState('all');
  const [query, setQuery] = useState('');

  const handleClearHistory = () => {
    if (
      window.confirm(
        'Hapus semua riwayat transaksi sehingga Pemasukan dan Pengeluaran menjadi Rp 0? Saldo dompet dan aset tidak berubah.'
      )
    ) {
      onResetTransactions();
    }
  };

  const walletMap = useMemo(() => {
    const map = {};
    for (const w of wallets) map[w.id] = w;
    return map;
  }, [wallets]);

  const groups = useMemo(() => {
    const q = query.trim().toLowerCase();
    const filtered = transactions.filter((tx) => {
      if (filter !== 'all' && tx.type !== filter) return false;
      if (!q) return true;
      const wName = walletMap[tx.walletId]?.name || '';
      const haystack = `${tx.note || ''} ${tx.category || ''} ${wName}`.toLowerCase();
      return haystack.includes(q);
    });

    const byDate = new Map();
    for (const tx of filtered) {
      if (!byDate.has(tx.date)) byDate.set(tx.date, []);
      byDate.get(tx.date).push(tx);
    }

    return Array.from(byDate.entries()).sort((a, b) => b[0].localeCompare(a[0]));
  }, [transactions, filter, query, walletMap]);

  return (
    <div className="space-y-4">
      <div>
        <label htmlFor="history-search" className="sr-only">
          Cari transaksi
        </label>
        <div className="flex items-center gap-2">
          <input
            id="history-search"
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Cari merchant (KAI, Fore, Kopi) atau kategori..."
            className="w-full rounded-2xl border border-line bg-surface px-4 py-2.5 text-xs font-medium text-ink placeholder:text-muted/75 focus:outline-none focus:border-accent"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery('')}
              className="shrink-0 min-h-9 px-3 rounded-full glass-btn text-xs font-semibold"
            >
              Reset
            </button>
          )}
        </div>
      </div>

      <div
        className="flex gap-2 overflow-x-auto no-scrollbar -mx-4 px-4 pb-1"
        role="group"
        aria-label="Filter transaksi"
      >
        {FILTERS.map((f) => {
          const active = filter === f.id;
          return (
            <button
              key={f.id}
              type="button"
              onClick={() => setFilter(f.id)}
              aria-pressed={active}
              className={`shrink-0 min-h-9 px-4 rounded-full text-xs font-semibold ${
                active ? 'glass-btn-accent' : 'glass-btn'
              }`}
            >
              {f.label}
            </button>
          );
        })}
      </div>

      {transactions.length > 0 && (
        <div className="flex items-center justify-between gap-2">
          <span className="text-xs text-muted tabular-nums">
            {transactions.length} transaksi tercatat
          </span>
          <button
            type="button"
            onClick={handleClearHistory}
            className="min-h-9 px-3.5 rounded-full glass-btn-danger text-xs font-semibold"
          >
            Kosongkan riwayat
          </button>
        </div>
      )}

      {groups.length === 0 ? (
        <div className="rounded-2xl bg-surface border border-line p-6 text-center">
          <p className="text-sm text-muted">
            {transactions.length === 0
              ? 'Belum ada riwayat transaksi. Catat lewat tombol +.'
              : 'Tidak ada transaksi yang cocok dengan filter atau pencarian ini.'}
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {groups.map(([date, items]) => {
            const dayNet = items.reduce((sum, tx) => {
              if (tx.type === 'income') return sum + tx.amount;
              if (tx.type === 'expense') return sum - tx.amount;
              return sum;
            }, 0);

            return (
              <section key={date} aria-label={formatDateHeading(date)}>
                <div className="sticky top-0 z-10 bg-bg/95 py-1.5 flex items-baseline justify-between gap-2">
                  <h2 className="text-xs font-bold text-muted">
                    {formatDateHeading(date)}
                  </h2>
                  {dayNet !== 0 && (
                    <span
                      className={`text-xs font-bold tabular-nums ${
                        dayNet > 0 ? 'text-income' : 'text-expense'
                      }`}
                    >
                      {dayNet > 0 ? '+' : '−'}
                      {formatRupiah(Math.abs(dayNet))}
                    </span>
                  )}
                </div>
                <ul className="rounded-2xl bg-surface border border-line divide-y divide-line overflow-hidden">
                  {items.map((tx) => (
                    <TransactionRow key={tx.id} tx={tx} walletMap={walletMap} />
                  ))}
                </ul>
              </section>
            );
          })}
        </div>
      )}
    </div>
  );
}
