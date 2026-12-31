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
  } catch {
    // Fall back to fresh seed when storage is unreadable or corrupted.
  }
  return {
    ...createSeed(new Date()),
    version: 2,
    transactions: [],
  };
}

function financeReducer(state, action) {
  switch (action.type) {
    case 'ADD_TX': {
      const tx = action.payload;
      const wallets = state.wallets.map((w) => {
        if (tx.type === 'income' && w.id === tx.walletId) {
          return { ...w, balance: w.balance + tx.amount };
        }
        if (tx.type === 'expense' && w.id === tx.walletId) {
          return { ...w, balance: w.balance - tx.amount };
        }
        if (tx.type === 'transfer') {
          if (w.id === tx.walletId) return { ...w, balance: w.balance - tx.amount };
          if (w.id === tx.toWalletId) return { ...w, balance: w.balance + tx.amount };
        }
        return w;
      });
      return {
        ...state,
        wallets,
        transactions: [tx, ...state.transactions].sort((a, b) =>
          b.date.localeCompare(a.date)
        ),
      };
    }
    case 'SET_BALANCE': {
      const { walletId, balance } = action.payload;
      return {
        ...state,
        wallets: state.wallets.map((w) =>
          w.id === walletId ? { ...w, balance } : w
        ),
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
    } catch {
      // Ignore quota or privacy mode write errors.
    }
  }, [state]);

  const derived = useMemo(() => {
    const totalBalance = state.wallets.reduce((sum, w) => sum + w.balance, 0);

    const cutoffDate = new Date();
    cutoffDate.setDate(cutoffDate.getDate() - 29);
    const cutoffISO = toISODate(cutoffDate);
    const todayISO = toISODate(new Date());

    let income30 = 0;
    let expense30 = 0;
    const expenseByCategory = {};

    for (const tx of state.transactions) {
      if (tx.date < cutoffISO || tx.date > todayISO) continue;
      if (tx.type === 'income') {
        income30 += tx.amount;
      } else if (tx.type === 'expense') {
        expense30 += tx.amount;
        expenseByCategory[tx.category] = (expenseByCategory[tx.category] || 0) + tx.amount;
      }
    }

    const totalInvested = state.assets.reduce((sum, a) => sum + a.invested, 0);
    const totalCurrent = state.assets.reduce((sum, a) => sum + a.current, 0);
    const roi = totalInvested > 0 ? (totalCurrent - totalInvested) / totalInvested : 0;

    return {
      totalBalance,
      income30,
      expense30,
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
    dispatch({
      type: 'ADD_TX',
      payload: {
        ...tx,
        id: `tx-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      },
    });
  };

  const setWalletBalance = (walletId, balance) => {
    dispatch({
      type: 'SET_BALANCE',
      payload: { walletId, balance },
    });
  };

  const resetBalances = () => dispatch({ type: 'RESET_BALANCES' });

  const resetTransactions = () => dispatch({ type: 'RESET_TRANSACTIONS' });

  const resetData = () => dispatch({ type: 'RESET' });

  return {
    wallets: state.wallets,
    transactions: state.transactions,
    assets: state.assets,
    ...derived,
    addTransaction,
    setWalletBalance,
    resetBalances,
    resetTransactions,
    resetData,
  };
}
