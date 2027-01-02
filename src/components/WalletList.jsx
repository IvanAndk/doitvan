import { useMemo, useState } from 'react';
import {
  ArrowDownLeftIcon,
  ArrowsLeftRightIcon,
  PlusIcon,
} from './Icons.jsx';
import { TransactionRow } from './TransactionRow.jsx';
import { WalletLogoBadge } from './BrandBadge.jsx';
import { formatRupiah, MASKED_AMOUNT } from '../lib/format.js';

function getCardArtwork(wallet) {
  const key = `${wallet.id} ${wallet.name}`.toLowerCase();

  if (key.includes('jago')) {
    return {
      bg: 'linear-gradient(135deg, #16151D 0%, #241738 62%, #6B3CE9 100%)',
      accentGlow: 'radial-gradient(circle at 92% 28%, rgba(245, 158, 11, 0.55), transparent 48%)',
      network: 'VISA DEBIT',
      wordmark: 'Jago',
    };
  }
  if (key.includes('bca')) {
    return {
      bg: 'linear-gradient(135deg, #004E92 0%, #002D5A 100%)',
      accentGlow: 'radial-gradient(circle at 88% 18%, rgba(96, 178, 255, 0.35), transparent 52%)',
      network: 'PASPOR DEBIT',
      wordmark: 'BCA',
    };
  }
  if (key.includes('seabank')) {
    return {
      bg: 'linear-gradient(135deg, #FF6B18 0%, #C73E04 100%)',
      accentGlow: 'radial-gradient(circle at 85% 20%, rgba(255, 224, 150, 0.36), transparent 50%)',
      network: 'DIGITAL BANK',
      wordmark: 'SeaBank',
    };
  }
  if (key.includes('krom')) {
    return {
      bg: 'linear-gradient(135deg, #1C1638 0%, #4C31C7 100%)',
      accentGlow: 'radial-gradient(circle at 90% 80%, rgba(167, 139, 250, 0.38), transparent 52%)',
      network: 'DIGITAL BANK',
      wordmark: 'Krom',
    };
  }
  if (key.includes('shopeepay')) {
    return {
      bg: 'linear-gradient(135deg, #EE4D2D 0%, #B3280E 100%)',
      accentGlow: 'radial-gradient(circle at 85% 22%, rgba(255, 200, 160, 0.32), transparent 50%)',
      network: 'E-WALLET',
      wordmark: 'ShopeePay',
    };
  }
  if (key.includes('mandiri')) {
    return {
      bg: 'linear-gradient(135deg, #003A75 0%, #001F42 100%)',
      accentGlow: 'radial-gradient(circle at 90% 20%, rgba(255, 184, 0, 0.42), transparent 50%)',
      network: 'LIVIN DEBIT',
      wordmark: 'mandiri',
    };
  }
  if (key.includes('gopay')) {
    return {
      bg: 'linear-gradient(135deg, #00880D 0%, #00594C 100%)',
      accentGlow: 'radial-gradient(circle at 86% 24%, rgba(56, 239, 125, 0.3), transparent 50%)',
      network: 'E-WALLET',
      wordmark: 'GoPay',
    };
  }

  return {
    bg: `linear-gradient(135deg, ${wallet.brand || '#0F5C4A'} 0%, #181715 135%)`,
    accentGlow: 'radial-gradient(circle at 88% 22%, rgba(255, 255, 255, 0.22), transparent 50%)',
    network: (wallet.kind || 'AKUN').toUpperCase(),
    wordmark: wallet.name,
  };
}

function ChipAndWave() {
  return (
    <div className="flex items-center gap-2 opacity-85" aria-hidden="true">
      <div className="w-8 h-6 rounded-md bg-gradient-to-br from-amber-200/90 to-amber-400/80 border border-white/30 flex items-center justify-center">
        <div className="w-4 h-3 border border-amber-900/30 rounded-[2px]" />
      </div>
      <svg viewBox="0 0 24 24" className="w-4 h-4 text-white/80" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
        <path d="M8.5 14.5a3.5 3.5 0 0 1 0-5" />
        <path d="M11.5 16.5a6.5 6.5 0 0 1 0-9" />
        <path d="M14.5 18.5a9.5 9.5 0 0 1 0-13" />
      </svg>
    </div>
  );
}

