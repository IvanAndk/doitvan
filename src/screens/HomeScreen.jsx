import { BalanceCard } from '../components/BalanceCard.jsx';
import { CashflowCards } from '../components/CashflowCards.jsx';
import { QuickActions } from '../components/QuickActions.jsx';
import { WalletList } from '../components/WalletList.jsx';
import { AssetMonitor } from '../components/AssetMonitor.jsx';

export function HomeScreen({
  totalBalance,
  wallets,
  income30,
  expense30,
  assets,
  assetsSummary,
  hidden,
  onToggleHide,
  onQuickAction,
  onEditWallet,
}) {
  return (
    <div className="space-y-6">
      <div className="space-y-3">
        <BalanceCard
          totalBalance={totalBalance}
          walletCount={wallets.length}
          hidden={hidden}
          onToggleHide={onToggleHide}
        />
        <CashflowCards income30={income30} expense30={expense30} hidden={hidden} />
      </div>

      <QuickActions onAction={onQuickAction} />

      <WalletList wallets={wallets} hidden={hidden} onEdit={onEditWallet} />

      <AssetMonitor assets={assets} summary={assetsSummary} hidden={hidden} />
    </div>
  );
}
