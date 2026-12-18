import React, { useEffect, useState } from "react";
import { useManufacturer } from "@/hooks/useManufacturer";
import {
  createConnectOnboardingLink,
  getConnectAccountStatus,
} from "@/lib/stripe-connect.functions";
import { PageHeader } from "./PageHeader";
import { Button } from "@/components/ui/button";
import {
  Loader2,
  CheckCircle2,
  CreditCard,
  AlertCircle,
  Percent,
  Check,
  ShieldCheck,
} from "lucide-react";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

export const ManufacturerPaymentsPage: React.FC = () => {
  const { manufacturer, loading: manufacturerLoading } = useManufacturer();
  const [status, setStatus] = useState<{
    connected: boolean;
    chargesEnabled: boolean;
    detailsSubmitted: boolean;
  } | null>(null);
  const [checkingStatus, setCheckingStatus] = useState(true);
  const [connecting, setConnecting] = useState(false);

  const refreshStatus = async () => {
    setCheckingStatus(true);
    try {
      const result = await getConnectAccountStatus();
      setStatus(result);
    } catch (err: any) {
      console.error(err);
      toast.error(err?.message || "Could not check payment setup status");
    } finally {
      setCheckingStatus(false);
    }
  };

  useEffect(() => {
    if (manufacturer) refreshStatus();
  }, [manufacturer]);

  const handleConnect = async () => {
    setConnecting(true);
    try {
      const result = await createConnectOnboardingLink();
      if (result?.url) {
        window.location.href = result.url;
        return;
      }
      throw new Error("No onboarding URL returned");
    } catch (err: any) {
      console.error(err);
      toast.error(err?.message || "Could not start Stripe onboarding");
      setConnecting(false);
    }
  };

  if (manufacturerLoading || checkingStatus) {
    return (
      <div className="flex items-center justify-center h-96">
        <Loader2 className="h-8 w-8 animate-spin" />
      </div>
    );
  }

  const isFullyConnected = !!status?.chargesEnabled;
  const commission = Math.round(((manufacturer as any)?.commission_rate ?? 0.1) * 1000) / 10;

  const steps = [
    { title: "Create account", text: "Start Stripe setup", done: !!status?.connected },
    { title: "Submit details", text: "Business and bank info", done: !!status?.detailsSubmitted },
    { title: "Ready for payouts", text: "Customers can pay you", done: isFullyConnected },
  ];

  return (
    <div className="max-w-3xl space-y-6">
      <PageHeader
        icon={CreditCard}
        title="Payments"
        description="Connect Stripe to receive payment for your orders"
      />

      {/* Status */}
      <div
        className={cn(
          "rounded-2xl border p-6",
          isFullyConnected ? "border-green-300 bg-green-50" : "border-border bg-card",
        )}
      >
        {isFullyConnected ? (
          <div className="flex items-center gap-4">
            <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-green-500/15 text-green-600">
              <ShieldCheck className="h-6 w-6" />
            </span>
            <div>
              <p className="font-bold text-green-800">Connected and ready to receive payouts</p>
              <p className="text-sm text-green-700">
                Your Stripe account is active. Customers can now pay for your orders.
              </p>
            </div>
          </div>
        ) : (
          <div className="space-y-5">
            <div>
              <p className="text-lg font-bold">
                {status?.connected ? "Finish your Stripe setup" : "Connect your Stripe account"}
              </p>
              <p className="mt-1 text-sm text-muted-foreground">
                {status?.connected
                  ? "Setup started but not finished yet. Stripe needs a bit more information from you."
                  : "Customers can't pay for your orders until this is done."}
              </p>
            </div>

            {status?.connected && (
              <div className="flex items-start gap-2 rounded-lg border border-amber-200 bg-amber-50 p-3 text-sm text-amber-700">
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                Stripe still needs more details from you to finish setup. This can happen if you
                didn't complete every step, or if Stripe needs to verify something.
              </div>
            )}

            <Button onClick={handleConnect} disabled={connecting} size="lg">
              {connecting ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" /> Redirecting to Stripe...
                </>
              ) : status?.connected ? (
                "Continue Stripe setup"
              ) : (
                "Connect with Stripe"
              )}
            </Button>
          </div>
        )}
      </div>

      {/* Steps */}
      <ol className="grid gap-3 sm:grid-cols-3">
        {steps.map((s, i) => (
          <li
            key={s.title}
            className={cn(
              "rounded-2xl border p-4 transition-colors",
              s.done ? "border-green-300 bg-green-50" : "border-border bg-card",
            )}
          >
            <span
              className={cn(
                "flex h-8 w-8 items-center justify-center rounded-full text-sm font-bold",
                s.done ? "bg-green-500 text-white" : "bg-muted text-muted-foreground",
              )}
            >
              {s.done ? <Check className="h-4 w-4" /> : i + 1}
            </span>
            <p className="mt-3 font-semibold">{s.title}</p>
            <p className="text-sm text-muted-foreground">{s.text}</p>
          </li>
        ))}
      </ol>

      {/* Commission */}
      <div className="flex items-start gap-4 rounded-2xl border border-border bg-card p-5">
        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
          <Percent className="h-5 w-5" />
        </span>
        <div>
          <p className="font-semibold">How you get paid</p>
          <p className="mt-1 text-sm text-muted-foreground">
            Roge keeps a {commission}% commission on each order. The rest transfers to your Stripe
            account automatically.
          </p>
        </div>
      </div>
    </div>
  );
};