"use client";

import { useActionState, useState } from "react";
import {
  Camera,
  Luggage,
  MapPin,
  MessageCircle,
  PenLine,
  Search,
} from "lucide-react";
import { useTranslations } from "next-intl";
import {
  createListing,
  type CreateState,
} from "@/app/(site)/listings/new/actions";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { DatePickerField } from "@/components/listing/date-picker-field";
import { PhoneInput } from "@/components/listing/phone-input";
import { RouteSwapFields } from "@/components/listing/route-swap-fields";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";

type ContactMethod =
  | "whatsapp"
  | "email"
  | "instagram"
  | "phone"
  | "facebook";

type Kind = "offer" | "request";

type Props = {
  defaultContactMethod?: ContactMethod | null;
  defaultContactValue?: string | null;
};

function startOfToday(): Date {
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  return d;
}

function SectionHeader({
  icon: Icon,
  title,
  hint,
}: {
  icon: typeof MapPin;
  title: string;
  hint?: string;
}) {
  return (
    <div className="flex flex-col gap-0.5">
      <div className="flex items-center gap-2 text-sm font-semibold tracking-tight">
        <Icon className="text-primary h-4 w-4" />
        {title}
      </div>
      {hint && <p className="text-muted-foreground text-xs">{hint}</p>}
    </div>
  );
}

const TEXT_INPUT_PLACEHOLDERS: Record<
  Exclude<ContactMethod, "whatsapp" | "phone">,
  string
> = {
  email: "emailPlaceholder",
  instagram: "instagramPlaceholder",
  facebook: "facebookPlaceholder",
};

