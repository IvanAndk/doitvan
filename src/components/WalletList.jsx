import { formatRupiah, MASKED_AMOUNT } from '../lib/format.js';

export function WalletList({ wallets, hidden, onEdit }) {
  return (
    <section aria-labelledby="wallets-heading">
      <div className="flex items-baseline justify-between gap-2 mb-3">
        <h2 id="wallets-heading" className="text-sm font-semibold text-ink">
          Dompet &amp; Bank
        </h2>
        <span className="text-xs text-muted">Ketuk kartu untuk ubah saldo</span>
      </div>

      <ul
        aria-label="Daftar dompet dan bank"
        className="flex gap-3 overflow-x-auto snap-x snap-mandatory no-scrollbar -mx-4 px-4 scroll-px-4 pb-1"
      >
        {wallets.map((wallet) => (
          <li key={wallet.id} className="w-40 shrink-0 snap-start">
            <button
              type="button"
              onClick={(e) => onEdit(wallet, e.currentTarget)}
              aria-label={`Ubah saldo ${wallet.name}`}
              className="w-full text-left rounded-2xl bg-surface border border-line p-3.5 hover:bg-bg transition-colors cursor-pointer"
            >
              <div
                className="w-7 h-7 rounded-lg flex items-center justify-center text-[10px] font-bold tracking-tight text-white"
                style={{ backgroundColor: wallet.brand }}
                aria-hidden="true"
              >
                {wallet.initials}
              </div>
              <p className="mt-3 text-sm font-semibold text-ink leading-tight">
                {wallet.name}
              </p>
              <p className="text-[11px] text-muted mt-0.5">{wallet.kind}</p>
              <p className="mt-3 text-sm font-bold text-ink tabular-nums truncate">
                {hidden ? MASKED_AMOUNT : formatRupiah(wallet.balance)}
              </p>
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}
