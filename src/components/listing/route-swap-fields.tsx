"use client";

import { useState } from "react";
import { ArrowLeftRight } from "lucide-react";
import { Label } from "@/components/ui/label";
import { CityCombobox } from "@/components/listing/city-combobox";
import { cn } from "@/lib/utils";

type FieldConfig = {
  id: string;
  name: string;
  label: string;
  placeholder?: string;
  defaultValue?: string;
  required?: boolean;
};

type Props = {
  origin: FieldConfig;
  destination: FieldConfig;
  swapLabel: string;
  disabled?: boolean;
  className?: string;
  labelClassName?: string;
};

export function RouteSwapFields({
  origin,
  destination,
  swapLabel,
  disabled,
  className,
  labelClassName,
}: Props) {
  const [originValue, setOriginValue] = useState(origin.defaultValue ?? "");
  const [destinationValue, setDestinationValue] = useState(
    destination.defaultValue ?? "",
  );

  const swap = () => {
    setOriginValue(destinationValue);
    setDestinationValue(originValue);
  };

  return (
    <div
      className={cn(
        "flex flex-col gap-2 sm:flex-row sm:items-end sm:gap-2",
        className,
      )}
    >
      <div className="flex-1 space-y-1.5">
        <Label htmlFor={origin.id} className={labelClassName}>
          {origin.label}
        </Label>
        <CityCombobox
          id={origin.id}
          name={origin.name}
          placeholder={origin.placeholder}
          required={origin.required}
          disabled={disabled}
          value={originValue}
          onValueChange={setOriginValue}
        />
      </div>
      <div className="-my-1 flex justify-end sm:contents sm:my-0">
        <button
          type="button"
          onClick={swap}
          disabled={disabled}
          aria-label={swapLabel}
          title={swapLabel}
          className="bg-card text-muted-foreground hover:text-foreground hover:border-foreground/40 inline-flex items-center justify-center rounded-full border p-2 shadow-xs transition disabled:cursor-not-allowed disabled:opacity-50 sm:mb-1 sm:self-end"
        >
          <ArrowLeftRight className="h-4 w-4 rotate-90 sm:rotate-0" />
        </button>
      </div>
      <div className="flex-1 space-y-1.5">
        <Label htmlFor={destination.id} className={labelClassName}>
          {destination.label}
        </Label>
        <CityCombobox
          id={destination.id}
          name={destination.name}
          placeholder={destination.placeholder}
          required={destination.required}
          disabled={disabled}
          value={destinationValue}
          onValueChange={setDestinationValue}
        />
      </div>
    </div>
  );
}
