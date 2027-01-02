import { useEffect, useMemo, useReducer } from 'react';
import { createSeed } from '../lib/seed.js';
import { toISODate } from '../lib/format.js';

const STORAGE_KEY = 'doitvan:data:v1';

function isValidState(data) {
  return (
    data &&
    (data.version === 1 || data.version === 2) &&
    Array.isArray(data.wallets) &&
    Array.isArray(data.transactions) &&
    Array.isArray(data.assets)
  );
}

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (isValidState(parsed)) {
        if (parsed.version === 1) {
          return {
            ...parsed,
            version: 2,
            transactions: [],
          };
        }
        return parsed;
      }
    }
  } catch {}
  return {
    ...createSeed(new Date()),
    version: 2,
    transactions: [],
  };
}

function applyTransactions(state, txList) {
  if (!Array.isArray(txList) || txList.length === 0) return state;
  let wallets = state.wallets.map((w) => ({ ...w }));
  const appliedTxs = [];

  for (const rawTx of txList) {
    let fromDelta = 0;
    let toDelta = 0;

    wallets = wallets.map((w) => {
      if (rawTx.type === 'income' && w.id === rawTx.walletId) {
        fromDelta = rawTx.amount;
        return { ...w, balance: w.balance + rawTx.amount };
      }
      if (rawTx.type === 'expense' && w.id === rawTx.walletId) {
        const deduct = Math.min(w.balance, rawTx.amount);
        fromDelta = -deduct;
        return { ...w, balance: w.balance - deduct };
      }
      if (rawTx.type === 'transfer') {
        if (w.id === rawTx.walletId) {
          const deduct = Math.min(w.balance, rawTx.amount);
          fromDelta = -deduct;
          return { ...w, balance: w.balance - deduct };
        }
        if (w.id === rawTx.toWalletId) {
          toDelta = rawTx.amount;
          return { ...w, balance: w.balance + rawTx.amount };
        }
      }
      return w;
    });

    appliedTxs.push({
      ...rawTx,
      fromDelta,
      toDelta,
    });
  }

  return {
    ...state,
    wallets,
    transactions: [...appliedTxs, ...state.transactions].sort((a, b) =>
      b.date.localeCompare(a.date)
    ),
  };
}

function financeReducer(state, action) {
  switch (action.type) {
    case 'ADD_TX': {
      const tx = action.payload;
      return applyTransactions(state, [tx]);
    }
    case 'ADD_TX_BATCH': {
      const list = action.payload;
      return applyTransactions(state, list);
    }
    case 'REMOVE_TX_BATCH': {
      const idSet = new Set(action.payload);
      const removed = state.transactions.filter((tx) => idSet.has(tx.id));
      if (removed.length === 0) return state;

      let wallets = state.wallets.map((w) => ({ ...w }));
      for (const tx of removed) {
        const fromDelta =
          typeof tx.fromDelta === 'number'
            ? tx.fromDelta
            : tx.type === 'income'
              ? tx.amount
              : -tx.amount;
        const toDelta =
          typeof tx.toDelta === 'number'
            ? tx.toDelta
            : tx.type === 'transfer'
              ? tx.amount
              : 0;

        wallets = wallets.map((w) => {
          if (w.id === tx.walletId) {
            return { ...w, balance: Math.max(0, w.balance - fromDelta) };
          }
          if (tx.type === 'transfer' && w.id === tx.toWalletId) {
            return { ...w, balance: Math.max(0, w.balance - toDelta) };
          }
          return w;
        });
      }

      return {
        ...state,
        wallets,
        transactions: state.transactions.filter((tx) => !idSet.has(tx.id)),
      };
    }
    case 'SET_BALANCE': {
      const { walletId, balance, name, kind } = action.payload;
      return {
        ...state,
        wallets: state.wallets.map((w) =>
          w.id === walletId
            ? {
                ...w,
                balance,
                ...(name ? { name } : {}),
                ...(kind ? { kind } : {}),
              }
            : w
        ),
      };
    }
    case 'ADD_WALLET': {
      const newWallet = action.payload;
      return {
        ...state,
        wallets: [...state.wallets, newWallet],
      };
    }
    case 'REMOVE_WALLET': {
      const walletId = action.payload;
      if (state.wallets.length <= 1) return state;
      return {
        ...state,
        wallets: state.wallets.filter((w) => w.id !== walletId),
      };
    }
    case 'ADD_ASSET': {
      return {
        ...state,
        assets: [...state.assets, action.payload],
      };
    }
    case 'UPDATE_ASSET': {
      const { assetId, patch } = action.payload;
      return {
        ...state,
        assets: state.assets.map((a) =>
          a.id === assetId ? { ...a, ...patch } : a
        ),
      };
    }
    case 'REMOVE_ASSET': {
      return {
        ...state,
        assets: state.assets.filter((a) => a.id !== action.payload),
      };
    }
    case 'RESET_ASSETS': {
      return {
        ...state,
        assets: state.assets.map((a) => ({ ...a, invested: 0, current: 0 })),
      };
    }
    case 'RESET_BALANCES': {
      return {
        ...state,
        wallets: state.wallets.map((w) => ({ ...w, balance: 0 })),
      };
    }
    case 'RESET_TRANSACTIONS': {
      return {
        ...state,
        version: 2,
        transactions: [],
      };
    }
    case 'RESET': {
      return {
        ...createSeed(new Date()),
        version: 2,
      };
    }
    default:
      return state;
  }
}

