import { useMemo } from 'react';
import { BalanceCard } from '../components/BalanceCard.jsx';
import { CashflowCards } from '../components/CashflowCards.jsx';
import { QuickActions } from '../components/QuickActions.jsx';
import { WalletList } from '../components/WalletList.jsx';
import { AssetMonitor } from '../components/AssetMonitor.jsx';
import { TransactionRow } from '../components/TransactionRow.jsx';
import { BellScanIcon, ChevronRightIcon } from '../components/Icons.jsx';
import { formatSignedRupiah } from '../lib/format.js';

export function HomeScreen({
  totalBalance,
  netWorth,
  wallets,
  transactions,
  income30,
  expense30,
  todayExpense,
  dailyAvgExpense30,
  assets,
  assetsSummary,
  hidden,
  onToggleHide,
  onQuickAction,
  onEditWallet,
  onAddWallet,
  onAddAsset,
  onEditAsset,
  onOpenNotifDetect,
  onViewAllHistory,
  autoDetectedBanner,
  onUndoAutoDetected,
  onDismissAutoDetected,
}) {
  const walletMap = useMemo(() => {
    const map = {};
    for (const w of wallets) map[w.id] = w;
    return map;
  }, [wallets]);

  const recentTransactions = useMemo(
    () => transactions.slice(0, 4),
    [transactions]
  );

  return (
    <div className="space-y-6">
      {autoDetectedBanner && (
        <section
          role="status"
          aria-label="Notifikasi otomatis tercatat"
          className="rounded-2xl bg-surface border border-accent/40 p-3.5 flex items-start justify-between gap-3"
        >
          <div className="min-w-0">
            <p className="text-xs font-bold text-accent">
              Otomatis tercatat ({autoDetectedBanner.items.length} notifikasi)
            </p>
            <p className="mt-0.5 text-xs text-ink truncate tabular-nums">
              {autoDetectedBanner.items
                .map(
                  (it) =>
                    `${formatSignedRupiah(it.amount, it.type)} · ${it.walletName}${
                      it.note ? ` (${it.note})` : ''
                    }`
                )
                .join(', ')}
            </p>
          </div>
          <div className="shrink-0 flex items-center gap-1.5">
            <button
              type="button"
              onClick={onUndoAutoDetected}
              className="min-h-8 px-3 rounded-full glass-btn-danger text-xs font-semibold"
            >
              Batalkan
            </button>
            <button
              type="button"
              onClick={onDismissAutoDetected}
              aria-label="Tutup info deteksi"
              className="min-h-8 px-2.5 rounded-full glass-btn text-xs font-semibold"
            >
              OK
            </button>
          </div>
        </section>
      )}

      <BalanceCard
        totalBalance={totalBalance}
        netWorth={netWorth}
        wallets={wallets}
        walletCount={wallets.length}
        hidden={hidden}
        onToggleHide={onToggleHide}
      />

      <div className="space-y-2.5">
        <QuickActions onAction={onQuickAction} />
        <button
          type="button"
          onClick={(e) => onOpenNotifDetect('', e.currentTarget)}
          className="w-full min-h-13 rounded-2xl glass-btn px-4 py-2.5 flex items-center justify-between gap-3 text-left"
        >
          <span className="flex items-center gap-2.5 min-w-0">
            <BellScanIcon className="w-5 h-5 text-accent shrink-0" strokeWidth={2} />
            <span className="min-w-0">
              <span className="block text-xs font-bold text-ink">
                Deteksi Notifikasi Bank &amp; Dompet
              </span>
              <span className="block text-[11px] text-muted truncate">
                Otomatis catat uang masuk/keluar &amp; Pintasan iPhone
              </span>
            </span>
          </span>
          <ChevronRightIcon className="w-4 h-4 text-muted shrink-0" />
        </button>
      </div>

      <CashflowCards
        income30={income30}
        expense30={expense30}
        todayExpense={todayExpense}
        dailyAvgExpense30={dailyAvgExpense30}
        hidden={hidden}
      />

      <WalletList
        wallets={wallets}
        transactions={transactions}
        hidden={hidden}
        onEdit={onEditWallet}
        onAdd={onAddWallet}
        onQuickTxForWallet={onQuickAction}
      />

      <AssetMonitor
        assets={assets}
        summary={assetsSummary}
        hidden={hidden}
        onAddAsset={onAddAsset}
        onEditAsset={onEditAsset}
      />

      <section aria-labelledby="recent-tx-heading">
        <div className="flex items-center justify-between gap-2 mb-3">
          <h2 id="recent-tx-heading" className="text-sm font-bold text-ink">
            Transaksi Terbaru
          </h2>
          {transactions.length > 0 && (
            <button
              type="button"
              onClick={onViewAllHistory}
              className="min-h-8 px-3 rounded-full glass-btn text-xs font-semibold"
            >
              Lihat semua
            </button>
          )}
        </div>

        {recentTransactions.length === 0 ? (
          <div className="rounded-2xl bg-surface border border-line p-5 text-center">
            <p className="text-xs text-muted">
              Belum ada transaksi tercatat. Ketuk tombol + atau Pengeluaran untuk mulai mencatat.
            </p>
          </div>
        ) : (
          <ul className="rounded-2xl bg-surface border border-line divide-y divide-line overflow-hidden">
            {recentTransactions.map((tx) => (
              <TransactionRow
                key={tx.id}
                tx={tx}
                walletMap={walletMap}
                hidden={hidden}
              />
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
