import React from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { OrderDetails } from "./OrderDetails";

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

interface OrderModalProps {
  order: Order | null;
  isOpen: boolean;
  onClose: () => void;
  isManufacturer?: boolean;
  onOrderUpdate?: () => void;
}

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

export const OrderModal: React.FC<OrderModalProps> = ({
  order,
  isOpen,
  onClose,
  isManufacturer = false,
  onOrderUpdate,
}) => {
  if (!order) return null;

  const paid = order.payment_status === "paid";

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-h-[90vh] max-w-4xl gap-0 overflow-hidden p-0">
        <DialogHeader className="space-y-0 border-b border-border bg-gradient-to-br from-primary/15 via-primary/5 to-transparent px-6 py-5 pr-14 text-left">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div className="min-w-0">
              <p className="text-xs font-semibold uppercase tracking-widest text-primary">
                Order #{order.id.slice(0, 8).toUpperCase()}
              </p>
              <DialogTitle className="mt-1 text-2xl font-extrabold capitalize [font-family:var(--font-heading)]">
                {order.product_type.replace(/[-_]/g, " ")}
              </DialogTitle>
              <DialogDescription className="mt-1 text-sm">
                Placed on{" "}
                {new Date(order.created_at).toLocaleDateString(undefined, {
                  day: "numeric",
                  month: "long",
                  year: "numeric",
                })}{" "}
                · Qty {order.quantity}
              </DialogDescription>
              <div className="mt-3 flex flex-wrap items-center gap-2">
                <Badge className={cn("text-white", statusColor[order.status] || "bg-gray-500")}>
                  {order.status.replace(/_/g, " ")}
                </Badge>
                <Badge
                  variant="outline"
                  className={cn(
                    "capitalize",
                    paid ? "border-green-300 text-green-700" : "border-amber-300 text-amber-700",
                  )}
                >
                  {order.payment_status}
                </Badge>
              </div>
            </div>

            <div className="text-right">
              <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
                Total
              </p>
              <p className="text-3xl font-extrabold [font-family:var(--font-heading)]">
              </p>
            </div>
          </div>
        </DialogHeader>

        <div className="max-h-[calc(90vh-150px)] overflow-y-auto p-6">
          <OrderDetails
            order={order}
            isManufacturer={isManufacturer}
            onOrderUpdate={onOrderUpdate}
          />
        </div>
      </DialogContent>
    </Dialog>
  );
};