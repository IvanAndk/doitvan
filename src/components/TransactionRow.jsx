import { formatSignedRupiah } from '../lib/format.js';

export function TransactionRow({ tx, walletMap }) {
  const fromWallet = walletMap[tx.walletId]?.name || tx.walletId;
  const toWallet = tx.toWalletId ? walletMap[tx.toWalletId]?.name || tx.toWalletId : '';
  const walletLabel = tx.type === 'transfer' ? `${fromWallet} → ${toWallet}` : fromWallet;

  const amountClass =
    tx.type === 'income'
      ? 'text-income'
      : tx.type === 'expense'
        ? 'text-expense'
        : 'text-ink';

  return (
    <li className="px-4 py-3 flex items-center justify-between gap-3">
      <div className="min-w-0">
        <p className="text-sm font-semibold text-ink truncate">{tx.category}</p>
        <p className="text-xs text-muted mt-0.5 truncate">
          {walletLabel}
          {tx.note ? ` · ${tx.note}` : ''}
        </p>
      </div>
      <p className={`text-sm font-semibold tabular-nums shrink-0 ${amountClass}`}>
        {formatSignedRupiah(tx.amount, tx.type)}
      </p>
    </li>
  );
}