export function NewListingForm({
  defaultContactMethod,
  defaultContactValue,
}: Props) {
  const t = useTranslations("ListingForm");
  const [state, action, pending] = useActionState<CreateState, FormData>(
    createListing,
    null,
  );
  const [contactMethod, setContactMethod] = useState<ContactMethod>(
    defaultContactMethod ?? "whatsapp",
  );
  const [kind, setKind] = useState<Kind>("offer");
  const [departureFromIso, setDepartureFromIso] = useState<string | null>(null);
  const isPhoneLike =
    contactMethod === "whatsapp" || contactMethod === "phone";
  const isOffer = kind === "offer";

  const minTo = (() => {
    if (!departureFromIso) return startOfToday();
    const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(departureFromIso);
    if (!m) return startOfToday();
    return new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]));
  })();

  return (
    <Card className="shadow-sm">
      <CardContent className="pt-6">
        <form action={action} className="space-y-8">
          <input type="hidden" name="kind" value={kind} />

          <section className="space-y-3">
            <SectionHeader
              icon={isOffer ? Luggage : Search}
              title={t("section.kind")}
              hint={t("section.kindHint")}
            />
            <div
              role="radiogroup"
              aria-label={t("section.kind")}
              className="grid grid-cols-1 gap-2 sm:grid-cols-2"
            >
              {(["offer", "request"] as const).map((value) => {
                const selected = kind === value;
                return (
                  <button
                    key={value}
                    type="button"
                    role="radio"
                    aria-checked={selected}
                    onClick={() => setKind(value)}
                    disabled={pending}
                    className={cn(
                      "rounded-lg border px-4 py-3 text-left text-sm transition",
                      "focus-visible:ring-ring focus-visible:ring-2 focus-visible:outline-none",
                      selected
                        ? "border-primary bg-primary/5 ring-primary/20 ring-1"
                        : "border-input hover:bg-accent/50",
                      pending && "cursor-not-allowed opacity-60",
                    )}
                  >
                    <div className="font-medium">{t(`kind.${value}`)}</div>
                    <div className="text-muted-foreground text-xs">
                      {t(`kindDescription.${value}`)}
                    </div>
                  </button>
                );
              })}
            </div>
          </section>

          <Separator />

          <section className="space-y-4">
            <SectionHeader
              icon={MapPin}
              title={t("section.route")}
              hint={t("section.routeHint")}
            />
            <div className="space-y-4">
              <RouteSwapFields
                disabled={pending}
                swapLabel={t("swap")}
                origin={{
                  id: "origin_city",
                  name: "origin_city",
                  label: t("origin"),
                  placeholder: t("originPlaceholder"),
                  required: true,
                }}
                destination={{
                  id: "destination_city",
                  name: "destination_city",
                  label: t("destination"),
                  placeholder: t("destinationPlaceholder"),
                  required: true,
                }}
              />
              {isOffer ? (
                <div className="space-y-2">
                  <Label htmlFor="departure_date">{t("departureDate")}</Label>
                  <DatePickerField
                    id="departure_date"
                    name="departure_date"
                    required
                    disabled={pending}
                    minDate={startOfToday()}
                  />
                </div>
              ) : (
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div className="space-y-2">
                    <Label htmlFor="departure_date">
                      {t("departureDateFrom")}
                    </Label>
                    <DatePickerField
                      id="departure_date"
                      name="departure_date"
                      required
                      disabled={pending}
                      minDate={startOfToday()}
                      onChange={setDepartureFromIso}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="departure_date_to">
                      {t("departureDateTo")}
                    </Label>
                    <DatePickerField
                      id="departure_date_to"
                      name="departure_date_to"
                      required
                      disabled={pending}
                      minDate={minTo}
                    />
                  </div>
                </div>
              )}
            </div>
          </section>

          <Separator />

          <section className="space-y-4">
            <SectionHeader
              icon={Luggage}
              title={t("section.luggage")}
              hint={
                isOffer
                  ? t("section.luggageHint")
                  : t("section.luggageHintRequest")
              }
            />
            <div
              className={cn(
                "grid grid-cols-1 gap-4",
                isOffer && "sm:grid-cols-2",
              )}
            >
              <div className="space-y-2">
                <Label htmlFor="available_kg">
                  {isOffer ? t("availableKg") : t("neededKg")}
                </Label>
                <Input
                  id="available_kg"
                  name="available_kg"
                  type="number"
                  step="0.5"
                  min="0.5"
                  max="50"
                  placeholder={
                    isOffer
                      ? t("availableKgPlaceholder")
                      : t("neededKgPlaceholder")
                  }
                  required
                  disabled={pending}
                />
              </div>
              {isOffer && (
                <div className="space-y-2">
                  <Label htmlFor="price_eur">{t("priceEur")}</Label>
                  <Input
                    id="price_eur"
                    name="price_eur"
                    type="number"
                    step="0.01"
                    min="0.01"
                    placeholder={t("priceEurPlaceholder")}
                    required
                    disabled={pending}
                  />
                </div>
              )}
            </div>
          </section>

          <Separator />

          <section className="space-y-4">
            <SectionHeader
              icon={PenLine}
              title={t("section.description")}
              hint={t("section.descriptionHint")}
            />
            <Textarea
              id="description"
              name="description"
              rows={5}
              placeholder={t("descriptionPlaceholder")}
              required
              disabled={pending}
            />
          </section>

          <Separator />

          <section className="space-y-4">
            <SectionHeader
              icon={MessageCircle}
              title={t("section.contact")}
              hint={t("section.contactHint")}
            />
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-[180px_1fr]">
              <div className="space-y-2">
                <Label htmlFor="contact_method">{t("channel")}</Label>
                <Select
                  name="contact_method"
                  value={contactMethod}
                  onValueChange={(v) => setContactMethod(v as ContactMethod)}
                  disabled={pending}
                >
                  <SelectTrigger id="contact_method">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="whatsapp">
                      {t("methods.whatsapp")}
                    </SelectItem>
                    <SelectItem value="email">{t("methods.email")}</SelectItem>
                    <SelectItem value="instagram">
                      {t("methods.instagram")}
                    </SelectItem>
                    <SelectItem value="phone">{t("methods.phone")}</SelectItem>
                    <SelectItem value="facebook">
                      {t("methods.facebook")}
                    </SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="contact_value">{t("identifier")}</Label>
                {isPhoneLike ? (
                  <PhoneInput
                    key={contactMethod}
                    id="contact_value"
                    name="contact_value"
                    placeholder={t("phoneNumberPlaceholder")}
                    defaultValue={
                      contactMethod === defaultContactMethod
                        ? (defaultContactValue ?? "")
                        : ""
                    }
                    required
                    disabled={pending}
                  />
                ) : (
                  <Input
                    key={contactMethod}
                    id="contact_value"
                    name="contact_value"
                    type={contactMethod === "email" ? "email" : "text"}
                    placeholder={t(TEXT_INPUT_PLACEHOLDERS[contactMethod])}
                    defaultValue={
                      contactMethod === defaultContactMethod
                        ? (defaultContactValue ?? "")
                        : ""
                    }
                    required
                    disabled={pending}
                  />
                )}
              </div>
            </div>
          </section>

          <Separator />

          <section className="space-y-4">
            <SectionHeader
              icon={Camera}
              title={t("section.photos")}
              hint={t("section.photosHint")}
            />
            <Input
              id="photos"
              name="photos"
              type="file"
              multiple
              accept="image/*"
              disabled={pending}
            />
          </section>

          {state?.error && (
            <p className="bg-destructive/10 text-destructive rounded-md p-3 text-sm">
              {state.error}
            </p>
          )}

          <Button
            type="submit"
            className="h-11 w-full text-base"
            disabled={pending}
          >
            {pending ? t("publishing") : t("publish")}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