export function useFinance() {
  const [state, dispatch] = useReducer(financeReducer, undefined, loadState);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {}
  }, [state]);

  const derived = useMemo(() => {
    const totalBalance = state.wallets.reduce((sum, w) => sum + w.balance, 0);

    const cutoffDate = new Date();
    cutoffDate.setDate(cutoffDate.getDate() - 29);
    const cutoffISO = toISODate(cutoffDate);
    const todayISO = toISODate(new Date());

    let income30 = 0;
    let expense30 = 0;
    let todayExpense = 0;
    const expenseByCategory = {};

    for (const tx of state.transactions) {
      if (tx.date < cutoffISO || tx.date > todayISO) continue;
      if (tx.type === 'income') {
        income30 += tx.amount;
      } else if (tx.type === 'expense') {
        expense30 += tx.amount;
        if (tx.date === todayISO) todayExpense += tx.amount;
        expenseByCategory[tx.category] = (expenseByCategory[tx.category] || 0) + tx.amount;
      }
    }

    const totalInvested = state.assets.reduce((sum, a) => sum + a.invested, 0);
    const totalCurrent = state.assets.reduce((sum, a) => sum + a.current, 0);
    const roi = totalInvested > 0 ? (totalCurrent - totalInvested) / totalInvested : 0;

    return {
      totalBalance,
      netWorth: totalBalance + totalCurrent,
      income30,
      expense30,
      todayExpense,
      dailyAvgExpense30: Math.round(expense30 / 30),
      expenseByCategory,
      assetsSummary: {
        totalInvested,
        totalCurrent,
        gain: totalCurrent - totalInvested,
        roi,
      },
    };
  }, [state]);

  const addTransaction = (tx) => {
    const entry = {
      ...tx,
      id: `tx-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    };
    dispatch({
      type: 'ADD_TX',
      payload: entry,
    });
    return entry;
  };

  const addTransactions = (items) => {
    const entries = items.map((tx, idx) => ({
      ...tx,
      id: `tx-${Date.now()}-${idx}-${Math.random().toString(36).slice(2, 6)}`,
    }));
    dispatch({
      type: 'ADD_TX_BATCH',
      payload: entries,
    });
    return entries;
  };

  const removeTransactions = (ids) => {
    dispatch({
      type: 'REMOVE_TX_BATCH',
      payload: ids,
    });
  };

  const setWalletBalance = (walletId, balance, meta = {}) => {
    dispatch({
      type: 'SET_BALANCE',
      payload: { walletId, balance, ...meta },
    });
  };

  const addWallet = (walletInput) => {
    const baseSlug =
      String(walletInput.name || 'dompet')
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-+|-+$/g, '') || 'dompet';
    const existingIds = new Set(state.wallets.map((w) => w.id));
    let id = baseSlug;
    let counter = 2;
    while (existingIds.has(id)) {
      id = `${baseSlug}-${counter}`;
      counter += 1;
    }

    const entry = {
      id,
      name: walletInput.name.trim(),
      kind: walletInput.kind || 'Bank',
      balance: Number(walletInput.balance) || 0,
      brand: walletInput.brand || '#0F5C4A',
      initials: walletInput.initials || 'DM',
    };
    dispatch({
      type: 'ADD_WALLET',
      payload: entry,
    });
    return entry;
  };

  const removeWallet = (walletId) => {
    dispatch({
      type: 'REMOVE_WALLET',
      payload: walletId,
    });
  };

  const addAsset = (assetInput) => {
    const current = Number(assetInput.current) || 0;
    const invested =
      assetInput.invested === '' || assetInput.invested === undefined || assetInput.invested === null
        ? current
        : Number(assetInput.invested) || 0;

    const entry = {
      id: `asset-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      name: assetInput.name.trim(),
      kind: assetInput.kind || 'Saham',
      ticker: (assetInput.ticker || '').trim().toUpperCase(),
      invested,
      current,
    };
    dispatch({
      type: 'ADD_ASSET',
      payload: entry,
    });
    return entry;
  };

  const updateAsset = (assetId, patch) => {
    dispatch({
      type: 'UPDATE_ASSET',
      payload: { assetId, patch },
    });
  };

  const removeAsset = (assetId) => {
    dispatch({
      type: 'REMOVE_ASSET',
      payload: assetId,
    });
  };

  const resetAssets = () => dispatch({ type: 'RESET_ASSETS' });

  const resetBalances = () => dispatch({ type: 'RESET_BALANCES' });

  const resetTransactions = () => dispatch({ type: 'RESET_TRANSACTIONS' });

  const resetData = () => dispatch({ type: 'RESET' });

  return {
    wallets: state.wallets,
    transactions: state.transactions,
    assets: state.assets,
    ...derived,
    addTransaction,
    addTransactions,
    removeTransactions,
    setWalletBalance,
    addWallet,
    removeWallet,
    addAsset,
    updateAsset,
    removeAsset,
    resetAssets,
    resetBalances,
    resetTransactions,
    resetData,
  };
}
