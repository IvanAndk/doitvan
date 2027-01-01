import { PlusIcon } from './Icons.jsx';
import { formatRupiah, MASKED_AMOUNT } from '../lib/format.js';

export function WalletList({ wallets, hidden, onEdit, onAdd }) {
  return (
    <section aria-labelledby="wallets-heading">
      <div className="flex items-center justify-between gap-2 mb-3">
        <div>
          <h2 id="wallets-heading" className="text-sm font-semibold text-ink">
            Dompet &amp; Bank
          </h2>
          <p className="text-[11px] text-muted mt-0.5">
            {wallets.length} akun · ketuk kartu untuk atur
          </p>
        </div>
        <button
          type="button"
          onClick={(e) => onAdd(e.currentTarget)}
          className="shrink-0 min-h-9 px-3 rounded-xl bg-surface border border-line text-xs font-semibold text-accent hover:bg-bg inline-flex items-center gap-1 transition-colors cursor-pointer"
        >
          <PlusIcon className="w-3.5 h-3.5" strokeWidth={2.25} />
          <span>Tambah</span>
        </button>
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
              className="w-full h-full text-left rounded-2xl bg-surface border border-line p-3.5 hover:bg-bg transition-colors cursor-pointer"
            >
              <div
                className="w-7 h-7 rounded-lg flex items-center justify-center text-[10px] font-bold tracking-tight text-white"
                style={{ backgroundColor: wallet.brand }}
                aria-hidden="true"
              >
                {wallet.initials}
              </div>
              <p className="mt-3 text-sm font-semibold text-ink leading-tight truncate">
                {wallet.name}
              </p>
              <p className="text-[11px] text-muted mt-0.5 truncate">{wallet.kind}</p>
              <p className="mt-3 text-sm font-bold text-ink tabular-nums truncate">
                {hidden ? MASKED_AMOUNT : formatRupiah(wallet.balance)}
              </p>
            </button>
          </li>
        ))}

        <li className="w-36 shrink-0 snap-start flex">
          <button
            type="button"
            onClick={(e) => onAdd(e.currentTarget)}
            className="w-full min-h-[126px] rounded-2xl border border-dashed border-line bg-bg/60 hover:bg-surface p-3.5 flex flex-col items-center justify-center gap-1.5 text-muted hover:text-ink transition-colors cursor-pointer"
          >
            <PlusIcon className="w-5 h-5 text-accent" strokeWidth={2} />
            <span className="text-xs font-semibold">Tambah Dompet</span>
          </button>
        </li>
      </ul>
    </section>
  );
}
