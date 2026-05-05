"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { DEFAULT_DIAL_CODE, DIAL_CODES } from "@/lib/dial-codes";

type Props = {
  id: string;
  name: string;
  required?: boolean;
  disabled?: boolean;
  placeholder?: string;
  defaultValue?: string;
};

function parseDefault(v: string | undefined): { code: string; number: string } {
  if (!v) return { code: DEFAULT_DIAL_CODE, number: "" };
  const trimmed = v.trim();
  const m = /^(\+\d{1,4})\s+(.+)$/.exec(trimmed);
  if (m && DIAL_CODES.some((d) => d.code === m[1])) {
    return { code: m[1], number: m[2] };
  }
  return { code: DEFAULT_DIAL_CODE, number: trimmed };
}

export function PhoneInput({
  id,
  name,
  required,
  disabled,
  placeholder,
  defaultValue,
}: Props) {
  const t = useTranslations("ListingForm");
  const initial = parseDefault(defaultValue);
  const [code, setCode] = useState(initial.code);
  const [number, setNumber] = useState(initial.number);
  const fullValue = number.trim() ? `${code} ${number.trim()}` : "";

  return (
    <div className="grid grid-cols-[max-content_1fr] gap-2">
      <Select
        value={code}
        onValueChange={(v) => v && setCode(v)}
        disabled={disabled}
      >
        <SelectTrigger
          aria-label={t("dialCode")}
          className="h-9 w-[104px] shrink-0 sm:w-[112px]"
        >
          <SelectValue>
            {(v) => {
              const found = DIAL_CODES.find((d) => d.code === v);
              return (
                <>
                  <span className="text-base leading-none">
                    {found?.flag ?? "🏳"}
                  </span>
                  <span className="tabular-nums">{(v as string) ?? code}</span>
                </>
              );
            }}
          </SelectValue>
        </SelectTrigger>
        <SelectContent
          alignItemWithTrigger={false}
          className="max-h-72 w-[min(calc(100vw-2rem),18rem)]"
        >
          {DIAL_CODES.map((d) => (
            <SelectItem key={d.iso} value={d.code}>
              <span className="text-base leading-none">{d.flag}</span>
              <span className="text-muted-foreground tabular-nums w-12 shrink-0">
                {d.code}
              </span>
              <span className="truncate">{d.country}</span>
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
      <Input
        id={id}
        type="tel"
        inputMode="tel"
        autoComplete="tel-national"
        value={number}
        onChange={(e) => setNumber(e.target.value)}
        placeholder={placeholder}
        required={required}
        disabled={disabled}
      />
      <input type="hidden" name={name} value={fullValue} />
    </div>
  );
}
