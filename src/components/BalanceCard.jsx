import { EyeIcon, EyeOffIcon } from './Icons.jsx';
import { formatRupiah, MASKED_AMOUNT } from '../lib/format.js';

export function BalanceCard({ totalBalance, walletCount, hidden, onToggleHide }) {
  return (
    <section
      aria-label="Total Saldo Gabungan"
      className="rounded-2xl bg-accent text-accent-ink p-5 shadow-[0_8px_24px_-8px_rgba(15,92,74,0.38)] dark:shadow-[0_10px_28px_-10px_rgba(0,0,0,0.6)]"
    >
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-sm font-medium opacity-90">Total Saldo Gabungan</p>
          <p className="mt-1.5 text-[28px] leading-tight font-bold tracking-tight tabular-nums">
            {hidden ? MASKED_AMOUNT : formatRupiah(totalBalance)}
          </p>
        </div>
        <button
          type="button"
          onClick={onToggleHide}
          aria-pressed={hidden}
          aria-label={hidden ? 'Tampilkan saldo' : 'Sembunyikan saldo'}
          className="shrink-0 flex items-center justify-center w-11 h-11 -mt-1.5 -mr-2 rounded-xl hover:bg-white/10 dark:hover:bg-black/10 transition-colors cursor-pointer"
        >
          {hidden ? <EyeOffIcon className="w-5 h-5" /> : <EyeIcon className="w-5 h-5" />}
        </button>
      </div>
      <p className="mt-3 text-xs opacity-85">dari {walletCount} dompet</p>
    </section>
  );
}
