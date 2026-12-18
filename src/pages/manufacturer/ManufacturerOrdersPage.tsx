import React, { useState, useEffect, useMemo } from "react";
import { useManufacturer } from "@/hooks/useManufacturer";
import { supabase } from "@/integrations/supabase/client";
import { notifyOrderEvent, type OrderNotificationEvent } from "@/lib/notifications.functions";
import { getConnectAccountStatus } from "@/lib/stripe-connect.functions";
import { Link } from "@/lib/router-compat";
import { OrderModal } from "@/components/orders/OrderModal";
import { PageHeader } from "./PageHeader";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Loader2, CreditCard, AlertTriangle, Package, ImageOff } from "lucide-react";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

interface Order {
  id: string;
  customer_id: string;
  design_data: any;
  measurements: any;
  quantity: number;
  status: string;
  product_type: string;
  notes?: string;
  created_at: string;
  payment_status: string;
  delivery_status: string;
  shipping_address?: any;
  shipping_final_cents: number;
  total_cents: number;
  tracking_number?: string;
}

type PendingAction = {
  orderId: string;
  kind: "confirm" | "decline" | "complete";
} | null;

const ACTION_COPY: Record<
  NonNullable<PendingAction>["kind"],
  { title: string; label: string; placeholder: string; event: OrderNotificationEvent }
> = {
  confirm: {
    title: "Confirm feasibility",
    label: "Notes for the customer (optional)",
    placeholder: "e.g. confirmed, lead time is 10 days as quoted",
    event: "quote_ready",
  },
  decline: {
    title: "Decline order",
    label: "Reason for declining",
    placeholder: "e.g. quantity below our minimum order for this product",
    event: "order_declined",
  },
  complete: {
    title: "Mark order complete",
    label: "Delivery details for the customer",
    placeholder: "e.g. shipped via courier, expect delivery in 3-5 days, tracking below",
    event: "order_completed",
  },
};

const FILTERS: { value: string; label: string; match: (o: Order) => boolean }[] = [
  { value: "all", label: "All", match: () => true },
  { value: "new", label: "New", match: (o) => o.status === "pending" },
  {
    value: "accepted",
    label: "Accepted",
    match: (o) => ["manufacturer_confirmed", "confirmed"].includes(o.status),
  },
  {
    value: "production",
    label: "In production",
    match: (o) => ["in_production", "production"].includes(o.status),
  },
  {
    value: "done",
    label: "Completed",
    match: (o) => ["completed", "shipped", "delivered"].includes(o.status),
  },
  {
    value: "closed",
    label: "Declined / cancelled",
    match: (o) => ["manufacturer_declined", "cancelled"].includes(o.status),
  },
];

const statusColor: Record<string, string> = {
  pending: "bg-yellow-500",
  manufacturer_confirmed: "bg-blue-500",
  manufacturer_declined: "bg-red-500",
  confirmed: "bg-blue-500",
  production: "bg-purple-500",
  in_production: "bg-purple-500",
  shipped: "bg-green-500",
  delivered: "bg-emerald-500",
  cancelled: "bg-red-500",
  completed: "bg-emerald-600",
};

const STEPS = ["Placed", "Accepted", "Paid", "Production", "Done"];

// Which step the order is on (null = declined or cancelled)
const stepIndex = (o: Order): number | null => {
  if (["manufacturer_declined", "cancelled"].includes(o.status)) return null;
  if (["completed", "shipped", "delivered"].includes(o.status)) return 4;
  if (["in_production", "production"].includes(o.status)) return 3;
  if (["manufacturer_confirmed", "confirmed"].includes(o.status)) {
    return o.payment_status === "paid" ? 2 : 1;
  }
  return 0;
};

const hintFor = (o: Order): string => {
  switch (o.status) {
    case "pending":
      return "New order. Accept or decline it.";
    case "manufacturer_confirmed":
    case "confirmed":
      return o.payment_status === "paid"
        ? "Paid. You can start production."
        : "Waiting for the customer to pay.";
    case "in_production":
    case "production":
      return "In production. Mark it complete when done.";
    case "completed":
    case "shipped":
    case "delivered":
      return "Order completed.";
    case "manufacturer_declined":
      return "You declined this order.";
    case "cancelled":
      return "This order was cancelled.";
    default:
      return "";
  }
};

