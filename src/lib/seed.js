import { toISODate } from './format.js';

export const CATEGORIES = {
  income: ['Gaji', 'Freelance', 'Bonus', 'Lainnya'],
  expense: ['Makan', 'Transport', 'Belanja', 'Tagihan', 'Hiburan', 'Lainnya'],
  transfer: ['Transfer'],
};

function daysAgo(base, days) {
  const d = new Date(base.getFullYear(), base.getMonth(), base.getDate() - days);
  return toISODate(d);
}

export function createSeed(today = new Date()) {
  // Wallet balances represent the current balance; seed transactions are history only.
  const wallets = [
    {
      id: 'bca',
      name: 'BCA',
      kind: 'Bank',
      balance: 12450000,
      brand: '#0060AF',
      initials: 'BCA',
    },
    {
      id: 'seabank',
      name: 'Seabank',
      kind: 'Bank Digital',
      balance: 3200000,
      brand: '#FF6A13',
      initials: 'SB',
    },
    {
      id: 'krom',
      name: 'Krom',
      kind: 'Bank Digital',
      balance: 8750000,
      brand: '#5B3FD9',
      initials: 'KR',
    },
    {
      id: 'shopeepay',
      name: 'Shopeepay',
      kind: 'E-Wallet',
      balance: 425000,
      brand: '#EE4D2D',
      initials: 'SP',
    },
  ];

  const transactions = [
    {
      id: 'tx-1',
      type: 'expense',
      amount: 65000,
      walletId: 'shopeepay',
      category: 'Makan',
      note: 'Makan siang warteg & kopi',
      date: daysAgo(today, 0),
    },
    {
      id: 'tx-2',
      type: 'expense',
      amount: 42000,
      walletId: 'shopeepay',
      category: 'Transport',
      note: 'Ojek online pulang kantor',
      date: daysAgo(today, 1),
    },
    {
      id: 'tx-3',
      type: 'income',
      amount: 9500000,
      walletId: 'bca',
      category: 'Gaji',
      note: 'Gaji bulanan',
      date: daysAgo(today, 2),
    },
    {
      id: 'tx-4',
      type: 'transfer',
      amount: 1500000,
      walletId: 'bca',
      toWalletId: 'krom',
      category: 'Transfer',
      note: 'Sisihkan ke tabungan',
      date: daysAgo(today, 2),
    },
    {
      id: 'tx-5',
      type: 'expense',
      amount: 485000,
      walletId: 'bca',
      category: 'Tagihan',
      note: 'Listrik & internet bulanan',
      date: daysAgo(today, 5),
    },
    {
      id: 'tx-6',
      type: 'expense',
      amount: 320000,
      walletId: 'seabank',
      category: 'Belanja',
      note: 'Kebutuhan rumah tangga',
      date: daysAgo(today, 8),
    },
    {
      id: 'tx-7',
      type: 'income',
      amount: 2250000,
      walletId: 'seabank',
      category: 'Freelance',
      note: 'Proyek desain landing page',
      date: daysAgo(today, 11),
    },
    {
      id: 'tx-8',
      type: 'expense',
      amount: 175000,
      walletId: 'bca',
      category: 'Hiburan',
      note: 'Nonton bioskop & makan malam',
      date: daysAgo(today, 15),
    },
    {
      id: 'tx-9',
      type: 'expense',
      amount: 240000,
      walletId: 'seabank',
      category: 'Makan',
      note: 'Makan bareng keluarga',
      date: daysAgo(today, 19),
    },
    {
      id: 'tx-10',
      type: 'transfer',
      amount: 500000,
      walletId: 'bca',
      toWalletId: 'shopeepay',
      category: 'Transfer',
      note: 'Isi saldo e-wallet',
      date: daysAgo(today, 24),
    },
  ];

  const assets = [
    {
      id: 'asset-rdpu',
      name: 'Reksa Dana Pasar Uang',
      kind: 'Reksa Dana',
      invested: 10000000,
      current: 10420000,
    },
    {
      id: 'asset-emas',
      name: 'Emas Antam 10 gr',
      kind: 'Logam Mulia',
      invested: 12500000,
      current: 14150000,
    },
    {
      id: 'asset-bbca',
      name: 'Saham BBCA',
      kind: 'Saham',
      invested: 8000000,
      current: 7360000,
    },
    {
      id: 'asset-ori',
      name: 'ORI025',
      kind: 'SBN',
      invested: 5000000,
      current: 5155000,
    },
  ];

  return {
    version: 1,
    wallets,
    transactions,
    assets,
  };
}
