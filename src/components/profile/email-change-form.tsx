"use client";

import { useActionState } from "react";
import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  updateEmail,
  type UpdateProfileState,
} from "@/app/(site)/profile/actions";

type Props = { currentEmail: string };

export function EmailChangeForm({ currentEmail }: Props) {
  const t = useTranslations("EmailForm");
  const [state, action, pending] = useActionState<UpdateProfileState, FormData>(
    updateEmail,
    null,
  );

  return (
    <form action={action} className="flex flex-col gap-4">
      <div className="flex flex-col gap-1.5">
        <Label htmlFor="current_email">{t("current_email_label")}</Label>
        <Input id="current_email" value={currentEmail} disabled readOnly />
      </div>

      <div className="flex flex-col gap-1.5">
        <Label htmlFor="email">{t("new_email_label")}</Label>
        <Input
          id="email"
          name="email"
          type="email"
          autoComplete="email"
          required
          placeholder={t("new_email_placeholder")}
        />
        <p className="text-muted-foreground text-xs">{t("hint")}</p>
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
          {t("ok_message")}
        </p>
      )}

      <Button
        type="submit"
        variant="outline"
        disabled={pending}
        className="w-full sm:w-auto"
      >
        {pending ? t("submitting") : t("submit")}
      </Button>
    </form>
  );
}
