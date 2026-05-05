"use client";

import { useActionState, useEffect, useRef, useState } from "react";
import { useTranslations } from "next-intl";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { PhoneInput } from "@/components/listing/phone-input";
import {
  updateProfile,
  type UpdateProfileState,
} from "@/app/(site)/profile/actions";

type ContactMethod =
  | "whatsapp"
  | "email"
  | "instagram"
  | "phone"
  | "facebook";

type Props = {
  displayName: string | null;
  avatarUrl: string | null;
  bio: string | null;
  defaultContactMethod: ContactMethod | null;
  defaultContactValue: string | null;
};

export function ProfileEditForm({
  displayName,
  avatarUrl,
  bio,
  defaultContactMethod,
  defaultContactValue,
}: Props) {
  const t = useTranslations("ProfileForm");
  const [state, action, pending] = useActionState<UpdateProfileState, FormData>(
    updateProfile,
    null,
  );
  const [preview, setPreview] = useState<string | null>(null);
  const [contactMethod, setContactMethod] = useState<ContactMethod | "">(
    defaultContactMethod ?? "",
  );
  const fileInputRef = useRef<HTMLInputElement>(null);
  const isPhoneLike =
    contactMethod === "whatsapp" || contactMethod === "phone";

  useEffect(() => {
    return () => {
      if (preview) URL.revokeObjectURL(preview);
    };
  }, [preview]);

  function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    if (preview) URL.revokeObjectURL(preview);
    setPreview(URL.createObjectURL(file));
  }

  const initials = (displayName ?? "?").slice(0, 2).toUpperCase();
  const shownAvatar = preview ?? avatarUrl;

  return (
    <form action={action} className="flex flex-col gap-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:gap-4">
        <button
          type="button"
          onClick={() => fileInputRef.current?.click()}
          className="group focus-visible:ring-ring relative size-20 shrink-0 cursor-pointer rounded-full outline-none focus-visible:ring-2"
          title={t("change_photo_title")}
        >
          <Avatar className="size-20">
            {shownAvatar && (
              <AvatarImage src={shownAvatar} alt={displayName ?? ""} />
            )}
            <AvatarFallback className="text-2xl">{initials}</AvatarFallback>
          </Avatar>
          <span className="absolute inset-0 flex items-center justify-center rounded-full bg-black/40 text-xs text-white opacity-0 transition-opacity group-hover:opacity-100">
            {t("change")}
          </span>
        </button>

        <div className="flex flex-col gap-1">
          <p className="text-sm font-medium">{t("photo_label")}</p>
          <p className="text-muted-foreground text-xs">{t("photo_hint")}</p>
          <input
            ref={fileInputRef}
            type="file"
            name="avatar"
            accept="image/jpeg,image/png,image/webp"
            className="hidden"
            onChange={handleFileChange}
          />
          {preview && (
            <button
              type="button"
              className="text-muted-foreground hover:text-foreground w-fit text-xs underline underline-offset-2"
              onClick={() => {
                setPreview(null);
                if (fileInputRef.current) fileInputRef.current.value = "";
              }}
            >
              {t("remove_selection")}
            </button>
          )}
        </div>
      </div>

      <div className="flex flex-col gap-1.5">
        <Label htmlFor="display_name">{t("name_label")}</Label>
        <Input
          id="display_name"
          name="display_name"
          defaultValue={displayName ?? ""}
          placeholder={t("name_placeholder")}
          minLength={2}
          maxLength={60}
          required
        />
      </div>

      <div className="flex flex-col gap-1.5">
        <Label htmlFor="bio">
          {t("bio_label")}{" "}
          <span className="text-muted-foreground">{t("optional")}</span>
        </Label>
        <Textarea
          id="bio"
          name="bio"
          defaultValue={bio ?? ""}
          placeholder={t("bio_placeholder")}
          maxLength={500}
          rows={4}
        />
        <p className="text-muted-foreground text-xs">{t("bio_hint")}</p>
      </div>

      <div className="flex flex-col gap-3">
        <div className="flex flex-col gap-0.5">
          <Label>{t("contact_label")}</Label>
          <p className="text-muted-foreground text-xs">{t("contact_hint")}</p>
        </div>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-[180px_1fr]">
          <Select
            name="default_contact_method"
            value={contactMethod}
            onValueChange={(v) => setContactMethod(v as ContactMethod | "")}
          >
            <SelectTrigger>
              <SelectValue placeholder={t("channel_placeholder")} />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="whatsapp">{t("channel_whatsapp")}</SelectItem>
              <SelectItem value="email">{t("channel_email")}</SelectItem>
              <SelectItem value="instagram">{t("channel_instagram")}</SelectItem>
              <SelectItem value="phone">{t("channel_phone")}</SelectItem>
              <SelectItem value="facebook">{t("channel_facebook")}</SelectItem>
            </SelectContent>
          </Select>
          {isPhoneLike ? (
            <PhoneInput
              key={contactMethod}
              id="default_contact_value"
              name="default_contact_value"
              defaultValue={defaultContactValue ?? ""}
              placeholder={t("phone_placeholder")}
            />
          ) : (
            <Input
              name="default_contact_value"
              defaultValue={defaultContactValue ?? ""}
              placeholder={t("contact_value_placeholder")}
              maxLength={120}
            />
          )}
        </div>
      </div>

      {state?.error && (
        <p className="text-destructive text-sm" role="alert">
          {state.error}
        </p>
      )}

      {state?.ok && (
        <p
          className="text-sm text-emerald-600 dark:text-emerald-400"
          role="status"
        >
          {t("saved_ok")}
        </p>
      )}

      <Button type="submit" disabled={pending} className="w-full sm:w-auto">
        {pending ? t("saving") : t("save")}
      </Button>
    </form>
  );
}