export function WalletList({
  wallets,
  transactions = [],
  hidden,
  onEdit,
  onAdd,
  onQuickTxForWallet,
}) {
  const [viewMode, setViewMode] = useState('stack');
  const [activeId, setActiveId] = useState(wallets[0]?.id || '');

  const currentActiveId = wallets.some((w) => w.id === activeId)
    ? activeId
    : wallets[0]?.id || '';

  const orderedForStack = useMemo(() => {
    const active = wallets.find((w) => w.id === currentActiveId);
    const others = wallets.filter((w) => w.id !== currentActiveId);
    return active ? [...others, active] : wallets;
  }, [wallets, currentActiveId]);

  const activeWallet = wallets.find((w) => w.id === currentActiveId) || wallets[0];

  const walletMap = useMemo(() => {
    const map = {};
    for (const w of wallets) map[w.id] = w;
    return map;
  }, [wallets]);

  const activeTransactions = useMemo(() => {
    if (!activeWallet) return [];
    return transactions
      .filter(
        (tx) =>
          tx.walletId === activeWallet.id || tx.toWalletId === activeWallet.id
      )
      .slice(0, 2);
  }, [transactions, activeWallet]);

  return (
    <section aria-labelledby="wallets-heading">
      <div className="flex items-center justify-between gap-2 mb-3">
        <div>
          <h2 id="wallets-heading" className="text-sm font-bold text-ink">
            Kartu Dompet &amp; Bank
          </h2>
          <p className="text-[11px] text-muted mt-0.5">
            {wallets.length} kartu aktif · ketuk untuk pilih atau atur
          </p>
        </div>

        <div className="flex items-center gap-1.5">
          <div
            role="group"
            aria-label="Tampilan kartu dompet"
            className="p-0.5 rounded-full bg-surface border border-line flex items-center"
          >
            <button
              type="button"
              onClick={() => setViewMode('stack')}
              aria-pressed={viewMode === 'stack'}
              className={`min-h-8 px-2.5 rounded-full text-[11px] font-semibold transition-colors ${
                viewMode === 'stack'
                  ? 'glass-pill-active text-ink'
                  : 'text-muted hover:text-ink'
              }`}
            >
              Tumpuk
            </button>
            <button
              type="button"
              onClick={() => setViewMode('scroll')}
              aria-pressed={viewMode === 'scroll'}
              className={`min-h-8 px-2.5 rounded-full text-[11px] font-semibold transition-colors ${
                viewMode === 'scroll'
                  ? 'glass-pill-active text-ink'
                  : 'text-muted hover:text-ink'
              }`}
            >
              Geser
            </button>
          </div>

          <button
            type="button"
            onClick={(e) => onAdd(e.currentTarget)}
            className="shrink-0 min-h-9 px-3 rounded-full glass-btn text-xs font-semibold inline-flex items-center gap-1"
          >
            <PlusIcon className="w-3.5 h-3.5 text-accent" strokeWidth={2.25} />
            <span>Tambah</span>
          </button>
        </div>
      </div>

      {viewMode === 'stack' ? (
        <div className="space-y-3">
          <div role="list" aria-label="Tumpukan kartu dompet dan bank" className="relative">
            {orderedForStack.map((wallet, idx) => {
              const isFront = idx === orderedForStack.length - 1;
              const art = getCardArtwork(wallet);

              if (!isFront) {
                return (
                  <div
                    key={wallet.id}
                    role="listitem"
                    className="-mb-7 relative transition-transform duration-200"
                    style={{ zIndex: idx + 1 }}
                  >
                    <button
                      type="button"
                      onClick={() => setActiveId(wallet.id)}
                      aria-label={`Tampilkan kartu ${wallet.name}`}
                      className="w-full h-16 rounded-t-2xl px-4 pt-3 pb-6 flex items-start justify-between text-white border-t border-x border-white/25 shadow-sm text-left"
                      style={{ background: art.bg }}
                    >
                      <span className="flex items-center gap-2 min-w-0">
                        <WalletLogoBadge wallet={wallet} size="xs" />
                        <span className="text-xs font-extrabold tracking-wide truncate">
                          {art.wordmark}
                        </span>
                        <span className="text-[10px] font-medium opacity-80 truncate">
                          {wallet.kind}
                        </span>
                      </span>
                      <span className="text-xs font-bold tabular-nums opacity-95">
                        {hidden ? MASKED_AMOUNT : formatRupiah(wallet.balance)}
                      </span>
                    </button>
                  </div>
                );
              }

              return (
                <div
                  key={wallet.id}
                  role="listitem"
                  className="relative rounded-2xl text-white p-5 overflow-hidden border border-white/25 shadow-[0_14px_30px_-10px_rgba(0,0,0,0.42)]"
                  style={{
                    zIndex: orderedForStack.length + 2,
                    background: art.bg,
                  }}
                >
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0"
                    style={{ background: art.accentGlow }}
                  />

                  <div className="relative z-10 flex items-start justify-between gap-3">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <WalletLogoBadge wallet={wallet} size="md" />
                      <div className="min-w-0">
                        <p className="text-[10px] font-bold tracking-[0.16em] uppercase text-white/75 truncate">
                          {art.network}
                        </p>
                        <p className="mt-0.5 text-2xl font-black tracking-tight leading-none truncate">
                          {art.wordmark}
                        </p>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={(e) => onEdit(wallet, e.currentTarget)}
                      aria-label={`Ubah saldo ${wallet.name}`}
                      className="min-h-8 px-3 rounded-full glass-btn-hero text-[11px] font-semibold"
                    >
                      Atur Saldo
                    </button>
                  </div>

                  <div className="relative z-10 mt-5 flex items-center justify-between">
                    <ChipAndWave />
                    <span className="text-[11px] font-semibold text-white/80">
                      {wallet.kind}
                    </span>
                  </div>

                  <div className="relative z-10 mt-5 pt-3.5 border-t border-white/15 flex items-end justify-between gap-3">
                    <div>
                      <p className="text-[10px] uppercase tracking-[0.14em] text-white/70">
                        Saldo Tersedia
                      </p>
                      <p className="mt-0.5 text-xl font-extrabold tabular-nums tracking-tight">
                        {hidden ? MASKED_AMOUNT : formatRupiah(wallet.balance)}
                      </p>
                    </div>
                    <p className="text-[11px] font-bold tracking-[0.14em] uppercase text-white/85">
                      IVAN
                    </p>
                  </div>
                </div>
              );
            })}
          </div>

          {activeWallet && (
            <div className="rounded-2xl bg-surface border border-line overflow-hidden">
              <div className="px-4 py-3 border-b border-line flex items-center justify-between gap-2">
                <p className="text-xs font-bold text-ink truncate">
                  Aktivitas {activeWallet.name}
                </p>
                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    onClick={(e) =>
                      onQuickTxForWallet('expense', activeWallet.id, e.currentTarget)
                    }
                    className="min-h-8 px-2.5 rounded-full glass-btn text-[11px] font-semibold inline-flex items-center gap-1"
                  >
                    <PlusIcon className="w-3 h-3 text-accent" strokeWidth={2.4} />
                    <span>Catat</span>
                  </button>
                  <button
                    type="button"
                    onClick={(e) =>
                      onQuickTxForWallet('transfer', activeWallet.id, e.currentTarget)
                    }
                    className="min-h-8 px-2.5 rounded-full glass-btn text-[11px] font-semibold inline-flex items-center gap-1"
                  >
                    <ArrowsLeftRightIcon className="w-3 h-3" strokeWidth={2} />
                    <span>Transfer</span>
                  </button>
                  <button
                    type="button"
                    onClick={(e) =>
                      onQuickTxForWallet('income', activeWallet.id, e.currentTarget)
                    }
                    className="min-h-8 px-2.5 rounded-full glass-btn text-[11px] font-semibold inline-flex items-center gap-1"
                  >
                    <ArrowDownLeftIcon className="w-3 h-3 text-income" strokeWidth={2.2} />
                    <span>Masuk</span>
                  </button>
                </div>
              </div>

              {activeTransactions.length === 0 ? (
                <p className="px-4 py-3.5 text-xs text-muted">
                  Belum ada transaksi tercatat di {activeWallet.name}.
                </p>
              ) : (
                <ul className="divide-y divide-line">
                  {activeTransactions.map((tx) => (
                    <TransactionRow
                      key={tx.id}
                      tx={tx}
                      walletMap={walletMap}
                      hidden={hidden}
                    />
                  ))}
                </ul>
              )}
            </div>
          )}
        </div>
      ) : (
        <ul
          aria-label="Daftar dompet dan bank"
          className="flex gap-3 overflow-x-auto snap-x snap-mandatory no-scrollbar -mx-4 px-4 scroll-px-4 pb-1"
        >
          {wallets.map((wallet) => {
            const art = getCardArtwork(wallet);
            return (
              <li key={wallet.id} className="w-52 shrink-0 snap-start">
                <button
                  type="button"
                  onClick={(e) => onEdit(wallet, e.currentTarget)}
                  aria-label={`Ubah saldo ${wallet.name}`}
                  className="w-full text-left rounded-2xl p-4 text-white border border-white/20 shadow-sm relative overflow-hidden"
                  style={{ background: art.bg }}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="flex items-center gap-2 min-w-0">
                      <WalletLogoBadge wallet={wallet} size="sm" />
                      <span className="text-sm font-black tracking-tight truncate">
                        {art.wordmark}
                      </span>
                    </span>
                    <span className="text-[10px] font-semibold uppercase tracking-wider opacity-80">
                      {wallet.initials}
                    </span>
                  </div>
                  <p className="text-[11px] text-white/80 mt-0.5 truncate">{wallet.kind}</p>
                  <p className="mt-5 text-base font-extrabold tabular-nums truncate">
                    {hidden ? MASKED_AMOUNT : formatRupiah(wallet.balance)}
                  </p>
                </button>
              </li>
            );
          })}

          <li className="w-40 shrink-0 snap-start flex">
            <button
              type="button"
              onClick={(e) => onAdd(e.currentTarget)}
              className="w-full min-h-[120px] rounded-2xl glass-btn p-3.5 flex flex-col items-center justify-center gap-1.5"
            >
              <PlusIcon className="w-5 h-5 text-accent" strokeWidth={2.2} />
              <span className="text-xs font-semibold">Tambah Kartu</span>
            </button>
          </li>
        </ul>
      )}
    </section>
  );
}
