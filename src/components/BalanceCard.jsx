import { EyeIcon, EyeOffIcon } from './Icons.jsx';
import { formatRupiah, MASKED_AMOUNT } from '../lib/format.js';

export function BalanceCard({
  totalBalance,
  netWorth,
  wallets = [],
  walletCount,
  hidden,
  onToggleHide,
}) {
  const previewCards = wallets.slice(0, 3);

  const scrollToWallets = () => {
    document
      .getElementById('wallets-heading')
      ?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <section
      aria-label="Total Saldo Gabungan"
      className="rounded-3xl hero-surface p-5 relative overflow-hidden"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <p className="text-xs font-semibold tracking-wide text-white/80">
              Total Saldo Gabungan
            </p>
            <button
              type="button"
              onClick={onToggleHide}
              aria-pressed={hidden}
              aria-label={hidden ? 'Tampilkan saldo' : 'Sembunyikan saldo'}
              className="shrink-0 flex items-center justify-center w-9 h-9 rounded-full glass-btn-hero"
            >
              {hidden ? (
                <EyeOffIcon className="w-4 h-4" />
              ) : (
                <EyeIcon className="w-4 h-4" />
              )}
            </button>
          </div>

          <p className="mt-1.5 text-[28px] leading-tight font-extrabold tracking-tight tabular-nums text-white truncate">
            {hidden ? MASKED_AMOUNT : formatRupiah(totalBalance)}
          </p>
          <p className="mt-1 text-xs text-white/75">dari {walletCount} dompet</p>
        </div>

        {previewCards.length > 0 && (
          <button
            type="button"
            onClick={scrollToWallets}
            aria-label="Lihat tumpukan kartu dompet"
            className="shrink-0 relative w-20 h-16 mt-0.5 rounded-xl focus-visible:outline-white"
          >
            {previewCards.map((w, idx) => (
              <span
                key={w.id}
                aria-hidden="true"
                style={{
                  backgroundColor: w.brand || '#0060AF',
                  transform: `translateX(${idx * 9}px) rotate(${(idx - 1) * 4}deg)`,
                  zIndex: idx + 1,
                }}
                className="absolute top-1 left-0 w-14 h-12 rounded-xl border border-white/35 shadow-md flex flex-col justify-between p-1.5 text-left text-white"
              >
                <span className="text-[8px] font-black tracking-tight leading-none truncate">
                  {w.initials}
                </span>
                <span className="w-3 h-2 rounded-[2px] bg-amber-200/85 block" />
              </span>
            ))}
          </button>
        )}
      </div>

      <div className="mt-4 pt-3.5 border-t border-white/15 flex items-center justify-between gap-2 text-xs">
        <span className="text-white/75 font-medium">Total Kekayaan (Saldo + Aset)</span>
        <span className="font-bold tabular-nums text-white">
          {hidden ? MASKED_AMOUNT : formatRupiah(netWorth ?? totalBalance)}
        </span>
      </div>
    </section>
  );
}
