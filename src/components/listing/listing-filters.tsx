import Link from "next/link";
import { Filter, X } from "lucide-react";
import { getTranslations } from "next-intl/server";
import { Button, buttonVariants } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { DatePickerField } from "@/components/listing/date-picker-field";
import { RouteSwapFields } from "@/components/listing/route-swap-fields";

export type ListingFiltersValues = {
  origin?: string;
  destination?: string;
  from?: string;
  to?: string;
  kg?: string;
};

export async function ListingFilters({
  values,
}: {
  values: ListingFiltersValues;
}) {
  const hasAny = Boolean(
    values.origin || values.destination || values.from || values.to || values.kg,
  );
  const t = await getTranslations("ListingFilters");

  return (
    <form
      action="/home"
      className="bg-card flex flex-col gap-4 rounded-2xl border p-4 shadow-xs sm:p-5"
    >
      <div className="flex items-center gap-2">
        <Filter className="text-primary h-4 w-4" />
        <h2 className="text-sm font-semibold tracking-tight">{t("title")}</h2>
      </div>

      <RouteSwapFields
        labelClassName="text-xs"
        swapLabel={t("swap")}
        origin={{
          id: "filter-origin",
          name: "origin",
          label: t("origin"),
          placeholder: t("originPlaceholder"),
          defaultValue: values.origin ?? "",
        }}
        destination={{
          id: "filter-destination",
          name: "destination",
          label: t("destination"),
          placeholder: t("destinationPlaceholder"),
          defaultValue: values.destination ?? "",
        }}
      />

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <div className="space-y-1.5">
          <Label htmlFor="filter-from" className="text-xs">
            {t("from")}
          </Label>
          <DatePickerField
            id="filter-from"
            name="from"
            defaultValue={values.from}
          />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="filter-to" className="text-xs">
            {t("to")}
          </Label>
          <DatePickerField
            id="filter-to"
            name="to"
            defaultValue={values.to}
          />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="filter-kg" className="text-xs">
            {t("minKg")}
          </Label>
          <Input
            id="filter-kg"
            name="kg"
            type="number"
            min="0"
            step="0.5"
            placeholder="2"
            defaultValue={values.kg ?? ""}
          />
        </div>
      </div>

      <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
        {hasAny && (
          <Link
            href="/home"
            className={buttonVariants({ variant: "ghost" })}
          >
            <X className="mr-1 h-4 w-4" />
            {t("clear")}
          </Link>
        )}
        <Button type="submit" className="sm:w-auto">
          {t("apply")}
        </Button>
      </div>
    </form>
  );
}
