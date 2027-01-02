import { BrandBadge } from './BrandBadge.jsx';
import { formatSignedRupiah, MASKED_AMOUNT } from '../lib/format.js';

export function TransactionRow({ tx, walletMap, hidden = false }) {
  const fromWalletObj = walletMap[tx.walletId];
  const toWalletObj = tx.toWalletId ? walletMap[tx.toWalletId] : null;
  const fromName = fromWalletObj?.name || tx.walletId;
  const toName = toWalletObj?.name || tx.toWalletId || '';
  const walletLabel = tx.type === 'transfer' ? `${fromName} ke ${toName}` : fromName;

  const primaryTitle = tx.note ? tx.note : tx.category;
  const subCategory = tx.note
    ? tx.category
    : tx.type === 'transfer'
      ? 'Transfer antar dompet'
      : 'Transaksi';

  const amountClass =
    tx.type === 'income'
      ? 'text-income'
      : tx.type === 'expense'
        ? 'text-expense'
        : 'text-ink';

  return (
    <li className="px-4 py-3.5 flex items-center justify-between gap-3">
      <div className="flex items-center gap-3 min-w-0">
        <BrandBadge item={tx} size="md" />
        <div className="min-w-0">
          <p className="text-sm font-bold text-ink truncate leading-snug">
            {primaryTitle}
          </p>
          <p className="text-[11px] text-muted truncate mt-0.5">{subCategory}</p>
          <div className="mt-1 flex items-center gap-1.5 min-w-0">
            <span
              className="w-3.5 h-3.5 rounded-[4px] shrink-0 inline-flex items-center justify-center text-[7px] font-extrabold text-white"
              style={{ backgroundColor: fromWalletObj?.brand || '#0F5C4A' }}
              aria-hidden="true"
            >
              {(fromWalletObj?.initials || fromName || 'D').slice(0, 2)}
            </span>
            <span className="text-[11px] font-medium text-muted truncate">
              {walletLabel}
            </span>
          </div>
        </div>
      </div>

      <p className={`text-sm font-bold tabular-nums shrink-0 ${amountClass}`}>
        {hidden ? MASKED_AMOUNT : formatSignedRupiah(tx.amount, tx.type)}
      </p>
    </li>
  );
}
