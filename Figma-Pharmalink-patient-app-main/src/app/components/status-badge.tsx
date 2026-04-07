import {
  Clock,
  CheckCircle2,
  XCircle,
  Ban,
  AlertTriangle,
  PackageCheck,
} from "lucide-react";
import type { ElementType } from "react";
import type { ReservationStatus } from "../data/mock-data";

const statusConfig: Record<
  ReservationStatus,
  { label: string; color: string; bg: string; icon: ElementType }
> = {
  pending: {
    label: "En attente",
    color: "#2563EB",
    bg: "#DBEAFE",
    icon: Clock,
  },
  confirmed: {
    label: "Confirmée",
    color: "#16A34A",
    bg: "#DCFCE7",
    icon: CheckCircle2,
  },
  refused: {
    label: "Refusée",
    color: "#DC2626",
    bg: "#FEE2E2",
    icon: XCircle,
  },
  cancelled: {
    label: "Annulée",
    color: "#6B7280",
    bg: "#F3F4F6",
    icon: Ban,
  },
  expired: {
    label: "Expirée",
    color: "#D97706",
    bg: "#FEF3C7",
    icon: AlertTriangle,
  },
  retrieved: {
    label: "Récupérée",
    color: "#0EA5A4",
    bg: "#CCFBF1",
    icon: PackageCheck,
  },
};

export function StatusBadge({
  status,
  size = "md",
}: {
  status: ReservationStatus;
  size?: "sm" | "md";
}) {
  const config = statusConfig[status];
  const Icon = config.icon;
  const sizeClasses = size === "sm" ? "px-2 py-0.5 text-[11px]" : "px-3 py-1 text-[13px]";

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full ${sizeClasses}`}
      style={{ backgroundColor: config.bg, color: config.color }}
    >
      <Icon size={size === "sm" ? 12 : 14} />
      <span>{config.label}</span>
    </span>
  );
}

export function getStatusConfig(status: ReservationStatus) {
  return statusConfig[status];
}