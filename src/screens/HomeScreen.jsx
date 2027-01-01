import { BalanceCard } from '../components/BalanceCard.jsx';
import { CashflowCards } from '../components/CashflowCards.jsx';
import { QuickActions } from '../components/QuickActions.jsx';
import { WalletList } from '../components/WalletList.jsx';
import { AssetMonitor } from '../components/AssetMonitor.jsx';
import { BellScanIcon, ChevronRightIcon } from '../components/Icons.jsx';
import { formatSignedRupiah } from '../lib/format.js';

export function HomeScreen({
  totalBalance,
  wallets,
  income30,
  expense30,
  assets,
  assetsSummary,
  hidden,
  onToggleHide,
  onQuickAction,
  onEditWallet,
  onAddWallet,
  onOpenNotifDetect,
  autoDetectedBanner,
  onUndoAutoDetected,
  onDismissAutoDetected,
}) {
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
              className="min-h-8 px-2.5 rounded-lg border border-line bg-bg text-xs font-semibold text-expense hover:bg-surface cursor-pointer"
            >
              Batalkan
            </button>
            <button
              type="button"
              onClick={onDismissAutoDetected}
              aria-label="Tutup info deteksi"
              className="min-h-8 px-2 rounded-lg text-xs font-semibold text-muted hover:text-ink cursor-pointer"
            >
              OK
            </button>
          </div>
        </section>
      )}

      <div className="space-y-3">
        <BalanceCard
          totalBalance={totalBalance}
          walletCount={wallets.length}
          hidden={hidden}
          onToggleHide={onToggleHide}
        />
        <CashflowCards income30={income30} expense30={expense30} hidden={hidden} />
      </div>

      <div className="space-y-2.5">
        <QuickActions onAction={onQuickAction} />
        <button
          type="button"
          onClick={(e) => onOpenNotifDetect('', e.currentTarget)}
          className="w-full min-h-13 rounded-xl bg-surface border border-line px-3.5 py-2.5 flex items-center justify-between gap-3 text-left hover:bg-bg active:scale-[0.99] transition-colors cursor-pointer"
        >
          <span className="flex items-center gap-2.5 min-w-0">
            <BellScanIcon className="w-5 h-5 text-accent shrink-0" strokeWidth={2} />
            <span className="min-w-0">
              <span className="block text-xs font-semibold text-ink">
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

      <WalletList
        wallets={wallets}
        hidden={hidden}
        onEdit={onEditWallet}
        onAdd={onAddWallet}
      />

      <AssetMonitor assets={assets} summary={assetsSummary} hidden={hidden} />
    </div>
  );
}