export const ManufacturerOrdersPage: React.FC = () => {
  const { manufacturer, loading: manufacturerLoading } = useManufacturer();
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [filter, setFilter] = useState("all");

  const fetchOrders = async () => {
    if (!manufacturer) return;
    setLoading(true);
    const { data, error } = await supabase
      .from("orders")
      .select("*")
      .eq("manufacturer_id", manufacturer.id)
      .order("created_at", { ascending: false });
    if (error) {
      console.error(error);
    } else {
      setOrders((data || []) as any);
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchOrders();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [manufacturer]);

  const [stripeConnected, setStripeConnected] = useState<boolean | null>(null);

  useEffect(() => {
    if (!manufacturer) return;
    getConnectAccountStatus()
      .then((result) => setStripeConnected(!!result?.chargesEnabled))
      .catch((err) => {
        console.error("Could not check Stripe Connect status:", err);
        setStripeConnected(null);
      });
  }, [manufacturer]);

  const [pendingAction, setPendingAction] = useState<PendingAction>(null);
  const [actionNote, setActionNote] = useState("");
  const [submittingAction, setSubmittingAction] = useState(false);

  const counts = useMemo(() => {
    const c: Record<string, number> = {};
    FILTERS.forEach((f) => {
      c[f.value] = orders.filter(f.match).length;
    });
    return c;
  }, [orders]);

  const visibleOrders = useMemo(() => {
    const active = FILTERS.find((f) => f.value === filter) || FILTERS[0];
    return orders.filter(active.match);
  }, [orders, filter]);

  const openAction = (orderId: string, kind: NonNullable<PendingAction>["kind"]) => {
    setActionNote("");
    setPendingAction({ orderId, kind });
  };

  const submitAction = async () => {
    if (!pendingAction) return;
    const { orderId, kind } = pendingAction;
    if (kind === "decline" && !actionNote.trim()) {
      toast.error("Please give the customer a reason for declining.");
      return;
    }

    setSubmittingAction(true);
    setUpdatingId(orderId);

    const updates: import("@/integrations/supabase/types").TablesUpdate<"orders"> =
      kind === "confirm"
        ? {
            status: "manufacturer_confirmed",
            manufacturer_notes: actionNote.trim() || null,
            manufacturer_confirmed_at: new Date().toISOString(),
          }
        : kind === "decline"
          ? {
              status: "manufacturer_declined",
              decline_reason: actionNote.trim(),
              manufacturer_declined_at: new Date().toISOString(),
            }
          : {
              status: "completed",
              delivery_notes: actionNote.trim() || null,
              completed_at: new Date().toISOString(),
            };

    const { error } = await supabase.from("orders").update(updates).eq("id", orderId);

    if (error) {
      toast.error(error.message);
      setSubmittingAction(false);
      setUpdatingId(null);
      return;
    }

    try {
      await notifyOrderEvent({ data: { orderId, event: ACTION_COPY[kind].event } });
    } catch (notifyErr) {
      console.error("Notification failed:", notifyErr);
    }

    toast.success(
      kind === "confirm"
        ? "Order accepted — the customer has been notified to pay."
        : kind === "decline"
          ? "Order declined — the customer has been notified."
          : "Order marked complete — the customer has been notified with delivery details.",
    );

    setSubmittingAction(false);
    setUpdatingId(null);
    setPendingAction(null);
    fetchOrders();
  };

  const startProduction = async (orderId: string) => {
    setUpdatingId(orderId);
    const { error } = await supabase
      .from("orders")
      .update({ status: "in_production" })
      .eq("id", orderId);
    setUpdatingId(null);
    if (error) {
      toast.error(error.message);
      return;
    }
    toast.success("Production started.");
    fetchOrders();
  };

  const handleViewOrder = (order: Order) => {
    setSelectedOrder(order);
    setIsModalOpen(true);
  };

  if (manufacturerLoading || loading) {
    return (
      <div className="flex items-center justify-center h-96">
        <Loader2 className="h-8 w-8 animate-spin" />
      </div>
    );
  }

  const stats = [
    { label: "Total orders", value: counts.all, highlight: false },
    { label: "New", value: counts.new, highlight: counts.new > 0 },
    { label: "In production", value: counts.production, highlight: false },
    { label: "Completed", value: counts.done, highlight: false },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        icon={Package}
        title="Orders"
        description="Review, accept and produce the orders sent to you"
      />

      {/* Stats */}
      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        {stats.map(({ label, value, highlight }) => (
          <div
            key={label}
            className={cn(
              "rounded-2xl border bg-card p-5",
              highlight ? "border-primary/40 bg-primary/5" : "border-border",
            )}
          >
            <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              {label}
            </p>
            <p
              className={cn(
                "mt-2 text-4xl font-extrabold [font-family:var(--font-heading)]",
                highlight && "text-primary",
              )}
            >
              {value}
            </p>
          </div>
        ))}
      </div>

      {stripeConnected === false && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-amber-300 bg-amber-50 p-4">
          <div className="flex items-start gap-3">
            <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-amber-600" />
            <div>
              <p className="font-semibold text-amber-900">Connect Stripe to get paid</p>
              <p className="text-sm text-amber-800">
                Customers can't pay for your orders until you finish setting up your Stripe
                account.
              </p>
            </div>
          </div>
          <Button asChild size="sm" className="shrink-0">
            <Link to="/manufacturer/payments">
              <CreditCard className="mr-2 h-4 w-4" />
              Connect Stripe
            </Link>
          </Button>
        </div>
      )}

      {/* Filters */}
      <div className="flex gap-2 overflow-x-auto pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        {FILTERS.map((f) => (
          <button
            key={f.value}
            type="button"
            onClick={() => setFilter(f.value)}
            className={cn(
              "shrink-0 rounded-full border px-4 py-1.5 text-sm font-semibold transition-colors",
              filter === f.value
                ? "border-primary bg-primary text-primary-foreground"
                : "border-border text-muted-foreground hover:border-foreground/40 hover:text-foreground",
            )}
          >
            {f.label}
            <span className="ml-1.5 opacity-70">{counts[f.value]}</span>
          </button>
        ))}
      </div>

      {visibleOrders.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-border py-16 text-center">
          <Package className="mx-auto mb-3 h-12 w-12 text-muted-foreground" />
          <p className="font-medium">
            {orders.length === 0 ? "No orders received yet" : "No orders in this status"}
          </p>
          <p className="mt-1 text-sm text-muted-foreground">
            {orders.length === 0
              ? "New orders will show up here as customers place them"
              : "Try another filter"}
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {visibleOrders.map((order) => {
            const step = stepIndex(order);
            const preview: string | undefined = order.design_data?.image;
            const declineReason: string | undefined = (order as any).decline_reason;
            const isPending = order.status === "pending";
            const busy = updatingId === order.id;

            return (
              <article
                key={order.id}
                className="overflow-hidden rounded-2xl border border-border bg-card transition-all duration-300 hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-xl hover:shadow-primary/5"
              >
                <div className="flex gap-5 p-5">
                  {/* Design preview */}
                  <div className="hidden h-28 w-28 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-border bg-muted/50 sm:flex">
                    {preview ? (
                      <img
                        src={preview}
                        alt={`${order.product_type} design`}
                        className="h-full w-full object-contain"
                      />
                    ) : (
                      <ImageOff className="h-6 w-6 text-muted-foreground" />
                    )}
                  </div>

                  <div className="min-w-0 flex-1">
                    {/* Title + total */}
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <h3 className="text-xl font-extrabold capitalize [font-family:var(--font-heading)]">
                            {order.product_type.replace(/[-_]/g, " ")}
                          </h3>
                          <Badge
                            className={`text-white ${statusColor[order.status] || "bg-gray-500"}`}
                          >
                            {order.status.replace(/_/g, " ")}
                          </Badge>
                        </div>
                        <p className="mt-1 text-xs font-medium tracking-wide text-muted-foreground">
                          #{order.id.slice(0, 8).toUpperCase()}
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
                          Total
                        </p>
                        <p className="text-xl font-extrabold">
                          ${(order.total_cents / 100).toLocaleString("en-US")}
                        </p>
                      </div>
                    </div>

                    {/* Details */}
                    <dl className="mt-4 grid grid-cols-3 gap-3 text-sm">
                      <div>
                        <dt className="text-xs uppercase tracking-wider text-muted-foreground">
                          Quantity
                        </dt>
                        <dd className="mt-0.5 font-semibold">{order.quantity}</dd>
                      </div>
                      <div>
                        <dt className="text-xs uppercase tracking-wider text-muted-foreground">
                          Ordered
                        </dt>
                        <dd className="mt-0.5 font-semibold">
                          {new Date(order.created_at).toLocaleDateString()}
                        </dd>
                      </div>
                      <div>
                        <dt className="text-xs uppercase tracking-wider text-muted-foreground">
                          Payment
                        </dt>
                        <dd
                          className={cn(
                            "mt-0.5 font-semibold capitalize",
                            order.payment_status === "paid" ? "text-green-600" : "text-amber-600",
                          )}
                        >
                          {order.payment_status}
                        </dd>
                      </div>
                    </dl>

                    {/* Progress or declined note */}
                    {step !== null ? (
                      <ol className="mt-5 flex items-start">
                        {STEPS.map((label, i) => (
                          <li key={label} className="relative flex flex-1 flex-col items-center">
                            {i > 0 && (
                              <span
                                className={cn(
                                  "absolute right-1/2 top-[7px] h-0.5 w-full",
                                  i <= step ? "bg-primary" : "bg-border",
                                )}
                              />
                            )}
                            <span
                              className={cn(
                                "relative z-10 h-4 w-4 rounded-full border-2 bg-card",
                                i < step && "border-primary bg-primary",
                                i === step && "border-primary ring-4 ring-primary/20",
                                i > step && "border-border",
                              )}
                            />
                            <span
                              className={cn(
                                "mt-1.5 text-[11px] font-medium",
                                i <= step ? "text-foreground" : "text-muted-foreground",
                              )}
                            >
                              {label}
                            </span>
                          </li>
                        ))}
                      </ol>
                    ) : (
                      <div className="mt-4 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
                        {declineReason ? (
                          <>
                            <span className="font-semibold">Reason:</span> {declineReason}
                          </>
                        ) : (
                          hintFor(order)
                        )}
                      </div>
                    )}

                    {order.notes && (
                      <p className="mt-4 rounded-lg bg-muted/60 p-3 text-sm">
                        <span className="font-semibold">Customer note:</span> {order.notes}
                      </p>
                    )}
                  </div>
                </div>

                {/* Footer with actions */}
                <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border bg-muted/30 px-5 py-3">
                  <p className="text-sm text-muted-foreground">{hintFor(order)}</p>
                  <div className="flex flex-wrap gap-2">
                    {isPending && (
                      <>
                        <Button
                          size="sm"
                          variant="outline"
                          className="border-red-300 text-red-600 hover:bg-red-50 hover:text-red-700"
                          disabled={busy}
                          onClick={() => openAction(order.id, "decline")}
                        >
                          Decline
                        </Button>
                        <Button size="sm" disabled={busy} onClick={() => openAction(order.id, "confirm")}>
                          Accept order
                        </Button>
                      </>
                    )}
                    {order.status === "manufacturer_confirmed" &&
                      order.payment_status === "paid" && (
                        <Button size="sm" disabled={busy} onClick={() => startProduction(order.id)}>
                          Start production
                        </Button>
                      )}
                    {order.status === "in_production" && (
                      <Button size="sm" disabled={busy} onClick={() => openAction(order.id, "complete")}>
                        Mark completed
                      </Button>
                    )}
                    <Button variant="outline" size="sm" onClick={() => handleViewOrder(order)}>
                      View details
                    </Button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      <OrderModal
        order={selectedOrder}
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        isManufacturer={true}
        onOrderUpdate={fetchOrders}
      />

      <Dialog open={!!pendingAction} onOpenChange={(open) => !open && setPendingAction(null)}>
        <DialogContent>
          {pendingAction && (
            <>
              <DialogHeader>
                <DialogTitle>{ACTION_COPY[pendingAction.kind].title}</DialogTitle>
              </DialogHeader>
              <div className="space-y-2">
                <Label htmlFor="action-note">{ACTION_COPY[pendingAction.kind].label}</Label>
                <Textarea
                  id="action-note"
                  value={actionNote}
                  onChange={(e) => setActionNote(e.target.value)}
                  placeholder={ACTION_COPY[pendingAction.kind].placeholder}
                  rows={4}
                />
                <p className="text-xs text-muted-foreground">
                  The customer will be notified with this message.
                </p>
              </div>
              <DialogFooter>
                <Button variant="outline" onClick={() => setPendingAction(null)}>
                  Cancel
                </Button>
                <Button
                  onClick={submitAction}
                  disabled={submittingAction}
                  variant={pendingAction.kind === "decline" ? "destructive" : "default"}
                >
                  {submittingAction ? "Submitting..." : ACTION_COPY[pendingAction.kind].title}
                </Button>
              </DialogFooter>
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
};