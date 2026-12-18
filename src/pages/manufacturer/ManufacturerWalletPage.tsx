import React, { useState } from "react";
import { useManufacturer } from "@/hooks/useManufacturer";
import { useRogeBalance } from "@/hooks/useRogeBalance";
import TransactionHistory from "@/components/wallet/TransactionHistory";
import WithdrawalModal from "@/components/wallet/WithdrawalModal";
import { PageHeader } from "./PageHeader";
import { Button } from "@/components/ui/button";
import { Wallet, ArrowUpRight, DollarSign, Clock, Loader2 } from "lucide-react";

export const ManufacturerWalletPage: React.FC = () => {
  const { loading: manufacturerLoading } = useManufacturer();
  const { totalBalance, availableBalance, pendingWithdrawals, isLoading } = useRogeBalance();
  const [isWithdrawalModalOpen, setIsWithdrawalModalOpen] = useState(false);

  if (manufacturerLoading) {
    return (
      <div className="flex items-center justify-center h-96">
        <Loader2 className="h-8 w-8 animate-spin" />
      </div>
    );
  }

  const small = [
    {
      label: "Total earnings",
      value: totalBalance,
      note: "Everything you've earned",
      icon: DollarSign,
      color: "text-foreground",
    },
    {
      label: "Pending withdrawals",
      value: pendingWithdrawals,
      note: "Being processed",
      icon: Clock,
      color: "text-orange-600",
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        icon={Wallet}
        title="Wallet"
        description="Track your earnings and withdraw your ROGE coins"
      />

      <div className="grid gap-4 lg:grid-cols-[1.4fr_1fr]">
        {/* Available balance */}
        <div className="relative overflow-hidden rounded-3xl bg-neutral-950 p-6 text-white sm:p-8">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_85%_15%,color-mix(in_srgb,var(--primary)_35%,transparent),transparent_50%)]" />
          <div className="absolute inset-0 opacity-[0.07] [background-image:radial-gradient(#fff_1px,transparent_1px)] [background-size:22px_22px]" />

          <div className="relative">
            <p className="flex items-center gap-2 text-xs font-semibold uppercase tracking-widest text-white/60">
              <ArrowUpRight className="h-4 w-4 text-primary" />
              Available balance
            </p>
            <p className="mt-3 flex items-baseline gap-2 text-4xl font-extrabold sm:text-5xl [font-family:var(--font-heading)]">
              {isLoading ? (
                <Loader2 className="h-9 w-9 animate-spin" />
              ) : (
                availableBalance.toLocaleString()
              )}
              <span className="text-lg font-bold text-primary">ROGE</span>
            </p>
            <p className="mt-1 text-sm text-white/60">Ready to withdraw</p>

            <Button
              onClick={() => setIsWithdrawalModalOpen(true)}
              disabled={availableBalance <= 0}
              size="lg"
              className="mt-6 gap-2"
            >
              <ArrowUpRight className="h-4 w-4" />
              Withdraw ROGE Coins
            </Button>
          </div>
        </div>

        {/* Smaller cards */}
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-1">
          {small.map(({ label, value, note, icon: Icon, color }) => (
            <div key={label} className="rounded-2xl border border-border bg-card p-5">
              <div className="flex items-center justify-between text-muted-foreground">
                <span className="text-xs font-medium uppercase tracking-wider">{label}</span>
                <Icon className="h-4 w-4 text-primary" />
              </div>
              <div className={`mt-2 text-2xl font-extrabold ${color}`}>
                {isLoading ? (
                  <Loader2 className="h-6 w-6 animate-spin" />
                ) : (
                  `${value.toLocaleString()} ROGE`
                )}
              </div>
              <p className="mt-0.5 text-xs text-muted-foreground">{note}</p>
            </div>
          ))}
        </div>
      </div>

      <TransactionHistory currentBalance={totalBalance} />

      <WithdrawalModal
        isOpen={isWithdrawalModalOpen}
        onClose={() => setIsWithdrawalModalOpen(false)}
        currentBalance={availableBalance}
      />
    </div>
  );
};