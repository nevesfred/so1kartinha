import { getTranslations } from "next-intl/server";
import { Badge } from "@/components/ui/badge";
import type { Enums } from "@/types/database";

type ListingStatus = Enums<"listing_status">;

const statusConfig: Record<
  ListingStatus,
  { className: string; variant: "secondary" | "destructive" | "outline" }
> = {
  pending_payment: {
    variant: "outline",
    className: "text-muted-foreground",
  },
  active: {
    variant: "secondary",
    className:
      "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400",
  },
  expired: {
    variant: "outline",
    className: "text-muted-foreground",
  },
  cancelled: {
    variant: "destructive",
    className: "",
  },
};

export async function ListingStatusBadge({
  status,
}: {
  status: ListingStatus;
}) {
  const t = await getTranslations("ListingStatus");
  const { variant, className } = statusConfig[status];
  return (
    <Badge variant={variant} className={className}>
      {t(status)}
    </Badge>
  );
}
