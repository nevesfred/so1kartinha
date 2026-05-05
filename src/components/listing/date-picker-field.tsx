"use client";

import { useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { Calendar as CalendarIcon } from "lucide-react";
import { enUS, pt } from "date-fns/locale";
import { buttonVariants } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { cn } from "@/lib/utils";
import { formatDate } from "@/lib/format";

type Props = {
  id: string;
  name: string;
  required?: boolean;
  disabled?: boolean;
  defaultValue?: string;
  minDate?: Date;
  onChange?: (iso: string | null) => void;
};

function toIsoDate(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

function parseIsoDate(s: string): Date | undefined {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s);
  if (!m) return undefined;
  return new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]));
}

export function DatePickerField({
  id,
  name,
  required,
  disabled,
  defaultValue,
  minDate,
  onChange,
}: Props) {
  const t = useTranslations("ListingForm");
  const locale = useLocale();
  const [open, setOpen] = useState(false);
  const [date, setDate] = useState<Date | undefined>(
    defaultValue ? parseIsoDate(defaultValue) : undefined,
  );
  const dfLocale = locale.startsWith("pt") ? pt : enUS;

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger
        id={id}
        type="button"
        role="combobox"
        aria-required={required}
        aria-haspopup="dialog"
        disabled={disabled}
        className={cn(
          buttonVariants({ variant: "outline" }),
          "h-9 w-full justify-start font-normal",
          !date && "text-muted-foreground",
        )}
      >
        <CalendarIcon className="mr-2 h-4 w-4 shrink-0" />
        <span className="truncate">
          {date ? formatDate(date) : t("datePlaceholder")}
        </span>
      </PopoverTrigger>
      <PopoverContent align="start" className="w-auto p-0">
        <Calendar
          mode="single"
          selected={date}
          onSelect={(d) => {
            setDate(d);
            onChange?.(d ? toIsoDate(d) : null);
            if (d) setOpen(false);
          }}
          disabled={minDate ? (d) => d < minDate : undefined}
          locale={dfLocale}
          autoFocus
        />
      </PopoverContent>
      <input type="hidden" name={name} value={date ? toIsoDate(date) : ""} />
    </Popover>
  );
}
