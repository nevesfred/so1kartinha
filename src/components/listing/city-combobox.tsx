"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { MapPin, Plane } from "lucide-react";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import { searchCities, type CitySuggestion } from "@/lib/photon";
import { airportLabel, lookupAirportByCode } from "@/lib/airports";

type Props = {
  id: string;
  name: string;
  placeholder?: string;
  required?: boolean;
  disabled?: boolean;
  defaultValue?: string;
  value?: string;
  onValueChange?: (value: string) => void;
};

export function CityCombobox({
  id,
  name,
  placeholder,
  required,
  disabled,
  defaultValue,
  value: controlledValue,
  onValueChange,
}: Props) {
  const t = useTranslations("ListingForm");
  const locale = useLocale();
  const [internalValue, setInternalValue] = useState(defaultValue ?? "");
  const isControlled = controlledValue !== undefined;
  const value = isControlled ? controlledValue : internalValue;
  const setValue = (next: string) => {
    if (!isControlled) setInternalValue(next);
    onValueChange?.(next);
  };
  const [results, setResults] = useState<CitySuggestion[]>([]);
  const [loading, setLoading] = useState(false);
  const [open, setOpen] = useState(false);
  const [highlight, setHighlight] = useState(0);
  const abortRef = useRef<AbortController | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onDocClick = (e: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(e.target as Node)
      ) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", onDocClick);
    return () => document.removeEventListener("mousedown", onDocClick);
  }, []);

  useEffect(() => {
    const trimmed = value.trim();
    if (trimmed.length < 2) {
      setResults([]);
      return;
    }
    const handle = setTimeout(async () => {
      abortRef.current?.abort();
      const controller = new AbortController();
      abortRef.current = controller;
      setLoading(true);
      try {
        const found = await searchCities(
          trimmed,
          controller.signal,
          locale.split("-")[0],
        );
        if (!controller.signal.aborted) {
          setResults(found);
          setHighlight(0);
        }
      } catch {
        // user keeps typing — ignore aborts and network errors
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    }, 250);
    return () => {
      clearTimeout(handle);
      abortRef.current?.abort();
    };
  }, [value, locale]);

  const trimmed = value.trim();

  const merged = useMemo<CitySuggestion[]>(() => {
    const localAirport = lookupAirportByCode(trimmed);
    const local: CitySuggestion[] = localAirport
      ? [
          {
            id: `iata-${localAirport.iata}`,
            label: airportLabel(localAirport),
            kind: "airport",
          },
        ]
      : [];
    const seen = new Set<string>();
    const out: CitySuggestion[] = [];
    for (const r of [...local, ...results]) {
      if (seen.has(r.label)) continue;
      seen.add(r.label);
      out.push(r);
      if (out.length >= 8) break;
    }
    return out;
  }, [trimmed, results]);

  const onKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (!open) return;
    if (e.key === "ArrowDown" && merged.length > 0) {
      e.preventDefault();
      setHighlight((h) => (h + 1) % merged.length);
    } else if (e.key === "ArrowUp" && merged.length > 0) {
      e.preventDefault();
      setHighlight((h) => (h - 1 + merged.length) % merged.length);
    } else if (e.key === "Enter" && merged.length > 0) {
      e.preventDefault();
      const pick = merged[highlight];
      if (pick) {
        setValue(pick.label);
        setOpen(false);
      }
    } else if (e.key === "Escape") {
      setOpen(false);
    }
  };

  const showList =
    open &&
    (loading ||
      merged.length > 0 ||
      (trimmed.length >= 2 && !loading && merged.length === 0));

  return (
    <div ref={containerRef} className="relative">
      <Input
        id={id}
        name={name}
        placeholder={placeholder}
        required={required}
        disabled={disabled}
        autoComplete="off"
        value={value}
        onFocus={() => setOpen(true)}
        onChange={(e) => {
          setValue(e.target.value);
          setOpen(true);
        }}
        onKeyDown={onKeyDown}
        role="combobox"
        aria-expanded={open}
        aria-autocomplete="list"
      />
      {showList && (
        <ul
          role="listbox"
          className="bg-popover text-popover-foreground absolute top-full z-50 mt-1 max-h-72 w-full min-w-[260px] overflow-auto rounded-md border shadow-md"
        >
          {loading && (
            <li className="text-muted-foreground px-3 py-2 text-xs">
              {t("citySearching")}
            </li>
          )}
          {!loading && merged.length === 0 && (
            <li className="text-muted-foreground px-3 py-2 text-xs">
              {t("cityNoResults")}
            </li>
          )}
          {merged.map((r, i) => {
            const Icon = r.kind === "airport" ? Plane : MapPin;
            return (
              <li
                key={r.id}
                role="option"
                aria-selected={i === highlight}
                className={cn(
                  "flex cursor-pointer items-center gap-2 px-3 py-2 text-sm",
                  i === highlight
                    ? "bg-accent text-accent-foreground"
                    : "hover:bg-accent/50",
                )}
                onMouseDown={(e) => {
                  e.preventDefault();
                  setValue(r.label);
                  setOpen(false);
                }}
                onMouseEnter={() => setHighlight(i)}
              >
                <Icon className="text-muted-foreground h-3.5 w-3.5 shrink-0" />
                <span className="truncate">{r.label}</span>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
